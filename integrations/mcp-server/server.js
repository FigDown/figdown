#!/usr/bin/env node
'use strict';
// figdown-mcp — a Model Context Protocol server over stdio.
//
// WHY THIS EXISTS. FigDown's thesis is that an agent should read a figure's
// MEANING rather than a picture. MCP is how an agent reaches a tool, so this
// is the channel that carries the thesis to agents that have no skill
// installed, no repository checkout and no shell.
//
// ── THE ENGINE IS NOT COPIED HERE ──────────────────────────────────────────
// This repository has shipped SEVEN four-copy-drift incidents. There are four
// engine copies already (`editor/figdown.html`, hand-edited, plus the three
// generated from it: `dist/figdown.js`, `dist/figdown.mjs`,
// `skill/figdown/figdown.html`). This file adds NO fifth copy: it `require`s
// `dist/figdown.js`, exactly as `integrations/kroki-service/server.js` and
// `integrations/markdown-it-figdown/index.js` already do.
//
// `dist/figdown.js` is the right consumption point rather than merely an
// available one:
//   * it is the package's own `main` — what `require('figdown')` returns;
//   * it is the ONLY artifact with a module API (parse/render/artifact);
//   * `gate:dist` (tools/dist-check.js) already holds it to the reference
//     engine BEHAVIOURALLY — regenerating must be a byte-level no-op, both
//     builds must produce identical SVG, and every published `.fd` must parse
//     through it with the SAME ERROR SET as `editor/figdown.html`. That is
//     agreement on behaviour, not on a version string, and this server
//     inherits it for free. Consuming the editor HTML by string-slicing it
//     (as `tools/build-svg.js` must, being the thing that bootstraps the
//     others) would instead be a new, ungated coupling to a source layout.
//
// ── NO NETWORK, NO SERVICE, NO KEY ─────────────────────────────────────────
// Zero dependencies, including no MCP SDK: the stdio transport is
// newline-delimited JSON-RPC 2.0, which is ~80 lines, and taking a dependency
// to save them would be the first dependency in the whole project. Nothing
// here opens a socket, resolves a name or reads a credential. The only I/O is
// stdin/stdout and, on explicit request, reading a `.fd`/`.svg` and writing
// its sidecar `.svg`.
//
//   node integrations/mcp-server/server.js        # speaks MCP on stdin/stdout
//   node integrations/mcp-server/test.js          # the gate (npm run gate:mcp)

const fs = require('node:fs');
const path = require('node:path');

// ---------------------------------------------------------------------------
// Engine + docs lookup. Same shape as kroki-service: an env override, a
// co-located copy (a bundled/container layout), then the repository layout —
// which is also the npm tarball layout, since `dist/` and `skill/figdown/`
// ship at these paths.
// ---------------------------------------------------------------------------
const LIB = [
  process.env.FIGDOWN_LIB,
  path.join(__dirname, 'figdown.js'),
  path.join(__dirname, '..', '..', 'dist', 'figdown.js'),
].filter(Boolean).find(p => fs.existsSync(p));
if (!LIB) {
  console.error('figdown-mcp: dist/figdown.js not found — run: node tools/make-lib.js');
  process.exit(1);
}
const figdown = require(LIB);

const SKILL_DIR = [
  process.env.FIGDOWN_SKILL,
  path.join(__dirname, 'skill'),
  path.join(__dirname, '..', '..', 'skill', 'figdown'),
].filter(Boolean).find(p => fs.existsSync(p));

const SERVER_INFO = { name: 'figdown', title: 'FigDown', version: figdown.version };

