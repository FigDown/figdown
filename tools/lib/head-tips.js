'use strict';
// Arrowheads and shaft ends. The engine draws a line's shaft only up to a point
// inside its arrowhead, so the point that lies on a node's outline is the head's
// TIP, not the line's last vertex. A tool that asks where a line ends reads the
// heads first (the same rule semantic-check uses: the first vertex of every
// `<path d="M… L… L… z">`), pairs each head with the shaft end that lies on the
// line from its tip, and takes the tip. A head is paired with a shaft end that is
// within one head length plus 1.5 px of its tip, on the head's own axis, with the
// shaft running the way the head points.

const NUM = '-?\\d+(?:\\.\\d+)?(?:e-?\\d+)?';
const SLACK = 1.5;          // px beyond the head's length
const OFF_AXIS = 0.6;       // px: how far a shaft end may sit off the head's axis

function readHeads(svg) {
  const out = [];
  const re = new RegExp('<path d="M(' + NUM + ') (' + NUM + ') L(' + NUM + ') (' + NUM + ') L(' + NUM + ') (' + NUM + ') z"', 'g');
  let m;
  while ((m = re.exec(svg)) !== null) {
    const v = m.slice(1, 7).map(parseFloat);
    const tip = [v[0], v[1]];
    const bx = (v[2] + v[4]) / 2, by = (v[3] + v[5]) / 2;
    const len = Math.hypot(bx - tip[0], by - tip[1]);
    if (!(len > 0)) continue;
    out.push({ tip, len, ux: (bx - tip[0]) / len, uy: (by - tip[1]) / len });
  }
  return out;
}

// the head (if any) that covers the shaft end `end`, whose next vertex is `next`
function headAt(end, next, heads) {
  const sx = next[0] - end[0], sy = next[1] - end[1], sl = Math.hypot(sx, sy);
  for (const h of heads) {
    const dx = end[0] - h.tip[0], dy = end[1] - h.tip[1];
    const t = dx * h.ux + dy * h.uy, off = Math.abs(dx * h.uy - dy * h.ux);
    if (t < -0.05 || t > h.len + SLACK || off > OFF_AXIS) continue;
    // the shaft leaves the end in the direction the head's base points
    if (sl > 1e-6 && (sx * h.ux + sy * h.uy) / sl < 0.99) continue;
    return h;
  }
  return null;
}

// `pts` with each end that a head covers moved onto that head's tip
function restoreTips(pts, heads) {
  if (!heads.length || pts.length < 2) return pts;
  const out = pts.map(p => p.slice()), n = pts.length;
  const a = headAt(pts[0], pts[1], heads);
  if (a) out[0] = a.tip.slice();
  const b = headAt(pts[n - 1], pts[n - 2], heads);
  if (b) out[n - 1] = b.tip.slice();
  return out;
}

module.exports = { readHeads, headAt, restoreTips };
