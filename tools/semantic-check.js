#!/usr/bin/env node
// semantic-check.js — render-side MEANING oracles.
//
// Every other gate that touches the picture compares it byte-for-byte with a
// golden, or checks the model and the diagnostics. Neither can tell a figure
// that changed from a figure that now MEANS SOMETHING ELSE: a mutation test
// (2026-11-13) inverted eleven meanings in the renderer — arrow direction,
// the marked row, clock phase, and so on — and nine of the eleven passed all
// forty gates, because a golden is re-approved as soon as the picture moves.
//
// Each oracle below renders a tiny document through the BUILT engine
// (dist/figdown.js) and reads the answer off the drawn SVG itself — a
// coordinate, an arrowhead tip, a fill, a dash — never off engine internals,
// the way shape-check.js does for outlines. An oracle states one sentence of
// the reading rules and fails when the picture says the opposite.
//
// usage: node tools/semantic-check.js [--strict]
//   FIGDOWN_DIST=<file>  check another build (used to prove the oracles bite)
'use strict';
const path = require('path');
const dist = process.env.FIGDOWN_DIST || path.join(__dirname, '..', 'dist', 'figdown.js');
const fd = require(dist);
// The engine's frozen style tokens, exported by the
// build under test; an oracle never restates a size or an ink the engine owns.
const TK = fd.tokens;
if (!TK) throw new Error('the build under test exports no `tokens` (rebuild with node tools/make-lib.js)');
const reNum = v => String(v).replace(/\./g, '\\.');

const num = s => parseFloat(s);
const svgOf = text => {
  const r = fd.render(text);
  if (!r || !r.svg) throw new Error('render failed: ' + JSON.stringify(r && r.errors));
  return r.svg;
};
const attr = (tag, name) => { const m = new RegExp('\\s' + name + '="([^"]*)"').exec(tag); return m ? m[1] : null; };
const tags = (svg, re) => svg.match(re) || [];

// A node's drawn rectangle, keyed by id (block / sequence boxes).
function nodeRect(svg, id) {
  const m = new RegExp('<g data-node="' + id + '"[^>]*>\\s*<rect ([^>]*)/>').exec(svg);
  if (!m) throw new Error('no node ' + id);
  const t = '<rect ' + m[1];
  return { x: num(attr(t, 'x')), y: num(attr(t, 'y')), w: num(attr(t, 'width')), h: num(attr(t, 'height')), fill: attr(t, 'fill') };
}
// Arrowhead triangles: first vertex of every `<path d="M… L… L… z" fill=…>`.
function heads(svg) {
  return tags(svg, /<path d="M[-\d. ]+ L[-\d. ]+ L[-\d. ]+ z"[^>]*>/g).map(p => {
    const d = attr(p, 'd').match(/-?\d+(\.\d+)?/g).map(num);
    return { x: d[0], y: d[1] };
  });
}
const onBox = (pt, r, tol) => pt.x >= r.x - tol && pt.x <= r.x + r.w + tol && pt.y >= r.y - tol && pt.y <= r.y + r.h + tol;

const oracles = [];
const oracle = (name, fn) => oracles.push({ name, fn });

// ---- block ----------------------------------------------------------------
const BLOCK = 'figdown 0.1 block\nnode a "A" fill=#ff0000\nnode b "B"\nnode c "C"\nedge a -> b\nedge c <- b style=dotted\n';

