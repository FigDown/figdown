#!/usr/bin/env node
// shape-unit.js — unit checks of the engine's shape geometry: attach, sideSpan, borderPoint, lineHits.
// `shape-check.js` reads the DRAWN svg of the corpus; this file asks
// the engine's own functions directly, on constructed nodes, because the corpus
// holds no figure that exercises every shape on every side:
//
//   1. attach(n, side, u) — for each shape, each side and five values of u
//      across sideSpan, the point satisfies the outline equation to 1e-6 (a
//      rounded node: its corner arc, distance r from the arc centre);
//      sideSpan lies inside the box and a stadium end collapses to a point;
//      cardinal() is the side midpoint / vertex / axis point;
//   2. borderPoint on a rounded 100 x 36 node — the ray toward its own box
//      corner ends on the arc; a 45-degree ray is unchanged; every other shape
//      keeps the original expression bit for bit;
//   3. lineHits — two circles of radius 20, 200 px apart, fanned by (0, +-5):
//      the four ends are at y = +-5 exactly and 20.000 px from their centres;
//      on every shape every hit of a random line lies on the outline.
//
// The engine is loaded the way shape-check.js loads it (the region between
// `const SHAPES` and `// 3. UI`), additionally returning the geometry helpers.
//
// usage: node tools/shape-unit.js [--verbose]      exit 1 on any failed check
'use strict';

const fs   = require('fs');
const path = require('path');

const ENGINE_CANDIDATES = [
  process.env.FIGDOWN_HTML,
  path.join(__dirname, 'figdown.html'),
  path.join(__dirname, '..', 'editor', 'figdown.html'),
].filter(Boolean);
const enginePath = ENGINE_CANDIDATES.find(p => fs.existsSync(p));
if (!enginePath) { console.error('shape-unit: engine not found'); process.exit(2); }
const html = fs.readFileSync(enginePath, 'utf8');
const start = html.indexOf('const SHAPES'), end = html.indexOf('// 3. UI');
if (start < 0 || end < 0) { console.error('shape-unit: cannot locate engine in ' + enginePath); process.exit(2); }
const E = new Function(html.slice(start, end) +
  '\nreturn {borderPoint, attach, sideSpan, cardinal, lineHits, cornerR, cylCap, cylinderNorm, roundedNorm, shapeAxes, outlineNorm, TK};')();

const verbose = process.argv.includes('--verbose');
let total = 0; const failures = [];
function check(name, ok, detail) {
  total++;
  if (verbose) console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '  ' + detail));
  if (!ok) failures.push(name + (detail ? '  ' + detail : ''));
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const SHAPES = ['box', 'rounded', 'circle', 'ellipse', 'diamond', 'cylinder'];
const mk = (shape, w, h) => ({ shape, x: 100, y: 60, w, h });
// a node's outline value at a point: 1 on the drawn outline, <1 inside, >1 outside
function normAt(n, x, y) {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2, g = E.shapeAxes(n);
  const ax = Math.abs(x - cx), ay = Math.abs(y - cy);
  if (n.shape === 'rounded') return E.roundedNorm(g.a, g.b, E.cornerR(n), ax, ay);
  if (n.shape === 'cylinder') return E.cylinderNorm(g.a, g.b, E.cylCap(n), ax, ay);
  return E.outlineNorm(g, ax, ay);
}