// ---------------------------------------------------------------------------
// The genre router is DERIVED, never restated.
//
// SKILL.md's `<!-- skill-coverage: router -->` table is the one home of
// "genre on line 1 -> which reference file". Hardcoding a copy of it here
// would be the same defect as a fifth engine copy, one level down: a renamed
// reference file would leave this server confidently serving a 404. So the
// table is parsed at call time, by the same marker and the same cell shape
// `tools/skill-coverage.js` uses to gate it.
// ---------------------------------------------------------------------------
function ticks(cell) {
  const out = [];
  const re = /`([^`]+)`/g;
  let m;
  while ((m = re.exec(cell))) out.push(m[1].trim());
  return out;
}

function readRouter() {
  if (!SKILL_DIR) return null;
  const skill = path.join(SKILL_DIR, 'SKILL.md');
  if (!fs.existsSync(skill)) return null;
  const lines = fs.readFileSync(skill, 'utf8').split(/\r?\n/);
  const start = lines.findIndex(l => /<!--\s*skill-coverage:\s*router\s*-->/.test(l));
  if (start < 0) return null;
  const rows = new Map();
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i];
    if (!/^\s*\|/.test(l)) { if (rows.size) break; else continue; }
    const cells = l.split('|').slice(1, -1).map(c => c.trim());
    if (cells.length < 2) continue;
    if (cells.every(c => /^:?-+:?$/.test(c))) continue;
    const genres = ticks(cells[0]).filter(t => /^[a-z]+$/.test(t));
    if (!genres.length) continue;
    const md = c => ticks(c || '').filter(t => /\.md$/.test(t));
    for (const g of genres) rows.set(g, { frozen: md(cells[1]), exp: md(cells[2]) });
  }
  return rows.size ? rows : null;
}

// Task-shaped reference files: they answer a JOB rather than a genre, so they
// are not in the router table and SKILL.md names them in the prose beneath it.
const TASKS = {
  reading: 'reference/reading.md',
  transcribe: 'reference/transcribe.md',
};

// ---------------------------------------------------------------------------
// Result helpers.
//
// FAILURE MODEL, stated once because it is the whole point of the diagnostics:
// a `.fd` that does not parse is a NORMAL OUTCOME of a build, not an
// exception. The engine's `Line N: message` text is the product — it names the
// line, the reason and usually the replacement spelling — so it is returned
// verbatim in the content, never flattened into an `Error`, never turned into
// a JSON-RPC error, and never truncated.
//
// The three channels are kept distinct on purpose:
//   * JSON-RPC `error`  — protocol faults only (bad JSON, unknown method).
//   * `isError: true`   — the tool could not run at all (no such file, both
//                         `source` and `path` given). The caller's request was
//                         malformed; there is nothing to read.
//   * a normal result   — including PARSE FAILED. The tool did exactly its
//                         job: it reported why the document does not parse.
//                         `ok: false` in the first line says so unambiguously,
//                         and no client hides it as an error string.
// ---------------------------------------------------------------------------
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
function text(...blocks) {
  return { content: blocks.filter(b => b !== null && b !== undefined).map(t => ({ type: 'text', text: String(t) })) };
}
function toolError(msg) {
  return { content: [{ type: 'text', text: 'figdown-mcp: ' + msg }], isError: true };
}
function parseFailed(label, errors) {
  return text(
    'PARSE FAILED — ' + errors.length + ' diagnostic(s)' + (label ? ' in ' + label : '') + '.\n' +
    'This is a result, not a crash: each line names the 1-based line number, the reason,\n' +
    'and (for a retired spelling) what to write instead. Fix and call again.',
    collapseRepeats(errors).join('\n')
  );
}

// GEOMETRY-TIME REFUSAL (spec core §8, §8.4). A document whose source is
// impeccable line by line can still describe a drawing that states something
// it does not — a `group` band enclosing a non-member, a `pin` covering a node
// completely. Those come from `render`, not from `parse`, and core §8 makes
// them cost exactly what a parse error costs: nothing is drawn and no artifact
// is written. Reporting them under the PARSE FAILED banner would send the
// author to look for a typo on a line that has none, so they get their own
// heading and their own remedy sentence.
function figureRefused(label, errors) {
  return text(
    'FIGURE REFUSED — ' + errors.length + ' geometry-time diagnostic(s)' + (label ? ' in ' + label : '') + '.\n' +
    'The source parses clean; the DRAWING would state something the source does not,\n' +
    'so nothing was rendered and no artifact was written (spec core §8). Each line names\n' +
    'the line you can act on — usually the `pin` that fixed the position.',
    collapseRepeats(errors).join('\n')
  );
}

// WHICH CHANNEL REFUSED. `render()` reports parse errors when there are any and
// geometry-time diagnostics ONLY when there are none — the two are mutually
// exclusive by construction, because nothing is rendered for a document that
// does not parse. So asking the parser is enough to name the channel, and it
// is asked directly rather than inferred from the message text: a banner keyed
// on wording would go wrong the first time a message is reworded.
function refused(label, src, errors) {
  return figdown.parse(src).errors.length
    ? parseFailed(label, errors)
    : figureRefused(label, errors);
}

// `source` or `path`, never both, never neither. Returns {src, label, file} or
// throws a message string.
// ---------------------------------------------------------------------------
// WHAT THIS SERVER MAY TOUCH. A tool that takes a `path` from an agent is a
// file reader and a file writer in the agent's hands, so both are fenced:
//
//   FIGDOWN_ROOT               the directory tree the server may read and write
//                              (default: the directory it was started in)
//   FIGDOWN_MAX_SOURCE_BYTES   1 MiB    one document, inline or from disk
//   FIGDOWN_RENDER_TIMEOUT_MS  10000    wall clock of one tool call's rendering
//   FIGDOWN_RENDER_HEAP_MB     512      heap of that rendering
//
// A path is judged twice: as written (so a path outside the root says "outside"
// whether or not the file exists — no existence oracle) and after symlinks are
// resolved (so a link inside the root cannot lead out of it). Diagnostics quote
// the source line they are about, so an unfenced read would hand back the
// content of any file as a "diagnostic". Rendering runs in a worker thread
// that is terminated at the timeout, the same limits core §15.5 asks of any
// consumer that renders source it did not write; the engine imposes none.
// ---------------------------------------------------------------------------
const { Worker, MessageChannel, receiveMessageOnPort } = require('node:worker_threads');

function envInt(name, dflt) {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : dflt;
}
const OUTSIDE = 'path is outside the directory this server may read and write '
  + '(FIGDOWN_ROOT; by default the directory the server was started in)';

function rootDir() {
  const want = process.env.FIGDOWN_ROOT || process.cwd();
  try { return fs.realpathSync(path.resolve(want)); }
  catch (e) { throw new Error('FIGDOWN_ROOT does not exist: ' + want); }
}
function inside(root, p) {
  return p === root || p.startsWith(root.endsWith(path.sep) ? root : root + path.sep);
}
// The real path of `requested`, or a thrown string naming why it is refused.
function confine(requested) {
  const root = rootDir();
  const resolved = path.resolve(root, requested);
  if (!inside(root, resolved)) throw OUTSIDE;
  let real;
  try { real = fs.realpathSync(resolved); } catch (e) { throw 'no such path: ' + requested; }
  if (!inside(root, real)) throw OUTSIDE;
  return { real, resolved, root };
}
function checkSize(src, label) {
  const max = envInt('FIGDOWN_MAX_SOURCE_BYTES', 1048576);
  const n = Buffer.byteLength(src, 'utf8');
  if (n > max) throw label + ' is ' + n + ' bytes; this server renders at most ' + max
    + ' (FIGDOWN_MAX_SOURCE_BYTES)';
}

// Run one engine call in a worker thread and wait for it SYNCHRONOUSLY, so the
// tool functions (and `handle`, which the test calls in-process) keep their
// shape. The worker raises a flag and posts its result; the main thread sleeps
// on the flag with a deadline. A worker that dies without posting simply
// reaches the deadline.
const WORKER_SRC = `
const { workerData } = require('node:worker_threads');
const { lib, op, args, sab, port } = workerData;
const flag = new Int32Array(sab);
let out;
try {
  const f = require(lib);
  if (op === 'renderMany') out = { ok: true, value: args[0].map(s => f.render(s).errors) };
  else if (op === 'parse') out = { ok: true, value: JSON.parse(JSON.stringify(f.parse(args[0]))) };
  else out = { ok: true, value: f[op](...args) };
  port.postMessage(out);
} catch (e) {
  port.postMessage({ ok: false, message: String(e && e.message || e) });
}
Atomics.store(flag, 0, 1);
Atomics.notify(flag, 0);
`;
function guarded(op, args) {
  const timeoutMs = envInt('FIGDOWN_RENDER_TIMEOUT_MS', 10000);
  const sab = new SharedArrayBuffer(4);
  const flag = new Int32Array(sab);
  const { port1, port2 } = new MessageChannel();
  const w = new Worker(WORKER_SRC, {
    eval: true,
    workerData: { lib: LIB, op, args, sab, port: port2 },
    transferList: [port2],
    resourceLimits: { maxOldGenerationSizeMb: envInt('FIGDOWN_RENDER_HEAP_MB', 512) },
  });
  w.on('error', () => {});
  const waited = Atomics.wait(flag, 0, 0, timeoutMs);
  const m = waited === 'timed-out' ? null : receiveMessageOnPort(port1);
  w.terminate();
  port1.close();
  if (waited === 'timed-out') {
    throw new Error('rendering exceeded ' + timeoutMs + ' ms (FIGDOWN_RENDER_TIMEOUT_MS) or its memory limit; the document was not rendered');
  }
  if (!m) throw new Error('rendering failed: the worker returned nothing');
  if (!m.message.ok) throw new Error(m.message.message);
  return m.message.value;
}

function takeSource(args, exts) {
  const hasSrc = typeof args.source === 'string';
  const hasPath = typeof args.path === 'string';
  if (hasSrc && hasPath) throw 'give either `source` or `path`, not both';
  if (!hasSrc && !hasPath) throw 'one of `source` or `path` is required';
  if (hasSrc) { checkSize(args.source, '`source`'); return { src: args.source, label: '<source>', file: null }; }
  const { real: file, resolved } = confine(args.path);
  if (fs.statSync(file).isDirectory()) throw args.path + ' is a directory (figdown_check accepts directories; this tool does not)';
  if (exts && !exts.some(e => resolved.endsWith(e))) throw args.path + ' is not a ' + exts.join(' or ') + ' file';
  const size = fs.statSync(file).size;
  {
    const max = envInt('FIGDOWN_MAX_SOURCE_BYTES', 1048576);
    if (size > max) throw args.path + ' is ' + size + ' bytes; this server renders at most ' + max
      + ' (FIGDOWN_MAX_SOURCE_BYTES)';
  }
  return { src: fs.readFileSync(file, 'utf8'), label: args.path, file };
}

// ---------------------------------------------------------------------------
// TOOL 1 — figdown_build
// ---------------------------------------------------------------------------
function toolBuild(args) {
  let s;
  try { s = takeSource(args, ['.fd']); } catch (m) { return toolError(m); }

  const opts = args.with_title === true ? { title: true } : undefined;
  // `artifact` refuses on EITHER channel (dist 0.4): a parse error, or
  // a geometry-time diagnostic that only `render` can see. Both give svg=null
  // and a non-empty `errors`, so nothing below can write a picture the engine
  // has already said is wrong.
  const { svg, errors } = guarded('artifact', [s.src, opts]);
  if (errors.length) return refused(s.label, s.src, errors);

  const wrote = args.write === true && s.file
    ? s.file.replace(/\.fd$/, '') + '.svg'
    : null;
  if (args.write === true && !s.file) {
    return toolError('`write` needs `path` — the sidecar is written beside the source and nowhere else');
  }
  if (wrote) {
    // The sidecar's own name can be a symlink that leads out of the root (or a
    // dangling one that writeFileSync would create the target of).
    let link = false;
    try { link = fs.lstatSync(wrote).isSymbolicLink(); } catch (e) { /* no such entry: fine */ }
    if (link) {
      let real = null;
      try { real = fs.realpathSync(wrote); } catch (e) { /* dangling */ }
      if (!real || !inside(rootDir(), real)) return toolError(path.basename(wrote) + ' is a symlink that leads outside the root; refusing to write through it. ' + OUTSIDE);
    }
    fs.writeFileSync(wrote, svg);
  }

  // What a build returns, decided rather than defaulted: the SVG comes back
  // UNLESS it was just written to disk, in which case the path comes back and
  // the caller is spared 5-50 KB of markup it can already open. `return_svg`
  // overrides in both directions.
  const sendSvg = typeof args.return_svg === 'boolean' ? args.return_svg : !wrote;
  const sha = (svg.match(/data-sha256="([0-9a-f]{64})"/) || [])[1] || '';

  const summary = [
    'ok: true  (' + svg.length + ' bytes)',
    'engine: ' + figdown.version + (opts ? '   render options: with-title' : ''),
    'source sha256: ' + sha,
    wrote ? 'written: ' + wrote : 'written: no (pass `path` + `write:true` to emit the sidecar)',
    sendSvg ? 'The SVG follows. It is self-carrying: it embeds its own source, that source\'s'
      + '\nSHA-256 and the engine version, so it round-trips back to .fd (spec core §7).'
      : 'SVG not returned (it is on disk). Pass `return_svg:true` to receive it inline.',
  ].join('\n');

  // The model is opt-in here and the default in figdown_read: an author who
  // just wrote the source does not need it read back.
  let model = null;
  if (args.include_model === true) {
    const p = guarded('parse', [s.src]);
    model = 'MODEL (spec §12 semantic surface)\n' + JSON.stringify(p.docs, null, 1);
  }

  return text(summary, sendSvg ? svg : null, model);
}

// ---------------------------------------------------------------------------
// TOOL 2 — figdown_check
// ---------------------------------------------------------------------------
function collect(dir, acc, root, skipped) {
  for (const name of fs.readdirSync(dir).sort()) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = path.join(dir, name);
    // An entry whose real location is outside the root (a symlink) is not
    // walked: the fence is on where a file IS, not on what it is called.
    let real;
    try { real = fs.realpathSync(p); } catch (e) { continue; }
    if (!inside(root, real)) { skipped.n++; continue; }
    // A dangling symlink (an editor lock file such as `.#a.fd`) has no stat:
    // it is not a document, so it is skipped rather than aborting the walk.
    let st;
    try { st = fs.statSync(p); } catch (e) { continue; }
    if (st.isDirectory()) collect(real, acc, root, skipped);
    else if (name.endsWith('.fd')) acc.push(real);
  }
  return acc;
}

