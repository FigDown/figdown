#!/usr/bin/env node
// FigDown sidecar generator: X.fd -> X.svg
// Deterministic: same source -> same SVG, bit-level. The artifact embeds
// its own source and a SHA-256 of it (spec core §7).
// The engine is never forked: parser+renderer are extracted from the editor
// single file at build time (the "regenerate, don't fork" rule).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// The engine file is looked up in order: $FIGDOWN_HTML, a co-located
// copy (the agent-skill bundle layout), then ../editor/figdown.html (the
// repository layout).
const ENGINE = [
  process.env.FIGDOWN_HTML,
  path.join(__dirname, 'figdown.html'),
  path.join(__dirname, '..', 'editor', 'figdown.html'),
].filter(Boolean).find(p => fs.existsSync(p));

function loadEngine() {
  if (!ENGINE) throw new Error('figdown.html not found (set FIGDOWN_HTML or keep it next to this script)');
  const h = fs.readFileSync(ENGINE, 'utf8');
  const start = h.indexOf('const SHAPES');
  const end = h.indexOf('// 3. UI');
  if (start < 0 || end < 0) throw new Error('cannot locate engine in ' + ENGINE);
  const factory = new Function(h.slice(start, end) +
    '\nreturn {parse, render, stackSectionSvgs, a11yApply, renderOptionsAttr, FIGDOWN_VERSION};');
  return factory();
}

// REPEATED DIAGNOSTICS, SHOWN ONCE. A retired or withdrawn spelling carries a
// long explanation (often 500-1400 characters), and a document written in the
// old syntax repeats the same text on every offending line. This is
// PRESENTATION only: the engine's messages are untouched. A message whose body
// (the text after `Line N: `) is longer than 80 characters and identical to an
// earlier one is shown as `Line N: same as line M`; shorter bodies are cheaper
// than the reference and stay whole.
function collapseRepeats(errors) {
  const first = new Map();
  return errors.map(e => {
    const m = /^Line (\d+): ([\s\S]*)$/.exec(e);
    if (!m || m[2].length <= 80) return e;
    if (first.has(m[2])) return 'Line ' + m[1] + ': same as line ' + first.get(m[2]);
    first.set(m[2], m[1]);
    return e;
  });
}
const BODY_PX = 13;   // node label size the engine draws (FONT in the engine)
let lastRefused = false;   // the last failure was a geometry-time refusal, not a parse error
function buildOne(engine, fdPath, checkOnly, opts = RENDER_OPTS) {
  lastRefused = false;
  const src = fs.readFileSync(fdPath, 'utf8');
  const parsed = engine.parse(src);
  const errs = parsed.errs || parsed.errors || [];
  const docs = parsed.docs && parsed.docs.length ? parsed.docs : (parsed.doc ? [parsed.doc] : []);
  if (errs.length) {
    console.error(fdPath + ':');
    for (const e of collapseRepeats(errs)) console.error('  ' + e);
    return false;
  }
  // GEOMETRY-TIME DIAGNOSTICS gate the artifact exactly as parse errors do.
  // `parse` cannot see a coordinate, so a figure whose SOURCE is impeccable can
  // still draw a false statement — a `group` band is the bounding box of its
  // members, and a non-member sitting inside it tells the reader it is one.
  // The engine reports those from `render`; writing the `.svg` anyway would
  // publish the picture the engine has just said is wrong, which is the whole
  // failure this gate exists to stop.
  const rendered = docs.map(d => engine.render(d, opts));
  const gerrs = rendered.reduce((a, r) => a.concat(r.errs || []), []);
  if (gerrs.length) {
    console.error(fdPath + ':');
    for (const e of collapseRepeats(gerrs)) console.error('  ' + e);
    lastRefused = true;
    return false;
  }
  // WARNINGS never gate. They say the figure is drawn but something in it is
  // probably not what the author meant (boxes on top of each other); the
  // artifact is written either way.
  const gwarns = rendered.reduce((a, r) => a.concat(r.warns || []), []);
  if (gwarns.length) {
    console.error(fdPath + ':');
    for (const w of gwarns) console.error('  warning: ' + w);
  }
  let svg = docs.length > 1
    ? engine.stackSectionSvgs(rendered)
    : rendered[0].svg;
  // THE ACCESSIBILITY PROFILE (spec/figdown-a11y.md). Opt-in, and applied to
  // the FINISHED root rather than inside a per-section render: an artifact
  // has ONE root, ONE name, and that name is the FIRST section's `title`.
  // Nothing here runs when the option is off, which is what keeps every
  // artifact rendered before the option existed byte-identical — core §7
  // makes an artifact a pure function of (source, recorded options).
  if (opts.a11y === true) svg = engine.a11yApply(svg, docs[0]);
  // CRLF is embedded and hashed as LF (core §15.4): every XML
  // reader returns LF there, and CRLF and LF spell the same document (§1).
  const emb = src.replace(/\r\n/g, '\n');
  const hash = crypto.createHash('sha256').update(emb, 'utf8').digest('hex');
  // The artifact records three things (spec core §7): the SHA-256 OF THE
  // SOURCE, the ENGINE VERSION that rendered it, and any non-default render
  // option — so a third-party rebuild (same source + same engine version +
  // same recorded options) stays bit-identical, and a diff between two
  // renderings of one source has somewhere to point.
  const optAttr = engine.renderOptionsAttr(opts);
  const meta = '<metadata id="figdown-source" data-sha256="' + hash + '"'
    + ' data-engine-version="' + engine.FIGDOWN_VERSION + '"' + optAttr + '><![CDATA[\n'
    + emb.replace(/]]>/g, ']]]]><![CDATA[>') + '\n]]></metadata>';
  const artifact = svg.replace(/<\/svg>$/, () => meta + '</svg>');
  const out = fdPath.replace(/\.fd$/, '') + '.svg';
  if (checkOnly) return { artifact, out, hash, svg };
  fs.writeFileSync(out, artifact);
  console.log('OK  ' + out);
  return true;
}

