#!/usr/bin/env node
// lint-axes.js — the advisory drawing-quality axes of the drawing-quality harness.
//
// Read from a BUILT SVG string (plus the document's flow direction), never from the
// engine's internals. Every axis is ADVISORY: reported by tools/layout-lint.js in its
// table and in one block per axis, in no score and in no --strict path — the standing
// the `align` axis has. The measurements of `ends`, `struck` and the baselines are reproduced here in
// JavaScript so the lint can print them with the rest.
//
//   measure(svgText, {flow, svgs}) -> { bends, ortho, upward, pathLen, nearAxis, dogleg,
//                                       mixed, ends, endsByClass, shortHeads, heads,
//                                       struck, haloed, inkgap, over, extent, clip,
//                                       wide, details }
//
// `over` is the number of texts the engine reports as drawn at their smallest size and still
// overflowing their box (render's `over` record, passed in as opts.over); null when none was passed.
// `struck` and `inkgap` measure a text's ink box with the engine's own per-glyph
// widths, through ./text-model.js.
'use strict';

const textModel = require('./text-model.js');
const headTips = require('./head-tips.js');

const NUM = '-?\\d+(?:\\.\\d+)?(?:e-?\\d+)?';
const PORT_PITCH = 15;          // today's head (interim)
const AXIS_TOL_DEG = 0.5;       // "axis-parallel": within 0.5 degrees
const NEAR_AXIS_MAX_DEG = 3;
const BEND_DEG = 10;
const CAP_H = 0.72, DESC_H = 0.212;   // em

function attr(tag, name) {
  const m = new RegExp('(?<![\\w-])' + name + '="([^"]*)"').exec(tag);
  return m ? m[1] : null;
}
function f(v) { return v === null || v === undefined ? NaN : parseFloat(v); }
function stripMetadata(s) { return s.replace(/<metadata[\s\S]*?<\/metadata>/g, ''); }

// the first <g transform="translate(a,b)"> is the root offset of the drawing
function rootTranslate(s) {
  const m = /<g transform="translate\(([-\d.]+)[ ,]+([-\d.]+)\)"/.exec(s);
  return m ? [parseFloat(m[1]), parseFloat(m[2])] : [0, 0];
}

function parseNodes(s) {
  const out = [];
  const re = /<g data-node="([^"]*)"[^>]*>([\s\S]*?)<\/g>/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const inner = m[2];
    let box = null;
    const p = /<polygon[^>]*points="([^"]*)"/.exec(inner);
    const e = /<ellipse[^>]*>/.exec(inner);
    const r = /<rect[^>]*>/.exec(inner);
    const c = /<path d="M(-?[\d.]+) (-?[\d.]+)A(-?[\d.]+) (-?[\d.]+) 0 0 1 -?[\d.]+ -?[\d.]+V(-?[\d.]+)A/.exec(inner);   // a cylinder
    if (c) {
      const x = f(c[1]), yT = f(c[2]), rx = f(c[3]), k = f(c[4]), yB = f(c[5]);
      box = [x, yT - k, x + 2 * rx, yB + k];
    } else if (p) {
      const pts = p[1].trim().split(/\s+/).map(q => q.split(',').map(Number));
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
      box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    } else if (e) {
      const cx = f(attr(e[0], 'cx')), cy = f(attr(e[0], 'cy')), rx = f(attr(e[0], 'rx')), ry = f(attr(e[0], 'ry'));
      box = [cx - rx, cy - ry, cx + rx, cy + ry];
    } else if (r) {
      const x = f(attr(r[0], 'x')), y = f(attr(r[0], 'y')), w = f(attr(r[0], 'width')), h = f(attr(r[0], 'height'));
      box = [x, y, x + w, y + h];
    }
    if (box && box.every(Number.isFinite) && box[2] - box[0] > 14)    // skip 12 px boundary dots
      out.push({ id: m[1], box, inner });
  }
  return out;
}