function toolCheck(args) {
  const files = [];
  let inline = null, root = null;
  const skipped = { n: 0 };
  if (typeof args.source === 'string' && typeof args.path === 'string') {
    return toolError('give either `source` or `path`, not both');
  }
  if (typeof args.source === 'string') {
    inline = args.source;
  } else if (typeof args.path === 'string') {
    let c;
    try { c = confine(args.path); } catch (m) { return toolError(m); }
    root = c.root;
    if (fs.statSync(c.real).isDirectory()) collect(c.real, files, c.root, skipped);
    else if (!c.resolved.endsWith('.fd')) return toolError(args.path + ' is not a .fd file (figdown_check takes a .fd file or a directory)');
    else files.push(c.real);
  } else {
    return toolError('one of `source` or `path` is required');
  }

  let units;
  try {
    if (inline !== null) { checkSize(inline, '`source`'); units = [{ label: '<source>', src: inline }]; }
    else units = files.map(f => {
      const src = fs.readFileSync(f, 'utf8');
      checkSize(src, path.relative(root, f));
      return { label: path.relative(root, f), src };
    });
  } catch (m) { return toolError(String(m && m.message || m)); }

  if (!units.length) return text('ok: true  0 .fd file(s) found under ' + args.path + ' — nothing to check.');

  // BOTH CHANNELS, because a checker that clears a document `figdown_build`
  // then refuses is a checker that lies. `render` reports parse errors when
  // there are any and geometry-time diagnostics (core §8) otherwise, which is
  // exactly the set that decides whether an artifact can be written.
  const bad = [];
  const all = guarded('renderMany', [units.map(u => u.src)]);
  units.forEach((u, i) => {
    const errs = all[i];
    if (errs.length) bad.push(u.label + ':\n' + collapseRepeats(errs).map(e => '  ' + e).join('\n'));
  });

  // State the count. A checker that does not say how many files it looked at
  // is a checker that can silently look at none (tools/README §3.1(d)).
  const head = 'ok: ' + (bad.length === 0) + '  checked ' + units.length + ' document(s), '
    + (units.length - bad.length) + ' clean, ' + bad.length + ' with diagnostics'
    + (skipped.n ? '\nskipped: ' + skipped.n + ' entr' + (skipped.n === 1 ? 'y' : 'ies') + ' whose real location is outside the root (symlinks)' : '')
    + '\nengine: ' + figdown.version;
  return bad.length ? text(head, bad.join('\n\n')) : text(head);
}

