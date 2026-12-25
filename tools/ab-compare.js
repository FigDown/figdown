#!/usr/bin/env node
// ab-compare.js — compares two engine builds figure by figure over generated, directory or tracked .fd sources: identical or changed, and which way each drawing metric moved; the gate form is its selftest.
//
//   node tools/ab-compare.js [--old REV | --old-lib FILE] [--new REV | --new-lib FILE]
//                            (--gen RECIPE[,RECIPE...]|all [--count N] [--seed S]
//                             | --dir PATH | --tracked)
//                            [--list] [--names] [--out DIR] [--json]
//   node tools/ab-compare.js --selftest
//
//   --old REV        the "before" revision (default HEAD)
//   --new REV        the "after" revision (default: the working tree)
//   --old-lib FILE   a built UMD library in place of a revision; same for --new-lib
//   --gen            seeded random figures: plain, shapes, groups-pins, long-back,
//                    sink, or all (--count per recipe, default 300; --seed, default 1)
//   --dir PATH       every .fd under PATH (symlinks not followed)
//   --tracked        every git-tracked .fd of this repository
//   --list           one line per changed figure
//   --names          with --dir, print relative file names instead of #k
//   --out DIR        write the sources of changed figures there
//   --json           the summary as one JSON object
//
// A directory given with --dir may be private: its path is never printed or
// written anywhere, and its file names are printed only under --names.
//
// A build from a revision, or from the working tree, is made by running that
// tree's own tools/make-lib.js on that tree's editor/figdown.html in a scratch
// directory, so it is exact even when a committed dist/ is stale.
//
// The numbers are a report, not a verdict: no bar is applied.
//
// Exit: 0 printed · 1 a failed selftest step · 2 usage or tool error.

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const crypto = require('crypto');
const { findingsOf } = require('./strike-check.js');

const ROOT = path.resolve(__dirname, '..');
const USAGE = 'usage: node tools/ab-compare.js [--old REV | --old-lib FILE] [--new REV | --new-lib FILE]\n' +
  '         (--gen RECIPE[,RECIPE...]|all [--count N] [--seed S] | --dir PATH | --tracked)\n' +
  '         [--list] [--names] [--out DIR] [--json]\n' +
  '       node tools/ab-compare.js --selftest';

class ToolError extends Error {}
class UsageError extends Error {}

// ── generator ────────────────────────────────────────────────────────────────
// The order of the draws below is part of the tool: a change to it changes the
// hashes the selftest compares against.

function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLOWS = ['down', 'down', 'right', 'right', 'left', 'up'];
const WORDS = {
  block: ['node', 'edge'],
  flowchart: ['node', 'flowline'],
  statechart: ['state', 'transition'],
};
const RECIPES = ['plain', 'shapes', 'groups-pins', 'long-back', 'sink'];

