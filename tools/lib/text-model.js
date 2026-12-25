'use strict';
// text-model.js: the engine's own text measure, for the tools that judge drawn text.
//
// The measuring functions (glyphW, textW, textWMax, fitW) live in the engine region of
// editor/figdown.html. A tool that needs "how wide is this string" slices that region
// out and takes them from there; it never restates an advance, so a tool and the engine
// cannot disagree about a box. The region runs from `const SHAPES` to `// 3. UI`.

const fs = require('fs');
const path = require('path');

const ENGINE = path.join(__dirname, '..', '..', 'editor', 'figdown.html');
let api = null;

function engineText() {
  if (api) return api;
  const h = fs.readFileSync(ENGINE, 'utf8');
  const start = h.indexOf('const SHAPES');
  const end = h.indexOf('// 3. UI');
  if (start < 0 || end < 0) throw new Error('cannot locate engine in ' + ENGINE);
  // eslint-disable-next-line no-new-func
  api = new Function(h.slice(start, end) + '\nreturn {glyphW, textW, textWMax, fitW, TEXT_SAFETY, FONT_STACK};')();
  return api;
}

// text as it appears in drawn SVG source: character references decoded, tags dropped
function decode(s) {
  return String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}

// px width of the widest of `lines` (already split) at `fs`; entities are decoded first
function linesW(lines, fs, bold) {
  const E = engineText();
  return Math.max(0, ...lines.map(l => E.textW(decode(l), fs, !!bold)));
}

module.exports = { engineText, decode, linesW };
