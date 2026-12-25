#!/usr/bin/env node
'use strict';
// run-gates.js — runs the `gate:*` scripts of package.json and times them; as `gate:runner` it tests itself on a scratch package.
//
//   node tools/run-gates.js                    every gate, one at a time (npm test)
//   node tools/run-gates.js --jobs=N           up to N gates at once, N from 1 to 64
//   node tools/run-gates.js --only=A[,B...]    the named gates only, to re-run a red one
//   node tools/run-gates.js --selftest         the runner's own test
//
// The gate list has one home, the `gate:*` keys of package.json, run in the
// order they are written. Exit 0: every gate passed. Exit 1: a gate failed.
// Exit 2: the run itself cannot be trusted (usage, no gates, a gate that wrote
// into the tree during a parallel run).

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

// Gates that hold a wall-clock limit. Their verdict depends on how busy the
// machine is, so in a parallel run each of them runs with nothing beside it.
//   gate:kroki   a render time limit on the service under test
//   gate:mcp     the server's default render deadline applies to every render
// A new gate with a time limit is added here in the commit that adds it.
const EXCLUSIVE = ['gate:kroki', 'gate:mcp'];

// A parallel run refuses to start over untracked files in these directories.
const READ_DIRS = ['tools/', 'conformance/', 'examples/', 'figures/'];

const MAX_JOBS = 64;
const USAGE = 'usage: node tools/run-gates.js [--jobs=N] [--only=NAME[,NAME...]] [--selftest]\n' +
  '       N is an integer from 1 to ' + MAX_JOBS;

function parseArgs(argv) {
  const o = { jobs: 1, only: null, selftest: false };
  for (const a of argv) {
    let m;
    if (a === '--selftest') o.selftest = true;
    else if ((m = /^--jobs=(\d+)$/.exec(a))) {
      o.jobs = Number(m[1]);
      if (o.jobs < 1 || o.jobs > MAX_JOBS) return null;
    } else if ((m = /^--only=(.+)$/.exec(a))) o.only = m[1].split(',');
    else return null;
  }
  if (o.selftest && argv.length > 1) return null;
  return o;
}

// The command is split on single spaces and started without a shell, so a gate
// command cannot carry quoted arguments.
function command(script) {
  const a = script.split(' ');
  return { bin: a[0] === 'node' ? process.execPath : a[0], args: a.slice(1) };
}

const now = () => Number(process.hrtime.bigint()) / 1e9;
const secs = (s) => s.toFixed(1);

function opening(gate) {
  console.log('');
  console.log('=== GATE ' + gate.name + '  [' + gate.script + '] ===');
}

function closing(gate) {
  console.log('--- ' + gate.name + ': ' + (gate.code === 0 ? 'PASS' : 'FAIL (exit ' + gate.code + ')') +
    '  (' + secs(gate.time) + ' s) ---');
}

function runSerial(gates, root) {
  for (const gate of gates) {
    opening(gate);
    const { bin, args } = command(gate.script);
    const t0 = now();
    const r = spawnSync(bin, args, { cwd: root, stdio: 'inherit' });
    gate.time = now() - t0;
    if (r.error) console.error('    spawn error: ' + r.error.message);
    gate.code = (r.status === null || r.status === undefined) ? 1 : r.status;
    closing(gate);
  }
}

