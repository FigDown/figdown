#!/usr/bin/env node
// editor-sweep.js — every layout control of the editor, applied to every shipped
// figure and every conformance case, without a browser.
//
//   node tools/editor-sweep.js            # run the sweep, exit 1 on any failure
//   node tools/editor-sweep.js --list     # also print every refusal with its reason
//   node tools/editor-sweep.js --strict   # (accepted; the sweep is always strict)
//
// WHY: the editor's promise is that every layout the language can express can be
// adjusted by a GUI gesture, and that every gesture writes text the language still
// accepts. editor-check.js proves that one emitter at a time on small fixtures;
// this proves it on the corpus. For each `.fd` under examples/, figures/ and
// conformance/ that builds without errors, and for each of its sections, the
// sweep takes the editor's real rewrite functions (editor-core.js hoists them
// from editor/figdown.html) and applies every control that fits the section.
// A control either REFUSES with a reason (counted, listed with --list) or
// WRITES, and what it writes must:
//
//   1. parse with no errors and render with no errors;
//   2. for a LAYOUT-ONLY control (pin, size, unpin, flow, order): leave the
//      figure's meaning alone. tools/figdown-diff.js classifies every field as
//      MEANING or PRESENTATION; a `semantic` verdict here means a layout gesture
//      changed what the figure says;
//   3. for a control that MOVES something: actually change the rendered SVG.
//
// A control that changes structure on purpose (add a state, a bundle, a chart,
// move a node into a group, rank) is checked for 1 only.
'use strict';
const fs = require('fs');
const path = require('path');
const { engine, editorCore: E } = require('./editor-core');
const { diffDocuments } = require('./figdown-diff');

const ROOT = path.join(__dirname, '..');
const LIST = process.argv.includes('--list');

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const n of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, n), st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (n.endsWith('.fd')) out.push(p);
  }
  return out;
}
const files = [].concat(walk(path.join(ROOT, 'examples'), []), walk(path.join(ROOT, 'figures'), []), walk(path.join(ROOT, 'conformance'), []));

function build(text) {
  let p;
  try { p = engine.parse(text); } catch (e) { return { errs: ['parse threw: ' + e.message] }; }
  if (p.errs && p.errs.length) return { errs: p.errs };
  const svgs = [];
  for (const d of p.docs) {
    let r;
    try { r = engine.render(d, {}); } catch (e) { return { errs: ['render threw: ' + e.message] }; }
    if (r.errs && r.errs.length) return { errs: r.errs };
    svgs.push(r.svg);
  }
  return { parsed: p, svg: svgs.join('\n'), errs: [] };
}

const tally = {};        // op -> {applied, refused, failed, same}
const failures = [], refusals = [];
let nFiles = 0, nSections = 0, nOps = 0;
const slot = op => (tally[op] = tally[op] || { applied: 0, refused: 0, failed: 0, same: 0 });

// kind: 'layout' = layout-only (no semantic diff allowed) + must move;
//       'quiet'  = layout-only, but the drawing may legitimately stay the same (an unpin
//                  that lands where auto layout already put the node);
//       'move'   = must change the render but may change structure;
//       'struct' = structural on purpose, only parse + render are checked.
function apply(file, text, si, op, kind, fn) {
  const lines = text.split('\n');
  let r;
  try { r = fn(lines.slice()); } catch (e) { r = { ok: false, error: 'THREW ' + (e && e.stack || e) }; }
  const t = slot(op);
  nOps++;
  const where = path.relative(ROOT, file) + ' §' + (si + 1) + ' ' + op;
  if (!r || r.ok === false) {
    t.refused++;
    const why = r && r.error ? r.error : '(no reason)';
    if (!r || !r.error || /^THREW/.test(why)) { t.failed++; failures.push(where + ': refused without a usable reason: ' + why.slice(0, 200)); }
    else if (LIST) refusals.push(where + ': ' + why.slice(0, 160));
    return;
  }
  const out = (r.lines || lines).join('\n');
  if (out === text) { t.same++; return; }
  const b = build(out);
  // The editor validates every write (commitGuiEdit) and refuses what the parser or
  // renderer rejects, showing the reason; so text that does not build is a REFUSAL,
  // as long as the reason is a real diagnostic. What it must never be is a throw.
  if (b.errs.length) {
    t.refused++; t.parserRefused = (t.parserRefused || 0) + 1;
    if (!String(b.errs[0]).trim() || /threw/.test(String(b.errs[0]))) { t.failed++; failures.push(where + ': the written text broke the engine: ' + String(b.errs[0]).slice(0, 200)); }
    else if (LIST) refusals.push(where + ' (parser): ' + String(b.errs[0]).slice(0, 160));
    return;
  }
  t.applied++;
  if (kind === 'layout' || kind === 'quiet') {
    const d = diffDocuments(text, out, 'before', 'after');
    if (d.fatal) { t.failed++; failures.push(where + ': diff could not read the result'); return; }
    if (d.verdict === 'semantic') { t.failed++; failures.push(where + ': a layout-only control changed the meaning: ' + d.semantic.slice(0, 2).join(' | ').slice(0, 200)); return; }
  }
  if (kind === 'layout' || kind === 'move') {
    const before = build(text);
    if (before.svg === b.svg) { t.failed++; failures.push(where + ': the control wrote text but the drawing did not change'); }
  }
}