// One figure of a recipe, drawn from the recipe's generator.
function figure(recipe, next) {
  const ri = n => Math.floor(next() * n);
  const pick = a => a[ri(a.length)];
  const chance = p => next() < p;
  const lines = [];
  let genre, n;
  const head = g => {
    genre = g;
    lines.push('figdown 0.7 ' + g);
    lines.push('flow ' + pick(FLOWS));
  };

  if (recipe === 'plain' || recipe === 'shapes' || recipe === 'groups-pins') {
    head(recipe === 'groups-pins' ? 'block'
      : pick(recipe === 'shapes' ? ['block', 'flowchart'] : ['block', 'statechart', 'flowchart']));
    n = 4 + ri(4);
    for (let k = 0; k < n; k++) {
      let line = 'node n' + k + ' "N' + k + (chance(0.2) ? ' wide label here' : '') + '"';
      if (recipe === 'shapes' && chance(0.4)) line += ' shape=' + pick(['rounded', 'diamond', 'ellipse', 'circle']);
      lines.push(line);
    }
    const seen = new Set();
    for (let k = 0; k < n - 1; k++) {
      lines.push('edge n' + k + ' -> n' + (k + 1));
      seen.add(k + '>' + (k + 1));
    }
    const nb = 2 + ri(3);
    for (let j = 0; j < nb; j++) {
      const a = 1 + ri(n - 1), b = ri(a);
      if (seen.has(a + '>' + b)) continue;
      seen.add(a + '>' + b);
      lines.push(chance(0.5) ? 'edge n' + a + ' -[r' + j + ']-> n' + b : 'edge n' + a + ' -> n' + b);
    }
    if (chance(0.3)) {
      const a = ri(n), b = ri(n);
      if (a < b && !seen.has(a + '>' + b)) lines.push('edge n' + a + ' -> n' + b);
    }
    if (recipe === 'shapes' && chance(0.3)) {
      const a = ri(n);
      lines.push('edge n' + a + ' -> n' + a);
    }
    if (recipe === 'groups-pins') {
      lines.splice(2, 0, 'group g "G"');
      for (let k = 0; k < lines.length; k++) if (/^node n[12] /.test(lines[k])) lines[k] += ' in=g';
      if (chance(0.5)) {
        const x = ri(300), y = ri(300);
        lines.push('pin n' + (n - 1) + ' at=(' + x + ',' + y + ')');
      }
    }
  } else if (recipe === 'long-back') {
    head(pick(['block', 'statechart', 'flowchart']));
    n = 4 + ri(8);
    for (let k = 0; k < n; k++) {
      let line = 'node n' + k + ' "' + (chance(0.4) ? 'Label n' + k + ' long' : 'Nn' + k) + '"';
      if (genre === 'block') line += pick(['', '', '', ' shape=rounded', ' shape=ellipse', ' shape=diamond']);
      lines.push(line);
    }
    for (let k = 0; k < n - 1; k++) if (chance(0.85)) lines.push('edge n' + k + ' -> n' + (k + 1));
    const ne = 2 + ri(n);
    for (let j = 0; j < ne; j++) {
      const a = ri(n), b = ri(n);
      if (a === b) continue;
      lines.push(chance(0.4)
        ? 'edge n' + a + ' -[' + pick(['go', 'retry', 'timeout x', 'a longer label']) + ']-> n' + b
        : 'edge n' + a + ' -> n' + b);
    }
  } else {                                                        // sink
    head(pick(['block', 'flowchart', 'statechart']));
    n = 5 + ri(8);
    for (let k = 0; k < n; k++) lines.push('node n' + k + ' "N' + k + '"');
    lines.push('node s "Sink"');
    const m = 3 + ri(Math.min(6, n - 2));
    const label = chance(0.5) ? pick(['ok', 'done', 'fail']) : null;
    const sources = new Set();
    while (sources.size < m) sources.add(ri(n));
    for (const k of [...sources].sort((a, b) => a - b)) {
      lines.push('edge n' + k + (label ? ' -[' + label + ']-> ' : ' -> ') + 's');
    }
    for (let k = 0; k < n - 1; k++) if (chance(0.5)) lines.push('edge n' + k + ' -> n' + (k + 1));
  }

  const [node, edge] = WORDS[genre];
  return lines.map(l => l.replace(/^node /, node + ' ').replace(/^edge /, edge + ' ')).join('\n') + '\n';
}

function generate(recipe, seed, count) {
  const next = mulberry32(seed);
  return Array.from({ length: count }, () => figure(recipe, next));
}

// ── builds ───────────────────────────────────────────────────────────────────

const PARTS = ['editor/figdown.html', 'tools/make-lib.js'];

