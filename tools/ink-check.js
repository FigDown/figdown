#!/usr/bin/env node
// ink-check.js — is every mark the renderer draws inside the canvas?
//
// A HARD CHECK (`npm run gate:ink` runs it with --strict).
// Loads the FigDown engine the way build-svg.js and layout-lint.js do (the region
// between `const SHAPES` and `// 3. UI` of editor/figdown.html, as a factory),
// renders every .fd given to it, and compares every item of the occupancy
// registry `render().occ` — moved by `pad`, the root translate — with the canvas
// rectangle [0, w] x [0, h]. The registry only records; nothing in the
// drawing reads it, and the public dist API does not expose it.
//
// ONE LINE PER FIGURE, AND THE DENOMINATOR IS ALWAYS PRINTED:
//   path  items N  outside M  margins L/T/R/B
// `margins` are the four distances from the registry's extent (plus `pad`) to the
// canvas edge; a negative one is ink outside the canvas. A figure the engine
// refuses to draw (geometry-time error, core 8) has no drawing to measure: it is
// listed as `refused`, which is the correct state of that file, and is not counted.
// A multi-section document is one figure: items and outside are summed over its
// sections, margins are the smallest of any section.
//
// It ALSO compares occ.extent() — the scene's own marks only — with the scene's
// metadata (`sceneMeta.W`, `sceneMeta.Hh`). Both are derived from
// that registry (W = ceil(extent.x1), Hh = ceil(extent.y1) - (y0 + 20)),
// so a difference larger than the ceiling's rounding is a regression; each one is
// printed as a finding, with a summary.
//
// Usage:
//   node tools/ink-check.js [--strict] [--quiet] [<file.fd | dir> ...]
//     default paths: examples/  figures/  (recursive, from the project root)
//     --strict   exit 1 if any item lies outside the canvas (package.json: gate:ink)
//     --quiet    only the per-figure lines and the totals (no item detail, no
//                extent findings)
// Exit codes: 0 · 1 under --strict with any item outside · 2 tool error.
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ENGINE = [process.env.FIGDOWN_HTML, path.join(__dirname, '..', 'editor', 'figdown.html')]
  .filter(Boolean).find(p => fs.existsSync(p));

const EPS = 1e-6;          // a mark exactly on the edge is inside
const EXT_EPS = 0.01;      // extent differences below this are rounding
// Kinds only `render()` itself registers, after the scene's own items: the scene
// registry is the prefix of `occ.items` before the first of these.
const POST_KINDS = new Set(['title', 'block', 'legend', 'noteBlock']);

function loadEngine() {
  if (!ENGINE) throw new Error('figdown.html not found (set FIGDOWN_HTML)');
  const h = fs.readFileSync(ENGINE, 'utf8');
  const start = h.indexOf('const SHAPES'), end = h.indexOf('// 3. UI');
  if (start < 0 || end < 0) throw new Error('cannot locate engine boundaries in ' + ENGINE);
  // eslint-disable-next-line no-new-func
  return new Function(h.slice(start, end) + '\nreturn {parse, render, FIGDOWN_VERSION};')();
}

function collect(a, acc) {
  const st = fs.statSync(a);
  if (!st.isDirectory()) { acc.push(a); return acc; }
  for (const name of fs.readdirSync(a).sort()) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = path.join(a, name);
    let s;
    try { s = fs.statSync(p); } catch (e) { continue; }   // dangling editor lock files
    if (s.isDirectory()) collect(p, acc);
    else if (name.endsWith('.fd')) acc.push(p);
  }
  return acc;
}

const r1 = v => String(Math.round(v * 10) / 10);
const rel = p => path.relative(ROOT, path.resolve(p)).split(path.sep).join('/');
const label = it => it.kind + (it.id !== undefined ? ' ' + it.id : (it.owner ? ' ' + it.owner : ''));

