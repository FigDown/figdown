#!/usr/bin/env node
// oracle-coverage.js — every drawn reading rule names the meaning oracle that
// holds it, or is counted as a gap.
//
// tools/reading-rules.tsv holds one row per normative reading sentence, of
// kind DRAWN (the picture must carry it), MODEL or PROSE. tools/README.md
// states the kinds, where the rows come from and the mutation procedure.
//
//   check 1  every oracle a row names exists in semantic-check.js
//   check 2  every oracle is named by a DRAWN row
//   check 3  every Semantic-model item and Defaults row of a genre document has
//       exactly one row, or an `a` and a `b` row
//   check 4  every source file exists and every #heading begins a heading of it
//   check 5  rule ids are unique and every row has seven legal cells
//   check 6  the number of DRAWN rows without an oracle equals `#gaps`
//
// Before the checks, checks 1 and 3 run on a damaged in-memory copy of the
// registry; if either finds nothing the run fails.
//
// usage: node tools/oracle-coverage.js [--strict] [--verbose] [--mutate]
//   --mutate  invert one meaning of the built library per row of
//             tools/oracle-mutations.tsv and require the oracles to notice
//   FIGDOWN_DIST=<file>  the build to read instead of dist/figdown.js
// Exit: 0 clean (or no --strict) · 1 finding under --strict, a control that did
//   not bite, or under --mutate an oracle that missed its mutant · 2 usage,
//   nothing to check, or a stale mutation anchor.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const REGISTRY = 'tools/reading-rules.tsv';
const MUTANTS = 'tools/oracle-mutations.tsv';
const USAGE = 'usage: node tools/oracle-coverage.js [--strict] [--verbose] [--mutate]';
// The genre documents option-cells.js compares.
const DOCS = ['block', 'bitfield', 'table', 'experimental/flowchart', 'experimental/sequence',
  'experimental/statechart', 'experimental/timing', 'experimental/topology'];
const GENRES = new Set(('block topology flowchart statechart sequence bitfield table timing chart '
  + 'scene diagnostics').split(' '));
const KINDS = ['DRAWN', 'MODEL', 'PROSE'];

class ToolError extends Error {}
const read = rel => {
  try { return fs.readFileSync(path.resolve(ROOT, rel), 'utf8'); } catch (e) { throw new ToolError('cannot read ' + rel + ': ' + e.code); }
};