oracle('block: `flow right` puts the source left of its target', () => {
  const s = svgOf(BLOCK + 'flow right\n');
  return nodeRect(s, 'a').x < nodeRect(s, 'b').x || 'a is not left of b';
});
oracle('block: `flow down` puts the source above its target', () => {
  const s = svgOf(BLOCK + 'flow down\n');
  return nodeRect(s, 'a').y < nodeRect(s, 'b').y || 'a is not above b';
});
oracle('block: `flow left` puts the source right of its target', () => {
  const s = svgOf(BLOCK + 'flow left\n');
  return nodeRect(s, 'a').x > nodeRect(s, 'b').x || 'a is not right of b';
});
oracle('block: `a -> b` ends its arrowhead on b, `c <- b` on c', () => {
  const s = svgOf(BLOCK + 'flow right\n');
  const h = heads(s);
  if (h.length !== 2) return 'expected 2 arrowheads, saw ' + h.length;
  const a = nodeRect(s, 'a'), b = nodeRect(s, 'b'), c = nodeRect(s, 'c');
  const toB = h.filter(p => onBox(p, b, 1.5)), toC = h.filter(p => onBox(p, c, 1.5));
  if (toB.length !== 1) return 'no arrowhead tip on b';
  if (toC.length !== 1) return 'no arrowhead tip on c';
  return !h.some(p => onBox(p, a, 1.5)) || 'an arrowhead lands on the source a';
});
oracle('block: `style=dotted` draws a dash, a plain edge does not', () => {
  const s = svgOf(BLOCK + 'flow right\n');
  const e = tags(s, /<line data-edge="[^>]*>/g);
  const dashed = e.filter(t => attr(t, 'stroke-dasharray') !== null);
  return (e.length === 2 && dashed.length === 1) || ('dash count ' + dashed.length + ' of ' + e.length);
});
oracle('block: a node\'s own `fill=` paints that node only', () => {
  const s = svgOf(BLOCK + 'flow right\n');
  return (nodeRect(s, 'a').fill === '#ff0000' && nodeRect(s, 'b').fill !== '#ff0000' && nodeRect(s, 'c').fill !== '#ff0000') || 'fill reached the wrong node';
});
oracle('block: a class fill paints its members and not the others', () => {
  const s = svgOf('figdown 0.1 block\nclass k "K" fill=#abcdef\nnode a "A" class=k\nnode b "B"\nedge a -> b\n');
  return (nodeRect(s, 'a').fill === '#abcdef' && nodeRect(s, 'b').fill !== '#abcdef') || 'class fill on the wrong node';
});

// ---- sequence ---------------------------------------------------------------
const SEQ = 'figdown 0.5 sequence\nlifeline c "Client"\nlifeline s "Server"\nmessage c -> s "one"\nmessage c <- s "two"\n';
oracle('sequence: `c -> s` points at the server lifeline, `c <- s` at the client', () => {
  const s = svgOf(SEQ);
  const x = id => { const r = nodeRect(s, id); return r.x + r.w / 2; };
  const h = heads(s);
  if (h.length !== 2) return 'expected 2 arrowheads, saw ' + h.length;
  const [first, second] = h.sort((p, q) => p.y - q.y);
  return (Math.abs(first.x - x('s')) < 3 && Math.abs(second.x - x('c')) < 3) || 'arrowhead tips: ' + first.x + ', ' + second.x;
});
oracle('sequence: a later message is drawn lower', () => {
  const s = svgOf(SEQ);
  const ys = tags(s, /<line data-edge="[^>]*>/g).map(t => num(attr(t, 'y1')));
  return (ys.length === 2 && ys[0] < ys[1]) || 'message order not top-down: ' + ys;
});
oracle('sequence: the lifeline listed first is drawn left', () => {
  const s = svgOf(SEQ);
  return nodeRect(s, 'c').x < nodeRect(s, 's').x || 'client is not left of server';
});

// ---- timing -----------------------------------------------------------------
// Lane path is `M x,y L …` segments in screen coordinates: smaller y = higher.
// The dotted time grid is also a `<path>`; it carries a dash array and is not a lane.
function lane(text) {
  const s = svgOf(text);
  const d = tags(s, /<path d="M[^"]*" fill="none"(?![^>]*stroke-dasharray)[^>]*>/g).map(p => attr(p, 'd'));
  return d.map(x => x.split(/\s*M/).filter(Boolean).map(seg => (seg.match(/-?\d+(\.\d+)?/g) || []).map(num)));
}
oracle('timing: `p` is high first and low second, `n` is the mirror', () => {
  const l = lane('figdown 0.6 timing\ntiming t "x"\nsignal p1 pp\nsignal n1 nn\n');
  const first = lane0 => { const s = lane0[0]; return { y0: s[1], y1: s[3], y2: s[5] }; };
  const p = first(l[0]), n = first(l[1]);
  if (!(p.y0 < p.y2)) return '`p` does not start high and end low';
  return n.y0 > n.y2 || '`n` does not start low and end high';
});
oracle('timing: level `1` is drawn above level `0`', () => {
  const l = lane('figdown 0.6 timing\ntiming t "x"\nsignal d 0011\n');
  // One sub-path per unbroken run, so the levels are the y of each horizontal step.
  const pts = l[0].flatMap(seg => seg.reduce((a, v, i) => (i % 2 ? a.push([seg[i - 1], v]) : 0, a), []));
  const ys = pts.filter((q, i) => i > 0 && pts[i - 1][1] === q[1] && pts[i - 1][0] !== q[0]).map(q => q[1]);
  return (ys.length >= 2 && ys[ys.length - 1] < ys[0]) || 'level 1 is not above level 0: ' + ys;
});
oracle('timing: a class stroke paints the wave of the signal that joins it, not its neighbour', () => {
  const s = svgOf('figdown 0.6 timing\nclass k "K" stroke=#dc2626\ntiming t "x"\nsignal a 0011 class=k\nsignal b 0011\n');
  const ink = tags(s, /<path d="M[^"]*" fill="none"(?![^>]*stroke-dasharray)[^>]*>/g).map(p => attr(p, 'stroke'));
  return (ink.length === 2 && ink[0] === '#dc2626' && ink[1] !== '#dc2626') || 'wave colours: ' + ink;
});
oracle('timing: `=` data cells carry their `data=` names in order', () => {
  const s = svgOf('figdown 0.6 timing\ntiming t "x"\nsignal d =.== data=P0,P1,P2\n');
  const xs = ['P0', 'P1', 'P2'].map(n => { const m = new RegExp('<text x="(-?[\\d.]+)"[^>]*>' + n + '</text>').exec(s); return m ? num(m[1]) : NaN; });
  return (xs.every(Number.isFinite) && xs[0] < xs[1] && xs[1] < xs[2]) || 'data labels out of order: ' + xs;
});

// ---- table ------------------------------------------------------------------
const TBL = 'figdown 0.6 table\ntable t "T"\n| H1 | H2 |\n|----|----|\n| a  | b  |\n| c  | << |\n| d  | e  |\ncell 3 mark=highlight\n';
function cells(s) {
  const out = {};
  for (const t of tags(s, /<rect [^>]*data-cell="[^"]*"[^>]*\/>/g)) {
    const k = attr(t, 'data-cell').split(':');
    out[k[1] + ':' + k[2]] = { x: num(attr(t, 'x')), w: num(attr(t, 'width')), fill: attr(t, 'fill') };
  }
  return out;
}
oracle('table: `mark=highlight` tints the marked row and no other', () => {
  const c = cells(svgOf(TBL));
  const tint = k => c[k] && c[k].fill !== TK.blockFill && c[k].fill !== c['0:1'].fill;
  return (tint('3:1') && tint('3:2') && !tint('1:1') && !tint('1:2') && !tint('2:1')) || 'highlight on the wrong row';
});
oracle('table: `<<` merges the cell into the one on its left', () => {
  const c = cells(svgOf(TBL));
  return (c['2:1'] && !c['2:2'] && Math.abs(c['2:1'].w - 2 * c['1:1'].w) < 0.5) || 'merge not drawn as a double-width left cell';
});
oracle('table: header tier is drawn above the body', () => {
  const c = cells(svgOf(TBL));
  return c['0:1'].fill !== c['1:1'].fill || 'header and body look the same';
});
oracle('table: an explicit column width wraps its text inside the column, an `auto` column does not', () => {
  const long = 'This is a long cell text that keeps going and going well past any sensible column width';
  const make = w => svgOf('figdown 0.6 table\ntable t "T"\nwidth ' + w + '\n| H1 | H2 |\n|----|----|\n| a  | ' + long + ' |\n');
  const wrapped = make('80,200'), natural = make('auto,auto');
  const lines = s => (s.match(/<tspan/g) || []).length;
  if (lines(natural) !== 0) return 'an auto column wrapped';
  if (lines(wrapped) < 3) return 'the explicit 200 px column did not wrap: ' + lines(wrapped) + ' lines';
  const W = num(/viewBox="0 0 ([\d.]+)/.exec(wrapped)[1]);
  const xs = tags(wrapped, /<tspan[^>]*>/g).map(t => num(attr(t, 'x')));
  return (xs.length > 0 && xs.every(x => x < W)) || 'wrapped text still starts outside the figure';
});

// ---- bitfield ---------------------------------------------------------------
const bitRuler = (s) => tags(s, new RegExp('<text [^>]*font-size="' + reNum(TK.fsRuler) + '"[^>]*>-?\\d+<\\/text>', 'g'))
  .map(t => ({ x: num(attr(t, 'x')), n: parseInt(/>(-?\d+)</.exec(t)[1], 10) })).sort((p, q) => p.x - q.x).map(t => t.n);
oracle('bitfield: `msb0` numbers the ruler 0 up from the left, `lsb0` counts down to 0', () => {
  const m = bitRuler(svgOf('figdown 0.1 bitfield\nbitfield b "B" word=8 numbering=msb0\nfield "A" 4\nfield "B" 4\n'));
  const l = bitRuler(svgOf('figdown 0.1 bitfield\nbitfield b "B" word=8 numbering=lsb0\nfield "A" 4\nfield "B" 4\n'));
  if (m.join() !== '0,1,2,3,4,5,6,7') return 'msb0 ruler: ' + m;
  return l.join() === '7,6,5,4,3,2,1,0' || 'lsb0 ruler: ' + l;
});
oracle('bitfield: the first field is drawn left of the second, and width follows the bit count', () => {
  const s = svgOf('figdown 0.1 bitfield\nbitfield b "B" word=16 numbering=msb0\nfield "AA" 4\nfield "BB" 12\n');
  const rect = n => { const m = new RegExp('<rect x="(-?[\\d.]+)" y="[\\d.]+" width="([\\d.]+)"[^>]*/>\\s*<text [^>]*>' + n + '</text>').exec(s); return m ? { x: num(m[1]), w: num(m[2]) } : null; };
  const a = rect('AA'), b = rect('BB');
  if (!a || !b) return 'field boxes not found';
  if (!(a.x < b.x)) return 'first field is not left of the second';
  return Math.abs(b.w - 3 * a.w) < 0.5 || 'widths ' + a.w + ' and ' + b.w + ' are not 4:12';
});

// ---- block: group and legend -----------------------------------------------
const GROUPED = 'figdown 0.1 block\nclass k "Kmeaning" fill=#abcdef\ngroup g "G"\nnode a "A" class=k in=g\nnode b "B" in=g\nnode c "C"\nedge a -> b\nedge b -> c\nflow right\n';
oracle('block: a group\'s box encloses its members and not a node outside it', () => {
  const s = svgOf(GROUPED);
  const m = /<g data-group="g"[^>]*>\s*<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(s);
  if (!m) return 'no group box';
  const g = { x: num(m[1]), y: num(m[2]), w: num(m[3]), h: num(m[4]) };
  const inside = r => r.x >= g.x && r.y >= g.y && r.x + r.w <= g.x + g.w && r.y + r.h <= g.y + g.h;
  const touches = r => r.x < g.x + g.w && r.x + r.w > g.x && r.y < g.y + g.h && r.y + r.h > g.y;
  if (!inside(nodeRect(s, 'a')) || !inside(nodeRect(s, 'b'))) return 'a member lies outside the group box';
  return !touches(nodeRect(s, 'c')) || 'a non-member lies inside the group box';
});
oracle('block: a class meaning is listed once in the legend, beside a swatch of the class fill', () => {
  const s = svgOf(GROUPED);
  const m = new RegExp('<rect x="[\\d.]+" y="[\\d.]+" width="' + TK.legendBoxW + '" height="' + TK.legendBoxH + '" fill="([^"]*)"[^>]*\\/>\\s*<text [^>]*>Kmeaning<\\/text>').exec(s);
  if (!m) return 'no legend entry for the class meaning';
  return (m[1] === '#abcdef' && (s.match(/>Kmeaning</g) || []).length === 1) || 'legend swatch ' + m[1];
});

// The class carries the colour #ff0000, so the drawn line and the sample are the two
// strokes in that colour; the third column finds the figure's own one.
const LINE_CLASS_HOSTS = [
  ['block', 'node a "A"\nnode b "B"\nedge a -> b class=k\nflow right\n', '<(?:line|path) data-edge='],
  ['topology', 'node a "A"\nnode b "B"\nedge a -- b class=k\nflow right\n', '<(?:line|path) data-edge='],
  ['flowchart', 'process a "A"\nprocess b "B"\nflowline a -> b class=k\nflow right\n', '<(?:line|path) data-edge='],
  ['statechart', 'state a "A"\nstate b "B"\ntransition a -> b class=k\nflow right\n', '<(?:line|path) data-edge='],
  ['sequence', 'lifeline a "A"\nlifeline b "B"\nmessage a -> b "m" class=k\n', '<(?:line|path) data-edge='],
  ['timing', 'timing w "W"\nsignal clk 0101 class=k\n', '<path d='],
];
oracle('legend: a line sample has the width and the dash of the line it stands for, in every genre', () => {
  const look = t => (/ stroke-width="([\d.]+)"/.exec(t) || [])[1] + ' px, dash ' + ((/ stroke-dasharray="([^"]*)"/.exec(t) || [])[1] || 'none');
  const bad = [];
  for (const [genre, body, drawn] of LINE_CLASS_HOSTS) for (const paint of ['', ' weight=thin', ' weight=thick', ' style=dashed']) {
    const s = svgOf('figdown 0.7 ' + genre + '\nclass k "Kmeaning" stroke=#ff0000' + paint + '\n' + body);
    const line = new RegExp(drawn + '[^>]* stroke="#ff0000"[^>]*>').exec(s);
    const sample = /<line x1=[^>]* stroke="#ff0000"[^>]*>(?=\s*<text [^>]*>Kmeaning<)/.exec(s);
    if (!line || !sample) bad.push(genre + paint + ': no ' + (line ? 'line sample' : 'drawn line'));
    else if (look(line[0]) !== look(sample[0])) bad.push(genre + paint + ': drawn ' + look(line[0]) + ', sample ' + look(sample[0]));
  }
  return !bad.length || bad.join('; ');
});

// ---- sequence: fragment -----------------------------------------------------
oracle('sequence: a fragment frame encloses the messages inside it and not those before or after', () => {
  const s = svgOf('figdown 0.5 sequence\nlifeline c "Client"\nlifeline s "Server"\nmessage c -> s "before"\nfragment f "box" type=alt\noperand o1 "yes" in=f\nmessage s -> c "inside" in=o1\nmessage c -> s "after"\n');
  const m = new RegExp('<rect x="[\\d.]+" y="([\\d.]+)" width="[\\d.]+" height="([\\d.]+)" fill="none" stroke="' + TK.seq.frame + '"').exec(s);
  if (!m) return 'no fragment frame';
  const top = num(m[1]), bot = top + num(m[2]);
  const ys = tags(s, /<line data-edge="[^>]*>/g).map(t => num(attr(t, 'y1')));
  if (ys.length !== 3) return 'expected 3 messages, saw ' + ys.length;
  return (ys[0] < top && ys[1] > top && ys[1] < bot && ys[2] > bot) || 'frame ' + top + '..' + bot + ' vs messages ' + ys;
});

// ---- warnings -------------------------------------------------------------
const PINS = 'figdown 0.1 block\nnode a "Ingress classification stage"\nnode b "Egress scheduling stage"\nedge a -> b\nlayout\npin a at=(40,40)\npin b at=(%X%,40)\n';
oracle('block: pinned boxes that intersect warn, boxes that are clear do not, and the figure is drawn either way', () => {
  const near = fd.render(PINS.replace('%X%', '90')), far = fd.render(PINS.replace('%X%', '400'));
  if (!near.svg) return 'an overlap withheld the drawing';
  if (!near.warnings || near.warnings.length !== 1) return 'overlapping pins gave ' + JSON.stringify(near.warnings);
  return (far.warnings && far.warnings.length === 0) || 'clear pins warned: ' + JSON.stringify(far.warnings);
});

oracle('block: a list of nodes with no edges is dealt into a grid, and a short list stays one lane', () => {
  const list = n => 'figdown 0.1 block\n' + Array.from({ length: n }, (_, i) => 'node n' + i + ' "Item ' + i + '"\n').join('');
  const big = svgOf(list(9));
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(big);
  const ratio = num(m[2]) / num(m[1]);
  if (!(ratio < 2 && ratio > 0.4)) return '9 nodes drew ' + m[1] + ' x ' + m[2];
  const xs = new Set([0, 1, 2, 3].map(i => nodeRect(svgOf(list(4)), 'n' + i).x));
  return xs.size === 1 || 'a 4-node list was dealt into ' + xs.size + ' columns';
});

oracle('block: a node with an explicit width wraps its label inside it and grows; with no width it stays one line', () => {
  const doc = pin => 'figdown 0.1 block\nnode a "A node with a long label text"\nnode b "x"\nedge a -> b\nlayout\n' + pin;
  const grab = s => new RegExp('<g data-node="a"[^>]*>\\s*<rect [^>]*width="([\\d.]+)" height="([\\d.]+)"[^>]*/>(.*?)</g>').exec(s);
  const w = grab(svgOf(doc('pin a at=(0,0) width=90\n')));
  if (!w) return 'no node a';
  if ((w[3].match(/<tspan/g) || []).length < 2) return 'a 90 px node kept one line';
  if (num(w[1]) !== 90 || !(num(w[2]) > 36)) return 'width ' + w[1] + ' height ' + w[2];
  const t = grab(svgOf(doc('pin a at=(0,0) width=90 height=36\n')));
  if (num(t[2]) !== 36) return 'an explicit height moved to ' + t[2];
  const f = grab(svgOf(doc('')));
  return (f[3].match(/<tspan/g) || []).length === 0 || 'a node with no width wrapped';
});

oracle('diagnostics: a mistyped id names the one nearest id, a tie or a one-letter id names none', () => {
  const errs = body => fd.parse('figdown 0.1 block\nnode alpha "A"\nnode beta "B"\n' + body).errors || [];
  const one = errs('edge alpha -> bta\n')[0] || '';
  if (!/unknown endpoint "bta" \u2014 did you mean "beta"\?$/.test(one)) return 'a typo said: ' + one;
  const opt = errs('node c "C" fil=#fff\n')[0] || '';
  if (!/did you mean "fill="\?$/.test(opt)) return 'an option typo said: ' + opt;
  const tie = fd.parse('figdown 0.1 block\nnode aab "A"\nnode abb "B"\nedge aab -> aba\n').errors.join('|');
  if (/did you mean/.test(tie)) return 'a tie suggested: ' + tie;
  const short = fd.parse('figdown 0.1 block\nnode a "A"\nnode b "B"\nedge a -> c\n').errors.join('|');
  return !/did you mean/.test(short) || 'a one-letter id suggested: ' + short;
});

oracle('block: a cylinder is a filled outline path plus an open lid arc, both in the node stroke and dash; its label sits on the body under the cap', () => {
  const s = svgOf('figdown 0.1 block\nnode a "Store" shape=cylinder style=dashed\nnode b "Plain" shape=cylinder\nedge a -> b\n');
  const g = id => new RegExp('<g data-node="' + id + '"[^>]*>\\s*<path d="M([-\\d.]+) ([-\\d.]+)A([-\\d.]+) ([-\\d.]+) 0 0 1 ([-\\d.]+) ([-\\d.]+)V([-\\d.]+)A([-\\d.]+) ([-\\d.]+) 0 0 1 ([-\\d.]+) ([-\\d.]+)Z" fill="([^"]*)" stroke="([^"]*)"([^>]*)/>\\s*<path d="M([-\\d.]+) ([-\\d.]+)A([-\\d.]+) ([-\\d.]+) 0 0 0 ([-\\d.]+) ([-\\d.]+)" fill="none" stroke="([^"]*)"([^>]*)/>\\s*<text [^>]*y="([-\\d.]+)"').exec(s);
  const a = g('a');
  if (!a) return 'no outline path followed by a lid arc in node a';
  const x = num(a[1]), yT = num(a[2]), rx = num(a[3]), k = num(a[4]), x1 = num(a[5]), yB = num(a[7]);
  if (Math.abs(x1 - x - 2 * rx) > 0.02) return 'the cap is not the full width: rx ' + rx + ' over ' + (x1 - x);
  const h = yB - yT + 2 * k;
  if (Math.abs(k - Math.min(TK.cylCap, TK.cylCapFrac * h)) > 0.01) return 'cap height ' + k + ' for a box ' + h + ' px tall';
  if (num(a[16]) !== yT || num(a[15]) !== x || num(a[19]) !== x1 || num(a[17]) !== rx) return 'the lid arc does not span the outline top';
  if (a[13] !== a[21]) return 'lid stroke ' + a[21] + ' against outline stroke ' + a[13];
  if (!/stroke-dasharray="/.test(a[14]) || !/stroke-dasharray="/.test(a[22])) return 'a dashed cylinder did not dash both paths';
  const mid = (yT - k) + h / 2;
  const ty = num(a[23]);
  if (!(ty > mid + k / 2 - 1 && ty < mid + k / 2 + 8)) return 'label baseline ' + ty + ' is not centred on the body below the cap (box centre ' + mid + ')';
  const b = g('b');
  return (b && !/stroke-dasharray/.test(b[14]) && !/stroke-dasharray/.test(b[22])) || 'a plain cylinder drew a dash';
});

oracle('block: a node description is a <title> in the node and draws no ink; it needs figdown 0.6; an edge refuses it', () => {
  const src = v => 'figdown ' + v + ' block\nnode a "A" description="Receives frames"\nnode b "B"\nedge a -> b\n';
  const r = fd.render(src('0.6'));
  if (r.errors.length) return 'figdown 0.6 refused it: ' + r.errors[0];
  const g = /<g data-node="a"[^>]*>\s*<title>Receives frames<\/title>/.exec(r.svg);
  if (!g) return 'no <title> as the first child of node a';
  if ((r.svg.match(/Receives frames/g) || []).length !== 1) return 'the description was drawn as ink';
  if (!/needs figdown 0\.6/.test(fd.render(src('0.5')).errors.join('|'))) return 'figdown 0.5 did not name the version';
  return /edge does not take description=/.test(fd.render(src('0.6').replace('edge a -> b', 'edge a -> b description="x"')).errors.join('|')) || 'an edge accepted it';
});

// ---------------------------------------------------------------------------
module.exports = { oracles };

if (require.main === module) {
  const unknown = process.argv.slice(2).filter(a => a !== '--strict');
  if (unknown.length) {
    console.error('semantic-check: unknown argument ' + unknown[0] + '\nusage: node tools/semantic-check.js [--strict]');
    process.exit(2);
  }
  let bad = 0;
  for (const o of oracles) {
    let r;
    try { r = o.fn(); } catch (e) { r = 'threw: ' + e.message; }
    if (r === true) console.log('ok    ' + o.name);
    else { bad++; console.log('FAIL  ' + o.name + '\n        ' + r); }
  }
  console.log('\n' + (oracles.length - bad) + '/' + oracles.length + ' meaning oracles hold (' + path.basename(dist) + ').');
  process.exit(bad ? 1 : 0);
}
