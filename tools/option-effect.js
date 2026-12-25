#!/usr/bin/env node
// option-effect.js — what is written is honoured or refused (gate:option-effect).
//
//   node tools/option-effect.js [--strict] [--verbose]
//
// gate:capability asks whether an option key is accepted or refused. This gate
// asks what an accepted key does: for every (genre, directive, key) cell that a
// host document can carry, it compares the drawing with and without the key and
// between two values, and it gives every key that names another element a name
// that does not exist. The verdicts, the exercise rules of the host documents
// and the declared and known files are described in tools/README.md.
//
// FIGDOWN_OPTION_HOSTS, when set, names another host directory; it exists to
// test the tool's own refusals.
//
// Exit: 0 clean (or no --strict) · 1 finding under --strict, or a control that
// did not bite · 2 usage or tool error.

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HERE = path.join(__dirname, 'option-effect');
const ENGINE = path.join(ROOT, 'editor/figdown.html');
const USAGE = 'usage: node tools/option-effect.js [--strict] [--verbose]';

class ToolError extends Error {}

// ── the engine ───────────────────────────────────────────────────────────────

const NAMES = ['parse', 'render', 'directiveOptsAt', 'GENRE_KW', 'GENRES_BY_VERSION',
  'LANG_VERSIONS', 'DIRECTIVE_OPTS', 'OPT_KEYS', 'FIGDOWN_VERSION'];

function engineSource() {
  const html = fs.readFileSync(ENGINE, 'utf8');
  const start = html.indexOf('const SHAPES');
  const end = html.indexOf('// 3. UI');
  if (start < 0 || end < 0) throw new ToolError('engine drift: engine region not found — update option-effect.js');
  return html.slice(start, end);
}

function loadEngine(source) {
  const probe = NAMES.map(n => n + ':typeof ' + n + "==='undefined'?undefined:" + n).join(',');
  const E = new Function(source + '\nreturn {' + probe + '};')();
  for (const n of NAMES)
    if (E[n] === undefined) throw new ToolError('engine drift: ' + n + ' not found — update option-effect.js');
  return E;
}

const normalize = require(path.join(ROOT, 'conformance/normalize.js'));
let project = normalize;   // a control swaps it for a projection that drops a key

function run(E, src) {
  const p = E.parse(src);
  if (p.errs.length) return { errs: p.errs, warns: [] };
  const model = JSON.stringify(project(p.doc));   // before render, which fills in defaults
  const r = E.render(p.doc);
  return { errs: r.errs || [], warns: r.warns || [], svg: r.svg, model, doc: p.doc };
}

// ── values ───────────────────────────────────────────────────────────────────

// Two values or more per key, values that differ from the engine default first.
// `key@directive` overrides `key`; a host's `# values:` line overrides both, and
// the `in` and `data` entries here only serve to meet a refusal.
const VALUES = {
  shape: ['circle', 'diamond', 'rounded', 'ellipse'],
  fill: ['#ff8800', '#0088ff'],
  stroke: ['#ff8800', '#0088ff'],
  style: ['dotted', 'dashed', 'solid'],
  class: ['k2', 'k1'],
  in: ['g2', 'g1'],
  width: ['200', '300'],
  height: ['80', '120'],
  note: ['"n1"', '"n2"'],
  description: ['"d1"', '"d2"'],
  label: ['"L1"', '"L2"'],
  taillabel: ['"L1"', '"L2"'],
  headlabel: ['"L1"', '"L2"'],
  id: ['e1', 'e2'],
  gap: ['80', '140'],
  type: ['alt', 'loop', 'bar3d'],
  'type@fragment': ['alt', 'loop'],
  'type@chart': ['bar3d'],
  weight: ['thin', 'thick'],
  word: ['8', '16'],
  numbering: ['lsb0', 'msb0'],
  mark: ['highlight'],
  data: ['P,Q', 'R,S'],
  present: ['"p1"', '"p2"'],
  index: ['0..7', '0..3'],
  at: ['(300,300)', '(500,40)'],
  offset: ['30%', '70%'],
  extend: ['down', 'up'],
  from: ['10%', '30%'],
  to: ['60%', '90%'],
};

// The wordings by which the engine refuses a KEY (not a value).
const REFUSED = /does not (take|accept)|takes no |is not accepted on|unknown option|has no interior|retired|withdrawn|has been renamed|use a pin line|is a class channel|is not allowed|needs figdown/i;
const ROW_MARK = /is a ROW mark/;   // names its key only by value

