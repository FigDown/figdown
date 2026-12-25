#!/usr/bin/env node
'use strict';
// fuzz-check.js — seeded generated and hostile documents never break the library's contract or size bounds (gate:fuzz).
//
//   node tools/fuzz-check.js [--strict] [--seed=N] [--count=N] [--deep]
//                            [--write-fixture] [--verbose]
//
// Document i of a run is made from seed S0 + i alone, so any document is
// regenerated with `--seed=<its seed> --count=1`. The default run is seeds 1
// to 300. `--deep` adds large recipes, runs 3000 documents and lists renders
// that take over 5 s of CPU; it is not part of `npm test`.
//
// The library under test is dist/figdown.js; FIGDOWN_DIST=<file> checks another.
// Every run replays tools/fuzz-fixtures/ first. The recipes, the properties and
// the fixture rules are listed in tools/README.md.
//
// Stdout depends only on the library, the seeds and the fixtures (the CPU times
// of --deep excepted). Progress and run time go to stderr.
//
// Exit: 0 clean (or no --strict) · 1 a failure under --strict, or a negative
// control that did not bite · 2 usage or tool error.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const FIXTURES = path.join(__dirname, 'fuzz-fixtures');
const DIST = path.resolve(process.env.FIGDOWN_DIST || path.join(ROOT, 'dist', 'figdown.js'));
const USAGE = 'usage: node tools/fuzz-check.js [--strict] [--seed=N] [--count=N] [--deep] [--write-fixture] [--verbose]';

const GATE_SEED = 1;
const GATE_COUNT = 300;
const DEEP_COUNT = 3000;
const DEEP_LARGE_P = 0.1;
// Comment lines of the long-preamble recipe. migrateText takes time quadratic
// in the number of consecutive comment lines, so the large size is --deep only.
const COMMENTS_GATE = 5000;
const COMMENTS_DEEP = 200000;
const SLOW_MS = 5000;
const FRESH_EVERY = 50;
const MIN_BUDGET = 300;
const VALIDITY_MIN = 80;
const VALIDITY_DOCS = 100;

class ToolError extends Error {}

const PROPS = {
  P1: 'parse does not throw',
  P2: 'render does not throw',
  P3: 'errors are "Line N:" with N in the source',
  P4: 'no drawing exactly when there is an error or no document',
  P5: 'determinism (artifact, render, fresh process)',
  P6: 'geometry attributes are finite',
  P7: 'Safe SVG profile',
  P8: 'text anchors inside the canvas',
  P9: 'canvas bound',
  P11: 'size bound',
  P12: 'migration keeps current text and is idempotent',
};

// ── the generator ────────────────────────────────────────────────────────────

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function draws(seed) {
  const rng = mulberry32(seed);
  const U = k => Math.floor(rng() * k);
  return { rng, U, pick: list => list[U(list.length)], p: x => rng() < x };
}

const NEWEST = '0.7';
const header = genre => 'figdown ' + NEWEST + ' ' + genre;

// Source form: what stands between the quotes of a label.
const LABELS = [
  '', 'A', 'Short',
  'This sentence is a label of exactly fifty-five characters',
  'x'.repeat(200),
  'two\\nlines',
  'a]]>b',
  '<script>alert(1)</script>',
  '&amp; & &lt;',
  'שלום',
  'é́́',
  '\u{1F600}\u{1F680}',
  '中文標籤',
  'url(http://x)',
  'javascript:x',
  'say \\"hi\\"',
  '#hash',
  'tab\there',
];
const PROTO = ['constructor', '__proto__', 'toString', 'valueOf', 'hasOwnProperty',
  'prototype', 'length', 'NaN', 'Infinity', 'undefined'];
const SHAPES = ['box', 'rounded', 'circle', 'ellipse', 'diamond', 'cylinder'];
const STYLES = ['solid', 'dashed', 'dotted'];
const STROKES = ['#dc2626', '#16a34a', '#2563eb'];
const FRAGMENTS = ['alt', 'opt', 'loop', 'par', 'strict', 'seq', 'critical', 'neg',
  'assert', 'ignore', 'consider', 'break'];