// --check: write NOTHING; say, per .fd, whether its paired .svg is what this
// engine would write now. Verdicts, worst first:
//   error         the .fd does not build (the errors are printed above)
//   missing       there is no paired .svg
//   STALE         the .svg records another source hash than the .fd has now
//   would-change  hash and engine agree, or the engine is older, and a rebuild
//                 would differ by more than the engine-version attribute; the
//                 old and new canvas sizes are printed
//   engine-lag    the .svg records an older engine, and a rebuild differs from
//                 it in that attribute only (harmless; exit code stays 0)
//   refused       the engine will not draw it (geometry-time error) and there is
//                 no .svg, which is the correct state
//   ok            a rebuild is byte-identical
// Without --with-title and --with-a11y, each figure is rendered with the render
// options its .svg records; with either flag, the command line applies to all.
// Paths that hold no .fd at all exit 2 instead of reporting a clean check.

// The options recorded in an artifact, as render() takes them. No recorded
// option is `{}`, a value in its own right. An unknown word is `{ unknown }`.
function recordedOptions(svg) {
  const meta = /<metadata id="figdown-source"([^>]*)>/.exec(svg);
  const rec = meta && /\bdata-render-options="([^"]*)"/.exec(meta[1]);
  const opts = {};
  for (const w of rec ? rec[1].split(' ').filter(Boolean) : []) {
    if (w === 'with-title') opts.title = true;
    else if (w === 'with-a11y') opts.a11y = true;
    else return { unknown: w };
  }
  return opts;
}

function checkOne(engine, fdPath) {
  const out = fdPath.replace(/\.fd$/, '') + '.svg';
  const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
  const error = () => { console.log('error         ' + fdPath); return 'error'; };
  let opts = RENDER_OPTS;
  if (old !== null && !Object.keys(RENDER_OPTS).length) {
    opts = recordedOptions(old);
    if (opts.unknown !== undefined) {
      console.error(fdPath + ':\n  unknown recorded render option "' + opts.unknown + '"');
      return error();
    }
  }
  const r = buildOne(engine, fdPath, true, opts);
  if (r === false) {
    // A figure the engine refuses to draw (core 8) correctly has NO .svg; one
    // that has an .svg on disk is a picture the engine now calls false.
    if (lastRefused && old === null) { console.log('refused       ' + fdPath + '  (no .svg, as it should be)'); return 'refused'; }
    if (lastRefused) { console.log('REFUSED-ARTIFACT ' + out + '  (the engine refuses this figure; delete the .svg)'); return 'error'; }
    return error();
  }
  if (old === null) { console.log('missing       ' + r.out); return 'missing'; }
  const h = /data-sha256="([0-9a-f]{64})"/.exec(old);
  const v = /data-engine-version="([^"]*)"/.exec(old);
  if (!h || h[1] !== r.hash) { console.log('STALE         ' + r.out + '  (the .fd changed after this .svg was built)'); return 'STALE'; }
  if (old === r.artifact) { console.log('ok            ' + r.out); return 'ok'; }
  const lag = v && v[1] !== engine.FIGDOWN_VERSION;
  const same = lag && old.replace('data-engine-version="' + v[1] + '"', 'data-engine-version="' + engine.FIGDOWN_VERSION + '"') === r.artifact;
  if (same) { console.log('engine-lag    ' + r.out + '  (' + v[1] + ' -> ' + engine.FIGDOWN_VERSION + ', version attribute only)'); return 'engine-lag'; }
  const vb = t => { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(t); return m ? m[1] + 'x' + m[2] : '?'; };
  console.log('would-change  ' + r.out + '  (canvas ' + vb(old) + ' -> ' + vb(r.artifact)
    + (lag ? '; engine ' + v[1] + ' -> ' + engine.FIGDOWN_VERSION : '') + ')');
  return 'would-change';
}

