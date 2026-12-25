#!/usr/bin/env node
// strike-check.js — the strike test: the set of outlined labels that a line crosses, that straddle a box border or that overlap another label, compared per figure.
//
//   node tools/strike-check.js [--strict] [--verbose] [paths...]   against the baseline
//   node tools/strike-check.js --from REV [--to REV] [paths...]    two revisions
//   node tools/strike-check.js --write-baseline [paths...]
//   node tools/strike-check.js --list [paths...]                   every finding, no comparison
//
//   --strict   against the baseline, exit 1 on any NEW or GONE finding (the gate form)
//   --verbose  accepted; it adds no output
//   --from     the "before" revision; --to defaults to the working tree
//   paths      roots or .svg files, relative to the repository root (default: examples figures)
//
// It reads built .svg files and measures every label, on both sides of a
// comparison, with the textW of the engine in the working tree. A finding is a
// kind and a label text (plus the box id for a border), not a position:
//   line          an edge segment meets the label box (curves are sampled)
//   node-border   the label box overlaps a node rectangle without lying inside it
//   group-border  the same for a group rectangle
//   label-label   two label boxes overlap
// The label box assumes rows 1.3 em apart. This definition is not the lint's
// `struck` axis, and neither is edited to match the other.
//
// Exit: 0 done · 1 NEW or GONE under --strict · 2 usage, tool error or no .svg.

'use strict';

const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { engineText } = require('./lib/text-model.js');

const ROOT = path.resolve(__dirname, '..');
const BASELINE = 'tools/strike-baseline.json';
const DEFAULT_ROOTS = ['examples', 'figures'];
const KINDS = ['line', 'node-border', 'group-border', 'label-label'];
const USAGE = 'usage: node tools/strike-check.js [--strict] [--verbose] [paths...]\n' +
  '       node tools/strike-check.js --from REV [--to REV] [paths...]\n' +
  '       node tools/strike-check.js --write-baseline [paths...]\n' +
  '       node tools/strike-check.js --list [paths...]';

class ToolError extends Error {}

// ── records ──────────────────────────────────────────────────────────────────

const NUM = '-?\\d+(?:\\.\\d+)?';
const ENTITY = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };

// One pass, so that a decoded "&" never starts a second reference.
function unescape(s) {
  return s.replace(/&(?:(lt|gt|quot|apos|amp)|#(\d+)|#x([0-9a-fA-F]+));/g, (m, name, dec, hex) => {
    if (name) return ENTITY[name];
    const code = dec ? Number(dec) : parseInt(hex, 16);
    return code <= 0x10FFFF ? String.fromCodePoint(code) : m;
  });
}

function labelsOf(svg) {
  const { textW } = engineText();
  const labels = [];
  let skipped = 0;
  for (const m of svg.matchAll(/<text ([^>]*stroke-linejoin="round"[^>]*)>([\s\S]*?)<\/text>/g)) {
    const attr = name => {
      const a = new RegExp('(?<![\\w-])' + name + '="([^"]*)"').exec(m[1]);
      return a ? a[1] : null;
    };
    const x = Number(attr('x')), y = Number(attr('y')), fs_ = Number(attr('font-size') || NaN);
    if (!Number.isFinite(fs_)) { skipped++; continue; }
    const anchor = attr('text-anchor') || 'start';
    const weight = attr('font-weight');
    const bold = weight === '600' || weight === 'bold';
    let lines = [...m[2].matchAll(/<tspan[^>]*>([\s\S]*?)<\/tspan>/g)].map(t => t[1]);
    if (!lines.length) lines = [m[2]];
    lines = lines.map(l => unescape(l.replace(/<[^>]+>/g, '')));
    const w = Math.max(...lines.map(l => textW(l, fs_, bold)));
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const top = y - 0.72 * fs_;
    const bot = y + (lines.length - 1) * fs_ * 1.3 + 0.212 * fs_;
    labels.push({ text: lines[0], x0: left + 0.5, y0: top + 0.5, x1: left + w - 0.5, y1: bot - 0.5 });
  }
  return { labels, skipped };
}