const quoted = s => '"' + s + '"';
const label = d => quoted(d.pick(LABELS));
const bracket = s => s.replace(/[\[\]\\"]/g, '');

function connector(op, text) {
  if (text === null) return op;
  if (op === '->') return '-[' + text + ']->';
  if (op === '<-') return '<-[' + text + ']-';
  if (op === '<->') return '<-[' + text + ']->';
  return '-[' + text + ']-';
}

function scene(d, large) {
  const genre = d.pick(['block', 'topology', 'flowchart', 'statechart']);
  const nodeKw = genre === 'statechart' ? 'state' : 'node';
  const edgeKw = genre === 'flowchart' ? 'flowline' : genre === 'statechart' ? 'transition' : 'edge';
  const ops = genre === 'topology' ? ['--', '->', '<-', '<->']
    : genre === 'block' ? ['->', '<-', '<->', '--'] : ['->', '<-', '<->'];
  const L = [header(genre)];
  if (d.p(0.5)) L.push('title ' + label(d));
  if (d.p(0.5)) L.push('flow ' + d.pick(['right', 'down', 'left', 'up']));
  const nClass = d.U(3);
  for (let c = 0; c < nClass; c++) {
    let l = 'class k' + c + ' ' + label(d) + ' stroke=' + d.pick(STROKES);
    if (d.p(0.5)) l += ' fill=#fef3c7';
    if (d.p(0.3)) l += ' weight=' + d.pick(['thin', 'thick']);
    L.push(l);
  }
  const nGroup = genre === 'block' || genre === 'topology' ? d.U(3) : 0;
  for (let g = 0; g < nGroup; g++) {
    let l = 'group g' + g + ' ' + label(d);
    if (d.p(0.3)) l += ' gap=' + d.U(40);
    L.push(l);
  }
  const big = d.p(large);
  const n = 1 + d.U(big ? 60 : 14);
  const ids = [];
  for (let i = 0; i < n; i++) {
    const id = 'n' + i;
    ids.push(id);
    let kw = nodeKw;
    if (genre === 'flowchart' && d.p(0.3)) kw = d.pick(['process', 'decision', 'terminator']);
    let l = kw + ' ' + id;
    if (d.p(0.8)) l += ' ' + label(d);
    if (d.p(0.4)) l += ' shape=' + d.pick(SHAPES);
    if (d.p(0.4) && nGroup) l += ' in=g' + d.U(nGroup);
    if (d.p(0.3) && nClass) l += ' class=k' + d.U(nClass);
    L.push(l);
  }
  if (genre !== 'statechart') {
    const nExt = d.U(3);
    for (let x = 0; x < nExt; x++) {
      L.push('external x' + x + ' ' + label(d));
      L.push(edgeKw + ' x' + x + ' -> ' + d.pick(ids));
    }
  }
  const nEdge = d.U(2 * n + 1);
  for (let e = 0; e < nEdge; e++) {
    let a = d.U(n), b = d.U(n);
    const self = d.p(0.1);
    if (self) b = a;
    const op = d.pick(ops);
    const text = d.p(0.4) ? bracket(d.pick(LABELS)) : null;
    const end = d.p(0.1) ? bracket(d.pick(LABELS)) : null;
    const style = d.p(0.2) ? d.pick(STYLES) : null;
    const cls = d.p(0.3) && nClass ? d.U(nClass) : null;
    const back = d.p(0.2);
    const long = d.p(0.1);
    if (long && !self && n >= 3) {
      const third = Math.floor(n / 3);
      a = d.U(third);
      b = n - third + d.U(third);
    }
    if (back && !self && a < b) { const t = a; a = b; b = t; }
    let l = edgeKw + ' ' + ids[a] + (end ? ' [' + end + ']' : '') + ' ' +
      connector(op, text || null) + ' ' + ids[b];
    if (style) l += ' style=' + style;
    if (cls !== null) l += ' class=k' + cls;
    L.push(l);
  }
  if (genre !== 'statechart' && d.p(0.2)) L.push('rank ' + d.pick(ids) + ',' + d.pick(ids));
  if (d.p(0.3)) {
    L.push('layout');
    for (const id of ids) {
      let l = 'pin ' + id + ' at=(' + d.U(800) + ',' + d.U(600) + ')';
      if (d.p(0.2)) l += ' width=' + (40 + d.U(200));
      L.push(l);
    }
  }
  return L.join('\n') + '\n';
}

// Fragments, operands and then the messages in drawing order, so that the
// members of every operand are contiguous and no operand is empty.
function sequence(d) {
  const L = [header('sequence')];
  const nLife = 2 + d.U(5);
  const lives = [];
  for (let i = 0; i < nLife; i++) {
    lives.push('l' + i);
    L.push('lifeline l' + i + (d.p(0.8) ? ' ' + label(d) : ''));
  }
  const nMsg = 1 + d.U(20);
  const nFrag = d.U(3);
  const frags = [];
  for (let f = 0; f < nFrag; f++) {
    const frag = { id: 'f' + f, type: d.pick(FRAGMENTS), parent: null, ops: [] };
    const nOps = 1 + d.U(3);
    for (let o = 0; o < nOps; o++) frag.ops.push({ id: 'o' + f + '_' + o, count: 1, child: null });
    if (f === 1 && d.p(0.2)) {
      const host = d.pick(frags[0].ops);
      host.child = frag;
      frag.parent = host.id;
    }
    frags.push(frag);
  }
  // top-level runs: before, between and after the outermost fragments
  const outer = frags.filter(f => f.parent === null);
  const tops = [];
  for (let i = 0; i <= outer.length; i++) tops.push({ count: 0 });
  const buckets = tops.concat(...frags.map(f => f.ops));
  const needed = frags.reduce((t, f) => t + f.ops.length, 0);
  for (let m = needed; m < nMsg; m++) d.pick(buckets).count++;
  for (const f of frags) {
    L.push('fragment ' + f.id + ' type=' + f.type + (f.parent ? ' in=' + f.parent : ''));
    for (const o of f.ops) L.push('operand ' + o.id + ' in=' + f.id);
  }
  const messages = (count, operand) => {
    for (let m = 0; m < count; m++) {
      let l = 'message ' + d.pick(lives) + ' ' + d.pick(['->', '<-', '<->']) + ' ' + d.pick(lives);
      if (d.p(0.8)) l += ' ' + label(d);
      if (operand) l += ' in=' + operand;
      if (d.p(0.1)) l += ' note=' + label(d);
      L.push(l);
      if (d.p(0.2)) L.push('state ' + d.pick(lives) + ' ' + label(d));
    }
  };
  const emit = f => {
    for (const o of f.ops) {
      messages(o.count, o.id);
      if (o.child) emit(o.child);
    }
  };
  for (let i = 0; i < tops.length; i++) {
    messages(tops[i].count, null);
    if (i < outer.length) emit(outer[i]);
  }
  return L.join('\n') + '\n';
}

function typed(d) {
  const genre = d.pick(['bitfield', 'table', 'timing']);
  const L = [header(genre)];
  if (genre === 'bitfield') {
    const word = d.pick([1, 7, 8, 16, 32, 64]);
    L.push('bitfield b ' + label(d) + ' word=' + word + ' numbering=' + d.pick(['msb0', 'lsb0']));
    const n = 1 + d.U(12);
    for (let i = 0; i < n; i++) {
      if (d.p(0.1)) L.push('break');
      const name = label(d);
      L.push('field ' + name + ' ' + (d.p(0.1) ? '*' : 1 + d.U(2 * word)));
    }
  } else if (genre === 'table') {
    const cols = 1 + d.U(5), rows = d.U(9);
    L.push('table t ' + label(d));
    const row = body => '| ' + Array.from({ length: cols }, (_, c) => {
      const text = d.pick(LABELS);
      if (body === null) return text;
      if (d.p(0.1) && c > 0) return '<<';
      if (d.p(0.1) && body > 0) return '^^';
      return text;
    }).join(' | ') + ' |';
    L.push(row(null), '|' + '---|'.repeat(cols));
    for (let r = 0; r < rows; r++) L.push(row(r));
    if (d.p(0.3) && rows) L.push('cell ' + (1 + d.U(rows)) + ' mark=highlight');
  } else {
    L.push('timing w ' + label(d));
    const n = 1 + d.U(5), len = 1 + d.U(30);
    for (let i = 0; i < n; i++) {
      let lane = '';
      for (let c = 0; c < len; c++) lane += d.pick(['0', '1', 'p', 'n', 'x', '.', '=']);
      const data = (lane.match(/=/g) || []).map((_, j) => 'D' + j);
      L.push('signal s' + i + ' ' + lane + (data.length ? ' data=' + data.join(',') : ''));
    }
    if (d.p(0.3)) L.push('gap ' + d.U(len));
  }
  return L.join('\n') + '\n';
}

// H5: a prototype name at every id, endpoint, class= and in= position, and at
// enum-value positions in half of the documents.
function prototypeNames(d) {
  const genre = d.pick(['block', 'sequence', 'statechart']);
  const names = PROTO.slice();
  for (let i = names.length - 1; i > 0; i--) {
    const j = d.U(i + 1);
    const t = names[i]; names[i] = names[j]; names[j] = t;
  }
  const enums = d.p(0.5);
  const L = [header(genre)];
  const cls = names.slice(0, 2);
  for (const c of cls) L.push('class ' + c + ' ' + quoted(c) + ' stroke=' + d.pick(STROKES));
  if (genre === 'sequence') {
    const lives = names.slice(4);
    for (const x of lives) L.push('lifeline ' + x + ' class=' + d.pick(cls));
    L.push('fragment ' + names[2] + ' type=' + (enums ? d.pick(PROTO) : 'alt') + ' class=' + d.pick(cls));
    L.push('operand ' + names[3] + ' in=' + names[2]);
    for (const x of lives) L.push('message ' + x + ' -> ' + d.pick(lives) + ' in=' + names[3] + ' class=' + d.pick(cls));
    L.push('state ' + d.pick(lives) + ' ' + quoted(d.pick(PROTO)));
  } else {
    let nodes = names.slice(2), group = null;
    if (genre === 'block') {
      group = names[2];
      nodes = names.slice(3);
      L.push('group ' + group + ' ' + quoted(group) + ' class=' + d.pick(cls));
    }
    if (enums) L.push('flow ' + d.pick(PROTO));
    for (const x of nodes) {
      let l = (genre === 'block' ? 'node ' : 'state ') + x + ' class=' + d.pick(cls);
      if (group && d.p(0.5)) l += ' in=' + group;
      if (enums) l += ' shape=' + d.pick(PROTO);
      L.push(l);
    }
    for (const x of nodes) {
      let l = (genre === 'block' ? 'edge ' : 'transition ') + x + ' -> ' + d.pick(nodes) + ' class=' + d.pick(cls);
      if (enums) l += ' style=' + d.pick(PROTO);
      L.push(l);
    }
  }
  return L.join('\n') + '\n';
}

function nesting(d) {
  if (d.p(0.5)) {
    return [header('block'), 'group a "A"', 'group b "B" in=a', 'node n in=b'].join('\n') + '\n';
  }
  const depth = 1 + d.U(50);
  const L = [header('sequence'), 'lifeline a', 'lifeline b'];
  for (let i = 0; i < depth; i++) {
    L.push('fragment f' + i + ' type=' + d.pick(FRAGMENTS) + (i ? ' in=o' + (i - 1) : ''));
    L.push('operand o' + i + ' in=f' + i);
  }
  L.push('message a -> b in=o' + (depth - 1));
  return L.join('\n') + '\n';
}

function byteEdits(d, large) {
  const chars = scene(d, large).split('');
  const n = 1 + d.U(6);
  for (let i = 0; i < n; i++) {
    const at = d.U(chars.length);
    const op = d.U(3);
    if (op === 0) chars.splice(at, 1);
    else if (op === 1) chars.splice(at, 0, d.pick(['"', '[', ']', '=', ',', '\n', '#', '-', '>', '(', ')', ' ', '\\']));
    else chars[at] = d.pick(['"', '[', ']', '=', '\n', '\u0000', '￾', '\r']);
  }
  return chars.join('');
}

function hostile(d, large) {
  switch (1 + d.U(9)) {
    case 1: {
      const n = 1 + d.U(400);
      let s = '';
      for (let i = 0; i < n; i++) s += String.fromCharCode(d.U(d.p(0.9) ? 128 : 65536));
      return s;
    }
    case 2: return header('block') + '\nnode a ' + quoted('x'.repeat(1 + d.U(20000))) + '\n';
    case 3: {
      const big = d.p(large);
      const n = 1 + d.U(big ? 2000 : 300);
      return header('block') + '\n' + Array.from({ length: n }, (_, i) => 'node n' + i).join('\n') + '\n';
    }
    case 4: return header('block') + '\nnode ' + 'a'.repeat(1 + d.U(5000)) + '\n';
    case 5: return prototypeNames(d);
    case 6: return header('bitfield') + '\nbitfield b word=' + d.pick([256, 1024, 4096]) +
      ' numbering=msb0\nfield "A" 1\n';
    case 7: return byteEdits(d, large);
    case 8: return nesting(d);
    default: return '# c\n'.repeat(1 + d.U(large ? COMMENTS_DEEP : COMMENTS_GATE)) + header('block') + '\nnode a\n';
  }
}

function generate(seed, large) {
  const d = draws(seed);
  const u = d.rng();
  if (u < 0.40) return { recipe: 'scene', src: scene(d, large) };
  if (u < 0.50) return { recipe: 'sequence', src: sequence(d) };
  if (u < 0.75) return { recipe: 'typed', src: typed(d) };
  return { recipe: 'hostile', src: hostile(d, large) };
}

// ── the properties ───────────────────────────────────────────────────────────

const GEOMETRY = new Set(('x y x1 y1 x2 y2 cx cy r rx ry width height d points transform viewBox ' +
  'data-x data-y font-size stroke-width stroke-dasharray').split(' '));
const NOT_FINITE = /NaN|Infinity|undefined|null/;
const METADATA = /<metadata id="figdown-source"[\s\S]*<\/metadata>(?=<\/svg>$)/;

const lineCount = src => src.split(/\r\n|\n/).length;
const short = s => { const t = String(s); return t.length > 200 ? t.slice(0, 200) + '...' : t; };

function freshRender(src) {
  const code = 'const fd=require(process.argv[1]);' +
    'process.stdout.write(fd.render(require("fs").readFileSync(0,"utf8")).svg||"")';
  return execFileSync(process.execPath, ['-e', code, DIST],
    { input: src, encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 });
}

// The only transform P8 understands is translate().
function outsideText(tags, W, H) {
  const stack = [[0, 0]];
  let bad = null;
  for (const t of tags) {
    if (t.close) { stack.pop(); continue; }
    let [ox, oy] = stack[stack.length - 1];
    const attr = Object.fromEntries(t.attrs);
    if (attr.transform !== undefined) {
      const m = /^translate\(\s*(-?[\d.e+-]+)(?:[\s,]+(-?[\d.e+-]+))?\s*\)$/.exec(attr.transform);
      if (!m) throw new ToolError('P8 assumes translate() only; <' + t.name + '> has transform="' + short(attr.transform) + '"');
      ox += Number(m[1]);
      oy += Number(m[2] || 0);
    }
    if (!t.selfClosing) stack.push([ox, oy]);
    if (bad || (t.name !== 'text' && t.name !== 'tspan')) continue;
    const x = attr.x === undefined ? NaN : Number(attr.x) + ox;
    const y = attr.y === undefined ? NaN : Number(attr.y) + oy;
    if (x < -1 || x > W + 1) bad = '<' + t.name + '> x ' + x + ' outside 0..' + W;
    else if (y < -1 || y > H + 1) bad = '<' + t.name + '> y ' + y + ' outside 0..' + H;
  }
  return bad;
}

const sum = (src, re) => [...src.matchAll(re)].reduce((t, m) => t + Number(m[1]), 0);
const max = (src, re) => [...src.matchAll(re)].reduce((t, m) => Math.max(t, Number(m[1])), 0);
const sumWord = src => sum(src, /\bword=(\d+)/g);
// The size bounds read the document without a fixture's own first line, so a
// written fixture is held to the bound its minimised source failed.
const authored = src => src.replace(/^# fuzz regression:[^\n]*\n/, '');

function canvasBound(source) {
  const src = authored(source);
  const base = 400 + 18 * Buffer.byteLength(src) + 200 * lineCount(src) + 20 * sumWord(src);
  return {
    w: base + max(src, /\bat=\(\s*(-?[\d.]+)\s*,/g) + sum(src, /\bwidth=([\d.]+)/g),
    h: base + max(src, /\bat=\(\s*-?[\d.]+\s*,\s*(-?[\d.]+)/g) + sum(src, /\bheight=([\d.]+)/g),
  };
}

// Returns { checked: Set, fails: [{p, msg, shape}], rendered, ms }.
function check(env, src, opts) {
  const { fd, safe, migrate } = env;
  const checked = new Set();
  const fails = [];
  const out = { checked, fails, rendered: false, ms: null };
  const fail = (p, msg, shape) => { if (!fails.some(f => f.p === p)) fails.push({ p, msg: short(msg), shape }); };
  const thrown = e => (e && e.message) || String(e);

  let parsed, drawn;
  checked.add('P1');
  try { parsed = fd.parse(src); } catch (e) { fail('P1', thrown(e)); return out; }
  checked.add('P2');
  try {
    const t0 = opts.time ? process.cpuUsage() : null;
    drawn = fd.render(src);
    if (t0) { const t = process.cpuUsage(t0); out.ms = Math.round((t.user + t.system) / 1000); }
  } catch (e) { fail('P2', thrown(e)); return out; }

  checked.add('P3');
  const lines = lineCount(src);
  const perr = parsed.errors || [], rerr = drawn.errors || [];
  for (const e of perr.concat(rerr)) {
    const m = /^Line (\d+): ./.exec(e);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > lines) {
      fail('P3', e + ' (source has ' + lines + ' lines)', String(e).replace(/\d+/g, '#'));
    }
  }
  checked.add('P4');
  const none = rerr.length > 0 || !(parsed.docs || []).length;
  if ((drawn.svg === null) !== none) {
    fail('P4', 'svg is ' + (drawn.svg === null ? 'null' : 'present') + ' with ' + rerr.length + ' error(s) and ' +
      (parsed.docs || []).length + ' document(s)');
  }

  checked.add('P12');
  try {
    const once = migrate(src).text;
    if (!perr.length && once !== src) fail('P12', 'migration changes a document that parses clean');
    // an unchanged text makes the second run the first one again
    else if (once !== src && migrate(once).text !== once) fail('P12', 'a second migration changes the text again');
  } catch (e) { fail('P12', 'migrateText threw: ' + thrown(e)); }

  if (drawn.svg === null) return out;
  out.rendered = true;
  const svg = drawn.svg;

  checked.add('P5');
  let artifact = null;
  try {
    artifact = fd.artifact(src).svg;
    if (artifact === null) fail('P5', 'artifact() gives no drawing where render() does');
    else if (artifact.replace(METADATA, '') !== svg) fail('P5', 'artifact() and render() draw differently');
    else if (opts.fresh && freshRender(src) !== svg) fail('P5', 'a fresh process draws differently');
  } catch (e) { fail('P5', 'artifact() or the fresh render threw: ' + thrown(e)); }

  checked.add('P6');
  checked.add('P8');
  const scanned = safe.scan(svg);
  const vb = /^<svg[^>]*\sviewBox="0 0 ([^" ]+) ([^" ]+)"/.exec(svg);
  const W = vb ? Number(vb[1]) : NaN, H = vb ? Number(vb[2]) : NaN;
  if (scanned.error) fail('P6', 'the SVG cannot be scanned: ' + scanned.error);
  else {
    for (const t of scanned.tags) {
      const hit = t.attrs.find(([k, v]) => GEOMETRY.has(k) && NOT_FINITE.test(v));
      if (hit) { fail('P6', '<' + t.name + '> ' + hit[0] + '="' + hit[1] + '"'); break; }
    }
    const bad = outsideText(scanned.tags, W, H);
    if (bad) fail('P8', bad);
  }

  if (artifact !== null) {
    checked.add('P7');
    const found = safe.judge('fuzz', artifact);
    if (found.length) fail('P7', found.slice(0, 3).join(' | '));
  }

  checked.add('P9');
  const bound = canvasBound(src);
  if (!(W > 0 && H > 0)) fail('P9', 'no positive viewBox size');
  else if (W > bound.w || H > bound.h) fail('P9', 'canvas ' + W + 'x' + H + ' over the bound ' + bound.w + 'x' + bound.h);

  checked.add('P11');
  const bytes = Buffer.byteLength(artifact === null ? svg : artifact);
  const limit = 4096 + 64 * Buffer.byteLength(authored(src)) + 2048 * sumWord(authored(src));
  if (bytes > limit) fail('P11', bytes + ' bytes of SVG over the bound ' + limit);
  return out;
}

// ── minimisation ─────────────────────────────────────────────────────────────

function minimise(env, src, failure, opts) {
  let best = src, spent = 0, stopped = false;
  const still = candidate => {
    if (spent >= MIN_BUDGET) { stopped = true; return false; }
    spent++;
    return check(env, candidate, opts).fails.some(f => f.p === failure.p && f.shape === failure.shape);
  };
  const tryText = candidate => {
    if (candidate === best || !still(candidate)) return false;
    best = candidate;
    return true;
  };

  for (let again = true; again && !stopped;) {
    again = false;
    for (let i = best.split('\n').length - 1; i >= 1 && !stopped; i--) {
      const lines = best.split('\n');
      if (i >= lines.length || (i === lines.length - 1 && lines[i] === '')) continue;
      lines.splice(i, 1);
      if (tryText(lines.join('\n'))) again = true;
    }
  }

  const OPTION = /\s[A-Za-z_-]+=(?:\([^)\n]*\)|"(?:\\.|[^"\\\n])*"|[^\s"]+)/g;
  const QUOTED = /"(?:\\.|[^"\\\n])*"/g;
  const count = best.split('\n').length;
  for (let i = 0; i < count && !stopped; i++) {
    const edit = (re, k, replacement) => {
      const lines = best.split('\n');
      const m = [...lines[i].matchAll(re)][k];
      if (!m) return null;
      lines[i] = lines[i].slice(0, m.index) + replacement(m[0]) + lines[i].slice(m.index + m[0].length);
      return lines.join('\n');
    };
    for (let k = 0; !stopped;) {
      const c = edit(OPTION, k, () => '');
      if (c === null) break;
      if (!tryText(c)) k++;
    }
    const halve = q => {
      const chars = Array.from(q.slice(1, -1));
      return quoted(chars.slice(0, Math.floor(chars.length / 2)).join(''));
    };
    for (let k = 0; !stopped; k++) {
      let c = edit(QUOTED, k, halve);
      if (c === null) break;
      while (c !== null && tryText(c)) c = edit(QUOTED, k, halve);
    }
  }
  return { src: best, stopped };
}