const git = args => cp.execFileSync('git', ['-C', ROOT, ...args],
  { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

function checkedBuild(lib, from, what) {
  if (!lib || typeof lib.render !== 'function' || typeof lib.version !== 'string') {
    throw new ToolError(what + ' is not a FigDown library (no render and version)');
  }
  return { lib, from };
}

function loadLibrary(file, what) {
  let lib;
  try { lib = require(path.resolve(file)); }
  catch (e) { throw new ToolError('cannot load ' + what + ' (' + (e.code || e.name) + ')'); }
  return checkedBuild(lib, 'library file', what);
}

// Build from a revision, or from the working tree when rev is null. With keep,
// the scratch directory stays and its library path is returned too.
function buildFrom(rev, keep) {
  let name = 'working tree';
  if (rev !== null) {
    try { name = git(['rev-parse', '--verify', '--short=8', rev + '^{commit}']).toString().trim(); }
    catch (e) { throw new ToolError('cannot read revision ' + rev); }
  }
  const what = rev === null ? 'the working tree' : 'revision ' + rev;
  const tmp = fs.mkdtempSync(os.tmpdir() + '/figdown-ab-');
  let kept = false;
  try {
    for (const part of PARTS) {
      let bytes;
      try { bytes = rev === null ? fs.readFileSync(path.join(ROOT, part)) : git(['show', name + ':' + part]); }
      catch (e) { throw new ToolError('no ' + part + ' in ' + what); }
      fs.mkdirSync(path.join(tmp, path.dirname(part)), { recursive: true });
      fs.writeFileSync(path.join(tmp, part), bytes);
    }
    const file = path.join(tmp, 'dist', 'figdown.js');
    let lib;
    try {
      cp.execFileSync(process.execPath, [path.join(tmp, 'tools', 'make-lib.js')], { stdio: 'pipe' });
      lib = require(file);
    } catch (e) {
      const why = String(e.stderr || e.message).split('\n').find(l => /Error/.test(l)) || '';
      throw new ToolError('make-lib failed for ' + what + (why ? ': ' + why.trim() : ''));
    }
    const build = checkedBuild(lib, name, what);
    if (keep) { kept = true; build.file = file; build.dir = tmp; }
    return build;
  } finally {
    if (!kept) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ── metrics ──────────────────────────────────────────────────────────────────

const NUM = '-?\\d+(?:\\.\\d+)?';

function polys(svg) {
  const out = [];
  for (const m of svg.matchAll(/<(path|line|polyline)\b[^>]*data-edge="([^"]*)"[^>]*>/g)) {
    const tag = m[0];
    const d = / d="([^"]*)"/.exec(tag);
    let pts = [], bends = 0;
    if (d) {
      const toks = d[1].match(new RegExp('[MLQ]|' + NUM, 'g')) || [];
      let i = 0, cmd = null;
      while (i < toks.length) {
        if (/[MLQ]/.test(toks[i])) { cmd = toks[i]; i++; continue; }
        if (cmd === 'M' || cmd === 'L') { pts.push([+toks[i], +toks[i + 1]]); i += 2; }
        else {
          const c = [+toks[i], +toks[i + 1]], p = [+toks[i + 2], +toks[i + 3]];
          i += 4;
          bends++;
          pts.push(c, p);
        }
      }
    } else {
      const g = n => { const a = new RegExp(' ' + n + '="(' + NUM + ')"').exec(tag); return a ? +a[1] : NaN; };
      pts = [[g('x1'), g('y1')], [g('x2'), g('y2')]];
    }
    out.push({ pts, bends });
  }
  return out;
}

// A proper intersection of segments ab and cd.
function intersects(a, b, c, d) {
  const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return false;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
  const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6;
}

// Length shared by two segments along one axis (0: x, 1: y).
const shared = (a0, a1, b0, b1, axis) =>
  Math.min(Math.max(a0[axis], a1[axis]), Math.max(b0[axis], b1[axis])) -
  Math.max(Math.min(a0[axis], a1[axis]), Math.min(b0[axis], b1[axis]));

function edgeMetrics(svg) {
  const edges = polys(svg);
  let crossings = 0, bends = 0, coincident = 0;
  for (const e of edges) bends += e.bends;
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const a = edges[i].pts, b = edges[j].pts;
    for (let x = 0; x + 1 < a.length; x++) for (let y = 0; y + 1 < b.length; y++) {
      const a0 = a[x], a1 = a[x + 1], b0 = b[y], b1 = b[y + 1];
      if (intersects(a0, a1, b0, b1)) crossings++;
      for (const [across, along] of [[0, 1], [1, 0]]) {
        if (Math.abs(a0[across] - a1[across]) < 0.5 && Math.abs(b0[across] - b1[across]) < 0.5 &&
            Math.abs(a0[across] - b0[across]) < 2) {
          const overlap = shared(a0, a1, b0, b1, along);
          if (overlap > 4) coincident += overlap;
        }
      }
    }
  }
  return { crossings, bends, coincident: Math.round(coincident) };
}