// ---------------------------------------------------------------------------
// TOOL 3 — figdown_read
// ---------------------------------------------------------------------------
const META_RE = /<metadata id="figdown-source"([^>]*)><!\[CDATA\[\n?([\s\S]*?)\n?\]\]><\/metadata>/;

function toolRead(args) {
  let s;
  try { s = takeSource(args, ['.fd', '.svg']); } catch (m) { return toolError(m); }

  // Recovering source from an artifact is the documented procedure when the
  // .fd has gone missing (SKILL.md), and while we are in the metadata we get
  // the staleness check for nothing: the artifact records the SHA-256 of the
  // source it was built from and the engine that built it.
  const notes = [];
  let src = s.src;
  if (/^\s*<(\?xml|svg)/.test(src) || (s.file && s.file.endsWith('.svg'))) {
    const m = src.match(META_RE);
    if (!m) return toolError(s.label + ' is an SVG with no <metadata id="figdown-source"> block — '
      + 'it was not produced by FigDown, so there is no source to read. Never OCR the picture.');
    src = m[2].replace(/]]]]><!\[CDATA\[>/g, ']]>');
    const attrs = m[1];
    const recordedSha = (attrs.match(/data-sha256="([0-9a-f]{64})"/) || [])[1];
    const recordedEngine = (attrs.match(/data-engine-version="([^"]*)"/) || [])[1];
    notes.push('source recovered from the artifact\'s <metadata id="figdown-source"> block');
    if (recordedEngine && recordedEngine !== figdown.version) {
      notes.push('engine skew: artifact records ' + recordedEngine + ', this server runs '
        + figdown.version + ' — same source may not give a byte-identical render (RENDERING-DETERMINISM)');
    }
    const sidecar = s.file ? s.file.replace(/\.svg$/, '.fd') : null;
    // The sidecar is a neighbour by NAME; a symlink there must not lead out.
    let sidecarReal = null;
    if (sidecar && fs.existsSync(sidecar)) {
      try { const r = fs.realpathSync(sidecar); if (inside(rootDir(), r)) sidecarReal = r; } catch (e) { /* unreadable */ }
    }
    if (sidecarReal && recordedSha) {
      checkSize(fs.readFileSync(sidecarReal, 'utf8'), path.basename(sidecar));
      const rebuilt = guarded('artifact', [fs.readFileSync(sidecarReal, 'utf8')]);
      const live = rebuilt.svg;
      const liveSha = live && (live.match(/data-sha256="([0-9a-f]{64})"/) || [])[1];
      // A sidecar the engine now REFUSES cannot be compared, and calling that
      // "stale" would name the wrong defect: the .fd did not drift, it stopped
      // being drawable. Say which it is.
      notes.push(rebuilt.errors.length
        ? 'SIDECAR REFUSED: ' + path.basename(sidecar) + ' no longer builds — '
          + rebuilt.errors.length + ' diagnostic(s), so the recorded hash could not be checked:\n  '
          + rebuilt.errors.join('\n  ')
        : liveSha === recordedSha
        ? 'sidecar ' + path.basename(sidecar) + ' matches the artifact\'s recorded hash'
        : 'STALE ARTIFACT: ' + path.basename(sidecar) + ' has changed since this .svg was built. '
          + 'The .fd is truth — rebuild.');
    }
  }

  const p = guarded('parse', [src]);
  if (p.errors.length) return parseFailed(s.label, p.errors);

  const docs = p.docs;
  const shape = docs.map((d, i) =>
    '  section ' + (i + 1) + ': figdown ' + d.version + ' ' + d.genre
    + (d.title ? '  title ' + JSON.stringify(d.title) : '')
    // The collection list is per-genre, not scene-only: a `sequence` document
    // carries no nodes and no edges (a message is NOT an edge — SEQUENCE-ORDER-MODEL), so a
    // scene-only list reported a ladder of seventeen messages as "[3 classes]"
    // and the shape line said nothing about the figure at all.
    + '  [' + ['nodes', 'edges', 'groups', 'classes', 'blocks', 'boundaries',
      'lifelines', 'messages', 'states', 'fragments', 'operands']
      .filter(k => Array.isArray(d[k]) && d[k].length)
      .map(k => d[k].length + ' ' + k).join(', ') + ']').join('\n');

  // The reading CONTRACT travels with the model. A model handed over bare is
  // an invitation to over-infer, and reference/reading.md exists precisely
  // because the tempting inferences (colour means a category, an empty class
  // meaning means something, a note= is parsable) are the wrong ones.
  const contract = [
    'READING CONTRACT — the short form. Full text: figdown_reference {"name":"reading"}',
    '  * Nodes are participants; edges are relationships, direction from the operator',
    '    (-> <- <->; -- asserts a relationship and NO direction).',
    '  * Category comes from a `class` reference PLUS that class\'s stated meaning.',
    '    A class whose meaning is "" asserts NO category — do not invent one from the',
    '    id or the shared colour. Colour alone never carries meaning.',
    '  * Absence is meaning: label absent (null) and label "" are different facts.',
    '  * `description=` and `note=` are authored prose. Quotable, displayable, NEVER',
    '    parsable — infer no participant, edge or category from them.',
    '  * Array order is not ranking or priority (§12.7).',
    '  * Everything below `layout` is geometry with no meaning. Skip it.',
    // One conditional line. `sequence` is the single genre where two of the
    // rules above read as false: it has no nodes and no edges, and its array
    // order IS the figure's meaning. Adding it unconditionally would charge
    // every other reader for a genre they are not holding.
    docs.some(d => d.genre === 'sequence')
      ? '  * THIS DOCUMENT HAS A `sequence` SECTION, where two of the rules above invert:\n'
        + '    participants are `lifelines`, a `message` is an occurrence in time and NOT an\n'
        + '    edge (which is why `edges` is empty), and `messages` ∪ `states` array order IS\n'
        + '    the order of the exchange. A `state` names the condition its lifeline is in\n'
        + '    from that point on. Nothing in the layout zone draws here.'
      : null,
  ].filter(Boolean).join('\n');

  const head = [
    'ok: true  ' + docs.length + ' section(s) in ' + s.label,
    'engine: ' + figdown.version,
    shape,
    notes.length ? '\n' + notes.map(n => '! ' + n).join('\n') : null,
  ].filter(Boolean).join('\n');

  return text(head, contract,
    'MODEL (spec §12 semantic surface — this is the figure\'s meaning; the SVG is not)\n'
    + JSON.stringify(docs, null, 1));
}

