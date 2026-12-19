#!/usr/bin/env node
// contact-sheet.js — before/after sheet of every built .svg that a change altered.
// Writes to a scratch directory; commits nothing,
// sends nothing anywhere (a local file).
//
// Usage:
//   node tools/contact-sheet.js [--from REV] [--to REV] [--scale 1] [--out DIR]
//        [--before-lint FILE --after-lint FILE] [--pair BEFORE.svg AFTER.svg]... [paths...]
//
//   --from REV    the "before" revision (default HEAD)
//   --to REV      the "after" revision (default: the working tree)
//   --scale N     PNG scale (default 1)
//   --out DIR     output directory (default: a new directory under the system temporary
//                 directory; its path is printed)
//   --before-lint / --after-lint   saved output of `node tools/layout-lint.js examples figures`
//                 (steps 2 and 5 of the protocol): the lint column is their per-figure diff
//   --pair A B    one extra row from two explicit files, whatever git says (repeatable)
//   paths         roots to compare (default: examples figures)
//
// A figure has a row when its bytes differ with `data-engine-version` masked. A figure that differs only in that
// attribute has no row and is counted in the header (`engine-lag`). A file absent at --from is a row
// marked `added`, with an empty "before". Both sides are rendered by one renderer, the repository's
// librsvg path (tools/rsvg-render.py); no browser, so two builds of a sheet are identical.
//
// Exit codes: 0 sheet written · 2 tool error (bad option, unreadable revision, renderer missing).
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const RENDERER = path.join(ROOT, 'tools', 'rsvg-render.py');

function die(msg) { console.error('contact-sheet: ' + msg); process.exit(2); }

function parseArgs(argv) {
  const o = { from: 'HEAD', to: null, scale: 1, out: null, beforeLint: null, afterLint: null, pairs: [], paths: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const need = n => { if (i + n >= argv.length) die(a + ' needs ' + n + ' value(s)'); };
    if (a === '--from') { need(1); o.from = argv[++i]; }
    else if (a === '--to') { need(1); o.to = argv[++i]; }
    else if (a === '--scale') { need(1); o.scale = parseFloat(argv[++i]); if (!(o.scale > 0)) die('--scale must be a positive number'); }
    else if (a === '--out') { need(1); o.out = argv[++i]; }
    else if (a === '--before-lint') { need(1); o.beforeLint = argv[++i]; }
    else if (a === '--after-lint') { need(1); o.afterLint = argv[++i]; }
    else if (a === '--pair') { need(2); o.pairs.push([argv[++i], argv[++i]]); }
    else if (a.startsWith('--')) die('unknown option ' + a);
    else o.paths.push(a);
  }
  o.pathsGiven = o.paths.length > 0;
  if (!o.paths.length) o.paths = ['examples', 'figures'];
  return o;
}

const git = args => cp.execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

function listAt(rev, roots) {
  if (rev === null) {                       // the working tree
    const out = [];
    const walk = d => {
      if (!fs.existsSync(d)) return;
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p); else if (e.name.endsWith('.svg')) out.push(path.relative(ROOT, p));
      }
    };
    roots.forEach(r => walk(path.resolve(ROOT, r)));
    return out.sort();
  }
  let txt;
  try { txt = git(['ls-tree', '-r', '--name-only', rev, '--', ...roots]); }
  catch (e) { die('cannot read revision ' + rev + ': ' + String(e.stderr || e.message).trim()); }
  return txt.split('\n').filter(f => f.endsWith('.svg')).sort();
}
function readAt(rev, rel) {
  if (rev === null) return fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf8') : null;
  try { return git(['show', rev + ':' + rel]); } catch (e) { return null; }
}
const mask = s => s.replace(/data-engine-version="[^"]*"/g, 'data-engine-version=""');

// the lint table: `file  nodes  edges ...  score`, rows keyed by the .fd path
function readLint(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const hi = lines.findIndex(l => /^file\s+nodes\s/.test(l));
  if (hi < 0) die(file + ' is not a layout-lint table (no header line found)');
  const cols = lines[hi].trim().split(/\s+/);
  const rows = new Map();
  for (const l of lines.slice(hi + 2)) {
    if (/^-+$/.test(l.trim()) || !l.trim()) break;
    const t = l.replace(/\s!$/, '').trim().split(/\s+/);
    if (t.length < cols.length) continue;
    const tail = t.slice(t.length - (cols.length - 1));
    const name = t.slice(0, t.length - (cols.length - 1)).join(' ');
    const rec = {}; cols.slice(1).forEach((c, i) => { rec[c] = tail[i]; });
    rows.set(name, rec);
  }
  return rows;
}
function lintCell(rel, before, after) {
  if (!before || !after) return 'n/a';
  const key = rel.replace(/\.svg$/, '.fd');
  const a = before.get(key), b = after.get(key);
  if (!a || !b) return 'n/a';
  const diffs = Object.keys(b).filter(c => c !== 'score' && a[c] !== undefined && a[c] !== b[c]).map(c => c + ' ' + a[c] + ' → ' + b[c]);
  return ['score ' + a.score + ' → ' + b.score, ...diffs].join('; ');
}

