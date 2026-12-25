#!/usr/bin/env node
// text-audit.js — the engine's text measure against a real font (advisory, optional).
//
// For every text run in the built artifacts, measure the real advance in a headless
// browser with the artifact's own `font-family`, and compare it with the engine's
// `textW`. Report the ratio's p05 / p50 / p95 / min / max and the runs outside +-6 %.
//
// Usage:
//   FIGDOWN_BROWSER=/path/to/chromium node tools/text-audit.js [--list] [--page FILE] [paths...]
//
//   FIGDOWN_BROWSER   a Chromium-family headless binary. The tool launches it once on
//                     a local page it writes itself and uses no network.
//   paths             roots to read (default: examples figures)
//   --list            print every run outside +-6 % (default: the worst ten)
//   --page FILE       write the measuring page there and stop (nothing is launched)
//
// When the variable is unset or the binary is missing the tool prints
//   SKIPPED: no browser; 0 of N runs measured
// and exits 0: it states its denominator and does not pass silently. It is not a
// gate (core GLYPH-WIDTH-GROUND-TRUTH deliberately did not build one). Exit 2 only for a tool error.
//
// A "run" is one drawn line of one `<text>` (each `<tspan>` is one run). The white
// twin of a haloed label is skipped (it is the same text, drawn twice), and so are
// lines shorter than three characters, whose ratio is dominated by rounding.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const textModel = require('./lib/text-model.js');

const ROOT = path.resolve(__dirname, '..');
const TOL = 0.06;

function die(msg) { console.error('text-audit: ' + msg); process.exit(2); }

function walk(p, out) {
  const st = fs.statSync(p);
  if (st.isDirectory()) { for (const n of fs.readdirSync(p).sort()) walk(path.join(p, n), out); }
  else if (p.endsWith('.svg')) out.push(p);
  return out;
}

const attr = (tag, name) => { const m = new RegExp('(?<![\\w-])' + name + '="([^"]*)"').exec(tag); return m ? m[1] : null; };

// every drawn line of every <text> in one artifact: {file, text, fs, bold, family}
function runsOf(file) {
  const svg = fs.readFileSync(file, 'utf8').replace(/<metadata[\s\S]*?<\/metadata>/g, '');
  const root = /<svg\b[^>]*>/.exec(svg);
  const family = (root && attr(root[0], 'font-family')) || textModel.engineText().FONT_STACK;
  const out = [];
  const re = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
  let m;
  while ((m = re.exec(svg)) !== null) {
    const a = m[1], body = m[2];
    if (/stroke-linejoin="round"/.test(a)) continue;               // the white twin of a haloed label
    const size = parseFloat(attr(a, 'font-size'));
    if (!(size > 0)) continue;
    const bold = /font-weight="600"/.test(a);
    const pieces = [];                                  // each <tspan> is positioned alone, so it is one run
    if (body.indexOf('<tspan') >= 0) {
      const sp = /<tspan\b([^>]*)>([\s\S]*?)<\/tspan>/g; let k;
      while ((k = sp.exec(body)) !== null) pieces.push({ text: k[2], bold: bold || /font-weight="600"/.test(k[1]) });
    } else pieces.push({ text: body, bold });
    for (const r of pieces) {
      const text = textModel.decode(r.text);
      if (Array.from(text).length < 3) continue;
      out.push({ file, text, fs: size, bold: r.bold, family });
    }
  }
  return out;
}

function pct(sorted, p) {
  const k = (sorted.length - 1) * p, f = Math.floor(k), c = Math.min(f + 1, sorted.length - 1);
  return sorted[f] + (sorted[c] - sorted[f]) * (k - f);
}