const argv = process.argv.slice(2);
const RENDER_OPTS = {};
let VERSION = false;   // --version: print the engine version and stop
let CHECK = false;
let MODEL = false;   // --model: print the parsed semantic model as JSON
let PT = null;   // --report-pt: { w, h, fail, warn } in points

const args = argv.filter(a => {
  if (a === '--version') { VERSION = true; return false; }
  if (a === '--check') { CHECK = true; return false; }
  if (a === '--model') { MODEL = true; return false; }
  // --report-pt[=WxH]: how big the body text is once the figure is scaled to
  // fit a box of W x H points (default 660x340: a 16:9 slide's content area).
  // Read-only. --pt-min / --pt-warn set the two thresholds (14 and 18).
  let m;
  if ((m = /^--report-pt(?:=(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?))?$/.exec(a))) {
    PT = PT || { w: 660, h: 340, fail: 14, warn: 18 };
    if (m[1]) { PT.w = +m[1]; PT.h = +m[2]; }
    return false;
  }
  if ((m = /^--pt-(min|warn)=(\d+(?:\.\d+)?)$/.exec(a))) {
    PT = PT || { w: 660, h: 340, fail: 14, warn: 18 };
    PT[m[1] === 'min' ? 'fail' : 'warn'] = +m[2];
    return false;
  }
  if (a === '--with-title') { RENDER_OPTS.title = true; return false; }
  if (a === '--no-title') { return false; }  // already the default; accepted so old command lines keep working
  // The accessibility profile's emission route: a role on the root, the
  // non-visual title as its first child, and a state-flagged derived <desc>.
  // Orthogonal to --with-title: one decides ink, the other the accessible
  // name, and a figure rendered with both does not get two names.
  if (a === '--with-a11y') { RENDER_OPTS.a11y = true; return false; }
  return true;
});
const USAGE = 'usage: node tools/build-svg.js [--version | --check | --model | --report-pt[=WxH] [--pt-min=N] [--pt-warn=N]] [--with-title] [--with-a11y] <file.fd | dir> ...';
if (args.some(a => a === '--help' || a === '-h')) { console.log(USAGE); process.exit(0); }
if (VERSION) { console.log(loadEngine().FIGDOWN_VERSION); process.exit(0); }
const badOpt = args.find(a => a.startsWith('-'));
if (badOpt) { console.error('build-svg: unknown option ' + badOpt + '\n' + USAGE); process.exit(2); }
if (!args.length) {
  console.error(USAGE);
  process.exit(2);
}
const missing = args.find(a => !fs.existsSync(a));
if (missing) { console.error('build-svg: no such file or directory: ' + missing); process.exit(2); }
// RECURSIVE. "A gate that does not recurse is a gate that lies" was written
// for the read-only CHECKS, which read only the top level of a directory.
// The GENERATOR had the same defect and was missed:
// handed `examples/ figures/` it rebuilt 28 of the 66 artifacts and reported
// success on all 28, so a version bump left 38 artifacts recording an engine
// that no longer existed. `artifact-check.js` (which does recurse) caught it,
// which is the division of labour working — but the generator lying is how the
// stale artifacts got there in the first place, twice (§3.1(b)).
function collect(a, acc) {
  const st = fs.statSync(a);
  if (!st.isDirectory()) { acc.push(a); return acc; }
  for (const name of fs.readdirSync(a).sort()) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = path.join(a, name);
    // A dangling symlink (an editor lock file such as `.#a.fd`) has no stat:
    // it is not a document, so it is skipped rather than aborting the walk.
    let st;
    try { st = fs.statSync(p); } catch (e) { continue; }
    if (st.isDirectory()) collect(p, acc);
    else if (name.endsWith('.fd')) acc.push(p);
  }
  return acc;
}

