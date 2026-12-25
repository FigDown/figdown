#!/usr/bin/env node
// error-coverage-check.js — the static error literals no golden contains are
// exactly the ones conformance/ERROR-COVERAGE.md lists as residual.
//
// The computation is the one that document prints in its `sh` block: every
// err(<expr>, '<literal>') call site of editor/figdown.html whose message is one
// quoted string, matched against the concatenated *.errors.txt goldens of
// conformance/cases/ and conformance/experimental/. The computed uncovered set
// is compared with the bullets under "## Uncovered / residual" (the first
// backticked span of each bullet is a residual literal). The document's own
// block is also run, and must report the same numbers, so the two cannot drift.
//
// There is no engine override: the tool and the block read one file. To test
// another engine, run the tool in a scratch copy of the tree.
//
// Usage: node tools/error-coverage-check.js [--help]
// Exit 0 clean, 1 a finding, 2 usage, or nothing to check (no literal, no
// golden, or the document lacks the block or the section).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DOC = 'conformance/ERROR-COVERAGE.md';
const USAGE = 'usage: node tools/error-coverage-check.js [--help]';

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') { console.log(USAGE); process.exit(0); }
if (args.length) die('unknown argument ' + args[0] + '\n' + USAGE);

function die(msg) { console.error('error-coverage-check: ' + msg); process.exit(2); }
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const engine = read('editor/figdown.html');
const re = /err\(\s*[^,()]+\s*,\s*(["'])((?:\\.|(?!\1).)*)\1\s*\)/g;
const sites = [...engine.matchAll(re)].map((m) => m[2]);
const distinct = [...new Set(sites)];
if (!distinct.length) die('found no static err() literal in editor/figdown.html');

let gold = '', files = 0, lines = 0;
for (const d of ['cases', 'experimental'])
  for (const f of fs.readdirSync(path.join(ROOT, 'conformance', d)).filter((x) => x.endsWith('.errors.txt'))) {
    const t = read('conformance/' + d + '/' + f);
    gold += t; files++; lines += t.split('\n').filter((l) => l.trim()).length;
  }
if (!files) die('found no .errors.txt golden');

const plain = (x) => x.replace(/\\(.)/g, '$1');
const uncovered = distinct.map(plain).filter((x) => !gold.includes(x));

const doc = read(DOC);
const section = /^## Uncovered \/ residual[ \t]*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(doc);
if (!section) die(DOC + ' has no "## Uncovered / residual" section');
const block = /^```sh\r?\nnode -e '([\s\S]*?)'\r?\n```/m.exec(doc);
if (!block) die(DOC + " has no ```sh block of the form node -e '...'");

const fail = [];
const listed = new Set();
for (const b of section[1].split(/\r?\n/).filter((l) => l.startsWith('- '))) {
  const m = /`([^`]+)`/.exec(b);
  if (m) listed.add(m[1]);
  else fail.push('residual bullet names no literal in backticks: ' + b);
}
for (const x of uncovered)
  if (!listed.has(x)) fail.push('uncovered and not listed in ' + DOC + ': ' + x);
for (const x of listed)
  if (!uncovered.includes(x)) fail.push('listed in ' + DOC + ' but no longer computed (stale): ' + x);

const mine = [
  'static err() literals: ' + distinct.length + ' distinct (' + sites.length + ' call sites)',
  'fixture error lines:   ' + lines + ' across ' + files + ' files',
  'uncovered literals:    ' + uncovered.length,
];
const run = spawnSync(process.execPath, ['-e', block[1]], { cwd: ROOT, encoding: 'utf8' });
if (run.status !== 0) fail.push('the block of ' + DOC + ' does not run: ' + String(run.stderr).trim().split('\n').pop());
else {
  const theirs = run.stdout.split('\n');
  mine.forEach((want, i) => {
    if (theirs[i] !== want)
      fail.push('the block of ' + DOC + ' disagrees: it says "' + theirs[i] + '", the tool "' + want + '"');
  });
}

console.log('error-coverage-check');
for (const l of mine) console.log('  ' + l);
for (const f of fail) console.log('  ' + f);
if (fail.length) { console.log('FAIL  ' + fail.length + ' problem(s)'); process.exitCode = 1; }
else console.log('OK  the uncovered literals are the listed ones');