// ── 1. attach / sideSpan / cardinal ──────────────────────────────────────────
for (const [w, h] of [[100, 36], [90, 52], [64, 64], [120, 80]]) {
  for (const shape of SHAPES) {
    const n = mk(shape, w, shape === 'circle' ? w : h);
    const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    for (const side of ['t', 'r', 'b', 'l']) {
      const vert = side === 'l' || side === 'r';
      const [lo, hi] = E.sideSpan(n, side), lo0 = vert ? n.y : n.x, L = vert ? n.h : n.w;
      const tag = shape + ' ' + n.w + 'x' + n.h + ' ' + side;
      check(tag + ': sideSpan inside the side', lo >= lo0 - 1e-9 && hi <= lo0 + L + 1e-9 && lo <= hi + 1e-9, lo + ',' + hi);
      if (shape === 'rounded' && h === 36 && vert)
        check(tag + ': a stadium end collapses to its midpoint', near(lo, hi, 1e-9) && near(lo, lo0 + L / 2, 1e-9), lo + ',' + hi);
      for (let i = 0; i < 5; i++) {
        const u = lo + (hi - lo) * i / 4, q = E.attach(n, side, u);
        const nv = normAt(n, q[0], q[1]);
        check(tag + ' u=' + u.toFixed(2) + ': on the outline', near(nv, 1, 1e-6), 'norm ' + nv);
        check(tag + ' u=' + u.toFixed(2) + ': lateral coordinate kept', near(vert ? q[1] : q[0], u, 1e-9), q.join(','));
        check(tag + ' u=' + u.toFixed(2) + ': inside the box',
          q[0] >= n.x - 1e-9 && q[0] <= n.x + n.w + 1e-9 && q[1] >= n.y - 1e-9 && q[1] <= n.y + n.h + 1e-9, q.join(','));
        if (shape === 'rounded') {                    // in a corner zone: distance r from the arc centre
          const r = E.cornerR(n), a = n.w / 2, b = n.h / 2, ax = Math.abs(q[0] - cx), ay = Math.abs(q[1] - cy);
          if (ax > a - r + 1e-9 && ay > b - r + 1e-9)
            check(tag + ' u=' + u.toFixed(2) + ': arc point is r from the arc centre',
              near(Math.hypot(ax - (a - r), ay - (b - r)), r, 1e-6), '');
        }
      }
      // beyond sideSpan, up to the corner: still on the outline, still in the box
      for (const u of [lo0 - 50, lo0, lo0 + L, lo0 + L + 50]) {
        const q = E.attach(n, side, u), nv = normAt(n, q[0], q[1]);
        check(tag + ' u=' + (u - lo0) + ' (clamped): on the outline', near(nv, 1, 1e-6), 'norm ' + nv);
      }
      const c = E.cardinal(n, side), mid = vert ? cy : cx, q = E.attach(n, side, mid);
      check(tag + ': cardinal = attach at the side centre', near(c[0], q[0], 1e-12) && near(c[1], q[1], 1e-12), c.join(','));
      const g = E.shapeAxes(n);
      const want = side === 't' ? [cx, cy - g.b] : side === 'b' ? [cx, cy + g.b] : side === 'l' ? [cx - g.a, cy] : [cx + g.a, cy];
      check(tag + ': cardinal is the vertex / axis point / side midpoint', near(c[0], want[0], 1e-9) && near(c[1], want[1], 1e-9), c.join(','));
    }
  }
}

// ── 2. borderPoint on a rounded node ─────────────────────────────────────────
{
  const n = { shape: 'rounded', x: 100, y: 60, w: 100, h: 36 }, cx = 150, cy = 78;
  // a taller node takes the 8 px corner: 100 x 52, the ray toward its own box corner
  const m52 = { shape: 'rounded', x: 100, y: 52, w: 100, h: 52 }, c52 = 78;
  const p = E.borderPoint(m52, cx + 50, c52 + 26);
  const dd = [50, 26], qq = [42, 18], qa = dd[0] ** 2 + dd[1] ** 2, qb = -2 * (dd[0] * qq[0] + dd[1] * qq[1]), qc = qq[0] ** 2 + qq[1] ** 2 - 64;
  const tt = (-qb + Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa);
  check('rounded 100x52: the ray toward the box corner ends on the arc',
    near(p[0], cx + tt * 50, 1e-9) && near(p[1], c52 + tt * 26, 1e-9), p.join(','));
  check('rounded 100x52: that end is r = 8 from the arc centre',
    near(Math.hypot(p[0] - (cx + 42), p[1] - (c52 + 18)), 8, 1e-9), '');
  check('rounded: a one-line node keeps r = 14, a taller one r = 8',
    near(E.cornerR(n), 14, 1e-12) && near(E.cornerR(m52), 8, 1e-12), E.cornerR(n) + ',' + E.cornerR(m52));
  const q = E.borderPoint(n, cx + 50, cy - 50);
  check('rounded 100x36: the 45-degree ray leaves the straight top at (cx+18, cy-18)',
    near(q[0], cx + 18, 1e-9) && near(q[1], cy - 18, 1e-9), q.join(','));
  const bx = { shape: 'box', x: 100, y: 60, w: 100, h: 36 }, pb = E.borderPoint(bx, cx + 50, cy + 18);
  check('box 100x36: the corner ray still ends on the box corner', near(pb[0], cx + 50, 1e-12) && near(pb[1], cy + 18, 1e-12), pb.join(','));
  // every ray from every rounded size ends on the outline
  let worst = 0;
  for (const [w, h] of [[100, 36], [64, 52], [120, 80], [40, 28], [30, 30]]) {
    const m = { shape: 'rounded', x: 10, y: 10, w, h };
    for (let k = 0; k < 360; k += 3) {
      const t = k * Math.PI / 180, e = E.borderPoint(m, m.x + w / 2 + 300 * Math.cos(t), m.y + h / 2 + 300 * Math.sin(t));
      worst = Math.max(worst, Math.abs(normAt(m, e[0], e[1]) - 1));
    }
  }
  check('rounded: every ray (5 sizes x 120 angles) ends on the outline', worst < 1e-9, 'worst ' + worst);
  // a cylinder: every ray ends on the outline (straight sides, cap ellipses), and the cap is min(8, 0.18 h)
  let wc = 0;
  for (const [w, h] of [[100, 36], [64, 52], [120, 80], [40, 28]]) {
    const m = { shape: 'cylinder', x: 10, y: 10, w, h };
    check('cylinder ' + w + 'x' + h + ': cap = min(8, 0.18 h)', near(E.cylCap(m), Math.min(8, 0.18 * h), 1e-12), E.cylCap(m));
    for (let k = 0; k < 360; k += 3) {
      const t = k * Math.PI / 180, e = E.borderPoint(m, m.x + w / 2 + 300 * Math.cos(t), m.y + h / 2 + 300 * Math.sin(t));
      wc = Math.max(wc, Math.abs(normAt(m, e[0], e[1]) - 1));
    }
  }
  check('cylinder: every ray (4 sizes x 120 angles) ends on the outline', wc < 1e-9, 'worst ' + wc);
}