// a path's vertices; a filleted corner `L trim Q v trim2` is the vertex v (a corner)
function pathVertices(d) {
  const toks = d.match(new RegExp('[MLQ]|' + NUM, 'g')) || [];
  const pts = [], q = [];
  let i = 0;
  while (i < toks.length) {
    const t = toks[i];
    if (t === 'M' || t === 'L') {
      pts.push([parseFloat(toks[i + 1]), parseFloat(toks[i + 2])]); q.push(false); i += 3;
    } else if (t === 'Q') {
      const c = [parseFloat(toks[i + 1]), parseFloat(toks[i + 2])];
      if (pts.length) { pts[pts.length - 1] = c; q[q.length - 1] = true; } else { pts.push(c); q.push(true); }
      i += 5;
    } else i++;
  }
  return { pts, q };
}

function parseEdges(s) {
  const out = [];
  const re = /<(line|path) data-edge="([^"]*)"([^>]*)>/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const kind = m[1], ref = m[2], a = m[3];
    let pts, q;
    if (kind === 'line') {
      pts = [[f(attr(a, 'x1')), f(attr(a, 'y1'))], [f(attr(a, 'x2')), f(attr(a, 'y2'))]]; q = [false, false];
    } else {
      const v = pathVertices(attr(a, 'd') || ''); pts = v.pts; q = v.q;
    }
    if (pts.length < 2 || pts.some(p => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) continue;
    const bus = attr(a, 'data-bus');
    out.push({ ref, pts, q, straight: pts.length === 2, bus });
  }
  return out;
}