function sectionOps(file, text, si, doc) {
  const g = doc.genre, nodes = engine.docNodes(doc), groups = doc.groups || [];
  const has = kw => !!(engine.GENRE_KW[g] && engine.GENRE_KW[g].has(kw));
  const pinnable = !['sequence', 'table', 'bitfield', 'timing'].includes(g) && nodes.length > 0 && (g === 'block' || g === 'topology' || g === 'flowchart' || g === 'statechart');
  if (pinnable) {
    const n0 = nodes[0].id;
    apply(file, text, si, 'pin node', 'layout', ls => { ls = E.ensureFlowDirective(ls, si); return E.upsertPin(ls, si, n0, { at: '(333,222)' }); });
    apply(file, text, si, 'size node', 'layout', ls => { ls = E.ensureFlowDirective(ls, si); const r = E.upsertPin(ls, si, n0, { at: '(333,222)', width: '211', height: '97' }); return r; });
    if (Object.keys(doc.pins || {}).length) apply(file, text, si, 'unpin all', 'layout', ls => E.clearAllPins(ls, si));
    if (Object.keys(doc.pins || {}).length) apply(file, text, si, 'unpin node', 'quiet', ls => E.clearPinKeys(ls, si, Object.keys(doc.pins)[0], ['at']));
    if (has('flow')) apply(file, text, si, 'flow', Object.keys(doc.pins || {}).length || nodes.length < 2 || !(doc.edges || []).length ? 'quiet' : 'layout', ls => E.rewriteFlow(ls, si, doc.flow === 'down' ? 'right' : 'down'));
    if (has('flow')) apply(file, text, si, 'flow default', 'struct', ls => E.rewriteFlow(ls, si, ''));
    if (has('rank') && nodes.length >= 2) apply(file, text, si, 'rank peers', 'struct', ls => E.insertRankLine(ls, si, [nodes[0].id, nodes[1].id]));
    if (groups.length && nodes.some(n => !n.group)) {
      const n = nodes.find(x => !x.group);
      apply(file, text, si, 'join group', 'struct', ls => E.setNodeGroup(ls, si, n.id, groups[0].id, null, null));
    }
    if (groups.length && nodes.some(n => n.group)) {
      const n = nodes.find(x => x.group);
      apply(file, text, si, 'leave group', 'struct', ls => E.setNodeGroup(ls, si, n.id, '', null, null));
    }
    if (has('threshold')) {
      apply(file, text, si, 'add threshold', 'struct', ls => E.addAnnotation(ls, si, 'threshold', nodes[0].id));
      apply(file, text, si, 'add band', 'struct', ls => E.addAnnotation(ls, si, 'band', nodes[0].id));
    }
    if (has('bundle') && (doc.edges || []).length) {
      const e = doc.edges[0];
      apply(file, text, si, 'add bundle', 'struct', ls => E.addBundle(ls, si, [e.a + '--' + e.b]));
    }
  }
  if (!['sequence'].includes(g) && (doc.edges || []).length >= 2) {
    apply(file, text, si, 'edge order', 'move', ls => E.moveConnectorLine(ls, si, E.connectorSelectionId(doc.edges[0]), 1));
  }
  if (g === 'sequence') {
    if ((doc.messages || []).length >= 2) apply(file, text, si, 'message order', 'move', ls => E.moveConnectorLine(ls, si, E.connectorSelectionId(doc.messages[0]), 1));
    if ((doc.lifelines || []).length) apply(file, text, si, 'add state', 'struct', ls => E.addSeqState(ls, si, doc.lifelines[0].id, 'SWEEP'));
    if ((doc.messages || []).length && !(doc.messages[doc.messages.length - 1].in)) apply(file, text, si, 'add fragment', 'struct', ls => E.addSeqFragment(ls, si, 'opt'));
  }
  const blocks = doc.blocks || [];
  for (const b of blocks.filter(x => x.type === 'table')) {
    apply(file, text, si, 'table align', b.rows.length ? 'move' : 'struct', ls => E.setTableColumnAlign(ls, si, b.id, 1, 'right'));
    apply(file, text, si, 'table header tier', 'struct', ls => E.addTableHeaderTier(ls, si, b.id));
    if (b.rows.length >= 2) apply(file, text, si, 'table row move', 'move', ls => E.moveTableRow(ls, si, b.id, 1, 1));
    if (b.cols.length >= 2) apply(file, text, si, 'table column move', 'move', ls => E.moveTableColumn(ls, si, b.id, 1, 1));
    // a merge absorbs an EMPTY cell, so the sweep empties the neighbour first (the
    // editor refuses to absorb text), merges, and for a merge that was written also
    // unmerges again: the round trip must still build.
    if (b.cols.length >= 2 && b.rows.length >= 1) {
      apply(file, text, si, 'table merge right', 'struct', ls => { const c = E.setTableCellText(ls, si, b.id, 1, 2, ''); return c.ok === false ? c : E.tableMergeEdit(c.lines, si, b.id, 1, 1, 'right'); });
      apply(file, text, si, 'table unmerge right', 'struct', ls => { const c = E.setTableCellText(ls, si, b.id, 1, 2, ''); if (c.ok === false) return c; const m = E.tableMergeEdit(c.lines, si, b.id, 1, 1, 'right'); return m.ok === false ? m : E.tableMergeEdit(m.lines, si, b.id, 1, 1, 'unright'); });
    }
    if (b.rows.length >= 2) {
      apply(file, text, si, 'table merge down', 'struct', ls => { const c = E.setTableCellText(ls, si, b.id, 2, 1, ''); return c.ok === false ? c : E.tableMergeEdit(c.lines, si, b.id, 1, 1, 'down'); });
      apply(file, text, si, 'table unmerge down', 'struct', ls => { const c = E.setTableCellText(ls, si, b.id, 2, 1, ''); if (c.ok === false) return c; const m = E.tableMergeEdit(c.lines, si, b.id, 1, 1, 'down'); return m.ok === false ? m : E.tableMergeEdit(m.lines, si, b.id, 1, 1, 'undown'); });
    }
    if (!blocks.some(x => x.type === 'chart' && x.tid === b.id)) apply(file, text, si, 'chart attach', 'struct', ls => E.addChart(ls, si, b.id));
    apply(file, text, si, 'table widths', 'move', ls => E.setTableWidths(ls, si, b.id, b.cols.map((_, k) => k === 0 ? '143' : 'auto').join(',')));
  }
  for (const b of blocks.filter(x => x.type === 'bitfield')) {
    apply(file, text, si, 'bitfield word', 'move', ls => E.setBitfieldOption(ls, si, b.id, 'word', String(b.word === 16 ? 8 : 16)));
    if ((b.fields || []).length) apply(file, text, si, 'bitfield add break', 'struct', ls => E.addBitfieldBreak(ls, si, b.id));
    if ((b.fields || []).length >= 2) apply(file, text, si, 'bitfield move field', 'move', ls => E.moveBitfieldLine(ls, si, b.id, b.fields[0].line, 1));
  }
  for (const b of blocks.filter(x => x.type === 'timing')) {
    apply(file, text, si, 'timing add signal', 'move', ls => E.addTimingSignal(ls, si, b.id));
    if (b.signals.length >= 2) apply(file, text, si, 'timing move signal', 'move', ls => E.moveTimingSignal(ls, si, b.id, b.signals[0].line, 1));
    const len = b.signals.reduce((m, s) => Math.max(m, s.lane.length), 0);
    if (len > 2) apply(file, text, si, 'timing add gap', 'move', ls => E.addTimingGap(ls, si, b.id, 1 + (b.gaps || []).reduce((m, x) => Math.max(m, x.t), 0)));
  }
  const regions = blocks.filter(x => ['table', 'bitfield', 'timing', 'chart'].includes(x.type));
  if (regions.length >= 2) apply(file, text, si, 'region order', 'move', ls => E.moveRegion(ls, si, regions[0].line, 1));
}

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const base = build(text);
  if (base.errs.length) continue;           // error goldens and refused figures are not editable figures
  nFiles++;
  base.parsed.docs.forEach((doc, si) => { nSections++; sectionOps(file, text, si, doc); });
}

const rows = Object.keys(tally).sort().map(k => {
  const t = tally[k];
  return '  ' + k.padEnd(22) + String(t.applied).padStart(5) + ' written' + String(t.refused).padStart(6) + ' refused' + String(t.same).padStart(5) + ' no-op' + (t.failed ? String(t.failed).padStart(5) + ' FAILED' : '');
});
console.log('editor-sweep: ' + nFiles + ' figure file(s), ' + nSections + ' section(s), ' + nOps + ' control application(s)');
console.log(rows.join('\n'));
if (LIST && refusals.length) { console.log('\nrefusals (' + refusals.length + '):'); console.log(refusals.join('\n')); }
if (failures.length) {
  console.log('\n' + failures.length + ' FAILURE(S):');
  console.log(failures.slice(0, 60).join('\n'));
  if (failures.length > 60) console.log('… and ' + (failures.length - 60) + ' more');
  process.exit(1);
}
console.log('\neditor-sweep: every control wrote text that builds, layout-only controls kept the meaning, moving controls moved the drawing.');