const METRICS = ['crossings', 'bends', 'coincident', 'width', 'height', 'strike'];

function metricsOf(svg) {
  const box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  const keys = findingsOf(svg);
  return Object.assign(edgeMetrics(svg),
    { width: box ? +box[1] : 0, height: box ? +box[2] : 0, strike: keys.size, keys });
}

// ── comparison ───────────────────────────────────────────────────────────────

function draw(lib, src) {
  let r;
  try { r = lib.render(src); }
  catch (e) { return { refused: true, message: 'threw: ' + (e && e.message) }; }
  const errors = (r && r.errors) || [];
  if (errors.length || !r.svg) return { refused: true, message: errors.join('\n') };
  return { refused: false, svg: r.svg };
}

const unversioned = svg => svg.replace(/data-engine-version="[^"]*"/g, 'data-engine-version=""');

function emptyTally() {
  const t = {
    figures: 0, same: 0, changed: 0,
    refused: { both: 0, reworded: 0, old: 0, new: 0 },
    metrics: {}, strikeNew: 0,
  };
  for (const m of METRICS) t.metrics[m] = { up: 0, down: 0, totalOld: 0, totalNew: 0 };
  return t;
}

// figures: [{ id, file, src }]
function compare(oldLib, newLib, figures) {
  const tally = emptyTally();
  const changed = [];
  for (const f of figures) {
    tally.figures++;
    const o = draw(oldLib, f.src), n = draw(newLib, f.src);
    if (o.refused && n.refused) {
      tally.refused.both++;
      if (o.message !== n.message) tally.refused.reworded++;
    } else if (o.refused) tally.refused.old++;
    else if (n.refused) tally.refused.new++;
    else if (unversioned(o.svg) === unversioned(n.svg)) tally.same++;
    else {
      tally.changed++;
      const a = metricsOf(o.svg), b = metricsOf(n.svg);
      const differ = {};
      for (const m of METRICS) {
        const t = tally.metrics[m];
        if (b[m] > a[m]) t.up++;
        if (b[m] < a[m]) t.down++;
        t.totalOld += a[m];
        t.totalNew += b[m];
        if (a[m] !== b[m]) differ[m] = [a[m], b[m]];
      }
      tally.strikeNew += [...b.keys].filter(k => !a.keys.has(k)).length;
      changed.push({ figure: f, differ });
    }
  }
  return { tally, changed };
}

function addTally(into, t) {
  for (const k of ['figures', 'same', 'changed', 'strikeNew']) into[k] += t[k];
  for (const k of Object.keys(into.refused)) into.refused[k] += t.refused[k];
  for (const m of METRICS) for (const k of Object.keys(into.metrics[m])) into.metrics[m][k] += t.metrics[m][k];
}

// ── sources ──────────────────────────────────────────────────────────────────

const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Messages here carry an error code only: the path of the directory, and any
// name under it, must not reach the output.
function dirFigures(dir, names) {
  const found = [];
  const walk = rel => {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const at = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(at);
      else if (e.isFile() && e.name.endsWith('.fd')) found.push(at);
    }
  };
  try {
    walk('');
    return found.sort(byName).map((rel, k) => ({
      id: names ? rel : '#' + k,
      file: '#' + k + '.fd',
      src: fs.readFileSync(path.join(dir, rel), 'utf8'),
    }));
  } catch (e) {
    throw new ToolError('cannot read the --dir source (' + (e.code || e.name) + ')');
  }
}

function trackedFigures() {
  let files;
  try { files = git(['ls-files', '-z', '*.fd']).toString().split('\0').filter(Boolean); }
  catch (e) { throw new ToolError('cannot list the tracked .fd files'); }
  return files.map((rel, k) => {
    let src;
    try { src = fs.readFileSync(path.join(ROOT, rel), 'utf8'); }
    catch (e) { throw new ToolError('cannot read the tracked file ' + rel); }
    return { id: rel, file: '#' + k + '.fd', src };
  });
}