function parseHeads(s) {
  const out = [];
  const re = new RegExp('<path d="M(' + NUM + ') (' + NUM + ')((?: L' + NUM + ' ' + NUM + ')+) z"', 'g');
  let m;
  while ((m = re.exec(s)) !== null) {
    const pts = [[parseFloat(m[1]), parseFloat(m[2])]];
    const lr = new RegExp('L(' + NUM + ') (' + NUM + ')', 'g'); let k;
    while ((k = lr.exec(m[3])) !== null) pts.push([parseFloat(k[1]), parseFloat(k[2])]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    out.push({ tip: pts[0], box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
  }
  return out;
}

const segs = pts => { const o = []; for (let i = 0; i + 1 < pts.length; i++) o.push([pts[i], pts[i + 1]]); return o; };
const segLen = ([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]);
// angle of a segment to the nearer axis, degrees in [0, 45]
function offAxisDeg(sg) {
  const dx = Math.abs(sg[1][0] - sg[0][0]), dy = Math.abs(sg[1][1] - sg[0][1]);
  const a = Math.atan2(Math.min(dx, dy), Math.max(dx, dy)) * 180 / Math.PI;
  return a;
}
function dirDeg(sg) { return Math.atan2(sg[1][1] - sg[0][1], sg[1][0] - sg[0][0]) * 180 / Math.PI; }
function turnDeg(a, b) { let d = Math.abs(dirDeg(a) - dirDeg(b)) % 360; return d > 180 ? 360 - d : d; }

function ownerOf(p, nodes, tol = 2.5) {
  let best = null;
  for (const n of nodes) {
    const [x0, y0, x1, y1] = n.box;
    if (x0 - tol <= p[0] && p[0] <= x1 + tol && y0 - tol <= p[1] && p[1] <= y1 + tol) {
      const area = (x1 - x0) * (y1 - y0);
      if (!best || area < best.area) best = { area, id: n.id, box: n.box };
    }
  }
  return best;
}
function sideOf(p, box) {
  const [x0, y0, x1, y1] = box;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = (x1 - x0) / 2, b = (y1 - y0) / 2;
  const dx = (p[0] - cx) / a, dy = (p[1] - cy) / b;
  if (Math.abs(dx) >= Math.abs(dy)) return [dx > 0 ? 'r' : 'l', p[1]];
  return [dy > 0 ? 'b' : 't', p[0]];
}

// Liang–Barsky: does the segment cross the rectangle's interior?
function segHitsRect(p, q, x0, y0, x1, y1) {
  let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  const clip = (pp, qq) => {
    if (pp === 0) return qq >= 0;
    const r = qq / pp;
    if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  return clip(-dx, p[0] - x0) && clip(dx, x1 - p[0]) && clip(-dy, p[1] - y0) && clip(dy, y1 - p[1]) && t1 > t0 + 1e-9;
}

// ── text ───────────────────────────────────────────────────────────────────────
function parseTexts(s) {
  const out = [];
  const re = /<text ([^>]*)>([\s\S]*?)<\/text>/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const a = m[1], body = m[2];
    const x = f(attr(a, 'x')), y = f(attr(a, 'y')), fs = f(attr(a, 'font-size')) || 11;
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    let lines, ys = [y];
    if (body.indexOf('<tspan') >= 0) {
      const rows = new Map(); const sp = /<tspan([^>]*)>([\s\S]*?)<\/tspan>/g; let k, idx = 0;
      let cur = y;
      while ((k = sp.exec(body)) !== null) {
        const dy = attr(k[1], 'dy'); const yy = attr(k[1], 'y');
        if (yy !== null) cur = parseFloat(yy); else if (dy !== null && idx > 0) cur += parseFloat(dy);
        const key = cur.toFixed(2);
        if (!rows.has(key)) rows.set(key, { y: cur, runs: [] });
        rows.get(key).runs.push(k[2].replace(/<[^>]+>/g, '')); idx++;
      }
      const rr = [...rows.values()]; lines = rr.map(r => r.runs.join(' ')); ys = rr.map(r => r.y);
    } else lines = [body.replace(/<[^>]+>/g, '')];
    lines = lines.map(t => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'));
    if (!lines.join('').trim()) continue;
    out.push({ x, y, fs, anchor: attr(a, 'text-anchor') || 'start', lines, ys,
               haloed: /stroke-linejoin="round"/.test(a), bold: /font-weight="600"/.test(a), portSq: attr(a, 'data-port-sq'), at: m.index });
  }
  return out;
}
// ink box: the engine's measured width of the widest line at the drawn size
function labelInk(t) {
  const w = textModel.linesW(t.lines, t.fs, t.bold);
  const left = t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x;
  const top = t.ys[0] - CAP_H * t.fs, bot = t.ys[t.ys.length - 1] + DESC_H * t.fs;
  return [left, top, left + w, bot];
}
function gapBetween(a, b) {
  const dx = Math.max(a[0] - b[2], b[0] - a[2], 0), dy = Math.max(a[1] - b[3], b[1] - a[3], 0);
  return Math.hypot(dx, dy);
}

// ── the axes ───────────────────────────────────────────────────────────────────
function measure(svgText, opts) {
  opts = opts || {};
  const flow = opts.flow || 'right';
  const s = stripMetadata(svgText);
  const nodes = parseNodes(s), edges = parseEdges(s), heads = parseHeads(s), texts = parseTexts(s);
  // a shaft stops inside its arrowhead: the line's end is the head's tip
  const drawnHeads = headTips.readHeads(s);
  for (const e of edges) e.pts = headTips.restoreTips(e.pts, drawnHeads);

  // — shape axes over every edge (bus members count once where they coincide) —
  let bends = 0, totLen = 0, axisLen = 0, nearAxis = 0, dogleg = 0, upward = 0;
  let straightOff = false, orthoCorner = false;
  const seenSeg = new Set();
  const nearList = [], dogList = [], upList = [];
  let lenSum = 0, distSum = 0;
  for (const e of edges) {
    const sg = segs(e.pts);
    let corners = e.q.slice(1, -1).filter(Boolean).length;
    for (let i = 1; i + 1 < e.pts.length; i++) if (!e.q[i] && turnDeg(sg[i - 1], sg[i]) > BEND_DEG) corners++;
    bends += corners;
    let allAxis = true, offBoth = false;
    for (const g of sg) {
      const len = segLen(g); if (!(len > 0)) continue;
      const off = offAxisDeg(g);
      if (off > AXIS_TOL_DEG) allAxis = false;
      if (off > NEAR_AXIS_MAX_DEG && len > 12) offBoth = true;
      if (len > 20 && off > AXIS_TOL_DEG && off <= NEAR_AXIS_MAX_DEG) { nearAxis++; nearList.push(e.ref); }
      let key = null;
      if (e.bus !== null) key = e.bus + '|' + g.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('>');
      if (key !== null) { if (seenSeg.has(key)) continue; seenSeg.add(key); }
      totLen += len; if (off <= AXIS_TOL_DEG) axisLen += len;
    }
    if (corners >= 1 && offBoth) { dogleg++; dogList.push(e.ref); }
    if (e.straight && sg[0] && offAxisDeg(sg[0]) > NEAR_AXIS_MAX_DEG && segLen(sg[0]) > 0) straightOff = true;
    if (corners >= 1 && allAxis) orthoCorner = true;
    // upward: the drawn path ends more than 24 px behind where it starts along the flow axis
    const a = e.pts[0], b = e.pts[e.pts.length - 1];
    const back = flow === 'down' ? a[1] - b[1] : flow === 'up' ? b[1] - a[1] : flow === 'left' ? b[0] - a[0] : a[0] - b[0];
    if (back > 24) { upward++; upList.push(e.ref); }
    // path length against centre distance of the end nodes
    const oa = ownerOf(a, nodes), ob = ownerOf(b, nodes);
    if (oa && ob && oa.id !== ob.id) {
      lenSum += sg.reduce((t, g) => t + segLen(g), 0);
      distSum += Math.hypot((oa.box[0] + oa.box[2]) / 2 - (ob.box[0] + ob.box[2]) / 2, (oa.box[1] + oa.box[3]) / 2 - (ob.box[1] + ob.box[3]) / 2);
    }
  }
  const ortho = totLen > 0 ? axisLen / totLen : null;
  const pathLen = distSum > 0 ? lenSum / distSum : null;
  const mixed = straightOff && orthoCorner ? 1 : 0;

  // — extent: edge union width over node union width, across the flow axis —
  let extent = null;
  if (nodes.length && edges.length) {
    const k = (flow === 'right' || flow === 'left') ? 1 : 0;
    const ev = edges.flatMap(e => e.pts.map(p => p[k])), nv = nodes.flatMap(n => [n.box[k], n.box[k + 2]]);
    const nw = Math.max(...nv) - Math.min(...nv);
    if (nw > 0) extent = (Math.max(...ev) - Math.min(...ev)) / nw;
  }

  // — ends: pairs of adjacent line ends on one side of one node closer than PORT_PITCH —
  const tipKey = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
  const tips = new Set(heads.map(h => tipKey(h.tip)));
  const per = new Map(); const seenBus = new Set(); let nEnds = 0;
  const shortHeads = [];
  for (const e of edges) {
    const ends = [e.pts[0], e.pts[e.pts.length - 1]];
    const own = ends.map(p => ownerOf(p, nodes));
    const loop = own[0] && own[1] && own[0].id === own[1].id;
    const pair = own.map(o => o ? o.id : '?').sort().join('|');
    const eLen = segs(e.pts).reduce((t, g) => t + segLen(g), 0);
    if (eLen < 12 && ends.some(p => tips.has(tipKey(p)))) shortHeads.push(e.ref);
    ends.forEach((p, i) => {
      const o = own[i]; if (!o) return;
      if (e.bus !== null) {
        const key = e.bus + '|' + tipKey(p); if (seenBus.has(key)) return; seenBus.add(key);
      }
      nEnds++;
      const [sd, u] = sideOf(p, o.box);
      const cls = loop ? 'loop' : (e.straight ? 'straight' : 'routed');
      const k = o.id + '\u0000' + sd;
      if (!per.has(k)) per.set(k, []);
      per.get(k).push({ u, cls, pair, head: tips.has(tipKey(p)), ref: e.ref });
    });
  }
  const endsByClass = { fan: 0, loop: 0, straight: 0, routed: 0 };
  const endsList = [];
  for (const [k, list] of per) {
    list.sort((a, b) => a.u - b.u);
    for (let i = 0; i + 1 < list.length; i++) {
      const A = list[i], B = list[i + 1];
      if (B.u - A.u >= PORT_PITCH - 1e-6) continue;
      const cls = (A.cls === 'loop' || B.cls === 'loop') ? 'loop' : (A.cls === 'routed' || B.cls === 'routed') ? 'routed' : (A.pair === B.pair ? 'fan' : 'straight');
      endsByClass[cls]++; endsList.push(k.split('\u0000')[0] + ' ' + cls + ' ' + (B.u - A.u).toFixed(1));
    }
  }
  const endsTotal = Object.values(endsByClass).reduce((a, b) => a + b, 0);

  // — heads: pairs of arrowheads whose boxes overlap by more than 0.5 px on both axes —
  let headPairs = 0;
  for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) {
    const A = heads[i].box, B = heads[j].box;
    const ox = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), oy = Math.min(A[3], B[3]) - Math.max(A[1], B[1]);
    if (ox > 0.5 && oy > 0.5) headPairs++;
  }

  // — struck: haloed labels whose ink box, shrunk 0.5 px, is crossed by a segment —
  const haloed = texts.filter(t => t.haloed && !(t.lines.length === 0));
  let struck = 0; const struckList = [];
  for (const t of haloed) {
    const b = labelInk(t);
    const x0 = b[0] + 0.5, y0 = b[1] + 0.5, x1 = b[2] - 0.5, y1 = b[3] - 0.5;
    if (x1 <= x0 || y1 <= y0) continue;
    if (edges.some(e => segs(e.pts).some(g => segHitsRect(g[0], g[1], x0, y0, x1, y1)))) { struck++; struckList.push(t.lines[0]); }
  }

  // — inkgap: port names closer than 2 px to a node's own text ink (measured text) —
  let inkgap = 0; const inkgapList = [];
  const nodeInks = [];
  for (const n of nodes) for (const t of parseTexts(n.inner)) nodeInks.push({ id: n.id, box: labelInk(t) });
  for (const t of texts.filter(t => t.haloed && t.portSq)) {
    const b = labelInk(t);
    if (nodeInks.some(ni => gapBetween(b, ni.box) < 2)) { inkgap++; inkgapList.push(t.lines[0]); }
  }

  // — canvas axes —
  const vb = /<svg[^>]*viewBox="([^"]*)"/.exec(s);
  const dims = vb ? vb[1].trim().split(/\s+/).map(Number) : null;
  const W = dims ? dims[2] : null, H = dims ? dims[3] : null;
  const wide = (opts.svgs || [svgText]).reduce((m, t) => {
    const v = /<svg[^>]*viewBox="([^"]*)"/.exec(t); return v ? Math.max(m, Number(v[1].trim().split(/\s+/)[2]) || 0) : m;
  }, 0);

  let clip = 0; const clipList = [];
  for (const t of (opts.svgs || [svgText])) {
    const c = clipMarks(stripMetadata(t));
    clip += c.count; for (const l of c.list) clipList.push(l);
  }
  void W; void H;

  return {
    bends, ortho, upward, pathLen, nearAxis, dogleg, mixed,
    ends: endsTotal, endsByClass, nEnds, endsList, shortHeads,
    heads: headPairs, nHeads: heads.length,
    struck, haloed: haloed.length, struckList,
    inkgap, inkgapList, over: Array.isArray(opts.over) ? opts.over.length : null, extent, clip, clipList, wide,
    details: { near: nearList, dogleg: dogList, upward: upList },
  };
}