// How far a box reaches past each canvas edge, as the text the spec's example uses.
function overshoot(b, pad, w, h) {
  const out = [];
  const x0 = b.x + pad.x, y0 = b.y + pad.y, x1 = x0 + b.w, y1 = y0 + b.h;
  if (x0 < -EPS)    out.push('x0 = ' + r1(x0) + '   ' + r1(-x0) + ' px left of the canvas');
  if (y0 < -EPS)    out.push('y0 = ' + r1(y0) + '   ' + r1(-y0) + ' px above the canvas');
  if (x1 > w + EPS) out.push('x1 = ' + r1(x1) + '   ' + r1(x1 - w) + ' px right of the canvas');
  if (y1 > h + EPS) out.push('y1 = ' + r1(y1) + '   ' + r1(y1 - h) + ' px below the canvas');
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict'), quiet = args.includes('--quiet');
  const paths = args.filter(a => !a.startsWith('--'));
  if (!paths.length) paths.push(path.join(ROOT, 'examples'), path.join(ROOT, 'figures'));
  const engine = loadEngine();
  console.log('ink-check  engine ' + engine.FIGDOWN_VERSION + '  (' + (strict ? 'strict' : 'report only') + '; --strict exits 1 on any item outside the canvas)');

  const files = [];
  for (const a of paths) files.push(...collect(a, []));
  let nFig = 0, nItems = 0, nOut = 0, nOutFig = 0;
  const refused = [], unreadable = [], findings = [];
  const detail = [];          // lines printed under their figure

  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    let parsed;
    try { parsed = engine.parse(src); } catch (e) { unreadable.push(rel(f) + '  parse threw: ' + e.message); continue; }
    const errs = parsed.errs || parsed.errors || [];
    const docs = parsed.docs && parsed.docs.length ? parsed.docs : (parsed.doc ? [parsed.doc] : []);
    if (errs.length || !docs.length) { unreadable.push(rel(f) + '  does not parse'); continue; }
    let rs;
    try { rs = docs.map(d => engine.render(d, {})); } catch (e) { unreadable.push(rel(f) + '  render threw: ' + e.message); continue; }
    if (rs.some(r => r.errs && r.errs.length)) { refused.push(rel(f)); continue; }

    let items = 0, outside = 0;
    let m = [Infinity, Infinity, Infinity, Infinity];
    const lines = [];
    rs.forEach((r, si) => {
      const occ = r.occ, tag = rs.length > 1 ? ' [section ' + (si + 1) + ']' : '';
      if (!occ) { unreadable.push(rel(f) + '  render() returned no occ'); return; }
      for (const b of occ.boxes()) {
        items++;
        if (![b.x, b.y, b.w, b.h].every(Number.isFinite)) { outside++; lines.push('    ' + label(b) + '   not a finite box' + tag); continue; }
        const o = overshoot(b, r.pad, r.w, r.h);
        if (o.length) { outside++; lines.push('    ' + label(b) + '   ' + o.join('; ') + tag); }
      }
      const e = occ.extent();
      if (e) {
        m = [Math.min(m[0], e.x0 + r.pad.x), Math.min(m[1], e.y0 + r.pad.y),
             Math.min(m[2], r.w - (e.x1 + r.pad.x)), Math.min(m[3], r.h - (e.y1 + r.pad.y))];
      }
      // the scene's own extent against the scene's own bookkeeping
      if (r.sceneMeta) {
        const y0 = 0;                                    // render options {}: the title is not drawn, the scene starts at 0
        const scene = [];
        for (const it of occ.items) { if (POST_KINDS.has(it.kind)) break; scene.push(it); }
        const sc = Object.assign({}, occ, { items: scene });
        const se = sc.extent();
        if (se) {
          const dW = r.sceneMeta.W - se.x1;
          const dH = r.sceneMeta.Hh - (se.y1 - (y0 + 20));
          findings.push({ f: rel(f) + tag, dW, dH, W: r.sceneMeta.W, Hh: r.sceneMeta.Hh, x1: se.x1, y1: se.y1 });
        }
      }
    });
    nFig++; nItems += items; nOut += outside; if (outside) nOutFig++;
    const mt = m.map(v => v === Infinity ? '-' : r1(v)).join('/');
    console.log(rel(f) + '  items ' + items + '  outside ' + outside + '  margins ' + mt);
    if (!quiet) for (const l of lines) console.log(l);
  }

  for (const r of refused) console.log('refused  ' + r + '  (the engine will not draw it; nothing to measure)');
  for (const u of unreadable) console.log('UNREADABLE  ' + u);

  if (!quiet) {
    // Extent findings: slack the scene carries on purpose (the +4 of its `max`
    // statements) shows as a constant; anything else is a difference to explain.
    const diff = findings.filter(x => Math.abs(x.dW) > EXT_EPS || Math.abs(x.dH) > EXT_EPS);
    console.log('');
    console.log('extent findings: occ.extent() of the scene against sceneMeta.W / sceneMeta.Hh');
    console.log('  (dW = W - extent.x1, dH = Hh - (extent.y1 - (y0 + 20)); both are the ceiling\'s rounding, below 1)');
    for (const x of diff) console.log('  ' + x.f + '   dW ' + r1(x.dW) + '   dH ' + r1(x.dH));
    const small = diff.filter(x => Math.abs(x.dW) <= 1 && Math.abs(x.dH) <= 1).length;
    console.log('  scenes compared: ' + findings.length + '   differing: ' + diff.length + '   equal: ' + (findings.length - diff.length)
      + '   (within 1 px, i.e. a half stroke: ' + small + '; larger: ' + (diff.length - small) + ')');
  }
  console.log('');
  console.log('figures: ' + nFig + '   items: ' + nItems + '   outside the canvas: ' + nOut + ' in ' + nOutFig + ' figures'
    + '   refused: ' + refused.length + (unreadable.length ? '   unreadable: ' + unreadable.length : ''));
  if (unreadable.length) process.exit(2);
  if (strict && nOut) process.exit(1);
}

try { main(); } catch (e) { console.error('ink-check: ' + e.message); process.exit(2); }