const DANGLING = 'zzz_dangling';
const CONNECTORS = ['edge', 'flowline', 'transition', 'message'];
const NODE_KINDS = ['node', 'process', 'decision', 'terminator'];
// typed-block children, by the genre that owns the block
const CHILDREN = { bitfield: ['field', 'break'], table: ['cell', 'width'], timing: ['signal', 'gap'] };

// (genre, keyword) pairs that have a key row and no legal line. The last line of
// each document must be refused.
const NO_LEGAL_LINE = {
  'bitfield pin': g => ['bitfield b "B" numbering=msb0', 'field "A" 8', 'layout', 'pin b at=(1,1)'],
  'table pin': g => ['table t "T"', '| H |', '|---|', '| a |', 'layout', 'pin t at=(1,1)'],
  'timing pin': g => ['timing w "W"', 'signal d 01', 'layout', 'pin w at=(1,1)'],
};

// ── hosts ────────────────────────────────────────────────────────────────────

const PROBE_MARK = /\s*# probe$/;
const word = l => l.trim().split(/\s+/)[0];
const optRe = k => new RegExp('\\s' + k + '=("[^"]*"|\\S+)');
const setOpt = (line, k, v) => optRe(k).test(line) ? line.replace(optRe(k), () => ' ' + k + '=' + v) : line + ' ' + k + '=' + v;
const dropOpt = (line, k) => line.replace(optRe(k), '');
const keysOn = line => [...line.replace(/"[^"]*"/g, '""').matchAll(/\s([a-z]+)=/g)].map(m => m[1]);

function readHost(file) {
  const name = path.basename(file, '.fd');
  const lines = fs.readFileSync(file, 'utf8').replace(/\n$/, '').split('\n');
  const head = /^figdown (\S+) (\w+)$/.exec(lines[0]);
  if (!head) throw new ToolError(name + ': the first line is not a figdown header');
  const values = {};
  let genres = [head[2]];
  for (const l of lines) {
    let m;
    if ((m = /^# genres: (.+)$/.exec(l))) genres = m[1].trim().split(/\s+/);
    else if ((m = /^# values: (.+)$/.exec(l))) {
      for (const t of m[1].trim().split(/\s+/)) {
        const eq = t.indexOf('=');
        const key = t.slice(0, eq);
        values[key] = t.slice(eq + 1).split(key.startsWith('data') ? '|' : ',');
      }
    }
  }
  const dash = name.indexOf('-');
  const suffix = dash < 0 ? '' : name.slice(dash + 1);
  const form = !suffix || suffix === 'pin' || suffix === 'region' ? '-' : suffix;
  return { name, suffix, form, version: head[1], genres, values, lines };
}

function variant(host, genre) {
  const marked = host.lines.slice();
  marked[0] = 'figdown ' + host.version + ' ' + genre;
  const lines = marked.map(l => l.replace(PROBE_MARK, ''));
  const probes = [];
  marked.forEach((l, i) => { if (PROBE_MARK.test(l)) probes.push(i); });
  const with_ = (i, line) => lines.map((l, j) => j === i ? line : l).join('\n');
  return { host, genre, lines, probes, with: with_, src: lines.join('\n') };
}

// The exercise rules: a host that breaks one hides the effect of a key.
function checkRules(E, v, base) {
  const { host, lines, probes, genre } = v;
  const fail = (rule, text) => {
    throw new ToolError('host ' + host.name + ' (' + genre + '): exercise rule "' + rule + '": ' + text);
  };
  const doc = E.parse(v.src).doc;
  const probed = new Set(probes.map(i => i + 1));          // 1-based, as in the model

  // only required keys on a probe line
  for (const i of probes) {
    const line = lines[i], kw = word(line);
    for (const k of keysOn(line)) {
      if (k === 'in' && (kw === 'fragment' || kw === 'message')) continue;
      if (k === 'data' && kw === 'signal' && line.split(/\s+/)[2].includes('=')) continue;
      if (!run(E, v.with(i, dropOpt(line, k))).errs.length)
        fail('a probe line carries only required keys', 'line ' + (i + 1) + ' carries the optional ' + k + '=');
    }
  }

  // a container with a probed gap has members that share a rank
  for (const g of doc.groups) {
    const members = doc.nodes.filter(n => n.group === g.id);
    if (!probed.has(g.line) && !members.some(n => probed.has(n.line))) continue;
    const to = id => new Set(doc.edges.filter(e => e.b === id).map(e => e.a));
    const linked = (a, b) => doc.edges.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
    const shares = members.some((a, x) => members.slice(x + 1).some(b =>
      !linked(a.id, b.id) && [...to(a.id)].some(s => to(b.id).has(s))));
    if (!shares || members.some(a => members.some(b => linked(a.id, b.id))))
      fail('members of a probed container share a rank', 'group ' + g.id +
        ' needs two targets of one source and no edge between its members');
  }

  // the probed operand owns a separator (or is the first one) and its fragment is nested
  for (const o of doc.operands.filter(o => probed.has(o.line))) {
    const siblings = doc.operands.filter(x => x.in === o.in);
    const want = host.form === 'first-operand' ? 0 : 1;
    if (siblings.indexOf(o) !== want) fail('the probed operand position', 'operand ' + o.id + ' is not the ' + (want ? 'second' : 'first') + ' of its fragment');
    const frag = doc.fragments.find(f => f.id === o.in);
    if (!frag || !frag.in || !doc.messages.some(m => m.in === frag.in))
      fail('the probed operand position', 'the fragment of ' + o.id + ' is not nested in an operand with a message of its own');
  }

  // the legend stays the same when the probed element changes class
  const cls = id => doc.classes.find(c => c.id === id);
  const k1 = cls('k1'), k2 = cls('k2');
  if (k1 && k2) {
    const channel = (c, k) => c[k] === undefined || c[k] === null ? '' : String(c[k]);
    for (const k of ['fill', 'stroke', 'style', 'weight'])
      if ((k !== 'fill' || channel(k1, k) || channel(k2, k)) && (!channel(k1, k) || !channel(k2, k) || channel(k1, k) === channel(k2, k)))
        fail('two classes that differ on every channel', 'k1 and k2 do not differ on ' + k);
    const kind = l => NODE_KINDS.includes(word(l)) ? 'node' : word(l);
    for (const i of probes) {
      const line = lines[i], kw = word(line);
      if (kw === 'class') {
        const id = line.split(/\s+/)[1];
        if (keysOn(line).length || lines.some(l => new RegExp('\\sclass=(\\S*,)?' + id + '(,|\\s|$)').test(l)))
          fail('the probed class has no channel and no member', 'class ' + id);
        continue;
      }
      if (!(E.directiveOptsAt(kw, doc) || []).includes('class')) continue;
      for (const id of ['k1', 'k2'])
        if (!lines.some((l, j) => !probes.includes(j) && kind(l) === kind(line) && new RegExp('\\sclass=' + id + '(\\s|$)').test(l)))
          fail('a witness of each class per probed kind', 'no ' + kind(line) + ' line with class=' + id);
    }
  }

  // pins only in the pin hosts, which pin every node
  if (host.suffix === 'pin') {
    const loose = doc.nodes.filter(n => !doc.pins[n.id]);
    if (loose.length) fail('a pin host pins every node', loose.map(n => n.id).join(', '));
    if (!probes.some(i => word(lines[i]) === 'pin')) fail('a pin host probes pin', 'no probed pin line');
  } else if (lines.some(l => word(l) === 'pin')) fail('no pin line outside a pin host', 'pin found');

  // probed lanes and fields are wide enough to show their keys
  for (const i of probes) {
    const t = lines[i].trim().split(/\s+/);
    if (t[0] === 'signal') {
      let prev = '', changes = 0;
      for (const c of t[2]) { if (c === '.') continue; if (prev && c !== prev) changes++; prev = c; }
      if (!t[2].includes('=') || changes < 2) fail('a probed signal has = cells and two level changes', t[2]);
    }
    if (t[0] === 'field') {
      const width = lines[i].replace(/"[^"]*"/g, '""').trim().split(/\s+/)[2];
      if (!(Number(width) >= 8)) fail('a probed field is wide enough', 'width ' + width);
    }
  }
}

// ── the probe ────────────────────────────────────────────────────────────────

const cellId = c => [c.genre, c.form, c.kw, c.key].join('\t');

function probeHost(E, host, out) {
  const allKeys = [...new Set(Object.values(E.DIRECTIVE_OPTS).flat())];
  for (const genre of host.genres) {
    const v = variant(host, genre);
    const base0 = run(E, v.src);
    if (base0.errs.length || base0.warns.length || !base0.svg)
      throw new ToolError('host ' + host.name + ' (' + genre + ') does not render clean: ' +
        base0.errs.concat(base0.warns).join(' | '));
    checkRules(E, v, base0);
    out.lines += v.probes.length;

    const dangle = (i, kw, key, line) => {
      const errs = run(E, v.with(i, line)).errs;
      const at = 'Line ' + (i + 1) + ':';
      out.refs.push({ genre, form: host.form, kw, key,
        verdict: errs.some(e => e.startsWith(at)) ? 'dangling-refused' : errs.length ? 'DANGLING-OTHER-LINE' : 'DANGLING-ACCEPTED' });
    };

    // positional references: probe lines, and `rank`, which has no key to mark it
    v.lines.forEach((line, i) => {
      const t = line.trim().split(/\s+/), kw = t[0];
      if (!v.probes.includes(i) && kw !== 'rank') return;
      const slot = n => line.replace(new RegExp('^(\\s*(?:\\S+\\s+){' + n + '})\\S+'), (m, head) => head + DANGLING);
      if (CONNECTORS.includes(kw)) dangle(i, kw, 'endpoint', slot(3));
      if (kw === 'pin') dangle(i, kw, 'pin-id', slot(1));
      if (kw === 'chart') dangle(i, kw, 'table-id', slot(1));
      if (kw === 'state' && genre === 'sequence') dangle(i, kw, 'state-lifeline', slot(1));
      if (kw === 'rank') dangle(i, kw, 'rank-member', line.replace(/,[^,\s]+/, ',' + DANGLING));
      if (kw === 'bundle') dangle(i, kw, 'bundle-member', line.replace(/(\s\S+?--)[^,\s]+/, (m, a) => a + DANGLING));
    });

    for (const i of v.probes) {
      const line = v.lines[i], kw = word(line), at = 'Line ' + (i + 1) + ':';
      const slot = genre + ' ' + host.form + ' ' + kw;
      if (out.slots.has(slot)) throw new ToolError('two probe lines for ' + slot);
      out.slots.add(slot);
      out.probed.add(genre + ' ' + kw);
      const at_ = l => run(E, v.with(i, l));
      // `signal` keeps unknown tokens as lane text, so it has no zork answer
      if (kw !== 'signal' && !at_(line + ' zork=1').errs.some(e => e.startsWith(at) && /unknown option "zork="/.test(e))) {
        out.cells.push({ genre, form: host.form, kw, key: '*', verdict: 'indet' });
        continue;
      }
      for (const key of allKeys) {
        const cell = { genre, form: host.form, kw, key };
        const has = optRe(key).test(line);
        const values = host.values[key + '@' + kw] || host.values[key] || VALUES[key + '@' + kw] || VALUES[key];
        const ok = [];
        let refused = false, last = '';
        for (const value of values) {
          const r = at_(setOpt(line, key, value));
          if (r.errs.some(e => e.startsWith(at) && (ROW_MARK.test(e) || (e.includes(key + '=') && REFUSED.test(e))))) {
            refused = true;
            break;
          }
          if (!r.errs.length) ok.push({ value, r });
          else last = r.errs[0];
        }
        if (refused) { out.cells.push({ ...cell, verdict: 'refused' }); continue; }
        if (!ok.length) throw new ToolError('NO-VALID-VALUE' + ' ' + [genre, host.form, kw, key].join(' ') + ': ' + last);
        let base = base0, required = false;
        if (has) {
          base = at_(dropOpt(line, key));
          if (base.errs.length) { required = true; base = ok[0].r; }
        }
        const drawn = ok.some(o => o.r.svg !== base.svg);
        const model = ok.some(o => o.r.model !== base.model);
        let verdict = drawn ? 'drawn' : model ? 'MODEL-ONLY' : 'NO-EFFECT';
        if (ok.length > 1 && drawn && ok[0].r.svg === ok[1].r.svg) verdict = 'VALUES-SAME';
        // what is written is in the canonical model too, whatever it draws
        if (drawn && !model && !(required && ok.length === 1)) verdict = 'NOT-IN-MODEL';
        if (required && ok.length === 1) verdict = 'required-single-value';
        out.cells.push({ ...cell, verdict });
        if (key === 'class' || key === 'in') dangle(i, kw, key, setOpt(line, key, DANGLING));
      }
    }
  }
}

const newResult = () => ({ cells: [], refs: [], lines: 0, slots: new Set(), probed: new Set() });

// ── negative controls ────────────────────────────────────────────────────────

// Each control breaks a copy of the engine in one place and requires the finding
// that the break produces. A renderer that ignores a key leaves it in the model,
// so the first one ends in MODEL-ONLY.
const CONTROLS = [
  { file: 'control-noeffect.fd', key: 'style', verdict: 'MODEL-ONLY', list: 'cells',
    anchor: "const ndash=n.style==='dashed'?' stroke-dasharray=\"'+TK.dashDashed+'\"':(n.style==='dotted'?' stroke-dasharray=\"'+TK.dashDotted+'\"':'');",
    replacement: "const ndash='';" },
  { file: 'control-dangling.fd', key: 'class', verdict: 'DANGLING-ACCEPTED', list: 'refs',
    anchor: 'for(const x of doc.nodes) chk(x.cls,x.line);',
    replacement: '' },
  // drawn, but dropped by the projection
  { file: 'control-noeffect.fd', key: 'style', verdict: 'NOT-IN-MODEL', list: 'cells',
    anchor: '', replacement: '',
    project: doc => { const m = normalize(doc); for (const n of m.nodes) delete n.style; return m; } },
];

function runControls(source) {
  return CONTROLS.map(c => {
    if (!source.includes(c.anchor))
      throw new ToolError('control ' + c.file + ': anchor not found in the engine — update the anchor in option-effect.js');
    const E = loadEngine(source.replace(c.anchor, () => c.replacement));
    const out = newResult();
    project = c.project || normalize;
    try { probeHost(E, readHost(path.join(HERE, 'controls', c.file)), out); } finally { project = normalize; }
    const bit = out[c.list].some(x => x.kw === 'node' && x.key === c.key && x.verdict === c.verdict);
    return { ...c, bit };
  });
}

// ── declared and known ───────────────────────────────────────────────────────

function readTsv(name, header) {
  const file = path.join(HERE, name);
  const rows = fs.readFileSync(file, 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('\t'));
  if (!rows.length || rows[0].join(' ') !== header) throw new ToolError(name + ': the header row is not "' + header + '"');
  return rows.slice(1).map(r => {
    const cols = header.split(' ');
    if (r.length !== cols.length) throw new ToolError(name + ': a row has ' + r.length + ' columns: ' + r.join(' '));
    return Object.fromEntries(cols.map((c, i) => [c, r[i]]));
  });
}

const show = (c) => c.genre + '/' + c.kw + '/' + c.key + ' ' + c.verdict + (c.form === '-' ? '' : ' [' + c.form + ']');

// ── main ─────────────────────────────────────────────────────────────────────

function main(argv) {
  const bad = argv.filter(a => a !== '--strict' && a !== '--verbose');
  if (bad.length) { console.error(USAGE); return 2; }
  const strict = argv.includes('--strict'), verbose = argv.includes('--verbose');

  const source = engineSource();
  const E = loadEngine(source);
  const V = E.LANG_VERSIONS[E.LANG_VERSIONS.length - 1];
  const genres = E.GENRES_BY_VERSION[V];
  const keys = [...new Set(Object.values(E.DIRECTIVE_OPTS).flat())];
  for (const k of keys) if (!VALUES[k]) throw new ToolError('no VALUES entry for option key ' + k);

  const dir = process.env.FIGDOWN_OPTION_HOSTS || path.join(HERE, 'hosts');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.fd')).sort();
  if (!files.length) throw new ToolError('no host documents in the host directory');
  const hosts = files.map(f => readHost(path.join(dir, f)));
  for (const h of hosts) if (h.version !== V) throw new ToolError('host ' + h.name + ' declares ' + h.version + ', the newest version is ' + V);
  for (const g of genres) if (!hosts.some(h => h.genres.includes(g))) throw new ToolError('genre ' + g + ' has no host document');

  const out = newResult();
  for (const h of hosts) probeHost(E, h, out);

  // keywords without a probe line
  const noKeys = [], noLegal = [], extra = [];
  const listed = new Set();
  for (const g of genres) for (const kw of [...E.GENRE_KW[g], ...(CHILDREN[g] || [])]) {
    listed.add(kw);
    if (!(E.DIRECTIVE_OPTS[kw] || []).length) { noKeys.push(g + ' ' + kw); continue; }
    if (out.probed.has(g + ' ' + kw)) continue;
    const doc = NO_LEGAL_LINE[g + ' ' + kw];
    const cell = { genre: g, form: '-', kw, key: '*' };
    if (!doc) { extra.push({ ...cell, verdict: 'UNPROBED' }); continue; }
    const lines = ['figdown ' + V + ' ' + g, ...doc(g)];
    if (E.parse(lines.join('\n')).errs.some(e => e.startsWith('Line ' + lines.length + ':'))) noLegal.push(g + ' ' + kw);
    else extra.push({ ...cell, verdict: 'NOW-LEGAL' + ': add a host' });
  }
  for (const kw of Object.keys(E.DIRECTIVE_OPTS))
    if (E.DIRECTIVE_OPTS[kw].length && !listed.has(kw)) extra.push({ genre: '-', form: '-', kw, key: '*', verdict: 'UNPROBED' });

  const controls = runControls(source);

  const good = new Set(['drawn', 'required-single-value', 'dangling-refused', 'refused']);
  const found = out.cells.concat(out.refs).filter(c => !good.has(c.verdict)).concat(extra);

  // declared rows
  const declared = readTsv('declared.tsv', 'genre form directive key allowed reason file anchor');
  const covered = new Set(), stale = [];
  for (const d of declared) {
    if (d.allowed !== 'MODEL-ONLY' && d.allowed !== 'NO-EFFECT')
      throw new ToolError('declared.tsv: allowed must be MODEL-ONLY or NO-EFFECT, not ' + d.allowed);
    const cells = out.cells.filter(c => (d.genre === '*' || c.genre === d.genre) &&
      c.form === d.form && c.kw === d.directive && c.key === d.key && c.verdict !== 'refused');
    const file = path.join(ROOT, d.file);
    d.matched = cells.length;
    if (!fs.existsSync(file) || !fs.readFileSync(file, 'utf8').includes(d.anchor)) stale.push({ d, why: 'the anchor text does not occur in ' + d.file });
    else if (!cells.length || cells.some(c => c.verdict !== d.allowed)) stale.push({ d, why: 'no probed cell, or not every one, has this verdict' });
    else for (const c of cells) covered.add(cellId(c) + '\t' + c.verdict);
  }

  // known rows
  const known = readTsv('known.tsv', 'genre form directive key verdict repair');
  const rowId = r => [r.genre, r.form, r.directive, r.key, r.verdict].join('\t');
  const byId = new Map(known.map(r => [rowId(r), r]));
  const fresh = [], old = [], seen = new Set();
  for (const c of found) {
    const id = cellId(c) + '\t' + c.verdict;
    if (covered.has(id)) continue;
    if (byId.has(id)) { seen.add(id); old.push({ c, row: byId.get(id) }); }
    else fresh.push(c);
  }
  const fixed = known.filter(r => !seen.has(rowId(r)));

  const count = v => out.cells.filter(c => c.verdict === v).length;
  const indet = count('indet'), refused = count('refused');
  console.log('option-effect: engine ' + E.FIGDOWN_VERSION + ', language ' + V + ', ' + genres.length + ' genres, ' +
    hosts.length + ' hosts, ' + out.lines + ' probe lines, ' + out.cells.length + ' cells probed (' +
    (out.cells.length - refused - indet) + ' accepted, ' + refused + ' refused-in-form, ' + noKeys.length + ' no-keys, ' +
    noLegal.length + ' no-legal-line, ' + indet + ' indet)');
  if (verbose) {
    for (const c of out.cells.concat(out.refs)) console.log('  cell      ' + show(c));
    for (const p of noKeys) console.log('  no-keys   ' + p);
  }
  for (const p of noLegal) console.log('  no-legal-line ' + p);
  for (const c of fresh) console.log('  FINDING   ' + show(c));
  for (const r of fixed)
    console.log('  ' + 'KNOWN-FIXED' + ': remove the row  ' + rowId(r).replace(/\t/g, ' '));
  for (const { d, why } of stale)
    console.log('  ' + 'STALE-DECLARED' + '  ' + [d.genre, d.form, d.directive, d.key, d.allowed].join(' ') + ': ' + why);
  for (const { c, row } of old) console.log('  known     ' + show(c) + '  (known: ' + row.repair + ')');
  for (const d of declared)
    console.log('  declared  ' + d.genre + '/' + d.directive + '/' + d.key + ' ' + d.allowed + ', ' + d.matched + ' cell(s)  (declared)');
  for (const c of controls)
    console.log('  control   ' + c.file + ': ' + (c.bit ? 'node/' + c.key + ' ' + c.verdict + ' as expected' : 'CONTROL DID NOT BITE'));
  console.log('findings ' + fresh.length + ' new / ' + old.length + ' known / ' + declared.length + ' declared');

  if (controls.some(c => !c.bit)) return 1;
  return strict && (fresh.length || fixed.length || stale.length) ? 1 : 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (e) {
  console.error('option-effect: ' + (e instanceof ToolError ? e.message : e.stack));
  process.exitCode = 2;
}