const engine = loadEngine();
if (MODEL) {
  // READ-ONLY. The parsed semantic model (spec 12) of each .fd, or of the source
  // embedded in a FigDown .svg, as JSON on stdout: the figure's meaning, which
  // the picture is not. One file prints the array of its sections; several print
  // an object keyed by path. Same structure as the MCP tool `figdown_read`.
  // Diagnostics go to stderr and exit 1; a stale or older-engine .svg is a note.
  const META_RE = /<metadata id="figdown-source"([^>]*)><!\[CDATA\[\n?([\s\S]*?)\n?\]\]><\/metadata>/;
  const files = [];
  for (const a of args) {
    if (fs.statSync(a).isDirectory()) files.push(...collect(a, []));
    else files.push(a);
  }
  const out = {};
  let failed = 0;
  for (const f of files) {
    let src = fs.readFileSync(f, 'utf8');
    if (/\.svg$/.test(f)) {
      const m = META_RE.exec(src);
      if (!m) { console.error(f + ': an SVG with no figdown-source metadata; it was not produced by FigDown'); failed++; continue; }
      const v = /data-engine-version="([^"]*)"/.exec(m[1]);
      if (v && v[1] !== engine.FIGDOWN_VERSION) console.error('note: ' + f + ' was built by engine ' + v[1] + ', this is ' + engine.FIGDOWN_VERSION);
      src = m[2].replace(/]]]]><!\[CDATA\[>/g, ']]>');
    }
    const p = engine.parse(src);
    const errs = p.errs || p.errors || [];
    if (errs.length) { console.error(f + ':'); for (const e of collapseRepeats(errs)) console.error('  ' + e); failed++; continue; }
    out[f] = p.docs && p.docs.length ? p.docs : (p.doc ? [p.doc] : []);
  }
  const keys = Object.keys(out);
  if (keys.length) console.log(JSON.stringify(files.length === 1 ? out[keys[0]] : out, null, 1));
  process.exit(failed ? 1 : 0);
}
if (PT) {
  // READ-ONLY. Body text in points when each figure is scaled to fit the box
  // (up as well as down, as a slide builder does).
  // Exit 1 when any figure is under --pt-min; a figure under --pt-warn only
  // prints WARN. The remedy is a smaller figure (fewer nodes), not a font
  // option: the engine has no size profile.
  let bad = 0, warn = 0, tot = 0;
  for (const a of args) for (const f of collect(a, [])) {
    const r = buildOne(engine, f, true);
    if (r === false) {
      if (lastRefused) { console.log('refused       ' + f + '  (the engine will not draw it)'); continue; }
      bad++; tot++; continue;
    }
    const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(r.svg);
    if (!m) { console.log('?             ' + f + '  (no viewBox)'); continue; }
    const k = Math.min(PT.w / +m[1], PT.h / +m[2]), pt = BODY_PX * k;
    const tag = pt < PT.fail ? 'FAIL' : pt < PT.warn ? 'WARN' : 'ok  ';
    if (tag === 'FAIL') bad++; else if (tag === 'WARN') warn++;
    tot++;
    console.log(tag + '  ' + pt.toFixed(1).padStart(5) + ' pt  ' + m[1] + 'x' + m[2] + '  ' + f);
  }
  console.log('report-pt ' + PT.w + 'x' + PT.h + ' pt: ' + tot + ' figure(s), ' + bad + ' under ' + PT.fail + ' pt, ' + warn + ' more under ' + PT.warn + ' pt');
  process.exit(bad ? 1 : 0);
}
if (CHECK) {
  // READ-ONLY. Exit 1 on error, missing, STALE or would-change; 0 when every
  // figure is ok or differs only in the engine-version attribute.
  const n = Object.create(null);
  const files = [];
  for (const a of args) collect(a, files);
  if (!files.length) {
    console.error('build-svg --check: no .fd under ' + args.join(' ') + ' — refusing to report a clean check');
    process.exit(2);
  }
  for (const f of files) { const v = checkOne(engine, f); n[v] = (n[v] || 0) + 1; }
  const parts = ['ok', 'engine-lag', 'refused', 'would-change', 'STALE', 'missing', 'error'].filter(k => n[k]).map(k => n[k] + ' ' + k);
  console.log('checked ' + Object.values(n).reduce((a, b) => a + b, 0) + ' figure(s): ' + parts.join(', '));
  process.exit(['would-change', 'STALE', 'missing', 'error'].some(k => n[k]) ? 1 : 0);
}
let built = 0;
let failed = 0;
for (const a of args) {
  for (const f of collect(a, [])) { if (buildOne(engine, f)) built++; else failed++; }
}
// State the count. §3.1(d): coverage is verified as a number, not assumed —
// compare against `find <dir> -name '*.fd' | wc -l`.
// `built` counts artifacts WRITTEN, never files attempted: a file whose source
// does not parse writes nothing, and counting it as built made the summary line
// contradict the errors printed above it and the exit code below it — in CI
// logs, and in the write->validate->fix loop this message exists to serve.
// A failure is therefore reported as its own number, and the two together are
// the file count to compare against.
console.log('built ' + built + ' artifact(s) from ' + args.length + ' path argument(s)'
  + (failed ? '  —  ' + failed + ' of ' + (built + failed) + ' .fd file(s) FAILED and wrote nothing' : ''));
process.exit(failed ? 1 : 0);