function printable(src) {
  const text = src.length > 2000 ? src.slice(0, 2000) : src;
  const shown = text.split('\n').map(l => '    | ' + l.replace(/[^\t\x20-\x7e -퟿-�\u{10000}-\u{10ffff}]/gu,
    c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))).join('\n');
  return src.length > 2000 ? shown + '\n    | ... (' + src.length + ' characters in all)' : shown;
}

// ── fixtures ─────────────────────────────────────────────────────────────────

function readFixtures() {
  let files, rows;
  try {
    files = fs.readdirSync(FIXTURES).filter(f => f.endsWith('.fd')).sort();
    rows = fs.readFileSync(path.join(FIXTURES, 'known.tsv'), 'utf8').split(/\r?\n/);
  } catch (e) {
    throw new ToolError('cannot read the fixture directory: ' + e.message);
  }
  const known = new Map();
  let head = false;
  for (const row of rows) {
    if (!row.trim() || row.startsWith('#')) continue;
    const cells = row.split('\t');
    if (!head) {
      if (row !== 'file\tproperty\treason') throw new ToolError('known.tsv: the header row is missing');
      head = true;
      continue;
    }
    if (cells.length !== 3 || !PROPS[cells[1]] || !cells[2].trim()) throw new ToolError('known.tsv: bad row ' + short(row));
    if (!files.includes(cells[0])) throw new ToolError('known.tsv names a missing fixture: ' + cells[0]);
    if (known.has(cells[0])) throw new ToolError('known.tsv repeats ' + cells[0]);
    known.set(cells[0], cells[1]);
  }
  return { files, known };
}