// ---------------------------------------------------------------------------
// TOOL 4 — figdown_reference
// ---------------------------------------------------------------------------
function serveFiles(rels, header) {
  const parts = [header];
  for (const rel of rels) {
    const f = path.join(SKILL_DIR, rel);
    if (!fs.existsSync(f)) return toolError('reference file missing: ' + rel
      + ' (the router in SKILL.md names it; the file is not on disk)');
    parts.push('===== ' + rel + ' =====\n\n' + fs.readFileSync(f, 'utf8'));
  }
  return text(...parts);
}

function toolReference(args) {
  if (!SKILL_DIR) return toolError('skill/figdown/ not found — set FIGDOWN_SKILL to its directory');
  const name = typeof args.name === 'string' ? args.name.trim().toLowerCase() : '';

  if (name === 'skill' || (!name && args.experimental === undefined)) {
    const router = readRouter();
    if (!name) {
      const rows = router
        ? [...router.entries()].map(([g, r]) =>
            '  ' + g.padEnd(11) + ' -> ' + (r.frozen.join(', ') || '(none)')
            + (r.exp.length ? '   [EXPERIMENTAL: ' + r.exp.join(', ') + ']' : '')).join('\n')
        : '  (router table unavailable)';
      return text(
        'FigDown reference index. Call again with `name` set to one of:\n\n'
        + 'GENRES — the value on line 1 of a .fd, after the version:\n' + rows + '\n\n'
        + 'TASKS:\n  reading      -> ' + TASKS.reading + '   (what you MAY and MAY NOT conclude)\n'
        + '  transcribe   -> ' + TASKS.transcribe + '   (turning an existing drawing into .fd)\n'
        + '  skill        -> SKILL.md, the whole genre-independent language\n\n'
        + 'Pass `experimental:true` with a genre to add its EXPERIMENTAL files. The parser NEVER\n'
        + 'warns, so a line that parses tells you nothing about its portability status —\n'
        + 'this router is the only signal you get.\n\n'
        + 'engine: ' + figdown.version);
    }
    return serveFiles(['SKILL.md'], 'SKILL.md — the whole genre-independent language.\n'
      + 'Load the genre file BEFORE writing line 2, not only when something fails.');
  }

  if (Object.prototype.hasOwnProperty.call(TASKS, name)) {
    return serveFiles([TASKS[name]], 'FigDown reference: ' + name + '.');
  }

  const router = readRouter();
  if (!router) return toolError('cannot read the router table in SKILL.md');
  if (!router.has(name)) {
    return toolError('unknown reference `' + name + '`. Genres: ' + [...router.keys()].join(', ')
      + '. Tasks: ' + Object.keys(TASKS).join(', ') + ', skill.');
  }
  const row = router.get(name);
  const rels = args.experimental === true ? row.frozen.concat(row.exp) : row.frozen;
  if (!rels.length) {
    return text('Genre `' + name + '` has no frozen reference file: everything it can express is\n'
      + 'EXPERIMENTAL (outside the v0.1 conformance surface and its compatibility promise).\n'
      + 'Call again with {"name":"' + name + '","experimental":true} to load '
      + (row.exp.join(', ') || 'nothing') + '.');
  }
  return serveFiles(rels,
    'Genre `' + name + '` — ' + (args.experimental === true ? 'frozen + EXPERIMENTAL' : 'frozen (v0.1 surface)')
    + ' load set, from SKILL.md\'s router.'
    + (args.experimental !== true && row.exp.length
      ? '\nThis genre also has EXPERIMENTAL files (' + row.exp.join(', ') + '); pass `experimental:true` for them.'
      : ''));
}