// The blocks to report: { label, meta, figures }.
function sourcesOf(o) {
  if (o.gen) {
    return o.gen.map(recipe => ({
      label: 'gen ' + recipe + '  seed ' + o.seed + '  count ' + o.count,
      meta: { source: 'gen', recipe, seed: o.seed, count: o.count },
      figures: generate(recipe, o.seed, o.count).map((src, i) => ({
        id: recipe + '#' + i, file: recipe + '-s' + o.seed + '-' + i + '.fd', src,
      })),
    }));
  }
  const kind = o.dir !== null ? 'dir' : 'tracked';
  const figures = o.dir !== null ? dirFigures(o.dir, o.names) : trackedFigures();
  if (!figures.length) throw new ToolError('no .fd figure in the source');
  return [{ label: kind + ' (' + figures.length + ' .fd)', meta: { source: kind }, figures }];
}

// ── reporting ────────────────────────────────────────────────────────────────

const shownNumber = v => String(Math.round(v * 100) / 100);

function table(label, t) {
  const r = t.refused;
  const out = [
    'source ' + label,
    'figures ' + t.figures + '  same ' + t.same + '  changed ' + t.changed + '  refused: both ' + r.both +
      ' (reworded ' + r.reworded + '), old ' + r.old + ', new ' + r.new,
    'metric        up  down  total-old  total-new',
  ];
  for (const m of METRICS) {
    const v = t.metrics[m];
    out.push(m.padEnd(11) + String(v.up).padStart(5) + String(v.down).padStart(6) +
      shownNumber(v.totalOld).padStart(11) + shownNumber(v.totalNew).padStart(11) +
      (m === 'strike' ? '   (strike-new ' + t.strikeNew + ')' : ''));
  }
  return out;
}

const listLine = c => [c.figure.id, ...Object.entries(c.differ)
  .map(([m, [a, b]]) => m + ' ' + shownNumber(a) + '→' + shownNumber(b))].join('  ');

function report(o, oldBuild, newBuild) {
  const blocks = sourcesOf(o).map(s => Object.assign(s, compare(oldBuild.lib, newBuild.lib, s.figures)));
  let all = null;
  if (o.all) {
    all = emptyTally();
    blocks.forEach(b => addTally(all, b.tally));
  }

  if (o.out !== null) {
    try {
      fs.mkdirSync(o.out, { recursive: true });
      for (const b of blocks) for (const c of b.changed) {
        fs.writeFileSync(path.join(o.out, c.figure.file), c.figure.src);
      }
    } catch (e) { throw new ToolError('cannot write the --out directory (' + (e.code || e.name) + ')'); }
  }

  const side = b => ({ version: b.lib.version, from: b.from });
  if (o.json) {
    const body = {
      tool: 'ab-compare', old: side(oldBuild), new: side(newBuild),
      sources: blocks.map(b => Object.assign({}, b.meta, b.tally,
        o.list ? { list: b.changed.map(c => ({ figure: c.figure.id, differ: c.differ })) } : {})),
    };
    if (all) body.all = all;
    console.log(JSON.stringify(body));
    return;
  }
  const out = ['ab-compare  old ' + oldBuild.lib.version + ' (' + oldBuild.from + ')  new ' +
    newBuild.lib.version + ' (' + newBuild.from + ')'];
  blocks.forEach((b, i) => {
    if (i) out.push('');
    out.push(...table(b.label, b.tally));
    if (o.list) out.push(...b.changed.map(listLine));
  });
  if (all) out.push('', ...table('gen all  seed ' + o.seed + '  count ' + o.count, all));
  console.log(out.join('\n'));
}

// ── selftest ─────────────────────────────────────────────────────────────────

const SELFTEST_SEED = 1;
const SELFTEST_COUNT = 20;
// SHA-256 of each recipe's concatenated sources at that seed and count. A change
// to a recipe changes these in the same commit.
const SELFTEST_HASH = {
  'plain': 'cc1d937982b4c3b7e00c2c32edd34017914dc666549a348350a4cef83888b750',
  'shapes': '17228c8abb5cabdb95dc457e1412e6eb12c96d71f7309b5ff1b2ff259b718661',
  'groups-pins': '9dfc47968227fa36a58e2b4c8a2996c9a08490a2ba5dcef863c4e2c33dc56d3f',
  'long-back': 'd6cb356769f03e880f85ae25bac20728af7f0d6a8a28c1a13ed943d98fe40ffb',
  'sink': '44744f8069d96b81419117086fef36af34b81b8ba96f2e4a7e18962bd848fa39',
};