function segmentsOf(tag) {
  const out = [];
  const d = / d="([^"]*)"/.exec(tag);
  if (!d) {
    const v = ['x1', 'y1', 'x2', 'y2'].map(n => new RegExp(' ' + n + '="(' + NUM + ')"').exec(tag));
    if (v.every(Boolean)) out.push([[+v[0][1], +v[1][1]], [+v[2][1], +v[3][1]]]);
    return out;
  }
  const toks = d[1].match(new RegExp('[MLQ]|' + NUM, 'g')) || [];
  let i = 0, cur = null, cmd = null;
  const point = () => [Number(toks[i++]), Number(toks[i++])];
  while (i < toks.length) {
    if (toks[i] === 'M' || toks[i] === 'L' || toks[i] === 'Q') { cmd = toks[i++]; continue; }
    if (cmd === 'M' || cmd === 'L') {
      const p = point();
      if (cmd === 'L' && cur) out.push([cur, p]);
      cur = p;
    } else if (cmd === 'Q') {
      const c = point(), p = point();
      if (cur) {
        let prev = cur;
        for (let k = 1; k <= 6; k++) {
          const t = k / 6;
          const q = [0, 1].map(a => (1 - t) ** 2 * cur[a] + 2 * (1 - t) * t * c[a] + t * t * p[a]);
          out.push([prev, q]);
          prev = q;
        }
      }
      cur = p;
    } else i++;                                 // a number before any command
  }
  return out;
}

// Liang-Barsky with a closed test: touching the box boundary counts.
function meets(p, q, b) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  let t0 = 0, t1 = 1;
  for (const [pp, qq] of [[-dx, p[0] - b.x0], [dx, b.x1 - p[0]], [-dy, p[1] - b.y0], [dy, b.y1 - p[1]]]) {
    if (pp === 0) { if (qq < 0) return false; continue; }
    const r = qq / pp;
    if (pp < 0) { if (r > t1) return false; t0 = Math.max(t0, r); }
    else { if (r < t0) return false; t1 = Math.min(t1, r); }
  }
  return t0 <= t1;
}

const overlaps = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0 &&
  Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0;

function boxesOf(svg) {
  const re = /<g data-(node|group)="([^"]*)"[^>]*>\s*<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g;
  return [...svg.matchAll(re)].map(m => ({
    kind: m[1], id: m[2], x0: +m[3], y0: +m[4], x1: +m[3] + +m[5], y1: +m[4] + +m[6],
  }));
}

// ── findings ─────────────────────────────────────────────────────────────────

function examine(svgText) {
  const svg = svgText.replace(/<metadata[\s\S]*?<\/metadata>/g, '');
  const segments = [];
  for (const m of svg.matchAll(/<(?:path|line|polyline)\b[^>]*data-edge="[^"]*"[^>]*>/g)) {
    segments.push(...segmentsOf(m[0]));
  }
  const { labels, skipped } = labelsOf(svg);
  const boxes = boxesOf(svg);
  const keys = new Set();
  labels.forEach((b, i) => {
    if (segments.some(([p, q]) => meets(p, q, b))) keys.add('line|' + b.text);
    for (const r of boxes) {
      const inside = b.x0 >= r.x0 && b.x1 <= r.x1 && b.y0 >= r.y0 && b.y1 <= r.y1;
      if (overlaps(b, r) && !inside) keys.add(r.kind + '-border|' + b.text + ' #' + r.id);
    }
    for (let j = i + 1; j < labels.length; j++) {
      if (overlaps(b, labels[j])) keys.add('label-label|' + b.text + ' / ' + labels[j].text);
    }
  });
  return { keys, labels: labels.length, skipped };
}

const findingsOf = svgText => examine(svgText).keys;

// ── reading ──────────────────────────────────────────────────────────────────