// The lines of a Markdown file, each marked when it is a fence or inside one.
function mdLines(rel) {
  let fence = false;
  return read(rel).split(/\r?\n/).map(text => {
    if (/^\s*(```|~~~)/.test(text)) { fence = !fence; return { text, fenced: true }; }
    return { text, fenced: fence };
  });
}

// `<file> SM.<k>` and `<file> DEF.<k>` -> the text of the item.
function harvest() {
  const want = new Map();
  let sm = 0, def = 0;
  for (const d of DOCS) {
    const file = 'spec/genres/' + d + '.md';
    const L = mdLines(file);
    const heading = re => L.findIndex(l => !l.fenced && re.test(l.text));

    const s = heading(/^## Semantic model \(normative/);
    let k = 0;
    for (let i = s + 1; s >= 0 && i < L.length; i++) {
      if (L[i].fenced) continue;
      if (/^###? /.test(L[i].text)) break;
      if (/^(\d+\.|[-*])\s/.test(L[i].text)) { want.set(file + ' SM.' + (++k), L[i].text); sm++; }
    }

    const t = heading(/^## Defaults/);
    let i = t + 1;
    while (t >= 0 && i < L.length && !/^\|/.test(L[i].text) && !/^## /.test(L[i].text)) i++;
    let n = 0;
    // The two lines skipped are the table's header and its rule.
    for (i += 2; t >= 0 && i < L.length && /^\|/.test(L[i].text); i++) { want.set(file + ' DEF.' + (++n), L[i].text); def++; }
  }
  return { want, sm, def };
}

function dataLines(rel) {
  return read(rel).split(/\r?\n/).filter(l => l !== '' && l[0] !== '#');
}

function loadRegistry() {
  const gapsLines = read(REGISTRY).split(/\r?\n/).filter(l => /^#gaps\b/.test(l));
  const m = gapsLines.length === 1 && /^#gaps (\d+)$/.exec(gapsLines[0]);
  if (!m) throw new ToolError(REGISTRY + ' needs exactly one line `#gaps <n>`');
  const [header, ...lines] = dataLines(REGISTRY);
  if (header !== 'rule\tgenre\tkind\tsource\tref\toracle\tstatement') throw new ToolError(REGISTRY + ': unexpected header row');
  if (!lines.length) throw new ToolError(REGISTRY + ' holds no rule');
  const rows = lines.map(l => {
    const cells = l.split('\t');
    const [rule, genre, kind, source = '', ref = '', oracle = '', statement] = cells;
    const hash = source.indexOf('#');
    return {
      cells: cells.length, rule, genre, kind, source, ref, oracle, statement,
      file: hash < 0 ? source : source.slice(0, hash),
      heading: hash < 0 ? '' : source.slice(hash + 1),
      oracles: oracle === 'none' || oracle === '' ? [] : oracle.split(' | '),
    };
  });
  return { rows, baseline: Number(m[1]) };
}

function checkNames(rows, names) { // check 1
  const out = [];
  for (const r of rows) for (const o of r.oracles) if (!names.includes(o)) out.push('check 1 ' + r.rule + ': unknown oracle "' + o + '"');
  return out;
}

function checkOrphans(rows, names) { // check 2
  const used = new Set(rows.filter(r => r.kind === 'DRAWN').flatMap(r => r.oracles));
  return names.filter(n => !used.has(n)).map(n => 'check 2 orphan oracle "' + n + '"');
}

function checkHarvest(rows, want) { // check 3
  const out = [], have = new Map();
  for (const r of rows) {
    if (r.ref === '-') continue;
    const m = /^((?:SM|DEF)\.[1-9]\d*)([ab]?)$/.exec(r.ref);
    if (!m) continue; // check 5 reports it
    const key = r.file + (r.heading ? '#' + r.heading : '') + ' ' + m[1];
    if (!have.has(key)) have.set(key, []);
    have.get(key).push(m[2]);
  }
  const short = t => t.slice(0, 60);
  for (const [key, text] of want) {
    const [file, ref] = key.split(' ');
    const got = have.get(key);
    if (!got) { out.push('check 3 ' + file + ': no row for ' + ref + ' "' + short(text) + '"'); continue; }
    const s = got.slice().sort().join(',');
    if (s !== '' && s !== 'a,b') {
      out.push('check 3 ' + file + ': ' + ref + ' needs one row, or one `a` and one `b` row; it has '
        + got.map(x => ref + x).join(', ') + ' "' + short(text) + '"');
    }
  }
  for (const key of have.keys()) {
    if (want.has(key)) continue;
    const [file, ref] = key.split(' ');
    out.push('check 3 ' + file + ': extra ref ' + ref + ', the document has no such item');
  }
  return out;
}

function checkSources(rows) { // check 4
  const out = [], cache = new Map();
  for (const r of rows) {
    if (!r.file || !fs.existsSync(path.join(ROOT, r.file))) { out.push('check 4 ' + r.rule + ': no file "' + r.file + '"'); continue; }
    if (!r.heading) {
      if (r.ref === '-') out.push('check 4 ' + r.rule + ': a row with ref `-` needs `<path>#<heading text>`');
      continue;
    }
    if (!cache.has(r.file)) {
      cache.set(r.file, mdLines(r.file).filter(l => !l.fenced && /^#+ /.test(l.text)).map(l => l.text.replace(/^#+ /, '')));
    }
    if (!cache.get(r.file).some(h => h.startsWith(r.heading))) out.push('check 4 ' + r.rule + ': no heading "' + r.heading + '" in ' + r.file);
  }
  return out;
}

function checkRows(rows) { // check 5
  const out = [], seen = new Set();
  for (const r of rows) {
    const bad = why => out.push('check 5 ' + r.rule + ': ' + why);
    if (r.cells !== 7) bad(r.cells + ' cells, not 7');
    if (!/^[a-z0-9.-]+$/.test(r.rule)) bad('illegal rule id');
    if (seen.has(r.rule)) bad('rule id used twice');
    seen.add(r.rule);
    if (!GENRES.has(r.genre)) bad('unknown genre "' + r.genre + '"');
    if (!KINDS.includes(r.kind)) bad('unknown kind "' + r.kind + '"');
    if (!/^(spec|read)\//.test(r.file)) bad('source is not under spec/ or read/');
    if (!/^(-|(SM|DEF)\.[1-9]\d*[ab]?)$/.test(r.ref)) bad('illegal ref "' + r.ref + '"');
    if (!r.oracle) bad('empty oracle cell (write `none`)');
    else if (r.kind !== 'DRAWN' && r.oracle !== 'none') bad('only a DRAWN row may name an oracle');
    if (!r.statement) bad('empty statement');
  }
  return out;
}

const gapRows = rows => rows.filter(r => r.kind === 'DRAWN' && r.oracle === 'none');

function checkGaps(rows, baseline) { // check 6
  const n = gapRows(rows).length;
  if (n > baseline) return ['check 6 gap count rose to ' + n + ' (baseline ' + baseline + '): register an oracle or raise #gaps in this commit'];
  if (n < baseline) return ['check 6 gap count fell: lower #gaps to ' + n];
  return [];
}

// checks 1 and 3 must each find the damage done to a copy of the registry.
function control(rows, names, want) {
  const missed = [];
  const named = rows.findIndex(r => r.oracles.length);
  const wrong = named < 0 ? '' : rows[named].oracles[0] + ' (misspelt)';
  const misspelt = rows.map((r, i) => (i === named ? { ...r, oracles: [wrong] } : r));
  if (named < 0 || !checkNames(misspelt, names).some(f => f.includes('"' + wrong + '"'))) missed.push('check 1');
  const item = rows.find(r => /^SM\.\d+$/.test(r.ref) && want.has(r.file + ' ' + r.ref));
  const without = item ? rows.filter(r => !(r.file === item.file && r.ref === item.ref)) : rows;
  if (!item || !checkHarvest(without, want).some(f => f.startsWith('check 3 ' + item.file + ': no row for ' + item.ref + ' '))) missed.push('check 3');
  return missed;
}

function check(names, strict, verbose) {
  const { rows, baseline } = loadRegistry();
  const { want, sm, def } = harvest();
  if (!want.size) throw new ToolError('no Semantic-model item and no Defaults row was harvested');

  const missed = control(rows, names, want);
  if (missed.length) {
    console.log('CONTROL DID NOT BITE: ' + missed.join(', '));
    return 1;
  }

  const findings = [].concat(checkNames(rows, names), checkOrphans(rows, names), checkHarvest(rows, want),
    checkSources(rows), checkRows(rows), checkGaps(rows, baseline));
  const count = k => rows.filter(r => r.kind === k).length;
  const gaps = gapRows(rows);

  console.log('oracle-coverage: ' + rows.length + ' rules (' + KINDS.map(k => count(k) + ' ' + k).join(', ') + ') from '
    + DOCS.length + ' genre documents (' + sm + ' SM items, ' + def + ' DEF rows, '
    + rows.filter(r => r.ref === '-').length + ' V rows); ' + names.length + ' oracles; '
    + gaps.length + ' DRAWN rules without an oracle');
  if (verbose) {
    for (const n of names) {
      console.log('  oracle "' + n + '": ' + rows.filter(r => r.oracles.includes(n)).map(r => r.rule).join(', '));
    }
  }
  if (gaps.length) {
    console.log('\nrules without an oracle:');
    for (const r of gaps) console.log('  ' + r.rule + (verbose ? ' — ' + r.statement : ''));
  }
  if (findings.length) {
    console.log('');
    for (const f of findings) console.log('FINDING ' + f);
  }
  return strict && findings.length ? 1 : 0;
}

function mutate(verbose) {
  const { rows } = loadRegistry();
  const rules = new Map(rows.map(r => [r.rule, r]));
  const [header, ...lines] = dataLines(MUTANTS);
  if (header !== 'id\trule\tfind\treplace') throw new ToolError(MUTANTS + ': unexpected header row');
  if (!lines.length) throw new ToolError(MUTANTS + ' holds no mutant');
  const unescape = s => s.replace(/\\t/g, '\t').replace(/\\n/g, '\n');
  const ids = new Set();
  const mutants = lines.map(l => {
    const cells = l.split('\t');
    const [id, rule, find, replace] = cells;
    if (cells.length !== 4 || !id || !find) throw new ToolError(MUTANTS + ': a row needs id, rule, find, replace: ' + l.slice(0, 60));
    if (ids.has(id)) throw new ToolError(MUTANTS + ': id used twice: ' + id);
    ids.add(id);
    const row = rules.get(rule);
    if (!row || row.kind !== 'DRAWN') throw new ToolError(MUTANTS + ': ' + id + ' names no DRAWN rule: ' + rule);
    return { id, row, find: unescape(find), replace: unescape(replace) };
  });

  const dist = path.resolve(process.env.FIGDOWN_DIST || path.join(ROOT, 'dist', 'figdown.js'));
  const src = read(dist);
  let stale = 0, missed = 0, caught = 0, expected = 0;
  for (const m of mutants) {
    const n = src.split(m.find).length - 1;
    if (n !== 1) { console.log('ANCHOR-STALE' + ' ' + m.id + ' (' + n + ' occurrences)'); stale++; continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fd-mutant-'));
    let r;
    try {
      const file = path.join(dir, 'figdown.js');
      fs.writeFileSync(file, src.replace(m.find, () => m.replace));
      r = spawnSync(process.execPath, [path.join(__dirname, 'semantic-check.js')],
        { env: { ...process.env, FIGDOWN_DIST: file }, encoding: 'utf8', timeout: 60000 });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    const timedOut = !!r.error && r.error.code === 'ETIMEDOUT';
    if (!timedOut && r.status !== 0 && r.status !== 1) {
      throw new ToolError(m.id + ': semantic-check ended with ' + (r.error ? r.error.code : r.signal || 'exit ' + r.status));
    }
    if (timedOut || r.status === 1) {
      caught++;
      console.log('CAUGHT   ' + m.id + (timedOut ? ' (timeout)' : ''));
      if (verbose) for (const l of (r.stdout || '').split('\n').filter(x => x.startsWith('FAIL '))) console.log('  ' + l);
    } else if (!m.row.oracles.length) {
      expected++;
      console.log('SURVIVED ' + m.id + ' (rule has no oracle: expected)');
    } else {
      missed++;
      console.log('SURVIVED ' + m.id + ' (oracle ' + m.row.oracle + ' does not bite)');
    }
  }
  console.log('\noracle-coverage --mutate: ' + mutants.length + ' mutants; ' + caught + ' caught, ' + expected
    + ' expected survivors, ' + missed + ' oracle misses, ' + stale + ' stale anchors');
  return stale ? 2 : missed ? 1 : 0;
}

function main(argv) {
  const unknown = argv.filter(a => !['--strict', '--verbose', '--mutate'].includes(a));
  if (unknown.length) {
    console.error('oracle-coverage: unknown argument ' + unknown[0] + '\n' + USAGE);
    return 2;
  }
  const verbose = argv.includes('--verbose');
  if (argv.includes('--mutate')) return mutate(verbose);
  const names = require('./semantic-check.js').oracles.map(o => o.name);
  return check(names, argv.includes('--strict'), verbose);
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (e) {
  console.error('oracle-coverage: ' + (e instanceof ToolError ? e.message : e.stack));
  process.exitCode = 2;
}