function render(svgFile, pngFile, scale) {
  const r = cp.spawnSync('python3', ['-I', RENDERER, svgFile, pngFile, String(scale)], { encoding: 'utf8' });
  if (r.status !== 0) die('renderer failed on ' + svgFile + ': ' + (r.stderr || r.stdout || '').trim());
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(RENDERER)) die('renderer missing: ' + path.relative(ROOT, RENDERER));
  if ((o.beforeLint === null) !== (o.afterLint === null)) die('--before-lint and --after-lint go together');
  const bl = o.beforeLint ? readLint(o.beforeLint) : null, al = o.afterLint ? readLint(o.afterLint) : null;
  const out = o.out ? path.resolve(o.out) : fs.mkdtempSync(path.join(os.tmpdir(), 'contact-sheet-'));
  fs.mkdirSync(out, { recursive: true });

  const rows = []; let engineLag = 0, same = 0;
  // `--pair` alone builds a sheet of exactly those rows; the git comparison runs when
  // paths are given or when there is no --pair.
  if (o.pathsGiven || o.pairs.length === 0) {
    const roots = o.paths.map(p => path.relative(ROOT, path.resolve(ROOT, p)));
    const before = listAt(o.from, roots), after = listAt(o.to, roots);
    for (const rel of [...new Set([...before, ...after])].sort()) {
      const a = readAt(o.from, rel), b = readAt(o.to, rel);
      if (b === null) continue;                                  // removed: nothing to show
      if (a !== null && a === b) { same++; continue; }
      if (a !== null && mask(a) === mask(b)) { engineLag++; continue; }
      const base = roots.find(r => rel === r || rel.startsWith(r + '/'));
      const name = rel.replace(/\.svg$/, '').replace(new RegExp('^' + (base || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/?'), '') || path.basename(rel, '.svg');
      rows.push({ name: base ? (path.basename(base) + '/' + name).replace(/^(examples|figures)\//, '') : name, rel, before: a, after: b, added: a === null });
    }
  }
  o.pairs.forEach(([pa, pb], i) => {
    for (const p of [pa, pb]) if (!fs.existsSync(p)) die('--pair file not found: ' + p);
    rows.push({ name: 'pair' + (o.pairs.length > 1 ? '-' + (i + 1) : '') + ' ' + path.basename(pa) + ' → ' + path.basename(pb), rel: pb, before: fs.readFileSync(pa, 'utf8'), after: fs.readFileSync(pb, 'utf8'), added: false });
  });

  let html = '';
  for (const r of rows) {
    const id = r.name.replace(/[^\w.-]+/g, '_');
    const fa = path.join(out, id + '-before.svg'), fb = path.join(out, id + '-after.svg');
    fs.writeFileSync(fa, r.before === null ? '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' : r.before);
    fs.writeFileSync(fb, r.after);
    render(fa, path.join(out, id + '-before.png'), o.scale);
    render(fb, path.join(out, id + '-after.png'), o.scale);
    const lint = esc(lintCell(r.rel, bl, al));
    html += '<section><h2>' + esc(r.name) + (r.added ? ' <small>added</small>' : '') + '</h2><p class="lint">lint: ' + lint + '</p>'
      + '<div class="pair"><figure><figcaption>before</figcaption><img src="' + id + '-before.png" alt="before"></figure>'
      + '<figure><figcaption>after</figcaption><img src="' + id + '-after.png" alt="after"></figure></div>'
      + '<button class="flip" data-a="' + id + '-before.png" data-b="' + id + '-after.png"><span>before</span><img src="' + id + '-before.png" alt=""></button></section>\n';
  }
  const head = 'before: ' + o.from + '   after: ' + (o.to === null ? 'working tree' : o.to) + '   scale ' + o.scale
    + '   renderer: librsvg (tools/rsvg-render.py)';
  const stats = 'changed: ' + rows.length + '   engine-lag: ' + engineLag + '   unchanged: ' + same;
  fs.writeFileSync(path.join(out, 'index.html'),
    '<!doctype html><meta charset="utf-8"><title>contact sheet</title>\n<style>body{font:14px/1.45 Helvetica,Arial,sans-serif;margin:24px;background:#f6f5ef;color:#1d1d1b}'
    + 'h1{font-size:18px}h2{font-size:15px;margin:22px 0 2px}small{font-weight:400;color:#8a8880}.lint{margin:0 0 6px;color:#56544f;font-size:13px}'
    + '.pair{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start}figure{margin:0}figcaption{font-size:12px;color:#56544f}'
    + 'img{background:#fff;border:1px solid #d6d4cc;max-width:100%}.flip{margin-top:8px;border:0;background:none;padding:0;cursor:pointer;text-align:left}.flip span{font:600 12px monospace;color:#2f5d8a;display:block}</style>\n'
    + '<h1>Contact sheet</h1><p>' + esc(head) + '<br>' + esc(stats) + '</p>\n' + (html || '<p>No figure differs.</p>')
    + '\n<script>document.querySelectorAll(".flip").forEach(function(b){var im=b.querySelector("img"),sp=b.querySelector("span"),af=false;b.addEventListener("click",function(){af=!af;im.src=af?b.dataset.b:b.dataset.a;sp.textContent=af?"after":"before"})})</script>\n');
  console.log(out);
  console.log(stats + '   rows: ' + rows.length);
}

main();