const git = args => cp.execFileSync('git', ['-C', ROOT, ...args],
  { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

const slashed = p => p.split(path.sep).join('/');
const relative = p => slashed(path.relative(ROOT, path.resolve(ROOT, p)));
const under = (file, roots) => roots.some(r => r === '' || file === r || file.startsWith(r + '/'));

// The .svg files under the roots; rev null is the working tree.
function listAt(rev, roots) {
  if (rev === null) {
    const out = new Set();
    const walk = p => {
      if (!fs.existsSync(p)) return;
      if (fs.statSync(p).isDirectory()) {
        for (const name of fs.readdirSync(p)) walk(path.join(p, name));
      } else if (p.endsWith('.svg')) out.add(relative(p));
    };
    roots.forEach(r => walk(path.resolve(ROOT, r)));
    return [...out].sort();
  }
  let txt;
  try { txt = git(['ls-tree', '-r', '-z', '--name-only', rev, '--', ...roots.map(r => r || '.')]); }
  catch (e) {
    throw new ToolError('cannot read revision ' + rev + ': ' + String(e.stderr || e.message).trim());
  }
  return txt.split('\0').filter(f => f.endsWith('.svg')).sort();
}

function readAt(rev, file) {
  if (rev === null) return fs.readFileSync(path.resolve(ROOT, file), 'utf8');
  try { return git(['show', rev + ':' + file]); }
  catch (e) { throw new ToolError('cannot read ' + file + ' at ' + rev); }
}

function surveyAt(rev, roots) {
  const files = listAt(rev, roots);
  if (!files.length) throw new ToolError('no .svg found: refusing to report a clean strike test of nothing');
  const survey = { figures: new Map(), count: files.length, labels: 0, skipped: 0 };
  for (const file of files) {
    const r = examine(readAt(rev, file));
    survey.labels += r.labels;
    survey.skipped += r.skipped;
    if (r.keys.size) survey.figures.set(file, [...r.keys].sort());
  }
  return survey;
}

// The baseline's figures under the roots of this run.
function readBaseline(roots) {
  let data;
  try { data = JSON.parse(fs.readFileSync(path.join(ROOT, BASELINE), 'utf8')); }
  catch (e) { throw new ToolError('cannot read ' + BASELINE + ' (' + (e.code || 'not JSON') + ')'); }
  if (!data || data.tool !== 'strike-check' || !data.figures) {
    throw new ToolError(BASELINE + ' is not a strike-check baseline');
  }
  return new Map(Object.entries(data.figures).filter(([file]) => under(file, roots)));
}

// ── reporting ────────────────────────────────────────────────────────────────

const total = figures => [...figures.values()].reduce((n, keys) => n + keys.length, 0);
const shown = key => key.replace('|', ' ');

// NEW and GONE lines, ordered by figure, then key.
function compare(before, after) {
  const lines = [];
  let added = 0, gone = 0;
  for (const file of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    const b = new Set(before.get(file) || []), a = new Set(after.get(file) || []);
    for (const key of [...new Set([...b, ...a])].sort()) {
      if (!b.has(key)) { added++; lines.push('NEW  ' + file + ' ' + shown(key)); }
      else if (!a.has(key)) { gone++; lines.push('GONE ' + file + ' ' + shown(key)); }
    }
  }
  return { lines, added, gone };
}

function summary(survey, note) {
  const all = [...survey.figures.values()].flat();
  console.log('strike-check  ' + survey.count + ' figure(s), ' + survey.labels + ' outlined label(s), ' +
    survey.skipped + ' skipped');
  console.log('  findings ' + all.length + ': ' +
    KINDS.map(k => k + ' ' + all.filter(key => key.startsWith(k + '|')).length).join(', ') +
    (note ? '  (' + note + ')' : ''));
}

// ── command line ─────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const o = { strict: false, verbose: false, list: false, write: false, from: null, to: null, roots: [] };
  const flags = { '--strict': 'strict', '--verbose': 'verbose', '--list': 'list', '--write-baseline': 'write' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (Object.prototype.hasOwnProperty.call(flags, a)) o[flags[a]] = true;
    else if (a === '--from' || a === '--to') {
      const v = argv[++i];
      if (!v || v.startsWith('-')) return null;
      o[a.slice(2)] = v;
    } else if (a.startsWith('-')) return null;
    else o.roots.push(relative(a));
  }
  if (o.to !== null && o.from === null) return null;
  if (o.write && (o.strict || o.from !== null)) return null;
  if ([o.write, o.list, o.from !== null].filter(Boolean).length > 1) return null;
  if (!o.roots.length) o.roots = DEFAULT_ROOTS;
  return o;
}

function main(argv) {
  const o = parseArgs(argv);
  if (!o) { console.error(USAGE); return 2; }

  if (o.from !== null) {
    const before = surveyAt(o.from, o.roots);
    const after = surveyAt(o.to, o.roots);
    const d = compare(before.figures, after.figures);
    d.lines.forEach(l => console.log(l));
    summary(after, 'from ' + o.from + ' ' + total(before.figures) + ': NEW ' + d.added + ', GONE ' + d.gone);
    return 0;
  }

  const survey = surveyAt(null, o.roots);
  if (o.list) {
    for (const [file, keys] of survey.figures) keys.forEach(k => console.log(file + ' ' + shown(k)));
    summary(survey);
    return 0;
  }
  if (o.write) {
    const body = {
      tool: 'strike-check', measure: 'engine textW', roots: o.roots,
      figures: Object.fromEntries(survey.figures),
    };
    fs.writeFileSync(path.join(ROOT, BASELINE), JSON.stringify(body, null, 2) + '\n');
    console.log('wrote ' + BASELINE + ': ' + total(survey.figures) + ' finding(s) in ' +
      survey.figures.size + ' figure(s)');
    summary(survey);
    return 0;
  }

  const baseline = readBaseline(o.roots);
  const d = compare(baseline, survey.figures);
  d.lines.forEach(l => console.log(l));
  summary(survey, 'baseline ' + total(baseline) + ': NEW ' + d.added + ', GONE ' + d.gone);
  return o.strict && d.lines.length ? 1 : 0;
}

module.exports = { findingsOf };

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error('strike-check: ' + (e instanceof ToolError ? e.message : e.stack));
    process.exitCode = 2;
  }
}