// ---------------------------------------------------------------------------
// Tool registry
// ---------------------------------------------------------------------------
const SRC_OR_PATH = {
  source: { type: 'string', description: 'FigDown source text. Mutually exclusive with `path`.' },
  path: { type: 'string', description: 'Path to a file. Mutually exclusive with `source`.' },
};

const TOOLS = [
  {
    name: 'figdown_build',
    title: 'Build a FigDown figure to SVG',
    description:
      'Render one .fd document to a deterministic, self-carrying SVG (it embeds its own '
      + 'source, that source\'s SHA-256 and the engine version, so it round-trips back to text). '
      + 'Returns the SVG inline, or writes the sidecar X.fd -> X.svg beside the source and returns '
      + 'the path. If the document does not parse, this returns the diagnostics instead — that is '
      + 'a normal result, not an error.',
    inputSchema: {
      type: 'object',
      properties: {
        source: SRC_OR_PATH.source,
        path: { type: 'string', description: 'Path to a .fd file. Mutually exclusive with `source`. Required for `write`.' },
        write: { type: 'boolean', description: 'Write the sidecar X.svg beside the source .fd. Default false. There is no arbitrary output path: the sidecar is the only file this server writes.' },
        with_title: { type: 'boolean', description: 'Draw the title in the SVG. Default false — the embedding Markdown normally supplies the caption.' },
        return_svg: { type: 'boolean', description: 'Force the SVG into the result (true) or out of it (false). Default: returned unless it was written to disk.' },
        include_model: { type: 'boolean', description: 'Also return the parsed semantic model. Default false; use figdown_read when the model is what you want.' },
      },
    },
  },
  {
    name: 'figdown_check',
    title: 'Validate FigDown — diagnostics only',
    description:
      'Parse one document or a whole tree of .fd files and return the diagnostics — line number, '
      + 'reason, and for a retired spelling the replacement. Returns diagnostics only — parse-time '
      + 'and geometry-time (a figure the engine refuses to draw); no SVG is returned and nothing is written. '
      + 'This is the tool for the write -> validate -> fix loop and for sweeping a corpus; use '
      + 'figdown_build when you actually want the SVG.',
    inputSchema: {
      type: 'object',
      properties: {
        source: SRC_OR_PATH.source,
        path: { type: 'string', description: 'A .fd file, or a directory to walk recursively for .fd files. Mutually exclusive with `source`.' },
      },
    },
  },
  {
    name: 'figdown_read',
    title: 'Read a figure\'s meaning',
    description:
      'Return the parsed semantic model of a figure — participants, relationships and their '
      + 'direction, containment, and the declared meaning of every class — with the reading '
      + 'contract that says what you may and may not conclude from it. Accepts a .fd, or a '
      + 'FigDown .svg whose source is recovered from its embedded metadata (and checked against '
      + 'the sidecar for staleness). Use this instead of looking at the picture: never OCR an SVG.',
    inputSchema: {
      type: 'object',
      properties: {
        source: { type: 'string', description: 'FigDown source text, or the text of a FigDown-produced SVG. Mutually exclusive with `path`.' },
        path: { type: 'string', description: 'Path to a .fd or .svg file. Mutually exclusive with `source`.' },
      },
    },
  },
  {
    name: 'figdown_reference',
    title: 'FigDown genre reference',
    description:
      'Fetch the reference for a genre or a task. The grammar is CLOSED — an unknown line is an '
      + 'error — and each genre spells things with its own domain\'s words, so read the genre '
      + 'reference BEFORE writing line 2. Call with no arguments for the index of genres and '
      + 'tasks. The parser never warns about portability, so this is the only place the '
      + 'frozen/EXPERIMENTAL split is visible.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'A genre (block, bitfield, table, topology, flowchart, statechart, timing, sequence), a task (reading, transcribe), or "skill". Omit for the index.' },
        experimental: { type: 'boolean', description: 'Include the genre\'s EXPERIMENTAL (experimental) files — outside the v0.1 conformance surface and its compatibility promise.' },
      },
    },
  },
];

