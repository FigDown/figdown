#!/usr/bin/env node
// check-mode-check.js — `build-svg.js --check` says what it promises to say.
//
// The mode exists so a CI job can ask, without writing anything, whether the
// committed `.svg` files are what this engine would write now. Each verdict
// and its exit code is exercised on a scratch copy: ok, engine-lag (version
// attribute only: exit 0), would-change, STALE, missing, error (exit 1), an
// empty corpus (exit 2), recorded render options, and that the mode never
// writes.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const BUILD = path.join(__dirname, 'build-svg.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'figdown-check-'));
const fd = path.join(dir, 'a.fd'), svg = path.join(dir, 'a.svg');
const run = args => cp.spawnSync(process.execPath, [BUILD, ...args], { encoding: 'utf8' });
let bad = 0;
const expect = (name, ok, extra) => { console.log((ok ? 'ok    ' : 'FAIL  ') + name + (ok ? '' : '  ' + (extra || ''))); if (!ok) bad++; };

fs.writeFileSync(fd, 'figdown 0.1 block\nnode a "A"\nnode b "B"\nedge a -> b\n');
run([fd]);
const built = fs.readFileSync(svg, 'utf8');

let r = run(['--check', fd]);
expect('a fresh artifact is ok and exits 0', r.status === 0 && /^ok /m.test(r.stdout), r.stdout);
expect('--check writes nothing', fs.readFileSync(svg, 'utf8') === built);

fs.writeFileSync(svg, built.replace(/data-engine-version="[^"]*"/, 'data-engine-version="0.0-old"'));
r = run(['--check', fd]);
expect('an older engine with identical drawing is engine-lag and exits 0', r.status === 0 && /^engine-lag /m.test(r.stdout), r.stdout);

fs.writeFileSync(svg, built.replace(/data-engine-version="[^"]*"/, 'data-engine-version="0.0-old"').replace(/viewBox="0 0 (\d+) /, 'viewBox="0 0 1 '));
r = run(['--check', fd]);
expect('a drawing that would change is would-change, shows the sizes, exits 1', r.status === 1 && /^would-change .*canvas 1x/m.test(r.stdout), r.stdout);

fs.writeFileSync(svg, built);
fs.writeFileSync(fd, fs.readFileSync(fd, 'utf8') + 'node c "C"\n');
r = run(['--check', fd]);
expect('a source edited after the build is STALE and exits 1', r.status === 1 && /^STALE /m.test(r.stdout), r.stdout);

fs.unlinkSync(svg);
r = run(['--check', fd]);
expect('no paired artifact is missing and exits 1', r.status === 1 && /^missing /m.test(r.stdout), r.stdout);
expect('--check still wrote nothing', !fs.existsSync(svg));

fs.writeFileSync(fd, 'figdown 0.1 block\nnode a "A"\nedge a ->\n');
r = run(['--check', fd]);
expect('a source that does not build is an error and exits 1', r.status === 1 && /1 error/.test(r.stdout), r.stdout);
expect('an error verdict names its file on stdout', /^error +.*a\.fd$/m.test(r.stdout), r.stdout);

// The options an artifact records are the ones it is checked with.
fs.writeFileSync(fd, 'figdown 0.1 block\ntitle "T"\nnode a "A"\n');
run(['--with-title', fd]);
r = run(['--check', fd]);
expect('an artifact built --with-title is ok under a flag-less --check', r.status === 0 && /^ok /m.test(r.stdout), r.stdout);
fs.unlinkSync(svg);

const empty = path.join(dir, 'empty');
fs.mkdirSync(empty);
r = run(['--check', empty]);
expect('a path with no .fd exits 2, not a clean check', r.status === 2 && /no \.fd under/.test(r.stderr), r.stdout + r.stderr);

// --version: one line, the engine version, nothing else.
r = run(['--version']);
expect('--version prints the engine version only', r.status === 0 && /^\d+\.\d+(\.\d+|-dev\.\d+)?\n$/.test(r.stdout), r.stdout + r.stderr);
// --report-pt: body text in points once the figure is scaled into a box.
fs.writeFileSync(fd, 'figdown 0.1 block\nnode a "A"\nnode b "B"\nedge a -> b\n');
r = run(['--report-pt=100x100', fd]);
expect('--report-pt prints points and the summary, and fails under 14 pt', r.status === 1 && /^FAIL +\d+\.\d pt /m.test(r.stdout) && /report-pt 100x100 pt: 1 figure/.test(r.stdout), r.stdout);
r = run(['--report-pt=100x100', '--pt-min=1', '--pt-warn=2', fd]);
expect('thresholds are overridable', r.status === 0 && /^ok /m.test(r.stdout), r.stdout);
r = run(['--report-pt=100x100', '--pt-min=1', '--pt-warn=9999', fd]);
expect('a figure under --pt-warn only warns and exits 0', r.status === 0 && /^WARN /m.test(r.stdout), r.stdout);
expect('--report-pt wrote nothing', !fs.existsSync(svg));
// --model: the parsed semantic model as JSON, from a .fd or from the source embedded in its .svg.
fs.writeFileSync(fd, 'figdown 0.1 block\nnode a "A"\nnode b "B"\nedge a -> b\n');
run([fd]);
r = run(['--model', fd]);
let mj = null; try { mj = JSON.parse(r.stdout); } catch (e) { /* reported below */ }
expect('--model prints the sections as JSON with the nodes and the edge', r.status === 0 && Array.isArray(mj) && mj[0].nodes.length === 2 && mj[0].edges.length === 1, r.stdout.slice(0, 200));
const rs = run(['--model', svg]);
expect('--model on the .svg recovers the same model from the embedded source', rs.status === 0 && rs.stdout === r.stdout);
const before = fs.readFileSync(svg, 'utf8');
fs.writeFileSync(fd, 'figdown 0.1 block\nnode a "A"\nedge a ->\n');
r = run(['--model', fd]);
expect('--model on a source that does not build prints diagnostics on stderr, nothing on stdout, exit 1', r.status === 1 && r.stdout === '' && /Line 3/.test(r.stderr), r.stderr);
expect('--model wrote nothing', fs.readFileSync(svg, 'utf8') === before);
// A long diagnostic that repeats is printed once, then as `same as line N`.
fs.writeFileSync(fd, 'figdown 0.6 statechart\nnode a "A"\nnode b "B"\nnode c "C"\n');
r = run([fd]);
expect('a repeated long diagnostic prints once, then "same as line N"', r.status === 1 && /Line 3: same as line 2/.test(r.stderr) && /Line 4: same as line 2/.test(r.stderr) && (r.stderr.match(/is not the word/g) || []).length === 1, r.stderr.slice(0, 300));
fs.rmSync(dir, { recursive: true, force: true });
console.log('\n' + (bad ? bad + ' check-mode expectation(s) failed.' : 'check-mode: all expectations hold.'));
process.exit(bad ? 1 : 0);