// One gate with both output streams collected into one list, in arrival order.
function capture(gate, root) {
  return new Promise((resolve) => {
    const chunks = [];
    const t0 = now();
    let done = false;
    const finish = (status) => {
      if (done) return;
      done = true;
      gate.time = now() - t0;
      gate.code = (status === null || status === undefined) ? 1 : status;
      gate.output = Buffer.concat(chunks);
      resolve();
    };
    const failed = (e) => chunks.push(Buffer.from('    spawn error: ' + e.message + '\n'));
    const { bin, args } = command(gate.script);
    let child;
    try {
      child = spawn(bin, args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
      failed(e);
      finish(1);
      return;
    }
    child.stdout.on('data', (d) => chunks.push(d));
    child.stderr.on('data', (d) => chunks.push(d));
    child.on('error', (e) => {
      failed(e);
      if (child.pid === undefined) setImmediate(finish, 1);
    });
    child.on('close', (status) => finish(status));
  });
}

async function runParallel(gates, root, jobs, exclusive) {
  let printed = 0;
  // A block is printed when its gate and every gate before it have finished.
  const flush = () => {
    while (printed < gates.length && gates[printed].output !== undefined) {
      const gate = gates[printed++];
      opening(gate);
      process.stdout.write(gate.output);
      if (gate.output.length && gate.output[gate.output.length - 1] !== 10) process.stdout.write('\n');
      closing(gate);
    }
  };
  const pool = async (list, width) => {
    let next = 0;
    const worker = async () => {
      while (next < list.length) {
        await capture(list[next++], root);
        flush();
      }
    };
    await Promise.all(Array.from({ length: Math.min(width, list.length) }, worker));
  };
  await pool(gates.filter((g) => !exclusive.includes(g.name)), jobs);
  await pool(gates.filter((g) => exclusive.includes(g.name)), 1);
}

// The tree as git sees it, or null when git cannot say (not a checkout).
function treeStatus(root) {
  const r = spawnSync('git', ['--no-optional-locks', 'status', '--porcelain', '--untracked-files=all'],
    { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error || r.status !== 0) return null;
  return r.stdout.split('\n').filter(Boolean);
}

function summary(gates, wall, jobs) {
  const slowest = gates.slice().sort((a, b) => b.time - a.time);
  const shown = process.env.FIGDOWN_GATE_TIMES === 'all' ? slowest : slowest.slice(0, 10);
  const bad = gates.filter((g) => g.code !== 0);
  const summed = gates.reduce((n, g) => n + g.time, 0);
  console.log('');
  console.log('=== GATE TIMES (slowest first) ===');
  for (const g of shown) console.log(secs(g.time).padStart(6) + ' s  ' + g.name);
  console.log('=== GATE SUMMARY: ' + (gates.length - bad.length) + '/' + gates.length + ' passed  (total ' +
    secs(wall) + ' s wall, ' + secs(summed) + ' s summed, jobs ' + jobs + ') ===');
  if (bad.length) {
    console.log('FAILED GATES:');
    for (const g of bad) console.log('  ' + g.name + '  [' + g.script + ']  exit ' + g.code);
    return 1;
  }
  console.log('ALL GATES GREEN');
  return 0;
}

function refuse(message) {
  console.error(message);
  return 2;
}

// Runs the gates of the package in the working directory; resolves to the exit
// code. `opts.exclusive` replaces EXCLUSIVE, for the selftest's own package.
async function main(argv, opts) {
  const exclusive = (opts && opts.exclusive) || EXCLUSIVE;
  const o = parseArgs(argv);
  if (!o) return refuse(USAGE);
  if (o.selftest) return selftest();

  const root = process.cwd();
  let scripts;
  try {
    scripts = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts || {};
  } catch (e) {
    return refuse('run-gates: cannot read package.json: ' + e.message);
  }
  const all = Object.keys(scripts).filter((k) => k.startsWith('gate:'));
  if (!all.length) return refuse('npm test — no gate:* scripts found; refusing to report success');
  const stray = exclusive.filter((n) => !all.includes(n));
  if (stray.length) return refuse('run-gates: the exclusive list names no gate of package.json: ' + stray.join(', '));
  const unknown = (o.only || []).filter((n) => !all.includes(n));
  if (unknown.length) return refuse('run-gates: no such gate: ' + unknown.join(', '));
  const gates = all.filter((n) => !o.only || o.only.includes(n))
    .map((name) => ({ name, script: scripts[name] }));

  let before = null;
  if (o.jobs > 1) {
    before = treeStatus(root);
    if (!before) return refuse('run-gates: --jobs needs a git checkout (`git status` failed)');
    const loose = before.filter((l) => l.startsWith('?? ') &&
      READ_DIRS.some((d) => l.slice(3).replace(/^"/, '').startsWith(d)));
    if (loose.length) {
      return refuse('run-gates: --jobs refuses untracked files a gate could read:\n' + loose.join('\n'));
    }
  }

  const t0 = now();
  if (o.jobs > 1) await runParallel(gates, root, o.jobs, exclusive);
  else runSerial(gates, root);
  const code = summary(gates, now() - t0, o.jobs);

  if (o.jobs > 1) {
    const after = treeStatus(root);
    const diff = !after ? ['(`git status` failed after the run)'] : [
      ...before.filter((l) => !after.includes(l)).map((l) => '  gone: ' + l),
      ...after.filter((l) => !before.includes(l)).map((l) => '  new:  ' + l),
    ];
    if (diff.length) {
      return refuse(diff.join('\n') + '\nrun-gates: a gate wrote into the tree; parallel verdicts are not trusted');
    }
  }
  return code;
}

// ── selftest ─────────────────────────────────────────────────────────────────
// Runs the runner on a scratch package of small fake gates. It never runs the
// real gate list, which holds this test.

const NOISY_LINES = 2000;

// Every fake gate can record its own interval in the file TIMELOG names, and
// stay alive for HOLD_MS so that two gates started together do overlap.
const PRELUDE = `'use strict';
const fs = require('fs');
const log = (edge) => process.env.TIMELOG &&
  fs.appendFileSync(process.env.TIMELOG, require('path').basename(__filename, '.js') + ' ' + edge + ' ' + Date.now() + '\\n');
log('start');
process.on('exit', () => log('end'));
if (process.env.HOLD_MS) setTimeout(() => {}, Number(process.env.HOLD_MS));
`;

const FAKES = {
  pass: "console.log('pass gate ran');",
  fail: "console.log('fail gate ran'); process.exitCode = 3;",
  noisy: 'for (let i = 0; i < ' + NOISY_LINES + "; i++) (i % 2 ? process.stderr : process.stdout).write('noisy line ' + i + '\\n');",
  slow: 'setTimeout(() => {}, 300);',
};

function writePackage(dir, names) {
  const scripts = {};
  for (const n of names) scripts['gate:' + n] = 'node ' + n + '.js';
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts }, null, 2) + '\n');
}

// The runner in a process of its own, so that inherited stdio can be read too.
function runIn(dir, args, exclusive, env) {
  const code = 'require(' + JSON.stringify(__filename) + ').main(' + JSON.stringify(args) + ', ' +
    JSON.stringify({ exclusive }) + ').then((c) => { process.exitCode = c; });';
  const r = spawnSync(process.execPath, ['-e', code],
    { cwd: dir, encoding: 'utf8', env: Object.assign({}, process.env, env), maxBuffer: 16 * 1024 * 1024 });
  return { status: r.status, out: r.stdout || '', err: r.stderr || '' };
}

function initRepo(dir) {
  const git = (...args) => spawnSync('git', ['-c', 'user.name=selftest', '-c', 'user.email=selftest@localhost',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=no-hooks', ...args], { cwd: dir, encoding: 'utf8' });
  const first = git('init', '-q');
  if (first.error) return false;
  for (const r of [first, git('add', '-A'), git('commit', '-q', '-m', 'selftest')]) {
    if (r.status !== 0) throw new Error('selftest: cannot prepare the scratch repository: ' + r.stderr);
  }
  return true;
}

function selftest() {
  const assert = require('assert');
  const made = [];
  const scratch = () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'run-gates-'));
    made.push(d);
    return d;
  };
  const step = (text) => console.log('OK  run-gates ' + text);
  // A git variable inherited from a hook would point git at the real tree.
  for (const k of Object.keys(process.env)) if (/^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR)$/.test(k)) delete process.env[k];

  const blocks = (out) => out.split('\n').filter((l) => l.startsWith('=== GATE gate:')).map((l) => l.split(' ')[2]);
  const block = (text, name) => text.slice(text.indexOf('=== GATE ' + name + ' '), text.indexOf('--- ' + name + ': '));
  const verdicts = (out) => out.split('\n').filter((l) => /^--- gate:/.test(l)).map((l) => l.replace(/  \([\d.]+ s\) ---$/, ''));
  const order = ['gate:pass', 'gate:fail', 'gate:noisy', 'gate:slow'];
  const names = Object.keys(FAKES);
  const lines = (text) => (text.match(/^noisy line \d+$/gm) || []).length;

  try {
    const dir = scratch();
    for (const n of names) fs.writeFileSync(path.join(dir, n + '.js'), PRELUDE + FAKES[n] + '\n');
    writePackage(dir, names);

    const serial = runIn(dir, [], []);
    assert.strictEqual(serial.status, 1, 'serial exit: ' + serial.err);
    assert(/^=== GATE SUMMARY: 3\/4 passed  \(total [\d.]+ s wall, [\d.]+ s summed, jobs 1\) ===$/m.test(serial.out), 'serial summary');
    assert(/^FAILED GATES:\n  gate:fail  \[node fail\.js\]  exit 3$/m.test(serial.out), 'serial names the failing gate');
    assert.deepStrictEqual(blocks(serial.out), order, 'serial order');
    assert.strictEqual(lines(serial.out) + lines(serial.err), NOISY_LINES, 'serial output');
    step('serial: 3/4, the failing gate named with its exit code, package order');

    if (!initRepo(dir)) {
      console.log('OK  run-gates --jobs steps skipped (no git)');
    } else {
      const par = runIn(dir, ['--jobs=4'], []);
      assert.strictEqual(par.status, serial.status, 'parallel exit: ' + par.err);
      assert.deepStrictEqual(verdicts(par.out), verdicts(serial.out), 'parallel verdicts');
      assert.deepStrictEqual(blocks(par.out), order, 'parallel block order');
      for (const n of order) {
        assert.strictEqual(lines(block(par.out, n)), n === 'gate:noisy' ? NOISY_LINES : 0, 'lines in the block of ' + n);
      }
      step('--jobs=4: the same verdicts and exit, whole blocks in package order');

      const timelog = path.join(scratch(), 'times');
      const excl = runIn(dir, ['--jobs=4'], ['gate:pass'], { TIMELOG: timelog, HOLD_MS: '300' });
      assert.strictEqual(excl.status, 1, 'exclusive run exit: ' + excl.err);
      assert.deepStrictEqual(blocks(excl.out), order, 'exclusive run block order');
      const at = {};
      for (const l of fs.readFileSync(timelog, 'utf8').trim().split('\n')) {
        const [name, edge, ms] = l.split(' ');
        (at[name] = at[name] || {})[edge] = Number(ms);
      }
      assert.deepStrictEqual(Object.keys(at).sort(), names.slice().sort(), 'every gate recorded its interval');
      for (const n of names.filter((x) => x !== 'pass')) {
        assert(at.pass.start >= at[n].end, 'the exclusive gate overlaps ' + n);
      }
      step('--jobs=4: an exclusive gate starts after every other gate has ended');

      fs.writeFileSync(path.join(dir, 'writer.js'), "require('fs').writeFileSync('written.txt', 'x');\n");
      writePackage(dir, [...names, 'writer']);
      spawnSync('git', ['add', 'writer.js'], { cwd: dir });
      const wrote = runIn(dir, ['--jobs=4'], []);
      assert.strictEqual(wrote.status, 2, 'write check exit: ' + wrote.err);
      assert(wrote.err.includes('a gate wrote into the tree; parallel verdicts are not trusted'), 'write check message');
      assert(wrote.err.includes('written.txt'), 'write check names the file');
      step('--jobs=4: a gate that writes into the tree exits 2');
    }

    const empty = scratch();
    writePackage(empty, []);
    const none = runIn(empty, [], []);
    assert(none.status === 2 && none.err.includes('no gate:* scripts found'), 'no gates: ' + none.err);
    const zero = runIn(dir, ['--jobs=0'], []);
    assert(zero.status === 2 && zero.err.includes('usage:'), '--jobs=0: ' + zero.err);
    const other = runIn(dir, ['--only=nonexistent'], []);
    assert(other.status === 2 && other.err.includes('no such gate: nonexistent'), '--only=nonexistent: ' + other.err);
    step('refusals: no gates, --jobs=0 and an unknown --only name exit 2');
    return 0;
  } catch (e) {
    console.error('FAIL run-gates selftest: ' + e.message);
    return 1;
  } finally {
    for (const d of made) fs.rmSync(d, { recursive: true, force: true });
  }
}

module.exports = { main, EXCLUSIVE };

if (require.main === module) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; });
}