function selftest() {
  const started = Date.now();
  const failures = [];
  const scratch = [];
  const scratchDir = () => {
    const d = fs.mkdtempSync(os.tmpdir() + '/figdown-ab-');
    scratch.push(d);
    return d;
  };
  try {
    // 1. the recipes draw what they drew.
    const figures = [];
    for (const recipe of RECIPES) {
      const sources = generate(recipe, SELFTEST_SEED, SELFTEST_COUNT);
      const hash = crypto.createHash('sha256').update(sources.join('')).digest('hex');
      if (hash !== SELFTEST_HASH[recipe]) {
        failures.push('step 1: recipe ' + recipe + ' hashes to ' + hash + ', not the recorded constant');
      }
      sources.forEach((src, i) => figures.push({ id: recipe + '#' + i, src }));
    }

    const one = buildFrom(null, true);
    scratch.push(one.dir);
    const two = buildFrom(null);

    // 2. every source parses; a refusal at render time is allowed.
    const unparsed = figures.filter(f => one.lib.parse(f.src).errors.length);
    if (unparsed.length) {
      failures.push('step 2: parse errors in ' + unparsed.map(f => f.id).join(', '));
    }

    // 3. a build against itself changes nothing.
    const t = compare(one.lib, two.lib, figures).tally;
    if (t.changed || t.refused.old || t.refused.new || t.refused.reworded) {
      failures.push('step 3: the working tree differs from itself: changed ' + t.changed +
        ', refused old ' + t.refused.old + ', new ' + t.refused.new + ', reworded ' + t.refused.reworded);
    }

    // 4. neither a --dir path nor a name under it reaches any output. The second
    // library draws something else, so that the figures are listed and written.
    const corpus = scratchDir(), other = scratchDir(), out = scratchDir();
    fs.mkdirSync(path.join(corpus, 'zzqx-sub'));
    fs.writeFileSync(path.join(corpus, 'zzqx-a.fd'), figures[0].src);
    fs.writeFileSync(path.join(corpus, 'zzqx-sub', 'zzqx-b.fd'), figures[1].src);
    const altered = path.join(other, 'altered.js');
    fs.writeFileSync(altered,
      'const lib = require(' + JSON.stringify(one.file) + ');\n' +
      'module.exports = { version: lib.version, render: src => {\n' +
      '  const r = lib.render(src);\n' +
      "  return r.svg ? Object.assign({}, r, { svg: r.svg.replace(/<\\/svg>$/, '<g/></svg>') }) : r;\n" +
      '} };\n');
    const run = args => cp.spawnSync(process.execPath,
      [__filename, '--old-lib', one.file, '--new-lib', altered, ...args], { encoding: 'utf8' });
    const secrets = [corpus, fs.realpathSync(corpus), path.basename(corpus), 'zzqx'];
    const leaks = text => secrets.some(s => text.includes(s));
    for (const args of [['--list'], ['--list', '--json']]) {
      const r = run(['--dir', corpus, '--out', out, ...args]);
      const text = r.stdout + r.stderr;
      const form = args.join(' ');
      if (r.status !== 0 || !text.includes('#1')) {
        failures.push('step 4: --dir ' + form + ' did not list the two changed figures (exit ' + r.status + ')');
      }
      if (leaks(text)) failures.push('step 4: --dir ' + form + ' printed the path or a file name');
    }
    const written = fs.readdirSync(out);
    if (written.length !== 2 || written.some(f => leaks(f) || leaks(fs.readFileSync(path.join(out, f), 'utf8')))) {
      failures.push('step 4: --out did not hold two files free of the path and the file names');
    }
    const missing = run(['--dir', path.join(corpus, 'zzqx-absent')]);
    if (missing.status !== 2 || leaks(missing.stdout + missing.stderr)) {
      failures.push('step 4: an unreadable --dir did not exit 2 without naming it');
    }

    console.log('ab-compare selftest: ' + figures.length + ' figures, ' + t.refused.both + ' refused at render time');
  } finally {
    for (const d of scratch) fs.rmSync(d, { recursive: true, force: true });
  }
  if (failures.length) {
    failures.forEach(f => console.error('ab-compare selftest: ' + f));
    return 1;
  }
  console.log('ab-compare selftest: all hold (' + ((Date.now() - started) / 1000).toFixed(1) + ' s)');
  return 0;
}