// every point a path visits (control points of a curve included): M L H V Q Z, either case
function pathBox(d) {
  const toks = d.match(new RegExp('[A-Za-z]|' + NUM, 'g')) || [];
  const xs = [], ys = []; let cx = 0, cy = 0, sx = 0, sy = 0, i = 0, cmd = '';
  const num = () => parseFloat(toks[i++]);
  const add = (x, y) => { xs.push(x); ys.push(y); cx = x; cy = y; };
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'Z') { cx = sx; cy = sy; continue; }
    if (C === 'M' || C === 'L') { const x = num(), y = num(); add(rel ? cx + x : x, rel ? cy + y : y); if (C === 'M') { sx = cx; sy = cy; cmd = rel ? 'l' : 'L'; } }
    else if (C === 'H') { const x = num(); add(rel ? cx + x : x, cy); }
    else if (C === 'V') { const y = num(); add(cx, rel ? cy + y : y); }
    else if (C === 'Q') { const x1 = num(), y1 = num(), x = num(), y = num(); const bx = cx, by = cy;
      xs.push(rel ? bx + x1 : x1); ys.push(rel ? by + y1 : y1); add(rel ? bx + x : x, rel ? by + y : y); }
    else i++;
  }
  return { xs, ys };
}

// marks that reach outside the canvas rectangle (strokes included); text is `offcv`'s
function clipMarks(s) {
  const dm = /<svg[^>]*viewBox="([^"]*)"/.exec(s);
  if (!dm) return { count: 0, list: [] };
  const [vx, vy, W, H] = dm[1].trim().split(/\s+/).map(Number);
  const body = s.replace(/<defs>[\s\S]*?<\/defs>/g, '');
  let stack = [[0, 0]]; const list = [];
  const re = /<g\b[^>]*>|<\/g>|<(rect|line|path|ellipse|polygon|circle)\b([^>]*)>/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    const t = m[0];
    if (t.startsWith('</g')) { if (stack.length > 1) stack.pop(); continue; }
    if (t.startsWith('<g')) {
      const tr = /transform="translate\(([-\d.]+)[ ,]+([-\d.]+)\)"/.exec(t);
      const [ox, oy] = stack[stack.length - 1];
      stack.push(tr ? [ox + parseFloat(tr[1]), oy + parseFloat(tr[2])] : [ox, oy]);
      if (/\/>$/.test(t)) stack.pop();
      continue;
    }
    const kind = m[1], a = m[2]; const [ox, oy] = stack[stack.length - 1];
    let b = null;
    if (kind === 'rect') {
      const x = f(attr(a, 'x')) || 0, y = f(attr(a, 'y')) || 0, w = f(attr(a, 'width')), h = f(attr(a, 'height'));
      if (Number.isFinite(w) && Number.isFinite(h)) b = [x, y, x + w, y + h];
      if (b && b[0] + ox <= vx + 0.01 && b[1] + oy <= vy + 0.01 && b[2] + ox >= vx + W - 0.01 && b[3] + oy >= vy + H - 0.01) b = null;   // a ground
    } else if (kind === 'line') {
      const x1 = f(attr(a, 'x1')), y1 = f(attr(a, 'y1')), x2 = f(attr(a, 'x2')), y2 = f(attr(a, 'y2'));
      b = [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
    } else if (kind === 'path' || kind === 'polygon') {
      let xs = [], ys = [];
      if (kind === 'polygon') {
        const nums = (attr(a, 'points') || '').match(new RegExp(NUM, 'g')) || [];
        nums.forEach((v, i) => (i % 2 ? ys : xs).push(parseFloat(v)));
      } else ({ xs, ys } = pathBox(attr(a, 'd') || ''));
      if (xs.length && ys.length) b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    } else if (kind === 'ellipse' || kind === 'circle') {
      const cx = f(attr(a, 'cx')), cy = f(attr(a, 'cy')), rx = f(attr(a, kind === 'circle' ? 'r' : 'rx')), ry = f(attr(a, kind === 'circle' ? 'r' : 'ry'));
      b = [cx - rx, cy - ry, cx + rx, cy + ry];
    }
    if (!b || !b.every(Number.isFinite)) continue;
    const stroke = attr(a, 'stroke'); const sw = stroke && stroke !== 'none' && stroke !== 'transparent' ? (f(attr(a, 'stroke-width')) || 1) : 0;
    const h = sw / 2;
    const x0 = b[0] + ox - h, y0 = b[1] + oy - h, x1 = b[2] + ox + h, y1 = b[3] + oy + h;
    if (x0 < vx - 0.01 || y0 < vy - 0.01 || x1 > vx + W + 0.01 || y1 > vy + H + 0.01) list.push(kind);
  }
  return { count: list.length, list };
}

module.exports = { measure, PORT_PITCH };