// The slow documents are timed and compared with nothing.
function timeSlow(env) {
  const dir = path.join(FIXTURES, 'slow');
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.fd')).sort()) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const free = src.split('\n').filter(l => !/^(pin\s|layout\s*$)/.test(l)).join('\n');
    const time = text => {
      const t0 = process.cpuUsage();
      try { env.fd.render(text); } catch (e) { return 'threw'; }
      const t = process.cpuUsage(t0);
      return Math.round((t.user + t.system) / 1000) + ' ms';
    };
    console.log('slow/' + f + ': ' + time(src) + ', without pins ' + time(free));
  }
}

// ── negative control ─────────────────────────────────────────────────────────

function withControl(fd) {
  const proxy = Object.create(fd);
  proxy.render = (src, opts) => {
    if (String(src).includes('CONTROL_THROW')) throw new Error('control');
    const r = fd.render(src, opts);
    if (r.svg && String(src).includes('CONTROL_NAN')) {
      return Object.assign({}, r, { svg: r.svg.replace(/<\/svg>$/, '<rect x="NaN"/></svg>') });
    }
    return r;
  };
  return proxy;
}

function control(env) {
  const wrapped = Object.assign({}, env, { fd: withControl(env.fd) });
  const bites = (word, p) => check(wrapped, header('block') + '\nnode a "' + word + '"\n', {})
    .fails.some(f => f.p === p);
  return bites('CONTROL_THROW', 'P2') && bites('CONTROL_NAN', 'P6');
}