// ── command line ─────────────────────────────────────────────────────────────

// No message here repeats an argument: a mistyped flag may stand before a
// private path.
function parseArgs(argv) {
  const o = {
    old: null, oldLib: null, new: null, newLib: null, gen: null, all: false,
    count: null, seed: null, dir: null, tracked: false,
    list: false, names: false, out: null, json: false,
  };
  const flags = { '--tracked': 'tracked', '--list': 'list', '--names': 'names', '--json': 'json' };
  const valued = {
    '--old': 'old', '--old-lib': 'oldLib', '--new': 'new', '--new-lib': 'newLib',
    '--gen': 'gen', '--count': 'count', '--seed': 'seed', '--dir': 'dir', '--out': 'out',
  };
  const has = (table_, k) => Object.prototype.hasOwnProperty.call(table_, k);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (has(flags, a)) o[flags[a]] = true;
    else if (has(valued, a)) {
      const v = argv[++i];
      if (v === undefined || v === '' || v.startsWith('--')) throw new UsageError(a + ' needs a value');
      if (o[valued[a]] !== null) throw new UsageError(a + ' given twice');
      o[valued[a]] = v;
    } else throw new UsageError('unknown argument');
  }
  if (o.old !== null && o.oldLib !== null) throw new UsageError('--old and --old-lib are exclusive');
  if (o.new !== null && o.newLib !== null) throw new UsageError('--new and --new-lib are exclusive');
  for (const rev of [o.old, o.new]) {
    if (rev !== null && rev.startsWith('-')) throw new UsageError('a revision does not start with -');
  }
  if ([o.gen !== null, o.dir !== null, o.tracked].filter(Boolean).length !== 1) {
    throw new UsageError('give exactly one of --gen, --dir, --tracked');
  }
  if (o.gen === null && (o.count !== null || o.seed !== null)) {
    throw new UsageError('--count and --seed go with --gen');
  }
  if (o.count !== null && !(/^\d+$/.test(o.count) && +o.count >= 1 && +o.count <= 100000)) {
    throw new UsageError('--count is an integer from 1 to 100000');
  }
  if (o.seed !== null && !(/^\d+$/.test(o.seed) && +o.seed < 4294967296)) {
    throw new UsageError('--seed is an integer from 0 to 4294967295');
  }
  o.count = o.count === null ? 300 : +o.count;
  o.seed = o.seed === null ? 1 : +o.seed;
  if (o.gen !== null) {
    o.all = o.gen === 'all';
    o.gen = o.all ? RECIPES : o.gen.split(',');
    if (!o.gen.every(r => RECIPES.includes(r))) {
      throw new UsageError('unknown recipe (' + RECIPES.join(', ') + ', or all)');
    }
  }
  return o;
}

function main(argv) {
  if (argv.length === 1 && argv[0] === '--selftest') return selftest();
  const o = parseArgs(argv);
  const oldBuild = o.oldLib !== null ? loadLibrary(o.oldLib, '--old-lib')
    : buildFrom(o.old === null ? 'HEAD' : o.old);
  const newBuild = o.newLib !== null ? loadLibrary(o.newLib, '--new-lib') : buildFrom(o.new);
  report(o, oldBuild, newBuild);
  return 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    if (e instanceof UsageError) console.error('ab-compare: ' + e.message + '\n' + USAGE);
    // An unexpected error is named by its code only: its message may hold a path.
    else console.error('ab-compare: ' + (e instanceof ToolError ? e.message : 'failed (' + (e.code || e.name) + ')'));
    process.exitCode = 2;
  }
}