const HANDLERS = {
  figdown_build: toolBuild,
  figdown_check: toolCheck,
  figdown_read: toolRead,
  figdown_reference: toolReference,
};

// ---------------------------------------------------------------------------
// JSON-RPC 2.0 over stdio (newline-delimited). No SDK: see the header.
// ---------------------------------------------------------------------------
// The transport requires one JSON message per line with no embedded newline;
// JSON.stringify escapes newlines, so this holds for SVG and reference prose
// alike.
const DEFAULT_PROTOCOL = '2025-06-18';

function handle(msg) {
  const { id, method, params } = msg || {};
  const isNotification = id === undefined || id === null;
  const ok = result => (isNotification ? null : { jsonrpc: '2.0', id, result });
  const err = (code, message) => (isNotification ? null : { jsonrpc: '2.0', id, error: { code, message } });

  switch (method) {
    case 'initialize':
      // Echo the client's protocol revision. Every payload here is plain text
      // content blocks, which every revision carries identically, so there is
      // nothing to negotiate; a client that asked for a revision we cannot
      // serve would have to be serving something we do not use.
      return ok({
        protocolVersion: (params && typeof params.protocolVersion === 'string')
          ? params.protocolVersion : DEFAULT_PROTOCOL,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          'FigDown keeps a figure as text (.fd) and treats the SVG as a build artifact. '
          + 'Read the .fd for meaning — never OCR the SVG. Author or edit the .fd, validate with '
          + 'figdown_check until clean, then figdown_build. figdown_reference first: the grammar '
          + 'is closed, so an unknown line is an error rather than something ignored.',
      });

    case 'notifications/initialized':
    case 'notifications/cancelled':
      return null;

    case 'ping':
      return ok({});

    case 'tools/list':
      return ok({ tools: TOOLS });

    case 'tools/call': {
      const name = params && params.name;
      const fn = Object.prototype.hasOwnProperty.call(HANDLERS, name) ? HANDLERS[name] : undefined;
      if (!fn) return err(-32602, 'unknown tool: ' + name);
      try {
        return ok(fn((params && params.arguments) || {}));
      } catch (e) {
        // An unexpected fault is a TOOL error, not a protocol error: the
        // caller gets the message and can act on it.
        return ok(toolError((e && e.message) || String(e)));
      }
    }

    default:
      return err(-32601, 'method not found: ' + method);
  }
}

function main() {
  let buf = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch (e) {
        write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
        continue;
      }
      // Older revisions permitted a batch array; 2025-06-18 removed it. Accept
      // one either way — it costs three lines and an old client is not a bug.
      const msgs = Array.isArray(msg) ? msg : [msg];
      const out = msgs.map(handle).filter(Boolean);
      for (const r of out) write(r);
    }
  });
  process.stdin.on('end', () => process.exit(0));
}

function write(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

module.exports = { handle, TOOLS, HANDLERS };

if (require.main === module) main();