// ── 3. lineHits and the fanned pair ──────────────────────────────────────────
{
  const A = { shape: 'circle', x: -20, y: -20, w: 40, h: 40 }, B = { shape: 'circle', x: 180, y: -20, w: 40, h: 40 };
  const ends = [];
  for (const off of [-5, 5]) {
    const x1 = E.borderPoint(A, 200, 0), x2 = E.borderPoint(B, 0, 0);
    const P = [x1[0], x1[1] + off], d = [x2[0] - x1[0], x2[1] - x1[1]];
    const pick = (n, t0) => E.lineHits(n, P, d).reduce((b, t) => b === null || Math.abs(t - t0) < Math.abs(b - t0) ? t : b, null);
    const tA = pick(A, 0), tB = pick(B, 1);
    ends.push([[P[0] + tA * d[0], P[1] + tA * d[1]], [0, 0]], [[P[0] + tB * d[0], P[1] + tB * d[1]], [200, 0]]);
  }
  for (const [pt, c] of ends) {
    check('fanned circles: end y = +-5 exactly', near(Math.abs(pt[1]), 5, 1e-9), pt.join(','));
    check('fanned circles: end 20.000 px from its centre', near(Math.hypot(pt[0] - c[0], pt[1] - c[1]), 20, 1e-9), pt.join(','));
  }
  check('fanned circles: the pair stays 10 px apart', near(ends[0][0][1] - ends[2][0][1], -10, 1e-9) || near(Math.abs(ends[0][0][1] - ends[2][0][1]), 10, 1e-9), '');
}
{
  // every hit of a line lies on the outline, for every shape
  let bad = 0, hits = 0, seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const shape of SHAPES) for (const [w, h] of [[100, 36], [64, 52], [90, 90]]) {
    const n = mk(shape, w, shape === 'circle' ? w : h);
    for (let i = 0; i < 200; i++) {
      const P = [n.x - 60 + rnd() * (n.w + 120), n.y - 60 + rnd() * (n.h + 120)];
      const a = rnd() * Math.PI * 2, d = [Math.cos(a) * 200, Math.sin(a) * 200];
      for (const t of E.lineHits(n, P, d)) {
        hits++;
        if (Math.abs(normAt(n, P[0] + t * d[0], P[1] + t * d[1]) - 1) > 1e-6) bad++;
      }
    }
  }
  check('lineHits: ' + hits + ' hits on 6 shapes x 3 sizes all lie on the outline', bad === 0 && hits > 500, bad + ' off the outline');
  // a line through the centre of every shape crosses its outline twice
  for (const shape of SHAPES) {
    const n = mk(shape, 100, 36), t = E.lineHits(n, [n.x + 50, n.y + 18], [30, 7]);
    check(shape + ': a line through the centre meets the outline twice', t.length >= 2 && Math.min(...t) < 0 && Math.max(...t) > 0, t.join(','));
  }
}

console.log('shape-unit: ' + total + ' checks, ' + failures.length + ' failed');
for (const f of failures.slice(0, 40)) console.log('  FAIL ' + f);
if (failures.length > 40) console.log('  ... ' + (failures.length - 40) + ' more');
process.exit(failures.length ? 1 : 0);