// ── the run ──────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const o = { strict: false, seed: GATE_SEED, count: null, deep: false, write: false, verbose: false };
  for (const a of argv) {
    let m;
    if (a === '--strict') o.strict = true;
    else if (a === '--deep') o.deep = true;
    else if (a === '--write-fixture') o.write = true;
    else if (a === '--verbose') o.verbose = true;
    else if ((m = /^--seed=(\d{1,10})$/.exec(a))) o.seed = Number(m[1]);
    else if ((m = /^--count=(\d{1,7})$/.exec(a))) o.count = Number(m[1]);
    else return null;
  }
  if (o.count === null) o.count = o.deep ? DEEP_COUNT : GATE_COUNT;
  return o.count > 0 ? o : null;
}

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (!o) { console.error(USAGE); return 2; }
  const started = Date.now();
  const env = {
    fd: require(DIST),
    safe: require(path.join(__dirname, 'safe-svg-check.js')),
    migrate: require(path.join(__dirname, 'migrate-figdown.js')).migrateText,
  };

  if (!control(env)) {
    console.log('CONTROL DID NOT BITE');
    return 1;
  }

  const { files, known } = readFixtures();
  const tally = {};
  for (const p of Object.keys(PROPS)) tally[p] = { checked: 0, failed: 0 };
  const count = result => {
    for (const p of result.checked) tally[p].checked++;
    for (const f of result.fails) tally[f.p].failed++;
  };
  const notes = [];       // fixture verdicts
  const failures = [];    // text blocks
  let problems = 0;

  for (const f of files) {
    const src = fs.readFileSync(path.join(FIXTURES, f), 'utf8');
    const result = check(env, src, { fresh: true });
    const expected = known.get(f);
    let fails = result.fails;
    if (expected) {
      if (fails.some(x => x.p === expected)) notes.push('known ' + f + ': still fails ' + expected);
      else { problems++; notes.push('KNOWN-FIXED: delete the row for ' + f + ' in known.tsv'); }
      fails = fails.filter(x => x.p !== expected);
    }
    count({ checked: result.checked, fails });
    for (const x of fails) { problems++; failures.push('FAIL ' + x.p + ' fixture ' + f + ': ' + x.msg); }
  }

  const kinds = { scene: 0, sequence: 0, typed: 0, hostile: 0 };
  let valid = 0, validOf = 0;
  const slow = [];
  for (let i = 0; i < o.count; i++) {
    const seed = o.seed + i;
    if (o.verbose || i % FRESH_EVERY === 0) process.stderr.write('fuzz-check: seed ' + seed + '\n');
    const { recipe, src } = generate(seed, o.deep ? DEEP_LARGE_P : 0);
    kinds[recipe]++;
    const opts = { fresh: i % FRESH_EVERY === FRESH_EVERY - 1, time: o.deep };
    const result = check(env, src, opts);
    count(result);
    if (recipe !== 'hostile') { validOf++; if (result.rendered) valid++; }
    if (result.ms !== null && result.ms > SLOW_MS) {
      const found = re => (src.match(re) || []).length;
      slow.push('SLOW ' + seed + ' ' + result.ms + ' ms (' + recipe + ', ' +
        found(/^(node|state|process|decision|terminator|lifeline)\s/gm) + ' nodes, ' +
        found(/^(edge|flowline|transition|message)\s/gm) + ' edges, ' + found(/^pin\s/gm) + ' pins)');
    }
    for (const x of result.fails) {
      problems++;
      const min = minimise(env, src, x, { fresh: x.p === 'P5' });
      failures.push('FAIL ' + x.p + ' seed ' + seed + ' (' + recipe + '): ' + x.msg +
        (min.stopped ? '\n  minimisation stopped at ' + MIN_BUDGET + ' candidate renders' : '') +
        '\n' + printable(min.src));
      if (o.write) {
        const name = x.p + '-' + seed + '.fd';
        fs.writeFileSync(path.join(FIXTURES, name),
          '# fuzz regression: ' + x.p + ' ' + PROPS[x.p] + ', seed ' + seed + '\n' + min.src);
        failures.push('  wrote ' + name);
      }
    }
  }

  const shown = path.relative(ROOT, DIST).startsWith('..') ? DIST : path.relative(ROOT, DIST).split(path.sep).join('/');
  console.log('fuzz-check: ' + shown + ' ' + env.fd.version + ', seeds ' + o.seed + '..' + (o.seed + o.count - 1) +
    ', recipes scene/sequence/typed/hostile = ' + [kinds.scene, kinds.sequence, kinds.typed, kinds.hostile].join('/') +
    ', fixtures ' + files.length + ' (' + known.size + ' known)');
  for (const p of Object.keys(PROPS)) {
    console.log(p + ' ' + PROPS[p] + ': ' + tally[p].checked + ' checked, ' + tally[p].failed + ' failed');
  }
  for (const n of notes) console.log(n);
  for (const f of failures) console.log(f);

  const share = validOf ? 100 * valid / validOf : 100;
  if (o.verbose) console.log('generator validity ' + share.toFixed(1) + '% (' + valid + ' of ' + validOf + ')');
  if (o.count >= VALIDITY_DOCS && share < VALIDITY_MIN) {
    problems++;
    console.log('generator validity ' + share.toFixed(1) + '% < ' + VALIDITY_MIN + '%');
  }
  if (o.deep) {
    console.log('P10 time (report only): ' + slow.length + ' render(s) over ' + SLOW_MS + ' ms of CPU');
    for (const s of slow) console.log(s);
    timeSlow(env);
  }
  const cpu = process.cpuUsage();
  process.stderr.write('fuzz-check: ' + ((Date.now() - started) / 1000).toFixed(1) + ' s wall, ' +
    ((cpu.user + cpu.system) / 1e6).toFixed(1) + ' s CPU in this process\n');
  return problems && o.strict ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  console.error('fuzz-check: ' + (e instanceof ToolError ? e.message : (e.stack || e.message)));
  process.exitCode = 2;
}