function pageFor(runs) {
  // the runs travel as one JSON literal; `<` is escaped so no text can close the script
  const data = JSON.stringify(runs.map(r => [r.text, r.fs, r.bold ? 600 : 400, r.family])).replace(/</g, '\\u003c');
  return '<!DOCTYPE html>\n<meta charset="utf-8">\n<pre id="out"></pre>\n<script>\n' +
    'var runs = ' + data + ';\n' +
    'var ctx = document.createElement("canvas").getContext("2d");\n' +
    'var res = runs.map(function (r) {\n' +
    '  ctx.font = r[2] + " " + r[1] + "px " + r[3];\n' +
    '  return ctx.measureText(r[0]).width;\n' +
    '});\n' +
    'document.getElementById("out").textContent = JSON.stringify(res);\n' +
    '</script>\n';
}

function main() {
  const argv = process.argv.slice(2);
  let list = false, pageOut = null; const paths = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--list') list = true;
    else if (argv[i] === '--page') { if (++i >= argv.length) die('--page needs a file'); pageOut = argv[i]; }
    else if (argv[i].startsWith('--')) die('unknown option ' + argv[i]);
    else paths.push(argv[i]);
  }
  if (!paths.length) paths.push('examples', 'figures');
  const files = [];
  for (const p of paths) {
    const abs = path.resolve(p);
    if (!fs.existsSync(abs)) die('no such path: ' + p);
    walk(abs, files);
  }
  const runs = [];
  for (const f of files) runs.push(...runsOf(f));

  if (pageOut) { fs.writeFileSync(pageOut, pageFor(runs)); console.log('wrote ' + pageOut + ' (' + runs.length + ' runs)'); return; }

  const browser = process.env.FIGDOWN_BROWSER;
  if (!browser || !fs.existsSync(browser)) {
    console.log('SKIPPED: no browser; 0 of ' + runs.length + ' runs measured');
    return;
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'figdown-text-audit-'));
  const page = path.join(dir, 'measure.html');
  fs.writeFileSync(page, pageFor(runs));
  let dom;
  try {
    dom = cp.execFileSync(browser, ['--headless', '--disable-gpu', '--no-sandbox', '--allow-file-access-from-files',
      '--virtual-time-budget=20000', '--dump-dom', 'file://' + page],
      { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) { die('the browser failed: ' + (e.message || e).split('\n')[0]); }
  const m = /<pre id="out">([\s\S]*?)<\/pre>/.exec(dom);
  let actual;
  try { actual = JSON.parse(m[1].replace(/&quot;/g, '"')); } catch (e) { actual = null; }
  if (!Array.isArray(actual) || actual.length !== runs.length) die('the browser did not return one width per run');

  const E = textModel.engineText();
  const rows = runs.map((r, i) => ({ r, actual: actual[i], model: E.textW(r.text, r.fs, r.bold) }))
    .filter(x => x.model > 0);
  const ratios = rows.map(x => x.actual / x.model).sort((a, b) => a - b);
  const out = rows.filter(x => Math.abs(x.actual / x.model - 1) > TOL)
    .sort((a, b) => Math.abs(b.actual / b.model - 1) - Math.abs(a.actual / a.model - 1));
  console.log('text-audit: ' + rows.length + ' of ' + runs.length + ' runs measured in ' + files.length + ' artifact(s)');
  console.log('actual / textW: p05 ' + pct(ratios, 0.05).toFixed(3) + '  p50 ' + pct(ratios, 0.5).toFixed(3) +
    '  p95 ' + pct(ratios, 0.95).toFixed(3) + '  min ' + ratios[0].toFixed(3) + '  max ' + ratios[ratios.length - 1].toFixed(3));
  console.log(out.length + ' run(s) outside +-' + (TOL * 100) + ' %');
  for (const x of (list ? out : out.slice(0, 10)))
    console.log('  ' + (x.actual / x.model).toFixed(3) + '  ' + path.relative(ROOT, x.r.file) + '  ' + JSON.stringify(x.r.text) +
      '  ' + x.r.fs + 'px' + (x.r.bold ? ' bold' : ''));
  if (!list && out.length > 10) console.log('  … ' + (out.length - 10) + ' more (--list)');
}

main();
