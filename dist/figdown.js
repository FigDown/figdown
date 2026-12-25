// figdown.js — FigDown embeddable library (0.7.2)
// GENERATED FILE, DO NOT EDIT. Built from editor/figdown.html.
// Regenerate with: node tools/make-lib.js
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();               // CommonJS / Node
  } else {
    root.figdown = factory();                 // script tag: globalThis.figdown
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
var VERSION = "0.7.2";

// ---- engine (extracted verbatim from editor/figdown.html) ----
var __engine = (function () {
const SHAPES = ['box','rounded','circle','ellipse','diamond','cylinder'];
// 0.5: AUTHOR WORDS NEVER REACH Object.prototype. Ids, class
// names, option values and keywords index the tables below and the per-render
// dictionaries; on a plain object `constructor`, `toString`, `valueOf`,
// `hasOwnProperty` and `__proto__` resolved to prototype members, so a legal id
// threw or drew NaN, a word that is not a keyword got a native function as its
// diagnostic, and `__proto__` as a key reached the prototype itself. Every such
// table is made prototype-less (`protoless`, nested tables included) and every
// such dictionary starts as `Object.create(null)`, so each of those words is an
// ordinary id or an ordinary unknown word.
function protoless(o){
  if(o&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype){
    Object.setPrototypeOf(o,null);
    for(const k of Object.keys(o)) protoless(o[k]);
  }
  return o;
}
// The engine's own version string, and the SINGLE source of it: it sits
// INSIDE the extracted engine region, so tools/make-lib.js (dist/) and
// tools/build-svg.js (the CLI) both read this line rather than each keeping
// a copy — one more four-copy drift point removed. Every artifact records it
// (core §7, `data-engine-version=`): `RENDERING-DETERMINISM` promises byte-identical output for
// the same source AND THE SAME RENDERER VERSION, so the version is half the
// input to that promise, and under core §13 a 0.x renderer may differ from
// the next — which makes the recorded version the only thing that can
// explain a diff between two renderings of one source.
const FIGDOWN_VERSION = '0.7.2';
// `TYPED-BLOCK-TITLE-CANVAS`: a `Z`-only dev bump — RENDERER ONLY, no keyword, no
// option key, no model field, so `figdown 0.5` still names one language. A
// typed block's own title (bitfield/table/timing/chart) now joins the
// section's canvas computation: the returned width is the union of the data
// extent and the title extent (`typedBlockTitleW`, shared by all four
// renderers), so a title wider than the data widens the canvas instead of
// running off it at x=0. Fixes backlog item 66, raised downstream. Corpus impact
// surveyed first: zero shipped drawings change (every typed-block title in
// the corpus already fit its data-derived canvas); the fix only reaches
// fixtures the corpus does not yet have. See spec/migrations.md.
// 0.5: EDITOR ONLY — no keyword, no option key, no model field moves.
// A genre-aware property inspector (buildInspector) for document/node/edge/
// group; edge/message editing now goes through the engine's own
// scanConnectorLine spans instead of a second grammar; quote-aware option
// targeting (authoredOptionSpan/optionSpanOutsideLabel) closes the
// label-corruption class; every layout emitter gains a sectionIndex
// parameter; tools/editor-check.js grows from 91 to 140 checks; and canvas
// hit-testing now excludes `[data-lasso]` (`LASSO-ENCLOSURE-TRUTH`) beside `[data-port-sq]`
// in the stopPropagation loop and both closest(...) exclusion
// lists — the lasso ellipse landed after this batch's own hit-test baseline
// was written. See spec/migrations.md for the full entry.
// `LASSO-ENCLOSURE-TRUTH`: a `Z`-only dev bump. One new geometry-time diagnostic (a
// bundle's lasso enclosing a non-member), one new `data-*` attribute on the
// output (`data-lasso`), and one more constraint on the separation pass — no
// keyword, no option key, no model field, so `figdown 0.5` still names one
// language. See the lasso-containment rule beside the group-band pass below.
// `CLASS-CHANNEL-COLLISION`: a `Z`-only dev bump, the same shape as `MEMBER-LIST-DUPLICATION`'s — one new
// diagnostic (two carried classes binding the same paint channel on one
// element), no keyword, no option key, no model field, so `figdown 0.5`
// still names one language. See the `clsChan` collision check below for the
// rule itself.
// `STATECHART-GENRE-SCOPE`: the language number moved for the first time. The dev
// counter does NOT reset (core §13.0.4 — `N` counts source states of the
// engine and only ever increases), so 0.1 is followed by
// 0.2, not by 0.2.
//
// LANGUAGE VERSIONS THIS ENGINE ACCEPTS (core §13.7 second bullet: an engine
// MUST state this, and stating the release version alone does not satisfy
// it). Declared here, in ONE place, so the header check and the documented
// interface cannot drift:
// `DRAWN-ANNOTATION-FORM`: `figdown 0.3` joins the set. `note=` is a NEW OPTION KEY,
// and core §13.0 makes a new key a `Y` change and not a `Z` one — "`Z`: Bug
// fixes only. No new features. The language does not move." Shipping `note=`
// under `v0.2.z` would make `figdown 0.2` name two different languages: the one
// `v0.2.0` published and the one with `note=`. So the language number moves.
// `SEQUENCE-GENRE-VOCABULARY`: `figdown 0.4` joins the set, and it joins it for the
// same reason `0.2` did — a GENRE token is language surface, and core §13.0
// makes added surface a `Y` and never a `Z`. `sequence` is that token. It adds
// no keyword yet (see GENRES_BY_VERSION below), which is exactly `STATECHART-GENRE-SCOPE`'s shape:
// the dispatch point lands first and the vocabulary follows it.
// `CONNECTOR-IDENTITY-KEY`: `figdown 0.5` joins the set, and the dev line crosses to
// 0.5 exactly the way it crossed to 0.2 at `STATECHART-GENRE-SCOPE` — the counter does NOT reset
// (core §13.0.4: `N` counts source states of the engine and only ever
// increases), so 0.4 is followed by 0.5. What moves the
// language number is `id=` on the four scene connectors: core §13.0 makes an
// added option key a `Y` and never a `Z`, because `figdown 0.4` must not name
// two languages — the one v0.4 published and the one with `id=`.
// E1 (owner decisions 2026-12-08): `figdown 0.7` joins the set
// for a GROUP AS AN EDGE ENDPOINT. It adds no spelling, and core §13.7.2a's
// letter would leave it ungated; it is gated because every ground that section
// gives for gating a key holds here too (`read/0.6/` describes no such edge,
// `archive/0.6` refuses one, and a `figdown 0.1` golden pins the refusal).
const LANG_VERSIONS = ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7'];
// Position of a version in release order. Versions are ORDERED by this index,
// never as strings: '0.10' < '0.9' as text.
const verIdx=v=>LANG_VERSIONS.indexOf(v);
// THE HEADER DETERMINES THE LANGUAGE (owner decision 2026-11-13, core §13.0:
// only a MAJOR version removes). A spelling withdrawn at `figdown 0.3` is still
// the language of a document that declares `figdown 0.2` or earlier, so the
// withdrawal below is read against the declared version: under `figdown 0.3` or
// later it is the named error it always was, under an older header the document
// parses as it did when it was written. `legacyHeader` is that test.
const LAST_LEGACY_VERSION='0.2';
// Appended to the withdrawal diagnostics: the author holding an old figure is
// told it is still a figure under the header it was written for.
const LEGACY_STILL=' A section that declares figdown '+LAST_LEGACY_VERSION+' or earlier still has it: the header names the language the document was written in (core §13.0), so keep the header and the figure parses and draws as before.';
const legacyHeader=v=>verIdx(v)>=0&&verIdx(v)<=verIdx(LAST_LEGACY_VERSION);
// `plane` (`PAINT-ORDER-CONSTRUCT`) left the whole language at `figdown 0.3`: the keyword, the
// `plane=` key on the directives below, `z-index=` on `plane`, and the class's
// `plane=`. Under an older header, in the four scene genres, all of it is still
// the language: a `plane` is a named paint layer, `z-index=` orders the layers,
// and an element's `plane=` (or its class's) puts it on one.
const PLANE_GENRES=new Set(['block','topology','flowchart','statechart']);
const PLANE_DIRECTIVES=new Set(['node','process','decision','terminator','state','group','external',
  'edge','flowline','transition','bundle','threshold','band','class']);
const legacyPlane=doc=>!!doc&&legacyHeader(doc.version)&&PLANE_GENRES.has(doc.genre);
// `COLSPAN-EMPTY-CELL-SPELLING`: how a `table` pipe row spells "this cell is merged into
// the one on its left". Up to `figdown 0.5` it is a ZERO-LENGTH segment (`||`),
// an invisible character whose neighbour `| |` is an ordinary empty cell, so an
// alignment pass that padded one into the other changed the model with no error.
// From `figdown 0.6` it is the written token `<<` (the colspan twin of `^^`) and
// a zero-length segment is a named refusal. The header decides which language a
// section is in (core §13.0), so a `figdown 0.5` table keeps its `||`.
const COLSPAN_TOKEN='<<';
const COLSPAN_TOKEN_VERSION='0.6';
const COLSPAN_EMPTY='an empty segment (`||`) is not a merge from figdown '+COLSPAN_TOKEN_VERSION+' — write `'+COLSPAN_TOKEN+'` in the cell that merges into the one on its left (`| A | << |`), or put a space between the pipes for an ordinary empty cell. A section that declares figdown 0.5 or earlier still reads `||` as a merge: the header names the language the document was written in';
const colspanToken=ver=>verIdx(ver)>=verIdx(COLSPAN_TOKEN_VERSION);
// The model never changes (`cell.m==='left'`); only the SPELLING of the source
// does. `colspanSeg` is what the GUI writes, `isColspanSeg` what it reads.
const colspanSeg=ver=>colspanToken(ver)?' '+COLSPAN_TOKEN+' ':'';
const isColspanSeg=(seg,ver)=>colspanToken(ver)?seg.trim()===COLSPAN_TOKEN:seg==='';
// `POSITIONAL-FLAG-SPELLING`: the table ROW mark. Up to `figdown 0.5` it is a bare
// positional flag, `cell 1 highlight`, which cannot grow (two bare words have no
// terminator, no order and no way to say "none"). From `figdown 0.6` it is the
// option key `mark=highlight`, a comma list whose only member today is
// `highlight`, so a second row mark is one more value and not a new grammar.
// The model is unchanged (`rowmarks`). The header decides which spelling a
// section has (core §13.0, §13.7.2b).
const ROWMARK_VERSION='0.6';
const ROW_MARKS=['highlight'];
const rowMarkKey=ver=>verIdx(ver)>=verIdx(ROWMARK_VERSION);
// The diagnostics that quote the row form name the spelling the section uses.
const rowMarkText=(ver,msg)=>rowMarkKey(ver)?msg.replace(/cell <row> highlight/g,'cell <row> mark=highlight').replace(/or <row> highlight/g,'or <row> mark=highlight'):msg;
const MARK_VERSION=(have)=>'mark= requires figdown '+ROWMARK_VERSION+' (this document declares '+have+'): a table row mark is the bare word `highlight` under figdown '+have+', so an engine held to the version this document declares would refuse this line. A header that stops determining what the language accepts is a comment, not a declaration. Raise the header to figdown '+ROWMARK_VERSION+' and write `cell <row> mark=highlight`, or keep the header and write `cell <row> highlight`';
// 0.6: `class=` on a timing `signal`. A signal's wave colour was a bare
// `stroke=` with no way to say what the colour MEANS; every other typed row
// (`field`, `cell`) already joins a class. A new spelling gates on the header
// (core §13.7.2a): under an older one `class=` on a signal stays an unknown
// option for that directive.
const SIGNALCLASS_VERSION='0.6';
// 0.7 (owner decision 2026-12-18): `weight=` on a `class` — the line
// weight of the members' outline or line, thin|normal|thick. Line weight is a
// channel that survives grey-scale print, as the dash does; three fixed
// values keep every figure on one scale. It is a CLASS channel only: an
// element reaches it by joining a class, so the weight always has a meaning
// in the legend. A new spelling gates on the header (core §13.7.2a).
// A group as an edge endpoint needs figdown 0.7. Until the release
// review (2026-12-18) the refusal kept its v0.1 words ("group edges are not
// in v0.1"), which under a 0.6 header named the wrong version and hid the way
// out; it now names both, as every other version gate does.
const GROUP_END_GATED=(id,have)=>'edge endpoint "'+id+'" is a group — a group endpoint requires figdown 0.7 (this document declares '+(have||'an older version')+'): raise the header to figdown 0.7, or connect to a member node';
const WEIGHT_VERSION='0.7';
const WEIGHT_VERSION_MSG=(have)=>'weight= requires figdown '+WEIGHT_VERSION+' (this document declares '+have+'): line weight is not a channel under figdown '+have+'. Raise the header to figdown '+WEIGHT_VERSION+', or keep it and tell the members apart with style=dashed|dotted';
const WEIGHT_ON_ELEMENT=(k)=>k+' does not take weight= — line weight is a class channel: declare class <id> "<meaning>" weight=thin|normal|thick and write class=<id> on the '+k+', so the legend says what the weight means';
const WEIGHTS=['thin','normal','thick'];
// stroke-width factor on the member's own default width
const WEIGHT_K={thin:0.5,normal:1,thick:2};
// the stroke width a member is drawn at: its default times its weight
const weightW=(w,def)=>w&&WEIGHT_K[w]?Math.round(def*WEIGHT_K[w]*100)/100:def;
// a `stroke-width` attribute for a member drawn at the SVG default width (1):
// absent unless a weight moves it, so unweighted figures keep their bytes
const weightAttr=(w,def=TK.swNode)=>{ const v=weightW(w,def); return v===1?'':' stroke-width="'+v+'"'; };
const signalClassKey=ver=>verIdx(ver)>=verIdx(SIGNALCLASS_VERSION);
// `description=` on a NODE: documentation prose for the machine,
// drawn as no ink and written as an SVG <title> inside the node's group. The
// key already exists on `field` and on the `sequence` directives; this adds the
// node of the four node genres. It needs figdown 0.6, so a document written
// against an earlier header keeps its error and no earlier reading changes.
// E1: an `edge` may end on a GROUP. The edge states ONE relation
// with the group as a unit and is drawn as one line to the band; it is never
// read as one edge per member. Under an older header the endpoint stays the
// line error it always was, word for word (conformance 257).
const GROUPEND_VERSION='0.7';
const groupEndpoint=ver=>verIdx(ver)>=verIdx(GROUPEND_VERSION);
const NODEDESC_VERSION='0.6';
const nodeDescKey=ver=>verIdx(ver)>=verIdx(NODEDESC_VERSION);
const NODEDESC_GENRES=new Set(['block','topology','flowchart','statechart']);
const NODEDESC_DIRECTIVES=new Set(['node','state','process','decision','terminator']);
const isNodeDesc=(kw,genre)=>NODEDESC_GENRES.has(genre)&&NODEDESC_DIRECTIVES.has(kw);
const NODE_DESC_GATED=(kw,have)=>kw+' does not take description= under figdown '+have+': a description on a node needs figdown '+NODEDESC_VERSION+', so an engine held to the version this document declares would refuse it. Raise the header to figdown '+NODEDESC_VERSION+'. description= is read by machines and draws nothing; to put a fact in front of a reader, write note= or put it in the label';
const SIGNAL_CLASS_GATED=(have)=>'signal does not take class= under figdown '+have+': a class on a signal needs figdown '+SIGNALCLASS_VERSION+', so an engine held to the version this document declares would refuse it. Raise the header to figdown '+SIGNALCLASS_VERSION+' (and join the class with `signal <name> <lane> class=<id>`), or keep the header and write `stroke=`/`fill=` on the signal';
const BARE_HIGHLIGHT='`highlight` as a bare word is not a row mark from figdown '+ROWMARK_VERSION+' — write `cell <row> mark=highlight`: a bare flag has no terminator, so a second one could not follow it, and the key form can. A section that declares figdown 0.5 or earlier still has the bare word: the header names the language the document was written in';
// The header diagnostic names the CURRENT language version: the example it
// gives is the line an author should write today (it said `figdown 0.1`
// through 0.5).
const HEADER_FIRST='first line must be "figdown '+LANG_VERSIONS[LANG_VERSIONS.length-1]+' <genre>"';
// Genres per declared language version. `Y` never removes (core §13.0), so
// each row is a superset of the one above it, and `figdown 0.1 <anything>`
// resolves against exactly the list it resolved against before `STATECHART-GENRE-SCOPE`.
const GENRES_BY_VERSION = {
  '0.1': ['block','topology','flowchart','bitfield','table','timing'],
  '0.2': ['block','topology','flowchart','bitfield','table','timing','statechart'],
  '0.3': ['block','topology','flowchart','bitfield','table','timing','statechart'],
  // `SEQUENCE-GENRE-VOCABULARY`: `sequence` is dispatchable from here on. Like
  // `statechart` at `STATECHART-GENRE-SCOPE` it arrived with NO vocabulary of its own, and the
  // consequence was stated here rather than left to be discovered: there was no
  // `GENRE_KW.sequence` row, and the allowlist guard is written
  // `GENRE_KW[doc.genre] && !GENRE_KW[doc.genre].has(kw)`, so a genre with no
  // row is NOT narrowed — a `figdown 0.4 sequence` document could write any
  // registered keyword and it parsed. The document that increment meant to
  // land was the header ALONE.
  // `SEQUENCE-GENRE-VOCABULARY`: CLOSED. `GENRE_KW.sequence` exists below, so the
  // genre now constrains what it names — five keywords of its own, `class`,
  // and the genre-free core — and `flow`/`rank`/`group` are line errors under
  // it. The genre still has NO RENDERER: a valid `sequence` document parses to
  // a model and draws an empty canvas, which is the state this increment means
  // to land and is pinned by a fixture rather than left to be noticed.
  '0.4': ['block','topology','flowchart','bitfield','table','timing','statechart','sequence'],
  // `CONNECTOR-IDENTITY-KEY`: `0.5` adds NO genre. It is here because the row must
  // exist for every accepted version — a genre list is looked up by the
  // declared version and an absent row would narrow nothing — and it is a copy
  // of `0.4`'s because `Y` never removes and this release adds an OPTION KEY,
  // not a dispatch point. The version moved for `id=`, and `id=` is genre-free.
  '0.5': ['block','topology','flowchart','bitfield','table','timing','statechart','sequence'],
  // 0.6 (owner decision 2026-11-13, `COLSPAN-EMPTY-CELL-SPELLING`): `0.6` adds NO genre, for
  // the reason `0.5` added none. The version moved for a table SPELLING: a
  // merged cell is the token `<<` and the zero-length segment is refused.
  '0.6': ['block','topology','flowchart','bitfield','table','timing','statechart','sequence'],
  // E1: `0.7` adds NO genre. The version moved for what an
  // `edge` may name: a group, as a unit.
  '0.7': ['block','topology','flowchart','bitfield','table','timing','statechart','sequence']
};
protoless(GENRES_BY_VERSION);
// The version an OPTION KEY first becomes legal in — the `CONNECTOR_MIN_VERSION`
// device, applied to the option namespace. `DRAWN-ANNOTATION-FORM`: `note=` is gated on the
// declared version, and the gate's reason is specific to THIS key rather than
// generic to new keys. `note=` has a PRIOR MEANING on the record: it was the
// retired spelling of `description=` (`DESCRIPTION-KEY-SPELLING`) and its retirement
// diagnostic actively told authors to write `description=` for a tooltip.
// Accepting it silently under a `figdown 0.2` header would repaint a document
// whose author meant a never-drawn tooltip as one that puts ink on the page —
// core §13.0.1's named hazard, "a figure that looks right and means something
// else".
//
// THE SENTENCE THAT USED TO CLOSE THIS COMMENT IS WITHDRAWN (`CONNECTOR-IDENTITY-KEY`,
// 0.5). It read: "A key that had never been spelled before would carry
// no such risk." It is kept visible here, as core §13.7.2 keeps it, because a
// deleted mistake teaches nothing — but it is not the rule. `note=`'s prior
// meaning is why its DIAGNOSTIC says what it says; it was never why the gate
// exists. The gate engages on ADDING A SPELLING TO THE ACCEPTED SURFACE: a
// document's header is the contract it is read against, `read/<X.Y>/` is the
// frozen text of that contract, and `archive/`'s own engine for a version would
// refuse a key that version never named. Silently accepting a newer key under
// an older header makes the declared version stop determining the surface,
// which is the declaration decaying into a comment. So EVERY new option key
// gates, and `id=` (`CONNECTOR-IDENTITY-KEY`) is the first key gated under the restated rule.
// `CONNECTOR-IDENTITY-KEY`: `id=` — the connector's optional handle. It has no prior
// meaning of any kind; it is gated because it is a new spelling.
const OPT_MIN_VERSION={note:'0.3',id:'0.5',mark:'0.6',weight:'0.7'};
protoless(OPT_MIN_VERSION);
// True when the document's declared version is older than the key's own.
// A document with no parsable header has already been diagnosed on line 1, so
// an absent version never gates a second time.
const belowOptVersion=(key,ver)=>{
  const need=OPT_MIN_VERSION[key];
  if(!need||!ver) return false;
  const i=LANG_VERSIONS.indexOf(ver), j=LANG_VERSIONS.indexOf(need);
  return i>=0 && j>=0 && i<j;
};
// Retired shape VALUES keep a named diagnostic (PROCESS §5, "Deprecation"), the same way
// retired option keys do: `cloud` was the one value that named a domain
// (the internet cloud) in an enum the language keeps purely geometric
// (`SHAPE-ENUM-VOCABULARY`/`EXTERNAL-EDGE-ENDPOINTS`), so it was removed rather than demoted.
const RETIRED_SHAPES = {
  cloud: 'shape=cloud has been retired: use shape=ellipse and put the meaning in the label or a class= (shapes are pure geometry, `SHAPE-ENUM-VOCABULARY`) (MIGRATIONS 0.1)'
};
protoless(RETIRED_SHAPES);
// Colors are CSS hex (#rgb / #rrggbb) or CSS named colors (spec §1) — the
// 147 CSS/SVG color keywords (lowercase) plus `transparent`. Anything else
// is a line error (closed grammar).
// 0.1: the same 147 keywords, now as name -> sRGB. The VALUES are new
// and load-bearing: `color=` is retired (`COLOUR-KEY-STATUS`) and the default label colour is
// DERIVED from the resolved fill's WCAG relative luminance (`LABEL-COLOUR-SOURCE`), so a fill
// written as a CSS name has to reach the same arithmetic a `#rrggbb` fill does.
// Values are CSS Color Module Level 4 §6.1 "Named Colors".
const CSS_COLOR_HEX=(function(){
  const m=Object.create(null);
  ('aliceblue:f0f8ff antiquewhite:faebd7 aqua:00ffff aquamarine:7fffd4 azure:f0ffff beige:f5f5dc '+
   'bisque:ffe4c4 black:000000 blanchedalmond:ffebcd blue:0000ff blueviolet:8a2be2 brown:a52a2a '+
   'burlywood:deb887 cadetblue:5f9ea0 chartreuse:7fff00 chocolate:d2691e coral:ff7f50 cornflowerblue:6495ed '+
   'cornsilk:fff8dc crimson:dc143c cyan:00ffff darkblue:00008b darkcyan:008b8b darkgoldenrod:b8860b '+
   'darkgray:a9a9a9 darkgreen:006400 darkgrey:a9a9a9 darkkhaki:bdb76b darkmagenta:8b008b '+
   'darkolivegreen:556b2f darkorange:ff8c00 darkorchid:9932cc darkred:8b0000 darksalmon:e9967a '+
   'darkseagreen:8fbc8f darkslateblue:483d8b darkslategray:2f4f4f darkslategrey:2f4f4f darkturquoise:00ced1 '+
   'darkviolet:9400d3 deeppink:ff1493 deepskyblue:00bfff dimgray:696969 dimgrey:696969 dodgerblue:1e90ff '+
   'firebrick:b22222 floralwhite:fffaf0 forestgreen:228b22 fuchsia:ff00ff gainsboro:dcdcdc ghostwhite:f8f8ff '+
   'gold:ffd700 goldenrod:daa520 gray:808080 green:008000 greenyellow:adff2f grey:808080 honeydew:f0fff0 '+
   'hotpink:ff69b4 indianred:cd5c5c indigo:4b0082 ivory:fffff0 khaki:f0e68c lavender:e6e6fa '+
   'lavenderblush:fff0f5 lawngreen:7cfc00 lemonchiffon:fffacd lightblue:add8e6 lightcoral:f08080 '+
   'lightcyan:e0ffff lightgoldenrodyellow:fafad2 lightgray:d3d3d3 lightgreen:90ee90 lightgrey:d3d3d3 '+
   'lightpink:ffb6c1 lightsalmon:ffa07a lightseagreen:20b2aa lightskyblue:87cefa lightslategray:778899 '+
   'lightslategrey:778899 lightsteelblue:b0c4de lightyellow:ffffe0 lime:00ff00 limegreen:32cd32 linen:faf0e6 '+
   'magenta:ff00ff maroon:800000 mediumaquamarine:66cdaa mediumblue:0000cd mediumorchid:ba55d3 '+
   'mediumpurple:9370db mediumseagreen:3cb371 mediumslateblue:7b68ee mediumspringgreen:00fa9a '+
   'mediumturquoise:48d1cc mediumvioletred:c71585 midnightblue:191970 mintcream:f5fffa mistyrose:ffe4e1 '+
   'moccasin:ffe4b5 navajowhite:ffdead navy:000080 oldlace:fdf5e6 olive:808000 olivedrab:6b8e23 '+
   'orange:ffa500 orangered:ff4500 orchid:da70d6 palegoldenrod:eee8aa palegreen:98fb98 paleturquoise:afeeee '+
   'palevioletred:db7093 papayawhip:ffefd5 peachpuff:ffdab9 peru:cd853f pink:ffc0cb plum:dda0dd '+
   'powderblue:b0e0e6 purple:800080 red:ff0000 rosybrown:bc8f8f royalblue:4169e1 saddlebrown:8b4513 '+
   'salmon:fa8072 sandybrown:f4a460 seagreen:2e8b57 seashell:fff5ee sienna:a0522d silver:c0c0c0 '+
   'skyblue:87ceeb slateblue:6a5acd slategray:708090 slategrey:708090 snow:fffafa springgreen:00ff7f '+
   'steelblue:4682b4 tan:d2b48c teal:008080 thistle:d8bfd8 tomato:ff6347 turquoise:40e0d0 violet:ee82ee '+
   'wheat:f5deb3 white:ffffff whitesmoke:f5f5f5 yellow:ffff00 yellowgreen:9acd32')
   .split(' ').forEach(p=>{const i=p.indexOf(':'); m[p.slice(0,i)]='#'+p.slice(i+1);});
  return m;
})();
const CSS_COLORS=new Set(Object.keys(CSS_COLOR_HEX).concat(['transparent']));
const isColor=v=>/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v)||CSS_COLORS.has(v);

// ---- derived label colour (§5, `LABEL-COLOUR-SOURCE`) -------------------------------------
// v0.1 has NO author-facing label-colour key: `color=` is retired language-wide
// (`COLOUR-KEY-STATUS`) and nothing replaced it. The DEFAULT is derived from the background
// the label is drawn on, so it cannot assert a falsehood (`UNSAFE-DEFAULT-ELIMINATION`).
//
// The arithmetic is normative and is WCAG 2.1's, unaltered:
//   1. relative luminance (WCAG 2.1 "relative luminance"):
//        c    = channel / 255
//        clin = c/12.92                     when c <= 0.03928
//             = ((c + 0.055)/1.055) ** 2.4  otherwise
//        L    = 0.2126*Rlin + 0.7152*Glin + 0.0722*Blin
//   2. contrast ratio (WCAG 2.1 "contrast ratio"): (L1 + 0.05)/(L2 + 0.05).
// The threshold is not a taste value: it is the L at which white and black
// contrast EQUALLY against the background, i.e. the solution of
//   1.05/(L + 0.05) = (L + 0.05)/0.05   =>   L = sqrt(0.0525) - 0.05
//                                          =  0.179128784747792
// Above it the dark ink wins, at or below it the light ink wins. Choosing any
// other number would knowingly pick the LESS readable of the two.
const CONTRAST_L = Math.sqrt(0.0525) - 0.05;
function relLuminance(hex){
  const h=hex.length===4
    ? '#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3]
    : hex;
  const ch=i=>{
    const c=parseInt(h.slice(1+2*i,3+2*i),16)/255;
    return c<=0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4);
  };
  return 0.2126*ch(0)+0.7152*ch(1)+0.0722*ch(2);
}
// `bg` is the RESOLVED fill the label sits on (never undefined at a call site:
// every caller passes the same value it painted). `transparent` and an unknown
// token mean "no fill of its own" — the label is then on the canvas, which is
// the light case. `dark` is the renderer's ink for that context; the light ink
// is white everywhere.
const INK_LIGHT='#ffffff';
// The contrast ratio of two colours (step 2 above), or null when either has no
// value of its own (`transparent`, an unknown token).
function contrastRatio(a,b){
  const hex=c=>/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c)?c:CSS_COLOR_HEX[c];
  const x=hex(a), y=hex(b); if(!x||!y) return null;
  const p=relLuminance(x)+0.05, q=relLuminance(y)+0.05;
  return p>q?p/q:q/p;
}
function labelInk(bg, dark){
  if(bg===undefined||bg===null||bg==='transparent') return dark;
  const hex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(bg) ? bg : CSS_COLOR_HEX[bg];
  if(!hex) return dark;
  return relLuminance(hex) > CONTRAST_L ? dark : INK_LIGHT;
}
// Inside the bit-field and timing blocks the dark ink is "the document's own text
// colour", spelled by writing NO fill attribute at all (the table
// writes its ink explicitly: see renderTable). There the derivation
// only ever ADDS the light ink, so a figure whose fills are light is byte-for-
// byte what it was before this release.
const inkAttr=(bg)=>labelInk(bg,null)===INK_LIGHT?' fill="'+INK_LIGHT+'"':'';

// 0.1 (`EDGE-GEOMETRY-CONSTRUCTS`): the waypoint-list and dock parsers were deleted with the
// `path` directive they served. `points=(x,y),…` was the only value form in
// the language that needed a point-LIST scanner, and `tailport=`/`headport=`
// the only one that needed a compass-or-fraction dock. `pin at=` keeps its own
// single-point grammar inline where it is used, so nothing else in the
// language lost a parser. See spec/migrations.md 0.1 and core §9
// `EDGE-IDENTITY-AND-GEOMETRY` for why the constructs went and what a replacement would need.

// `LINK-OPERATOR-IN-IDS`: ONE scanner for both the "whole token is a string"
// case and the inline `key="value with spaces"` case. A token is a maximal
// run of non-whitespace in which quoted REGIONS may appear anywhere; a
// quoted region may itself contain whitespace. Two consequences the old
// two-branch scanner got wrong:
//   - `rank "a",b` used to lex as TWO tokens (`a`, `,b`) because the
//     leading-quote branch stopped at the closing quote, which is why the
//     line reported "do not mix the comma form with the space form" when
//     nothing was mixed;
//   - `field "Long Name":16` used to need a re-gluing hack downstream.
// QUOTEDNESS IS NO LONGER DISCARDED (`OPTION-POSITION-PARSING`'s principle, extended): every
// token carries `m`, a mark string index-aligned with `v` ('q' = this
// character came from inside quotes, '.' = it did not), and `qz`, the
// offsets in `v` at which a quoted region began (so an EMPTY quoted
// region — `present=""` — is still observable). Everything that has to know
// whether a value was quoted (id positions, string-typed option values,
// comma splitting) reads those two, never the raw line.
function tokenize(line){
  const toks=[]; let i=0;
  while(i<line.length){
    while(i<line.length && /\s/.test(line[i])) i++;
    if(i>=line.length) break;
    let s='', m='', qz=[];
    while(i<line.length && !/\s/.test(line[i])){
      if(line[i]==='"'){
        qz.push(s.length); i++;
        while(i<line.length && line[i]!=='"'){
          if(line[i]==='\\'){
            const e=line[i+1];
            if(e==='n'){ s+='\n'; m+='q'; i+=2; continue; }
            if(e==='"'){ s+='"'; m+='q'; i+=2; continue; }
            if(e==='\\'){ s+='\\'; m+='q'; i+=2; continue; }
            return {error:'unknown escape "\\'+(e||'')+'" (allowed: \\n \\" \\\\)'};
          }
          s+=line[i]; m+='q'; i++;
        }
        if(i>=line.length) return {error:'unterminated string'};
        i++; continue;
      }
      s+=line[i]; m+='.'; i++;
    }
    // `q` keeps its old meaning: the token as a whole is a string literal.
    toks.push({v:s,m,qz,q:qz.length>0 && !m.includes('.')});
  }
  return {toks};
}
// Quotedness of the slice [a,b) of a token. An empty slice is "quoted" iff
// a quoted region opened exactly there (`present=""`, `data="",x`).
function sliceQ(t,a,b){
  if(b>a) return !t.m.slice(a,b).includes('.');
  return t.qz.some(z=>z>=a&&z<=b);
}
// Did the slice [a,b) contain ANY quoting? Id positions reject on this, not
// on sliceQ: `node "a"b` is as much a quoted id as `node "a"` is.
function sliceHasQ(t,a,b){
  if(t.m.slice(a,b).includes('q')) return true;
  return t.qz.some(z=>z>=a&&z<=b);
}
// Split the slice [off,end) of a token into list elements on UNQUOTED
// commas, so a quoted element protects its own comma (`LINK-OPERATOR-IN-IDS`). Returns
// {v, q, h} per element: value, fully-quoted, contains-any-quote.
function splitList(t,off){
  const v=t.v, out=[]; let a=off==null?0:off;
  const start=a;
  for(let i=start;i<=v.length;i++){
    if(i===v.length || (v[i]===','&&t.m[i]==='.')){
      out.push({v:v.slice(a,i), q:sliceQ(t,a,i), h:sliceHasQ(t,a,i)});
      a=i+1;
    }
  }
  return out;
}
// Option keys are a CLOSED set (two levels):
//  - a key listed in OPT_KEYS is parsed as an option; whether it is
//    *applicable* is checked per directive against DIRECTIVE_OPTS
//    (a registered-but-inapplicable key is a line error, `INAPPLICABLE-OPTION-KEYS`);
//  - a key=value token with an unregistered key is an "unknown option"
//    line error (`UNKNOWN-OPTION-DEGRADATION`) — except inside timing `signal` lanes, where bare
//    tokens may contain '=' and stay positional (laneMode).
// `fill` was registered here until 0.1 solely to power a retired
// migration diagnostic on the old `line` directive; it left the registry with
// the `fill` → `band` KEYWORD rename, and 0.1 gave the word back to the
// option-key namespace as the primary presentation key (`color=` → `fill=`).
// `color` stays registered as a RETIRED key so the rename gets a named
// diagnostic instead of the generic `unknown option "color="`.
// `w`/`h` stay registered as RETIRED keys (same device as
// `color`): the rename to `width=`/`height=` gets a named diagnostic instead
// of the generic `unknown option "w="`. `dir` is retired the same way in
// favour of `extend=` on `band`.
// 0.1: `color` was LIVE again and meant the TEXT colour.
// 0.1 (`COLOUR-KEY-STATUS`): `color` is RETIRED for the third and last time, and this
// time the language gains no replacement — v0.1 has no author-facing label
// colour at all (the default is derived, `LABEL-COLOUR-SOURCE`; the owner-level key that could
// be added today is the wrong shape, core §9 `ANNOTATION-LOCATOR-SPLIT`). It stays registered so
// the message can name BOTH eras: a `color=` written in one era meant
// the FILL, one written in another meant the LABEL, and only a human
// knows which document this is. `text` and `z` stay registered
// as RETIRED keys so each rename gets a named diagnostic. `offset` replaces
// `threshold at=` (the directive was spelled `guide` until 0.1);
// `at` stays live on `pin`.
// 0.1: `level` stays registered as a RETIRED key — the construct was
// DELETED (`CHART-LEVEL-KEY`), and a registered-but-retired key is the only way the
// deletion gets a named message instead of `unknown option "level="`.
// 0.1 (`EDGE-GEOMETRY-CONSTRUCTS`): `points`, `tailport`, `headport` and `routing` join them,
// for the same reason and with a message of a NEW shape — the constructs were
// WITHDRAWN, so there is no replacement spelling to name. Their acceptor
// directive (`path`) is gone too, so they have no acceptor row at all; they
// are registered here only so the diagnostic can fire language-wide.
// 0.1 (`BITFIELD-REPETITION-CONSTRUCT`): `index` joins the registry as `field`'s repetition key.
// Its value is a RANGE — `index=0..7` — and it is the only option key whose
// value grammar is a range, so it is also the key that fixes the language's
// ONE range spelling at `..` (`RANGE-SPELLING` moves `band` off the hyphen in the same
// release).
// `CONNECTOR-IDENTITY-KEY`: `id` joins the registry as the CONNECTOR's optional
// handle — the one element kind in the language that had no way to be named.
// RULE 4.1 is satisfied without a coinage: `id` is already the EBNF production
// name and the model field name for every other element's handle, so minting a
// second word for it would have been the violation. Its acceptors are the four
// scene connectors and nothing else (DIRECTIVE_OPTS below).
// NEAREST-NAME SUGGESTION. A name that does not resolve gets the
// one name it was probably meant to be, appended AFTER the unchanged message:
// `unknown endpoint "bta" — did you mean "beta"?`. The candidates are a closed
// set the document or the language already holds (declared ids, option keys,
// the genre's keywords), never a guess from outside. A suggestion is made only
// when ONE candidate is nearest (a tie says nothing) and it is within 1 edit
// for a name of 3 characters, 2 edits for a longer one, never for a name of
// 1-2 characters; letter case is not an
// edit. Edits are insert, delete, replace and swap of neighbours. The text
// after the dash is advisory: it is not part of the conformance contract.
function didYouMean(word, cands){
  const w=String(word).toLowerCase(), max=w.length<=3?1:2;
  if(w.length<3) return '';   // one- and two-letter ids are too close to everything
  const dist=(a,b)=>{
    const m=a.length,n=b.length; if(Math.abs(m-n)>max) return max+1;
    const d=[]; for(let i=0;i<=m;i++){ d.push([i]); }
    for(let j=1;j<=n;j++) d[0][j]=j;
    for(let i=1;i<=m;i++) for(let j=1;j<=n;j++){
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
    }
    return d[m][n];
  };
  let best=max+1, pick=null, tie=false;
  for(const c of cands){
    if(c===word) continue;
    const k=dist(w,String(c).toLowerCase());
    if(k<best){ best=k; pick=c; tie=false; }
    else if(k===best && pick!==c) tie=true;
  }
  return pick!==null && !tie && best<=max ? ' \u2014 did you mean "'+pick+'"?' : '';
}
const OPT_KEYS=new Set(['id','kind','type','shape','fill','color','stroke','text','in','plane','layer','label',
  'style','z','z-index','at','offset','w','h','width','height','unit','word','note','description','present','index','labels','data','numbering','from','to','gap',
  'dir','extend','level','taillabel','headlabel','class','via','points','routing','src','dst','tailport','headport','mark','weight']);
// Applicable option keys per directive. Keys with dedicated diagnostics
// (node kind/w/h, edge label/taillabel/headlabel, band from/to, and `color`
// wherever `fill` replaced it) are listed so their specific error messages
// fire. `edge` is consumed by
// parseEdgeLine; `title` takes exactly one quoted string (no options).
// §5 presentation attributes (`fill`, `stroke`, `text` label colour,
// `style` solid|dashed|dotted, `plane`) are optional on ANY element that can
// carry them with a rendering effect — the `GROUP-PRESENTATION-ATTRIBUTES` `group` decision applied to the
// whole registry. Three families carry a carve-out, because the
// attribute has nothing to act on there:
//  - `external` is NEVER drawn (`EXTERNAL-EDGE-ENDPOINTS`) — no fill, no border, no dash; only its
//    label exists, so it takes `text=` (plus `plane=`, organizational exactly
//    as on a node);
//  - `band` carried NO label channel at all until 0.1 (`BAND-LABEL-STATUS`); it now
//    takes a mandatory quoted label, so `color=` applies to it like any
//    other labelled element;
//  - typed blocks (`bitfield`/`table`/`timing`) stack in document order OUTSIDE
//    the scene, so nothing can be layered against them (no `plane=`, on the
//    block or its children), and a block-wide `style=` would collide with the
//    per-item dash conventions (an `optional` field is dashed) — per-item
//    `style=` on `field`/`cell`/`signal` covers the real need.
// 0.1 registry. `text` is listed wherever it was accepted so the
// RENAME fires with a named diagnostic instead of `unknown option`; `fill`
// stays listed on `edge`/`threshold`/`bundle` for the same reason (§8.4: those
// three have no interior, so `fill=` and `stroke=` named one channel with
// silent `stroke=` precedence).
// `at` stays listed on `threshold` so its rename to `offset=` is diagnosed.
// 0.1 (`BAND-LABEL-STATUS`): `band` gained a mandatory quoted label, so it gained the
// text channel with it and now accepts `color=` — the carve-out that refused
// the key existed only because there was no label to colour.
const DIRECTIVE_OPTS={
  figdown:[],
  // `DRAWN-ANNOTATION-FORM`: `title` gains its FIRST option key. It took one
  // positional string and nothing else until now, and the key
  // it gains carries the figure-level annotation — 14% of the measured demand,
  // 10 instances that name no single element ("Total: 2 blocks × 8 ways × 1k
  // sets = 16,384 entries", a four-signal legend, a TODO about the figure).
  // The figure HAS a declaration line, so attachment-by-position reaches it and
  // no standalone keyword is needed. `UNIVERSAL-CORE-KEYWORDS` fixes what `title` MEANS across genres;
  // it is not a bar on the directive taking options, so the key exists in every
  // genre at once, which is correct — every genre has figures.
  title:['note'],
  node:['shape','fill','stroke','style','class','in','width','height','note'],
  // `FLOWCHART-ROLE-KEYWORDS`: the three flowchart role keywords take EXACTLY the
  // option keys `node` takes — they ARE nodes, with a role recorded. Listing
  // `width`/`height` mirrors `node` so the same "use a pin line" diagnostic
  // fires rather than a bare `unknown option`.
  process:['shape','fill','stroke','style','class','in','width','height','note'],
  decision:['shape','fill','stroke','style','class','in','width','height','note'],
  terminator:['shape','fill','stroke','style','class','in','width','height','note'],
  // `GENRE-NODE-SPELLING`: `state` IS `node` under `statechart` — a rename, not a
  // new directive, so it takes `node`'s keys exactly and nothing more.
  state:['shape','fill','stroke','style','class','in','width','height','note'],
  group:['fill','stroke','style','gap','class','note'],
  // `PAINT-ORDER-CONSTRUCT`: `external` now takes NO option key at all. `plane=`
  // was its only one — it is never drawn (`EXTERNAL-EDGE-ENDPOINTS`), so it has no fill, no border
  // and no dash to set — and the withdrawal of `plane=` empties the row. An
  // empty array is the declaration: every key falls through to the generic
  // `external does not take <k>=`.
  external:[],
  // `CONNECTOR-IDENTITY-KEY`: `id` is on all four connector rows. Under `GENRE-VOCABULARY-OBLIGATION`/`SUBJECT-VOCABULARY-SCOPE` an
  // option key is declared per genre, so the acceptor list is four separate
  // declarations of one key — the `note=` and `class=` pattern exactly, and for
  // the same reason: the referent is THIS CONNECTOR, which is genre-independent.
  edge:['style','class','fill','stroke','label','taillabel','headlabel','note','id'],
  // `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`: same rename argument — the connector's option set is one set
  // under three spellings, listed three times only because the tables are
  // keyed by the surface word an author actually wrote.
  flowline:['style','class','fill','stroke','label','taillabel','headlabel','note','id'],
  transition:['style','class','fill','stroke','label','taillabel','headlabel','note','id'],
  // `SEQUENCE-GENRE-VOCABULARY`: the `sequence` genre's four own rows. `message` is
  // the fourth connector spelling and takes the connector set — `fill=` and
  // the three retired label keys stay listed for the same reason they are
  // listed on the other three, so their dedicated diagnostics fire instead of
  // a bare `does not take` — plus `in=` (sense 1: the fragment or operand this
  // message occurs inside) and `description=`. It does NOT gain a key of its
  // own: `lost=` was proposed and refused (`UNDELIVERED-MESSAGE-MARKING`), and `OPT_KEYS` is unchanged
  // by this whole increment.
  // `CONNECTOR-IDENTITY-KEY`: `message` is the FOURTH connector and takes `id=` with
  // the other three. The proposal recommended refusing it here; the ruling
  // widened the acceptor list, and the reason it can is that an id is a HANDLE
  // and nothing else. It states no order, no equivalence and no identity
  // between two occurrences — §6.4's occurrence-identity question stays shut,
  // and the diff still aligns messages as a multiset, because naming a thing is
  // not the same act as claiming two things are one.
  message:['style','class','fill','stroke','label','taillabel','headlabel','note','in','description','id'],
  // A lifeline is drawn as a head box over a dashed line, so it has an
  // interior and takes `fill=`. `in=` is sense 1.
  lifeline:['class','fill','stroke','style','in','note','description'],
  // `type=` is MANDATORY on `fragment` and is checked in `parseSeqDirective`,
  // not here: a missing key is not an inapplicable key. No `fill=` — a
  // combined fragment is a FRAME drawn over the messages it contains, and
  // painting its interior would hide them.
  fragment:['type','class','stroke','style','in','note','description'],
  // `in=` is MANDATORY on `operand` (an operand is a compartment OF a
  // fragment) and is likewise checked in `parseSeqDirective`.
  operand:['in','class','stroke','style','note','description'],
  // `PAINT-ORDER-CONSTRUCT`: the `plane` row is GONE, not emptied — the keyword is
  // withdrawn from the language, so it has no acceptor row at all, the shape
  // `path`/`routing` left behind. `z-index=` goes with it: it
  // was legal on `plane` and on nothing else.
  flow:[], rank:[],
  bundle:['fill','stroke','style'],
  threshold:['in','at','offset','fill','stroke','style'],
  band:['in','extend','fill','stroke','style','from','to'],
  // `ELEMENT-GEOMETRY-DIRECTIVE`: `size` merged into `pin`. ONE directive carries an
  // element's whole DECLARED geometry — `at=` places it, `width=`/`height=`
  // extend it — and one model object records it. All three keys are optional
  // and a `pin` with none of them is a line error, because it declares
  // nothing. The domains differ and the parser enforces the difference:
  // `at=` takes nodes, groups and externals; `width=`/`height=` take nodes
  // only (a group sizes to its members, and an external or a typed block
  // derives its geometry from its content).
  pin:['at','width','height'],
  layout:[],
  'class':['fill','stroke','style','weight'],
  // 0.1: `class=` is NOT accepted on the typed-block OPENERS. The
  // normative registry (core §10) lists its acceptors as node/group/edge/
  // field/cell — the block openers were an engine-only extra with 0 uses in
  // either corpus, and a closed registry the engine widens is not closed.
  bitfield:['word','numbering','fill','stroke'],
  table:['fill','stroke'], timing:['fill','stroke'],
  chart:['type'],
  // `STYLE-KEY-SCOPE`: `style=` LEAVES `field`, `cell` and `signal`. On a
  // `field` it silently erased the dash that is `optional`'s only visual
  // carrier — `field "B" 8 optional style=solid` kept `optional:true` in the
  // model and drew an ordinary field, so a reading agent and a human got
  // different figures from one line. That is `PRESENTATION-AS-MEANING-CARRIER`'s exact prohibition
  // (presentation may RENDER meaning, never be its only carrier). The three
  // move together because they are one minimum set: 11 in-repo uses, 0
  // downstream, and none of the three has a dash convention worth a key.
  // `PRESENCE-CONDITION-EXPRESSION`/`DESCRIPTION-KEY-SPELLING`: `note=` became `description=` (IEEE 1685's own
  // spelling for authored documentation prose) and the positional flag
  // `optional` became the option key `present=`, whose VALUE is the presence
  // condition. Both old spellings fire a named diagnostic.
  // `BITFIELD-REPETITION-CONSTRUCT`: `index=` — the repetition construct. It states that
  // the field is ONE ELEMENT of a repeated run and gives the run's index
  // range; the engine derives the elision row and the index labels from it,
  // exactly as it derives the dash and the caption from `present=`.
  field:['fill','stroke','class','description','present','index','note'], 'break':[],
  cell:['fill','stroke','class','mark'], width:[],
  signal:['data','fill','stroke'], gap:[]
};
protoless(DIRECTIVE_OPTS);
// `SEQUENCE-GENRE-VOCABULARY`: the FIRST genre-conditional option row, and it
// exists because `DIRECTIVE_OPTS` is keyed by the SURFACE WORD an author
// wrote, while `GENRE-VOCABULARY-OBLIGATION` makes a surface word a per-genre declaration. Every other
// shared spelling in the language names the same construct in every genre
// that has it — `state` under `statechart` IS `node` renamed (`GENRE-NODE-SPELLING`), so it
// takes `node`'s row exactly — but `state` under `sequence` is a DIFFERENT
// construct under the same spelling: a StateInvariant (UML 2.5.1 §17.12.25)
// that REFERENCES a lifeline rather than declaring an id. It has no shape and
// no extent of its own, so `shape=`, `width=` and `height=` name nothing on
// it; it can sit inside a fragment, so it takes `in=` (`SEQUENCE-CONTAINMENT-SCOPE`); and it takes
// `description=` like the rest of this genre's directives.
//
// The lookup is one table indexed genre-first, so a genre with no entry falls
// through to `DIRECTIVE_OPTS` untouched and the whole 0.1/0.2/0.3 surface is
// byte-identical. It is NOT a second registry: every key named here is
// already an `OPT_KEYS` member accepted by some directive, so nothing about
// the closed option namespace changes.
const GENRE_DIRECTIVE_OPTS={
  sequence:{
    state:['class','fill','stroke','style','in','note','description']
  }
};
protoless(GENRE_DIRECTIVE_OPTS);
const directiveOpts=(kw,genre)=>
  (genre && GENRE_DIRECTIVE_OPTS[genre] && GENRE_DIRECTIVE_OPTS[genre][kw])
    || DIRECTIVE_OPTS[kw];
// The option keys `kw` takes in THIS document: the directive's row, plus the
// legacy `plane=` where the header still declares it (see `legacyPlane`).
const directiveOptsAt=(kw,doc)=>{
  if(kw==='plane'&&legacyPlane(doc)) return ['z-index'];
  const base=directiveOpts(kw,doc.genre);
  if(kw==='signal'&&base&&doc.genre==='timing'&&signalClassKey(doc.version)&&!base.includes('class')) return base.concat('class');
  if(base&&isNodeDesc(kw,doc.genre)&&nodeDescKey(doc.version)&&!base.includes('description')) return base.concat('description');
  if(base&&legacyPlane(doc)&&PLANE_DIRECTIVES.has(kw)&&!base.includes('plane')) return base.concat('plane');
  return base;
};
const STYLES=['solid','dashed','dotted'];
// `RULE-POSITION-ENUMERATION`: every LIVE option key whose value grammar is an enum,
// read off spec/vocabulary-sources.tsv (`shape` column = `enum`, `status`
// live). These are the option half of RULE 2.4's enum positions; the
// positional half (`figdown` version and genre, `flow` direction, `cell`
// `highlight`) is checked at each directive, because each has its own
// positional layout. `type` is `chart`'s and is experimental; it is listed
// because the rule is language-wide, not surface-wide.
const ENUM_OPT_KEYS=['shape','style','numbering','extend','type','mark','weight'];
// Retired option key. `color=` set the FILL, but CSS and the
// diagram languages that borrowed from it use `color` for the TEXT colour and
// `fill` for the fill — so the old spelling read as its own opposite and
// produced a legal, wrong figure. One message, one lookup (PROCESS §5).
// 0.1: `color=` is a LIVE key again (it now sets the TEXT colour), so
// the 0.1 diagnostic is gone. Nothing can replace it: an engine
// reading `color=#dc2626` cannot tell a pre-0.1 source file —
// where it meant FILL — from a post-0.1 one, where it means TEXT. The whole burden of that
// distinction therefore sits in tools/migrate-figdown.js, which refuses to
// guess: its only auto-rewriting branch is gated on the presence of `text=`,
// a token the rewrite removes, so it cannot fire twice.
// Retired option keys. Unlike `color=` — which stayed on the
// directives that accepted it so the message could be per-directive — these
// are reported WHEREVER they appear, the `colw` → `width` precedent: the
// spelling is gone from the language, so no directive can accept it and the
// generic "<directive> does not take w=" would bury the rename.
//  - `w=`/`h=`: SVG, CSS, Graphviz DOT, mxGraph and D2 all spell the size
//    attributes in full. `fill=` and `stroke=` were borrowed whole from SVG;
//    taking the abbreviation for the size pair while taking the full spelling
//    for the paint pair breaks the single-source vocabulary rule (`UNSAFE-DEFAULT-ELIMINATION`).
//  - `dir=`: HTML's `dir` attribute means TEXT WRITING DIRECTION. FigDown's
//    meant "which way the band extends from its anchor" — the same spelling
//    for a different meaning, which `UNSAFE-DEFAULT-ELIMINATION` treats as a defect in itself.
// 0.1 retirements. `text=` and `z=` left the LANGUAGE (the channel is
// now `color=`, the stacking key is now `z-index=`), so under RULE 6.2's
// placement test they fire wherever they appear, the `w=`/`h=`/`colw`
// precedent. `text=`'s message must carry the 0.1 warning too: this
// is the one migration that is NOT a rename — old `color=` set the FILL, new
// `color=` sets the TEXT — and once `color=` is live again the engine can no
// longer diagnose a pre-0.1 document at all.
const RETIRED_OPT_KEYS={
  w:'w= has been renamed: use width= (SVG, CSS, DOT, mxGraph and D2 all spell it in full — no standard abbreviates it) (MIGRATIONS 0.1)',
  h:'h= has been renamed: use height= (SVG, CSS, DOT, mxGraph and D2 all spell it in full — no standard abbreviates it) (MIGRATIONS 0.1)',
  dir:'dir= has been renamed: use extend= (HTML\'s dir= is text writing direction; this one says which way the band extends from its anchor) (MIGRATIONS 0.1)',
  text:'text= has been retired: v0.1 has NO label-colour key — the label colour is DERIVED from the fill it sits on (core §5), and the owner-level key that could replace it would colour an edge\'s [tail]/[mid]/[head] labels identically, which is the wrong shape (core §9 `ANNOTATION-LOCATOR-SPLIT`). Delete the key; if the distinction was knowledge, write it in the label or a class= meaning (§5, `PRESENTATION-AS-MEANING-CARRIER`) (MIGRATIONS 0.1)',
  // `COLOUR-KEY-STATUS`. This is the ONLY key in the language whose diagnostic
  // must name two eras and refuse to choose between them: the same six
  // characters meant the FILL in one era and the LABEL
  // in another, and no engine can tell the two source files apart. Retiring
  // the key is what makes the difference DIAGNOSABLE at all — while it was
  // live, a pre-0.1 document parsed and drew a legal, wrong figure in
  // silence.
  //
  // 0.1: the MESSAGE may not name those release numbers. A `.fd` does
  // not record which pre-release wrote it — downstream every document says
  // `figdown 0.1` — so "which era is this document from?" is a question the
  // reader cannot answer by looking at anything. What they CAN look at is the
  // rest of the file, and the two eras differ in what else it may contain:
  // `fill=` did not exist while `color=` meant the FILL, and the older
  // spellings were gone by the time it meant the LABEL. The message names
  // those observables, says plainly when a file has neither, and cites the
  // release only as a MIGRATIONS lookup. Same rule as the migration tool's
  // `color=` family, which reads the same evidence to decide its refusals.
  color:'color= has been retired: the same six characters set the box FILL in one era of this language and the LABEL colour in another, and this line does not say which — which is why the key is gone rather than renamed. READ IT OFF THE REST OF THE DOCUMENT. A file that also writes fill= cannot be from the FILL era (the two keys never coexisted), so its color= was a LABEL colour: delete it and let the derived default apply (core §5). A file still writing the spellings that were retired before the LABEL era (w= h= unit= via= dir= kind= layer= boundary wrap optional) cannot be from that era, so its color= was a FILL: write fill= instead. A file with NEITHER carries no evidence at all, and the two readings then differ only in what was DRAWN — as a FILL the value painted the box interior, as a LABEL colour it painted only the text. If the colour carried meaning, put that meaning in the label or a class= (§5, `PRESENTATION-AS-MEANING-CARRIER`). tools/migrate-figdown.js reads this evidence for you and REFUSES the wrong --color-means=fill|text (MIGRATIONS 0.1)',
  kind:'kind= has been renamed: on a node use shape= (geometric; the label text carries the device semantics — MIGRATIONS 0.1), on a chart use type= (Vega, Chart.js and ECharts all spell the chart-type key "type" — MIGRATIONS 0.1). One spelling was retired on node and live on plot at the same time, inside one namespace; 0.1 closed that.',
  // `PAINT-ORDER-CONSTRUCT`: `layer=` was renamed `plane=`, and
  // `plane=` has since been WITHDRAWN, so this message can no longer end at
  // the rename — the `route`→`path` precedent, where a message
  // pointing at a spelling that no longer exists had to state the whole chain.
  layer:'layer= has been WITHDRAWN: it was renamed plane=, and plane= was withdrawn with the `plane` keyword (`PAINT-ORDER-CONSTRUCT`). There is no replacement spelling. Delete the key: everything paints in one plane, in document order. If the element is on a distinct logical layer of the SUBJECT — an overlay, a control plane — say so with a class= whose label states it, which is where that meaning belongs (core §5, `PRESENTATION-AS-MEANING-CARRIER`) (MIGRATIONS 0.3)',
  labels:'labels= has been renamed: use data= (WaveDrom\'s own key for exactly this is `data`, "an array of signal labels" — one per value cell of the lane) (MIGRATIONS 0.1)',
  // `PAINT-ORDER-CONSTRUCT`. `plane=` referenced a declared `plane`; with the
  // keyword withdrawn from every genre the key would keep exactly ONE legal
  // value — the implicit `base` — so it is withdrawn with it rather than left
  // as a key that can only ever restate the default.
  plane:'plane= has been WITHDRAWN with the `plane` keyword (`PAINT-ORDER-CONSTRUCT`): the construct is removed from the language, not renamed, so there is no spelling to migrate to. `plane=` named a declared plane, and with no way to declare one the key had a single legal value — `base`, the implicit plane every element is already on. Delete the key. What it did was PAINT ORDER, and paint order is document order: a later line paints on top. The measurement: stripping `plane` and `plane=` from examples/evpn-fabric.fd left the drawn SVG byte-identical but for one `data-edge` index, because the overlay meaning was carried by `class=overlay` throughout — which is where a logical layer of the SUBJECT belongs (core §5, `PRESENTATION-AS-MEANING-CARRIER`) (MIGRATIONS 0.3)',
  // 0.1 (`EDGE-GEOMETRY-CONSTRUCTS`). These six keys end in a WITHDRAWAL, not a rename, so
  // their messages have a shape no earlier retirement in this table has: they
  // name no replacement spelling, because there is none. `via=`/`src=`/`dst=`
  // were renamed to keys that have since been withdrawn, so each
  // states the whole two-hop chain in one lookup (the `line` → `guide` →
  // `threshold` precedent) and ends at the same place.
  via:'via= has been WITHDRAWN: it was renamed points=, and points= was withdrawn with the whole `path` directive. There is no replacement spelling — author waypoints are outside the stable prior-art intersection (only 2 of 4 surveyed systems model them, and those 2 disagree on what happens when an endpoint moves). Delete the line; the edge draws under auto layout. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  src:'src= has been WITHDRAWN: it was renamed tailport=, and tailport= was withdrawn with the whole `path` directive. There is no replacement spelling — role-addressed attachment IS inside the stable prior-art intersection, but per-edge addressing needs an edge-identity construct FigDown does not have. Delete the line; the edge draws under auto layout. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  dst:'dst= has been WITHDRAWN: it was renamed headport=, and headport= was withdrawn with the whole `path` directive. There is no replacement spelling — role-addressed attachment IS inside the stable prior-art intersection, but per-edge addressing needs an edge-identity construct FigDown does not have. Delete the line; the edge draws under auto layout. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  points:'points= has been WITHDRAWN with the `path` directive (`EDGE-GEOMETRY-CONSTRUCTS`): the construct is removed from the language, not renamed, so there is no spelling to migrate to. Author waypoints are outside the stable prior-art intersection — only 2 of 4 surveyed systems model them, and those 2 disagree on what happens when an endpoint moves (mxGraph leaves them behind, ELK carries them, Visio has no waypoint concept at all). Delete the line; the edge draws under auto layout, and `pin`, `rank`, `flow` and declaration order are the content-zone means of shaping it. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  tailport:'tailport= has been WITHDRAWN with the `path` directive (`EDGE-GEOMETRY-CONSTRUCTS`): the construct is removed from the language, not renamed, so there is no spelling to migrate to. Attachment to a named site addressed by semantic role IS inside the stable prior-art intersection; FigDown\'s realisation was not (a fraction on the EDGE is mxGraph-only, and written-order attachment has zero prior art in any surveyed system). Restoring it needs an edge-identity construct first. Delete the line; the edge draws under auto layout. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  headport:'headport= has been WITHDRAWN with the `path` directive (`EDGE-GEOMETRY-CONSTRUCTS`): the construct is removed from the language, not renamed, so there is no spelling to migrate to. Attachment to a named site addressed by semantic role IS inside the stable prior-art intersection; FigDown\'s realisation was not (a fraction on the EDGE is mxGraph-only, and written-order attachment has zero prior art in any surveyed system). Restoring it needs an edge-identity construct first. Delete the line; the edge draws under auto layout. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  routing:'routing= has been WITHDRAWN with the `path` directive (`EDGE-GEOMETRY-CONSTRUCTS`): the construct is removed from the language, not renamed, so there is no spelling to migrate to. The per-edge routing SCOPE was inside the stable prior-art intersection and is deliberately lost with its host line — an override needs an edge to address, and FigDown has no edge-identity construct. Delete the line. The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md',
  unit:'unit= has been renamed: use word= (RFC 2360 §3.1: "a sequence of long words in network byte order, with each word horizontal on the page"; RFC 791 §3.1 measures the header in "32 bit words". Mermaid names the identical setting bitsPerRow — semantically right, camelCase barred. `unit=32` also inverts count-vs-unit, reading as "the unit is 32", and C\'s "unit" is the addressable storage unit, not the row width) (MIGRATIONS 0.1)',
  // `PAINT-ORDER-CONSTRUCT`: `z-index=` itself. Its ONLY acceptor was `plane`, so
  // with the keyword withdrawn the key has no directive left to sit on. Left
  // in OPT_KEYS with no acceptor row it would have produced `<directive> does
  // not take z-index=` — true, but it tells an author holding a 0.2 document
  // that they picked the wrong host, when in fact there is no host. RULE 6.2
  // placement: the spelling left the LANGUAGE, so it is reported wherever it
  // appears.
  'z-index':'z-index= has been WITHDRAWN with the `plane` keyword (`PAINT-ORDER-CONSTRUCT`): it was legal on `plane` and on nothing else, so it left with its only acceptor. There is no replacement spelling and no other directive to move it to. Delete the key: paint order is document order, and a later line paints on top (MIGRATIONS 0.3)',
  z:'z= has been WITHDRAWN: it was renamed z-index=, and z-index= was withdrawn with the `plane` keyword (`PAINT-ORDER-CONSTRUCT`) — it was legal on `plane` and on nothing else. There is no replacement spelling. Delete the key: paint order is document order, a later line paints on top (MIGRATIONS 0.3)',
  // `note` was HERE (`DESCRIPTION-KEY-SPELLING`) until 0.3 (`DRAWN-ANNOTATION-FORM`), and its
  // row is gone because the key is LIVE again — SYNTAX-STYLE RULE 4.9
  // obligation 3 forbids leaving the retirement message standing past the
  // revival, on the ground that a message telling an author to write
  // `description=` where `note=` is now the correct key is worse than no
  // message: it is the language actively misinforming its user. What replaces
  // it is not silence but two NARROWER messages — NOTE_VERSION for a document
  // that declares a language version older than the key, and NOTE_ON_FIELD for
  // the one directive that keeps refusing it. See OPT_MIN_VERSION above.
  level:'level= has been DELETED, not renamed: it drew a reference plane through a 3-D bar chart, has zero uses in either downstream corpus and zero 3-D bar charts to draw it on, was the only construct whose caption the ENGINE wrote rather than the author, and its parseFloat grammar uniquely accepted 1e3 where every other number in the language is \\d+(\\.\\d+)? — delete the key (MIGRATIONS 0.1)'
};
protoless(RETIRED_OPT_KEYS);
// `DRAWN-ANNOTATION-FORM`. The two messages that REPLACE the `note=` retirement
// diagnostic. SYNTAX-STYLE RULE 4.9 obligation 3 requires the retirement
// message to be reversed in the same release that revives the spelling, and
// "reversed" does not mean "deleted": each of the two situations the old
// message used to cover keeps a named diagnostic of its own.
//
// (a) The document declares a language version older than the key. The gate is
//     `KEYWORD-RENAME-SCOPE`'s device — name the version, offer the one-step fix — and its
//     reason is stated in the message because `note=`'s prior meaning is what
//     makes the gate necessary rather than merely tidy.
const NOTE_VERSION=(have)=>
  'note= requires figdown 0.3 (this document declares '+have+'): under figdown '+
  have+' the spelling is still the RETIRED one that meant description=, and an '+
  'engine that accepted it here would repaint a tooltip as ink — a figure that '+
  'looks right and means something else (core §13.0.1). note= is the DRAWN '+
  'annotation: an explanation the human reader must SEE. Raise the header to '+
  'figdown 0.3, or write description= if you meant prose only a machine reads '+
  '(MIGRATIONS 0.3)';
// `CONNECTOR-IDENTITY-KEY`: the SAME device for `id=`, and the message says what the
// restated rule says. `note=`'s gate names a prior meaning because `note=` HAS
// one; `id=` has none, and it is gated anyway — the gate engages on adding a
// spelling to the accepted surface, not on what the spelling used to mean. So
// this message argues from the declaration rather than from repainting: the
// header is the contract, `read/<X.Y>/` is that contract's frozen text, and the
// archived engine for a version would refuse a key that version never named.
// The one-step fix is named, exactly as `KEYWORD-RENAME-SCOPE`'s device requires.
const ID_VERSION=(have)=>
  'id= requires figdown 0.5 (this document declares '+have+'): a connector has '+
  'no id= spelling under figdown '+have+', so an engine held to the version '+
  'this document declares — the archived '+have+' engine, or a reader working '+
  'from the frozen read/'+have+' contract — would refuse this line. A header '+
  'that stops determining what the language accepts is a comment, not a '+
  'declaration. Raise the header to figdown 0.5, or delete the key: an '+
  'anonymous connector stays legal and claims nothing less (MIGRATIONS 0.5)';
// (b) The directive is `field`, which refuses the key at EVERY version. The
//     bitfield genre already has `description=` for machine-facing prose, and
//     no measured figure needs a DRAWN per-field aside — granting a directive
//     both keys with no evidence spends the distinction before anyone needs it.
//     The message states the distinction rather than naming a replacement,
//     because `description=` is not a replacement: it reaches a different
//     reader.
const NOTE_ON_FIELD=
  'note= draws and is not accepted on field; use description= for prose a '+
  'machine reads. The two keys divide by AUDIENCE, not by length: description= '+
  'reaches the reading agent as an SVG <title> and puts no ink on the page, '+
  'while note= is an explanation the human must see. A field\'s presence '+
  'condition is present=, not either of them (MIGRATIONS 0.3)';
// `PLANE-KEYWORD-SPELLING`: the keyword `plane`/`plane=` was spelled `layer`/`layer=`.
// `PAINT-ORDER-CONSTRUCT`: `plane` is WITHDRAWN, so `layer`'s message states the
// whole chain and ends where `route`'s does — the precedent,
// when `path` was withdrawn out from under the spelling `route` pointed at.
// `PAINT-ORDER-CONSTRUCT`: `plane` is WITHDRAWN from the language. The construct
// left because every genre that could write it lost it at once, and for two
// different reasons that happen to converge:
//  - `block` and `flowchart` had ZERO authored uses. Every authored use in
//    the tree was a `topology` document.
//  - `topology` had two, and they are the worst domain collision measured in
//    the language: in networking a PLANE is the control / data / management
//    partition of a device — one of the first distinctions the field teaches
//    — and `topology` is precisely the genre network engineers author in.
//    `examples/evpn-fabric.fd` showed the trap already closed: it wrote
//    `plane overlay "VXLAN tunnels" z-index=2`, where `overlay` is itself a
//    networking term, so the line read as a network-architectural assertion
//    and was in fact a paint order.
// What replaced it was already there. Stripping both writings from that file
// left the drawn SVG byte-identical apart from one `data-edge` index, because
// `class=overlay` carried the meaning the whole time.
const WITHDRAWN_PLANE_WHERE=' The decision and its evidence: MIGRATIONS 0.3, decisions/registry.md. A block, topology, flowchart or statechart section that declares figdown 0.2 or earlier still has it: the header names the language the document was written in (core §13.0).';
const RETIRED_PLANE='plane has been WITHDRAWN from the language (`PAINT-ORDER-CONSTRUCT`) — removed, not renamed, so there is no replacement spelling. It declared a DRAWING LAYER (a z-order), and in the genre that actually used it "plane" means the control / data / management partition of a network device, so the one word said the wrong thing to exactly the readers who write the figure. Delete the line and delete every plane= that referenced it: paint order is document order, a later line paints on top. If the elements form a logical layer of the SUBJECT, that is a class= whose label states it (core §5, `PRESENTATION-AS-MEANING-CARRIER`) — which is what the two authored uses were already doing alongside it.'+WITHDRAWN_PLANE_WHERE;
const RETIRED_LAYER='layer has been WITHDRAWN: it was renamed plane, and plane was withdrawn from the language (`PAINT-ORDER-CONSTRUCT`). There is no replacement spelling. Delete the line: everything paints in one plane and paint order is document order (a later line paints on top). A logical layer of the SUBJECT — an overlay, a control plane — is a class= whose label says so (core §5, `PRESENTATION-AS-MEANING-CARRIER`).'+WITHDRAWN_PLANE_WHERE;
// `THRESHOLD-KEYWORD-SPELLING`: the scene keyword `guide` became `threshold`.
const RETIRED_GUIDE='guide has been renamed: use threshold (in Illustrator, Inkscape, Figma and draw.io a "guide" is an author-only construction line that is NEVER rendered, while FigDown\'s is drawn output — an INVERTED name, which `UNSAFE-DEFAULT-ELIMINATION` rates worse than an unfamiliar one, and no counter-example was found where "guide" names rendered output. `guide` was also a FigDown coinage, and `SIZE-AND-DIRECTION-KEY-NAMING` makes coining a last resort; `threshold` comes whole from Grafana, whose "Show thresholds" render option offers "As lines", "As filled regions" and "As filled regions and lines" — FigDown\'s marker + region pair, split the same way — with IETF RED/AQM as the secondary source (RFC 2309: "Two RED parameters, minth (minimum threshold) and maxth (maximum threshold)"; RFC 7567: "an AQM algorithm configured with a threshold"). 78% of the measured corpus marks are thresholds; target/mean/reference marks: 0) (MIGRATIONS 0.1)';
// `EXTERNAL-ENDPOINT-NAMING`: the scene keyword `boundary` became `external`.
const RETIRED_BOUNDARY='boundary has been renamed: use external (it declares an external I/O endpoint — the spec\'s own words — while the Entity-Control-Boundary analysis pattern\'s «boundary» is an INTERNAL interface object, C4\'s System_Boundary is a dashed grouping container FigDown already spells `group`, and BPMN\'s Boundary Event is a third meaning) (MIGRATIONS 0.1)';
// `ROW-BREAK-NAMING`: the `bitfield` child keyword `wrap` became `break`.
const RETIRED_WRAP='wrap has been renamed: use break (in CSS and typography `wrap` is AUTOMATIC reflow — a mode — while this directive is an EXPLICIT row break, an event; CSS Fragmentation calls it "a forced break … explicitly indicated by the … author", HTML spells it `br`) (MIGRATIONS 0.1)';
// `PRESENCE-FLAG-SPELLING`: the 0.1 rename `optional` -> `conditional` (`PRESENCE-FLAG-SPELLING`)
// is REVERTED. `conditional` has zero attestation as a wire-format field
// marker and zero uses in the downstream corpus, while "optional" appears in
// 34 downstream field LABELS — authors wrote the word in the label precisely
// because the keyword no longer said it. The MODEL key moves with the surface
// (`NORMATIVE-SEMANTIC-MODEL`): it is `optional` again on both sides.
const RETIRED_FIELD_CONDITIONAL='the field flag "conditional" has been retired: write present="<the condition>" (or present="" if the condition is not stated). "conditional" was attested as a wire-format field marker nowhere — zero hits in RFC 2784, ASN.1 X.680, draft-mcquistin-augmented-ascii-diagrams, SystemRDL, IP-XACT, Kaitai Struct and protobuf — and the flag it briefly replaced, "optional", is retired too: an option key carrying the CONDITION says what a bare flag could not (MIGRATIONS 0.1)';
// `PRESENCE-CONDITION-EXPRESSION`: the positional flag `optional` becomes the option key
// `present=`, whose VALUE is the presence condition. A bare flag could say
// only THAT a field is conditional; every RFC that draws one also states WHY
// ("present only if the C bit is set"), and until now that sentence had
// nowhere to live but `note=` — invisible to the reader and, under `BITFIELD-CONDITIONAL-OFFSETS`,
// prose the model may not read. `present` is the attested spelling: X.680
// PRESENT, IP-XACT isPresent, SystemRDL ispresent, RFC 2784 "present only
// if", draft-mcquistin "present only when".
const RETIRED_FIELD_OPTIONAL='the field flag "optional" has been retired and replaced by an option key that carries the CONDITION: write present="<the condition>" (e.g. field "Checksum" 16 present="C = 1"), or present="" when the condition is not stated. The bare flag could say only THAT the field was conditional, so the condition had to live in the field\'s documentation prose — the key spelled note= at the time and description= — where it was invisible to the human reading the figure, and prose the model may not parse (`BITFIELD-CONDITIONAL-OFFSETS`). (Today\'s note= is a different key: it is the DRAWN annotation revived, it is refused on field, and it is not where a presence condition belongs either.) present= DRAWS: the field stays dashed and a stated condition becomes a caption under the block (MIGRATIONS 0.1)';
// `TIMING-GENRE-NAMING`: the EXPERIMENTAL genre `wave` became `timing`, both as
// the header genre token and as the block opener. The old name was WaveDrom's
// MEMBER KEY, not its figure name: in WaveJSON `signal` is the root object and
// `wave` is a PROPERTY of one signal — the lane activity string — so FigDown
// named a whole figure kind after a per-lane attribute and left WaveDrom's own
// figure name ("Digital Timing Diagram") unused. `timing` is the datasheet and
// JEDEC term for this figure, and UML 2.5.1's Timing Diagram is the same
// concept (a lifeline's state over time drawn as a waveform), so it is correct
// reuse under §10, not a collision. The rename also FREES `wave` for the lane,
// which is where WaveJSON puts it.
// `ELEMENT-GEOMETRY-DIRECTIVE`: `size` is RETIRED — it did not move to another
// directive, it MERGED into one. The message therefore names a whole line
// rather than a word: an author holding `size a width=120 height=60` needs
// to know that the keys survive unchanged and only their carrier moved.
// RULE 6.2 placement: the spelling left the LANGUAGE, so this fires wherever
// it appears at line start, in every genre, ahead of the `GENRE-KEYWORD-ALLOWLIST` allowlist.
const RETIRED_SIZE='size has been retired: its keys moved onto pin — write pin <id> width=<px> height=<px> (one directive carries an element\'s whole declared geometry: at= places it, width=/height= extend it; all three keys are optional and a pin with none of them declares nothing) (MIGRATIONS 0.1)';
const RETIRED_WAVE='wave has been renamed: use timing (in WaveJSON `signal` is the root object and `wave` is a PROPERTY of one signal — its lane activity string — so `wave` named a member key, not a figure kind; WaveDrom\'s own name for the figure is "Digital Timing Diagram", "timing diagram" is the datasheet/JEDEC term for it, and UML 2.5.1\'s Timing Diagram is the same concept. The rename frees `wave` for the lane) (MIGRATIONS 0.1)';
// `EDGE-GEOMETRY-CONSTRUCTS`: `path` and `routing` are WITHDRAWN from the language.
// These two diagnostics are a NEW SHAPE for this table. Every retirement
// before them named a replacement spelling — `size` named `pin`, `guide` named
// `threshold`, `layer` named `plane`, and even `level`, which was DELETED,
// could say "delete the key" because the key was a modifier on a surviving
// line. These name none, because there is none: the constructs are gone and
// nothing in v0.1 does what they did. RULE 6.2 still binds — the spelling must
// be a line error that names its MIGRATIONS entry, never silently accepted and
// never silently rejected — so what changes is the sentence, not the contract.
// Each message therefore does three things: says WITHDRAWN (not "renamed",
// not "use X"), says what an author should do instead (delete the line and let
// auto layout draw it, with the content-zone means named), and points at where
// the decision is RECORDED so the reasoning is one lookup away.
const WITHDRAWN_WHERE=' The decision and its evidence: MIGRATIONS 0.1, core §9 `EDGE-IDENTITY-AND-GEOMETRY`, decisions/registry.md.';
const RETIRED_PATH='path has been WITHDRAWN from the language (`EDGE-GEOMETRY-CONSTRUCTS`) — removed, not renamed, so there is no replacement spelling. A prior-art study of Visio, draw.io/mxGraph, Graphviz and ELK found author waypoints OUTSIDE the stable intersection: only 2 of the 4 model them, and those 2 disagree on what happens when an endpoint moves. The dock realisation was outside it too — written-order attachment has zero prior art in any surveyed system. Delete the line: the edge draws under auto layout, and `rank`, `flow`, declaration order and `pin` are the content-zone means of shaping it.'+WITHDRAWN_WHERE;
const RETIRED_ROUTING='routing has been WITHDRAWN from the language (`EDGE-GEOMETRY-CONSTRUCTS`) — removed, not renamed, so there is no replacement spelling. Two routing modes and two scopes ARE inside the stable prior-art intersection, so the need is recognised and its shape is known; what is missing is the evidence and the implementation (6 of the 8 in-repo `routing=orthogonal` writings were provable no-ops, and downstream adoption was zero), and the per-edge scope cannot be restored without an edge-identity construct FigDown does not have. Delete the line; the edges draw straight.'+WITHDRAWN_WHERE;
// `TIMING-LANE-ALPHABET`: the timing lane digits `2`-`9` left the closed alphabet.
const RETIRED_LANE_DIGIT='timing lane digits 2-9 have been retired: write "=" for a data cell and name it in data= (WaveDrom defines 2..9 as "value with color N" and "=" as "value (default color 2)" — the same brick with a palette index, while FigDown drew the digit character itself as the box label and consumed no data entry, so the two readings of one lane differed silently) (MIGRATIONS 0.1)';
// 0.1 (§8.4): `edge`, `threshold` and `bundle` have NO interior, so
// `fill=` and `stroke=` named the SAME channel and `stroke=` won silently —
// two keys for one channel, resolved by an undocumented precedence that
// produced a legal, wrong figure whenever both were written (16 lines in
// this repository, 3 of them writing both on one line). Same defect shape as
// the retired `color=`; same cure, a named diagnostic.
const NO_INTERIOR=new Set(['edge','flowline','transition','threshold','bundle']);
const FILL_NO_INTERIOR=k=>k+' has no interior, so fill= and stroke= name the same channel (stroke= won silently) — write stroke= (MIGRATIONS 0.1)';
// `STYLE-KEY-SCOPE`: `style=` left these three directives (it stays live on
// node/group/edge/class/bundle/threshold/band). The generic
// "<directive> does not take style=" would be true but would not say why, and
// on `field` the removal is a CORRECTNESS fix, not a tidy-up — so these three
// get a named diagnostic, the FILL_NO_INTERIOR precedent.
// `ROW-HIGHLIGHT-CELL-FILL-COLLISION`: the row tint and a cell fill are ONE channel. `STYLE-KEY-SCOPE`
// filed both halves of this as an HONEST NEGATIVE and left them open; they
// are closed here the way every other one-channel-two-keys collision in this
// language was closed — a named line error, not a precedence rule. A
// precedence rule is what `STYLE-KEY-SCOPE` had just finished removing from `field`.
const CELL_HL_ON_CELL='highlight is a ROW mark and takes the single-valued row form (cell <row> highlight) — on a cell address it was SILENTLY DISCARDED and never reached the model, while the cell fill drew. A row tint and a cell fill paint the same channel, so writing both for one cell has no honest resolution: tint the row (cell <row> highlight) or paint the cell (cell (<row>,<col>) fill=…/class=…), not both (MIGRATIONS 0.1)';
// 0.5: the ROW form takes no presentation keys. `cell 1
// highlight fill=#f00` parsed, and the keys never reached the model: the row
// drew in the fixed tint and nothing said so. Same defect class as `ROW-HIGHLIGHT-CELL-FILL-COLLISION` (a key
// silently discarded), closed the same way, with a named line error.
const CELL_HL_ROW_OPTS='cell <row> highlight takes no fill=, stroke= or class= — the row tint is fixed, and these keys were SILENTLY DROPPED: they never reached the model and nothing drew them. Tint the row (cell <row> highlight), or paint a cell instead (cell (<row>,<col>) fill=…/class=…) (MIGRATIONS 0.5)';
const CELL_HL_ROW_CONFLICT=(r,c)=>'cell ('+r+','+c+') resolves to a fill on row '+r+', which is highlighted — the cell fill overrides the row tint, so the model says "row '+r+' is highlighted" while the drawing shows only part of the row tinted (`PRESENTATION-AS-MEANING-CARRIER`: presentation may render meaning, never delete it). Drop the row highlight, or move the cell fill to a row that carries none (MIGRATIONS 0.1)';
const NO_ITEM_STYLE=new Set(['field','cell','signal']);
const STYLE_NO_ITEM=k=>k+' does not take style= — '+(k==='field'
  ? 'on a field the dash IS conditional presence (`present=`, spelled `optional` until 0.1), and style=solid erased it while the model still recorded the field as conditionally present (`PRESENTATION-AS-MEANING-CARRIER`: presentation may render meaning, never be its only carrier)'
  : 'a dash on one '+k+' carried no meaning the block does not already carry, and 0 documents outside this repository wrote it')
  // `DESCRIPTION-KEY-SPELLING` corrected the second half of this message. It used to
  // offer `note=` as a place to put knowledge, which was wrong twice over:
  // the key is now spelled `description=`, and NEITHER spelling draws
  // anything beyond a tooltip — sending knowledge there hides it from the
  // human, which is the same defect `STYLE-KEY-SCOPE` exists to close. The two channels
  // that DRAW are the name/label and a `class` meaning (which also earns a
  // legend entry).
  +'. Delete the key; if the distinction is knowledge, write it in the name/label or in a class= meaning — both of which DRAW; description= is documentation prose and produces no ink beyond a tooltip (MIGRATIONS 0.1)';
function splitOpts(toks, laneMode){
  // a repeated option key on one line is a line error, never
  // silent last-wins. `dup` names the first key that appeared twice.
  // `OPTION-POSITION-PARSING`: `posq` carries the quotedness of each POSITIONAL
  // token, index-aligned with `pos`. Before it existed, the two directives
  // that need to know whether their label was quoted (`bundle`, `threshold`)
  // tested `tk.toks[i].q` — the RAW stream — while reading the value from
  // `pos`, the option-stripped one. The indices diverge the moment an
  // option precedes the label (`bundle t1 fill=red "LAG" a--b`), so a legal
  // line was rejected. Option position is free everywhere else; it is free
  // here now too.
  // `LINK-OPERATOR-IN-IDS`: `posT` and `optT` carry the TOKEN behind each value —
  // `OPTION-POSITION-PARSING` built `posq` for positional quotedness; the value layer (comma
  // splitting, id checks, string-typed option values) needs the same
  // information, and it needs it for option VALUES too. `optT[k]` is
  // {t, off}: the token and the offset in `t.v` at which the value starts.
  // `posh`: did the positional contain ANY quoting? `posq`
  // is true only for a WHOLLY quoted token, so `a"b"` and `"c"d` read as
  // bare there; every position that must be bare tests `posh`.
  const pos=[], posq=[], posh=[], posT=[], opts={}, optT={}, unk=[]; let dup=null;
  for(const t of toks){
    // 0.6: the `=` that separates key from value is a BARE `=`. A
    // quoted one is text (`field "C=0":1,b:7`), so the token is positional.
    const m0 = !t.q && /^([A-Za-z_][A-Za-z0-9_-]*)=([\s\S]*)$/.exec(t.v);
    // 0.6: the KEY is bare too (§11 `option-key`). `"fill"=red` and
    // `fill""=red` are positional tokens, not the option `fill=`.
    const m = m0 && t.m[m0[1].length]==='.' && !sliceHasQ(t,0,m0[1].length) ? m0 : null;
    if(m && OPT_KEYS.has(m[1]) && !(laneMode && m[2][0]==='=')){
      if(Object.prototype.hasOwnProperty.call(opts,m[1]) && dup===null) dup=m[1];
      opts[m[1]]=m[2];
      optT[m[1]]={t, off:m[1].length+1};
    }
    else if(m && !laneMode) unk.push(m[1]);
    else { pos.push(t.v); posq.push(!!t.q); posh.push(t.qz.length>0); posT.push(t); }
  }
  return {pos,posq,posh,posT,opts,optT,unk,dup};
}
// The comma form a retired space form should have been written as. Trailing
// commas on the individual tokens are the half-converted spelling (`a, b`),
// so they are dropped before joining — the suggestion must be paste-ready.
const joinListForm=toks=>toks.map(t=>String(t).replace(/,+$/,'')).filter(Boolean).join(',');
// Was the VALUE of option `k` written with quotes anywhere / entirely?
function optHasQ(optT,k){ const e=optT[k]; return !!e && sliceHasQ(e.t,e.off,e.t.v.length); }
function optQ(optT,k){ const e=optT[k]; return !!e && sliceQ(e.t,e.off,e.t.v.length); }
// The elements of a comma list held in option `k`, quote-aware.
function optList(optT,k){ const e=optT[k]; return e?splitList(e.t,e.off):null; }
// An id is a BARE token matching this pattern. The pattern is a whole-token
// anchor: `-` and `_` are ordinary interior characters, so a TRAILING `-` or
// `_` is legal (`node mux_ "MUX"` parses) — a downstream author renamed ids
// on the mistaken belief that it was not, so core §1 now says so explicitly.
const ID_RE=/^[A-Za-z_][A-Za-z0-9_-]*$/;
// `LINK-OPERATOR-IN-IDS`: `--` is the LINK OPERATOR (`edge a -- b`,
// `bundle t1 a--b`), so it must not also be able to occur inside an id.
// While it could, `bundle t1 a-x--b` had two legal readings (`a-x`+`b` and
// `a`+`x--b`) and the greedy member regex silently committed to the first,
// making the second unreachable and undiagnosed — RULE 6.3 says malformed
// input is an error, never a guess. Zero ids in either corpus contain `--`.
const DD_ID='"--" is not allowed inside an id — it is the link operator (edge a -- b, bundle t1 a--b); write a single "-" or "_" (MIGRATIONS 0.1)';
// `QUOTED-IDS`: ONE wording for every id position. It covers both
// halves of the defect it closes — a needlessly quoted legal id
// (`node "a"`, silently accepted before) and a quoted token that is not a
// legal id at all (`node "Router 1"`, which used to report the unhelpful
// `node needs an id`) — because in both cases the author's next move is the
// same: put the text in the label slot and leave the id bare.
// `QUOTING-RULES` — quoting: the TYPE gates eligibility, the DELIMITER
// gates necessity.
//   whitespace-delimited string position -> quotes MANDATORY
//   comma-delimited list element         -> quotes only when the element
//                                           contains whitespace , " ( ) or #
//                                           (redundant quotes stay legal)
//   [ ] edge label                       -> quotes only to enable escapes
// The whitespace row is not a style preference: whitespace is ALSO the
// positional separator, so a bare token cannot grow into a phrase and the
// old failure named the wrong thing (`node a Cache miss` reported
// `unexpected argument "miss"` — a surplus argument, when the defect was a
// missing quote).
// 0.5: a decimal the value grammar accepts can still be too long to
// be a finite double (~309 integer digits), and it then drew `Infinity`
// coordinates, or never finished. There is no magnitude limit (core §15.5);
// the one requirement is that a number IS a number (core §12.5.1).
const notFinite=v=>!isFinite(parseFloat(v));
const NOT_FINITE=v=>'number too large: "'+(v.length>24?v.slice(0,12)+'…" ('+v.length+' characters)':v+'"')+' is not a finite number (core §12.5.1)';
const Q_WHY='whitespace also separates positionals, so a bare token cannot express a phrase (MIGRATIONS 0.1)';
const ID_RULE='ids are bare and match [A-Za-z_][A-Za-z0-9_-]* — text with spaces or punctuation belongs in the label: node <id> "your text"';
// isId: the whole id test, used at every id position in the language.
const isId=v=>typeof v==='string'&&ID_RE.test(v)&&!v.includes('--');
// `CONNECTOR-IDENTITY-KEY`: what `data-edge` carries (core §7). It is the AUTHORED
// id where the connector has one, and the 1-based source line where it does
// not. The two can never be confused: an id must start with a letter or an
// underscore, so no id is a decimal number and no line number is an id.
//
// The change is to the VALUE, not to the attribute: `data-edge` stays the one
// name in the profile's `data-*` enumeration and `gate:safesvg` is untouched.
// What it buys is the thing ADV-20 said the channel could not honestly supply —
// inserting a line at the top of a document changes every source-line
// `data-edge` in it, which is a handle that moves when nothing about the figure
// moved. For a named connector it no longer does; for an anonymous one the
// attribute keeps its old job and its old caveat, and the fallback is stated
// rather than implied.
const edgeRef=e=>(e && e.id!==undefined && e.id!==null) ? e.id : e.line;
// idErr(value, quotedFlag, missingMsg) -> the message for an id position, or
// null when the id is well formed. `missing` fires only when nothing at all
// was written; a written-but-illegal id always gets ID_RULE or DD_ID, never
// "<directive> needs an id".
function idErr(v,quoted,missing){
  if(v===undefined||v===null||v==='') return quoted?ID_RULE:missing;
  if(quoted) return ID_RULE;
  if(ID_RE.test(v)&&v.includes('--')) return DD_ID;
  if(!ID_RE.test(v)) return ID_RULE;
  return null;
}
// `RULE-POSITION-ENUMERATION`: RULE 2.4's OTHER HALF, enforced. The rule reads "where
// the grammar expects an id OR AN ENUM VALUE, the token MUST be bare", and
// until now only the id half existed — 14 of 14 id positions rejected a
// quoted token through `idErr`, and 0 of the enum positions rejected
// anything (`shape="box"`, `style="dashed"`, `flow "right"`,
// `figdown "0.1" block`, `numbering="msb0"`, `cell 1 "highlight"` all
// parsed). A rule enforced at half its positions is worse than no rule.
//
// THE LINE, and it is derivable rather than a list: a position whose value
// is drawn from a CLOSED SET OF SPELLINGS is written BARE. That is exactly
// the id argument (`QUOTED-IDS`) generalised — an id is closed by declaration, an
// enum and a bare keyword flag are closed by the standard — and quoting one
// invites the same false belief, that arbitrary text is admissible there
// (`PRIOR-ART-BORROWING`: two spellings of one meaning feed hallucination).
//
// Its complement is stated in the same breath, because leaving it unstated
// is what made RULE 2.3 and RULE 2.4 disagree at the table `width` position:
// where the value comes from an OPEN VALUE SPACE — a number, a point, a
// percentage, a range — redundant quotes stay INERT and legal. `index=`'s
// inertness is normative and load-bearing there (core §12.7, `INDEX-RANGE-STEP`), and
// 2.3's own reason applies: a generating agent that quotes uniformly must
// not be punished, and a validator that rejects redundant quotes makes the
// write->validate->fix loop oscillate.
//
// TWO WORD-SHAPED SPELLINGS SIT INSIDE OTHERWISE-NUMERIC GRAMMARS and stay
// INERT deliberately — table `width auto,90` and `field "A" *`. They are
// declared exceptions with a stated reason, SYNTAX-STYLE §8.6, not an
// oversight: both are ONE alternative inside a numeric value grammar, so the
// element they sit in is typed by that grammar, and splitting one comma list
// into bare-word and quotable-number elements would be a worse rule than the
// exception.
const ENUM_WHY='quoting a value drawn from a closed set suggests the position accepts arbitrary text, when it accepts only the listed spellings (SYNTAX-STYLE RULE 2.4)';
const ENUM_BARE=shown=>'this position takes a BARE value: write '+shown+' — '+ENUM_WHY;
// class= is multi-valued (comma-separated ids). Returns {ok, ids, err} —
// empty value, empty members, quoted members and illegal id spellings are
// line errors. `els` is the quote-aware element list (`LINK-OPERATOR-IN-IDS` splitList); when
// it is absent the caller only wants the ids back and quoting was already
// checked on the same line.
function parseClassList(v,els){
  if(v===undefined) return {ok:true, ids:undefined};
  if(v==='') return {ok:false, err:'class= must not be empty'};
  const parts=els?els.map(e=>e.v):String(v).split(',');
  if(parts.some(p=>p==='')) return {ok:false, err:'class= must not contain empty members'};
  for(let i=0;i<parts.length;i++){
    const e=idErr(parts[i], els?els[i].h:false, 'bad class id "'+parts[i]+'"');
    if(e) return {ok:false, err:e};
  }
  return {ok:true, ids:parts};
}

// `BITFIELD-REPETITION-CONSTRUCT`: `index=` on a `field` — the repetition construct.
//
// The value is a RANGE, and `..` is the language's ONE range separator
// (SYNTAX-STYLE §4.8; Ada ISO/IEC 8652 `1 .. 10`, Pascal ISO 7185
// `array [1..10]`, X.680 `SIZE(1..4)` — all inclusive). `band` moved off the
// hyphen onto it in the same release (`RANGE-SPELLING`), so the language has one spelling
// and needs no declared exception for a second.
//
// Tri-state, deliberately the same SHAPE as `present=`:
//   key absent      no repetition claim — NOT an assertion of one occurrence
//   index=""        repeats; nothing about the indices is stated
//   index="0..X"    repeats; the last index is opaque prose
//   index=0..7      repeats; the range is DETERMINATE, 8 elements
//
// DETERMINACY IS DECIDED BY PARSING BOTH ENDS AS INTEGERS, NEVER BY QUOTING.
// RULE 2.3 makes redundant quotes inert, so `index="0..7"` is determinate too.
// This is normative (core §12.7, genres/bitfield.md) rather than an accident
// of this function, because a future `index="0..7 step 2"` (`INDEX-RANGE-STEP`) rests on
// it: were quoting made semantic here, that extension would stop being free.
//
// `RULE-POSITION-ENUMERATION`: AND THE SPELLING THAT EXTENSION NEEDS IS NOW RESERVED.
// Inertness alone did not make `step` free. A prose `<last>` accepts ANY
// non-empty text, so `index="0..7 step 2"` was already a LEGAL document
// whose model is `{first:0, last:"7 step 2"}` and whose caption reads
// `[0] … [7 step 2]`. Shipping the step meaning later would therefore change
// what an existing legal document MEANS, and no engine could separate "prose
// that happens to read like a step clause" from "the author meant the
// extension" — the `color=` failure shape, which this project treats as its
// worst (`COLOUR-KEY-STATUS`). An extension is free only when the syntax carrying it is
// RESERVED, not merely unused. So `step` is reserved here exactly as `;` was
// reserved (`SEMICOLON-STATUS`) and for the same reason: a mark or a word that
// a future release will claim must be an error TODAY, while the claim costs
// nothing. `INDEX-RANGE-STEP`'s own measurement — 0 of 9 corpus figures with a stepped
// index — is what makes the price zero.
//
// `<first>` is ALWAYS a literal integer. That is what makes the base
// machine-readable without resolving any name — and 0-based is the canonical
// form, from IP-XACT's `indices`, which "follows C-semantics for indexing".
//
// WHITESPACE AROUND `..` IS NOT SIGNIFICANT (`index="0 .. 7"` is `index=0..7`;
// Ada writes `1 .. 10`). It is reachable only in the QUOTED form, because an
// unquoted option value is one whitespace-free token (§1) — normative in
// core §12.2 and genres/bitfield.md, pinned by golden 420.
//
// Returns {ok, val, err}. `val` is the model shape: an object with `first`
// and `last`, `last` being a NUMBER when the run is determinate and a STRING
// when it is prose. `index=""` yields `{}` — a written value that claims
// repetition and states no index at all.
const IDX_INT=/^\d+$/;
const IDX_SHAPE='index= takes a range written <first>..<last> — one ".." separator, and both ends present: index=0..7, index=53..0 (descending), index="0..Last Entry" when the last index is only named in prose, or index="" to say it repeats without stating any index';
// 0.1: the LARGEST index either end may state. `<first>` and a literal
// `<last>` are read as FigDown numbers, and core §12.5 binds a number to an
// ECMAScript double — so above 2^53-1 the value a reader gets back is NOT the
// value the author wrote (`9007199254740993` reads back as `…992`, and the
// derived count |last-first|+1 is then wrong by the rounding). §12.7 requires
// the model to be recoverable FROM THE SOURCE; a silently rounded index is the
// one thing it must not do, so the bound is a line error rather than a value.
const IDX_MAX=Number.MAX_SAFE_INTEGER;   // 9007199254740991
// `RULE-POSITION-ENUMERATION`: the reserved `step` clause. The TRIGGER is a bare
// lowercase `step` token in the prose `<last>` — whitespace-delimited on both
// sides (or at either end of the prose), matched case-sensitively.
//   CAUGHT:     index="0..7 step 2"   index="0..N step 2"   index="0..end step"
//   NOT CAUGHT: index="0..7 Step 2"   index="0..stepping"   index="0..8 steps"
//               index="0..7 in steps of 2"
// The trigger is deliberately narrow: only the EXACT spelling the extension
// would use can ever be ambiguous with it, and FigDown's vocabulary is
// lowercase everywhere (core §1), so `Step` and `steps` can never become the
// extension's spelling. A wider trigger would reject prose that could never
// collide, which is a cost with no reservation behind it.
const IDX_STEP=/(^|\s)step(\s|$)/;
const IDX_STEP_ERR='"step" is RESERVED inside an index= range and has no meaning in v0.1 — a stepped range (index="0..7 step 2", core §9 `INDEX-RANGE-STEP`) is a v0.2 extension, and the spelling is reserved now so that shipping it cannot change what a document already written means. If the last index really is prose containing this word, spell it differently ("0..7 stepping by 2", "0..7 in steps of 2"); if you meant every other element, v0.1 has no way to say it — write the run you can state and put the rest in description=';
function parseIndexRange(v){
  if(v===undefined) return {ok:true, val:undefined};
  if(v==='') return {ok:true, val:{}};              // repeats, indices unstated
  const s=String(v);
  // 0.1: a dot RUN longer than two is a mistyped separator, not a
  // separator followed by prose. `'0...7'.split('..')` yields ['0','.7'], two
  // parts, so the letter of "one '..' separator" passed it and the third dot
  // was silently absorbed into an opaque last index ".7" — an accepted figure
  // whose model contradicted the source. Checked on the RAW value, before the
  // split, because the split is exactly what loses the evidence.
  if(/\.{3}/.test(s)) return {ok:false, err:IDX_SHAPE};
  const parts=s.split('..');
  if(parts.length!==2) return {ok:false, err:IDX_SHAPE};
  const a=parts[0].trim(), b=parts[1].trim();
  if(a===''||b==='') return {ok:false, err:IDX_SHAPE};
  if(!IDX_INT.test(a))
    return {ok:false, err:'index= needs a LITERAL first index, and "'+a+'" is not one: a FigDown number is a run of DIGITS — no sign, no decimal point, no separators. Only the LAST index may be prose — the first is machine-readable by construction, which is what lets a reader place the run without resolving any name. Write index=<digits>..<last>: index=0..7, or index="0..'+a+'" if the run really starts at 0 and ends where "'+a+'" says'};
  const first=+a;
  if(first>IDX_MAX)
    return {ok:false, err:'index= first index "'+a+'" is above '+IDX_MAX+', the largest integer a FigDown number carries exactly (core §12.5 binds a number to an ECMAScript double) — a reader would get '+first+' back, not what you wrote'};
  if(IDX_INT.test(b)){
    const last=+b;
    if(last>IDX_MAX)
      return {ok:false, err:'index= last index "'+b+'" is above '+IDX_MAX+', the largest integer a FigDown number carries exactly (core §12.5 binds a number to an ECMAScript double) — a reader would get '+last+' back, not what you wrote, and the element count with it'};
    if(first===last)
      return {ok:false, err:'index='+a+'..'+b+' is a range of ONE element, which is not repetition — drop index= (an absent key claims nothing), or write the range the run really covers'};
    return {ok:true, val:{first,last}};
  }
  // `RULE-POSITION-ENUMERATION`: the prose `<last>` is where the reserved `step` clause would land,
  // and where it is therefore an error. Checked AFTER the integer branch, so
  // a determinate range never pays for it.
  if(IDX_STEP.test(b)) return {ok:false, err:IDX_STEP_ERR};
  return {ok:true, val:{first,last:b}};
}

// `GENRE-KEYWORD-ALLOWLIST`: per-header-genre top-level keyword allowlist.
// `UNIVERSAL-CORE-KEYWORDS` core is in every set (fixity, not ubiquity). Scene genres keep
// experimental scene/layout keywords (B2) but they are not the "main
// standard" taught to agents. Pure bitfield/table/timing reject scene.
//
// `LAYOUT-ZONE-NAMESPACE`: the universal core is THREE — the document's structure,
// readable before the genre is known. `layout` stays here because it is the
// zone OPENER, a structural marker, not a directive inside the zone. The
// zone's own members are a SEPARATE namespace (`LAYOUT-ZONE-NAMESPACE`).
// `EDGE-GEOMETRY-CONSTRUCTS`: that namespace now holds `pin` and NOTHING ELSE.
// `path` and `routing` were its two experimental members and both were
// withdrawn, so `LAYOUT_EXP_KW` is gone rather than empty — an empty list
// would imply the slot is waiting to be refilled, and the two SPELLINGS are
// released back to the language (core §9 `EDGE-GEOMETRY-CONSTRUCTS` closes on that fact).
const CORE_KW=['figdown','title','layout'];
const LAYOUT_KW=['pin'];                       // `LAYOUT-ZONE-NAMESPACE`, NORMATIVE — the whole namespace
const GENRE_FREE_KW=CORE_KW.concat(LAYOUT_KW);
// `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`: the NODE and CONNECTOR spellings are per genre, so
// they are NOT in the shared list — every scene genre concats its own two.
//
// `SUBJECT-VOCABULARY-SCOPE`: SUBJECT VOCABULARY IS PER GENRE, AND THERE IS NO SHARED
// LIST OF IT. `SCENE_KW_TOP` and `SCENE_EXP_KW` are gone. They held the words
// that say what a figure is OF — `group`, `external`, `threshold`, `band`,
// `bundle`, `plane` — in one array concatenated into four genres, which is
// the same defect core §3's "scene keywords" sentence recorded: an
// INTERSECTION written down as if it were a namespace. Under `GENRE-VOCABULARY-OBLIGATION` a genre owns
// its words, so each scene genre now names its own subject vocabulary in its
// own array below. Two arrays agreeing is TWO DECLARATIONS that agree today,
// never one declaration inherited, and either may be withdrawn, renamed or
// constrained without touching the other.
//
// What stays shared, and why that is not a contradiction:
//  - `class` is STYLING declaration and `flow`/`rank` are LAYOUT INTENT.
//    None of the three describes a referent, so no genre's domain holds a
//    competing meaning for them and no genre can independently earn or lose
//    one. They are nearer `LAYOUT-ZONE-NAMESPACE`'s genre-independent layout namespace than `GENRE-VOCABULARY-OBLIGATION`.
//  - `bitfield`/`table`/`timing`/`chart` are `GENRE-COMPOSITION` REGION OPENERS: composition,
//    not subject vocabulary. The region's own namespace is the nested
//    genre's.
const SCENE_STYLE_KW=['class','flow','rank'];
const SCENE_REGION_KW=['bitfield','table','timing','chart'];
const SCENE_HOST_KW=GENRE_FREE_KW.concat(SCENE_STYLE_KW, SCENE_REGION_KW);
// --- Each scene genre's OWN subject vocabulary. One array per genre. ---
// `block` (NORMATIVE): `group` and `external` are normative; `threshold` and
// `band` are EXPERIMENTAL and are the `GENRE-EARNING-THRESHOLD` INTERIM scalar-marker pair, held here
// deliberately unfrozen so the future scalar-marker genre can name them once
// WITH a scale. They are not renamed now — a rename would hand that genre a
// retired word.
const BLOCK_SUBJECT_KW=['group','external','threshold','band'];
// `topology` (EXPERIMENTAL): `bundle` is the one construct whose domain
// reading and drawn reading are the same reading — a LAG (IEEE 802.1AX), an
// ECMP set, an EVPN Ethernet Segment. `group`/`external` keep their block
// spellings because every networking synonym is more taken (`zone` DNS and
// firewall, `cluster` RFC 4456, `domain` RFC 7926, `area` OSPF, `site` EVPN)
// and their collisions are SOFT — the picture contradicts the wrong reading.
const TOPOLOGY_SUBJECT_KW=['group','external','bundle'];
// `flowchart` (EXPERIMENTAL): `external` only — the off-page terminus, ISO
// 5807 §9.4.2 *Terminator* being ISO's word for the concept and already this
// genre's live keyword, so the spelling stays. `group` had one occurrence in
// the whole tree and it was this genre's own reference figure.
const FLOWCHART_SUBJECT_KW=['external'];
// `statechart` (EXPERIMENTAL): NONE, and the empty array is the declaration.
// Three authored statechart figures, all transcribed from RFCs, reach for
// none of the six; `external` is additionally UML 2.5.1 §14's own
// `TransitionKind` literal and is reserved for it (`RESERVED-SPELLINGS`).
const STATECHART_SUBJECT_KW=[];
// `sequence` (EXPERIMENTAL, 0.4, `SEQUENCE-GENRE-VOCABULARY`): THREE, and the array is
// this genre's whole declaration of what a sequence figure is OF. `state` and
// `fragment` and `operand` describe referents UML clause 17 defines —
// `StateInvariant` (§17.12.25), `CombinedFragment` (§17.12.3) and
// `InteractionOperand` (§17.12.14) — so they are subject vocabulary in exactly
// `SUBJECT-VOCABULARY-SCOPE`'s sense, while `lifeline` and `message` are this genre's NODE and
// CONNECTOR spellings and live in `GENRE_NODE_KW`/`GENRE_CONNECTOR_KW` with
// the other genres' (`GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`). None of the six words the four scene genres
// declare is here: `group` is REFUSED (`SEQUENCE-PARTICIPANT-GROUPING`, below), `external` `threshold`
// `band` `bundle` have no measured need and no clause-17 referent, and
// `flow`/`rank` are refused as a CONSEQUENCE of the genre's two axes being
// declaration-ordered (draft §7) — they are simply absent from `GENRE_KW`.
// `state` is SHARED with `statechart` as a spelling and is a SEPARATE
// declaration with a different grammar: there slot 1 declares an id, here it
// REFERENCES a lifeline (draft §29 Q5). Two genres agreeing on a spelling is
// two declarations that agree, never one inherited — which is the whole of
// `SUBJECT-VOCABULARY-SCOPE`, and is why this genre's `state` also takes its own option row
// (GENRE_DIRECTIVE_OPTS).
const SEQUENCE_SUBJECT_KW=['state','fragment','operand'];
// `FLOWCHART-ROLE-KEYWORDS`: the flowchart ROLE vocabulary — the FIRST exercise of
// `GENRE-NAMESPACE` `GENRE-VOCABULARY-OBLIGATION` ("a genre owns its words"). These three are legal ONLY under
// `figdown 0.1 flowchart`; `GENRE-NAMESPACE`'s allowlist is what makes `decision x` a line
// error under `block` with no extra code. Names taken whole from ISO 5807
// §9.2.1/§9.2.2.4/§9.4.2, whose own definitions are of the REFERENT ("this
// symbol represents any kind of processing function"), never of the drawn
// form — which is why `SHAPE-ENUM-VOCABULARY` is satisfied by borrowing them (`FLOWCHART-ROLE-SOURCE`).
const FLOWCHART_ROLE_KW=['process','decision','terminator'];
// Geometry DERIVED from role (`SHAPE-ENUM-VOCABULARY`'s own mapping, requirements-notes `SHAPE-ENUM-VOCABULARY`:
// "decision→diamond, terminator→rounded"). The role is the model; this is
// only its default drawing, and `shape=` on the same line overrides the
// drawing without touching the role (§12.7).
const ROLE_SHAPE={process:'box',decision:'diamond',terminator:'rounded'};
protoless(ROLE_SHAPE);
// Geometry DERIVED from the NODE DIRECTIVE ITSELF, for a genre whose node has
// exactly one kind and therefore no role to map (backlog 52).
// `statechart`'s own §Defaults rules "do not encode state-ness in a shape (`SHAPE-ENUM-VOCABULARY`)
// — the genre already says it", and until now the engine contradicted it: a
// `state` fell through to `box`, so every author who obeyed the rule got
// right-angle rectangles that read as ISO 5807 process boxes, and four of the
// six shipped statechart figures wrote `shape=rounded` on EVERY state line to
// get out of it — twenty-one hand-keyed presentation keys restating one genre
// fact. The derivation is the same move `flowchart` already makes through
// ROLE_SHAPE, one level up: there the ROLE picks the drawing, here the
// DIRECTIVE does, because `state` is the whole model (`GENRE-NODE-SPELLING` — no role is
// recorded and none is missing). `SHAPE-ENUM-VOCABULARY` is satisfied for the same reason it is
// satisfied for `decision`: the SOURCE says what the thing is, and the shape
// is only how that thing happens to be drawn. `shape=` on the same line stays
// legal and still overrides the DRAWING ONLY (§12.7), exactly as on a
// `decision` — a `state x "S" shape=box` is still a state in the model.
const KW_SHAPE={state:'rounded'};
protoless(KW_SHAPE);

// `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`: PER-GENRE NODE AND CONNECTOR SPELLINGS.
// Each scene genre takes the word its own domain uses for the line between
// two things, and for the thing itself. The criterion is THE TERM THE DOMAIN
// ACTUALLY USES, not the standard's exact orthography (see the vocabulary
// rows: `flowline` carries the same ISO-clause verification debt
// `terminator` does, recorded rather than claimed away).
//
//   block / topology  node   edge        (DOT, unchanged)
//   flowchart         node   flowline    (ISO 5807)
//   statechart        state  transition  (OMG UML 2.5.1 §14)
//
// The ASYMMETRY is deliberate and is the whole of `GENRE-CONNECTOR-SPELLING` vs `GENRE-NODE-SPELLING`: `node`
// STAYS in `flowchart`, because there a stage can have a role THE SOURCE
// DOES NOT STATE, and `node` is the only spelling for that — forcing
// `process` would make the transcriber assert what the source never said.
// `statechart` has exactly ONE kind of node, so nothing can be left unstated
// and `state` loses nothing. `BARE-NODE-MEANING` CORRECTS the reason this
// comment used to give ("ISO has ~ten symbol kinds and we carry three"): a
// symbol this genre cannot spell is a COVERAGE GAP in FigDown, not a state
// of the figure, and `node` is not its spelling — see
// the project’s working record for the coverage ledger.
//   sequence          lifeline  message     (OMG UML 2.5.1 §17)
const GENRE_NODE_KW={block:'node',topology:'node',flowchart:'node',statechart:'state',sequence:'lifeline'};
protoless(GENRE_NODE_KW);
const GENRE_CONNECTOR_KW={block:'edge',topology:'edge',flowchart:'flowline',statechart:'transition',sequence:'message'};
protoless(GENRE_CONNECTOR_KW);
const NODE_SPELLINGS=new Set(['node','state','lifeline']);
const CONNECTOR_SPELLINGS=new Set(['edge','flowline','transition','message']);
// `SEQUENCE-GENRE-VOCABULARY`: WHERE EACH GENRE'S NODE ROWS LIVE IN THE PARSED DOC.
// `GENRE_NODE_KW` above says what the WORD is; this says which `doc`
// collection the parser puts that word's rows in. The two are separate facts
// and only one of them is `nodes`: `statechart` renames the word and keeps the
// collection (a `state` is a scene node), while `sequence` renames BOTH — a
// `lifeline` is not a scene node and lands in `doc.lifelines`. Any GUI test of
// the form "is this id a thing this genre declares" has to ask through here.
// Hand-writing `doc.nodes` is the defect it closes: the Fill/Delete/Raise/
// Lower enablement asked `lastDoc.nodes` and so was permanently false under
// `sequence`, greying out four buttons whose edits (`SEQUENCE-GENRE-VOCABULARY`) already worked.
const GENRE_NODE_COLL={block:'nodes',topology:'nodes',flowchart:'nodes',
                       statechart:'nodes',sequence:'lifelines'};
protoless(GENRE_NODE_COLL);
const docNodes=(doc)=>(doc&&doc[GENRE_NODE_COLL[doc.genre]||'nodes'])||[];
// `SEQUENCE-GENRE-VOCABULARY`: the four `sequence` directives that have their own
// parser (`message` rides the connector scanner). The set is what dispatches
// to `parseSeqDirective`, and it is scoped by `doc.genre` at the call site so
// `state` still reaches `statechart`'s node parser under `statechart`.
const SEQ_KW=new Set(['lifeline','state','fragment','operand']);
// UML 2.5.1 `InteractionOperatorKind` (§17.12.15.3), taken WHOLE — twelve
// values, every one the standard's own single lowercase spelling, so RULE 4.2
// admits the abbreviations `alt` `opt` `par` `neg` `seq` unchanged. The clause
// number matters: §17.6.2 was cited for this enum in an earlier draft and is
// registered FALSE in spec/standards-claims.tsv (S024). FigDown makes the key
// MANDATORY where UML gives the attribute a default of `seq`
// (`interactionOperator : InteractionOperatorKind [1..1] = seq`, §17.12.3.5) —
// a DECLARED divergence: a default would let a fragment assert nothing while
// looking like it asserts something, which is the `numbering=` precedent.
const SEQ_OPERATORS_FRAG=['alt','opt','loop','par','strict','seq','critical',
                          'neg','assert','ignore','consider','break'];
const SEQ_FRAG_CLAUSE='UML 2.5.1 §17.12.15.3';
// Draft §8.2/§15.4: every UML Message has a sendEvent AND a receiveEvent, so
// a direction-less message is not a thing this domain has. `--` is a LINE
// ERROR under `sequence` and legal in every other genre — the operator set is
// per genre for the same reason the keywords are.
const SEQ_OPERATORS=new Set(['->','<-','<->']);
// Every connector spelling in the language reaches the dedicated scanner —
// the WRONG one for the genre must get the named diagnostic, not
// `unrecognized line` (`GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`), so the dispatch is over the whole set.
const CONN_LINE_RE=new RegExp('^('+[...CONNECTOR_SPELLINGS].join('|')+')(\\s|$)');
// `KEYWORD-RENAME-SCOPE`: the flowchart rename is GATED BY THE DECLARED LANGUAGE
// VERSION, because `GENRE-CONNECTOR-SPELLING` applied it to `figdown 0.1` and that BROKE documents
// legal at v0.1.8 — `figdown 0.1 flowchart` + `edge` stopped parsing, with
// nothing recording the break as a decision. Under core §13.0 only X removes,
// so 0.1 keeps its spelling:
//
//   figdown 0.1 flowchart   `edge` legal, `flowline` is a VERSION error
//   figdown 0.2 flowchart   `flowline` legal, `edge` is the WRONG_WORD error
//
// Two spellings inside ONE version is what the no-alias rule (`IDENTITY-ASSERTION`)
// forbids; two spellings across VERSIONS is ordinary language evolution, and
// each version accepts exactly one. `statechart` needs no gate of its own —
// the GENRE requires 0.2 (GENRES_BY_VERSION), so `state`/`transition` cannot
// be reached from a 0.1 document at all. `sequence` inherits that argument
// unchanged: its genre token requires `figdown 0.4`, so
// `lifeline`/`message` are unreachable from any earlier document and there is
// no earlier spelling for them to have replaced. A `CONNECTOR_MIN_VERSION`
// row for `message` would therefore gate nothing and would make the engine
// claim a rename that never happened.
const GENRE_CONNECTOR_KW_AT={
  '0.1':{block:'edge',topology:'edge',flowchart:'edge'},
  '0.2':GENRE_CONNECTOR_KW
};
protoless(GENRE_CONNECTOR_KW_AT);
const connectorKwAt=(genre,ver)=>
  ((GENRE_CONNECTOR_KW_AT[ver]||GENRE_CONNECTOR_KW)[genre])||undefined;
// The version a connector spelling FIRST becomes legal in, so the diagnostic
// can name it the way the genre gate already names `figdown 0.2`.
const CONNECTOR_MIN_VERSION={flowline:'0.2',transition:'0.2'};
protoless(CONNECTOR_MIN_VERSION);
const WRONG_VERSION_WORD=(surf,want,genre,need,have)=>
  '"'+surf+'" requires figdown '+need+' (this document declares '+have+'): '+
  'under figdown '+have+' genre '+genre+' spells this "'+want+'". The rename is '+
  'gated by the language version — a figdown '+have+' document keeps the spelling it '+
  'was written with (core §13.0: only a MAJOR version removes) — so raise the header '+
  'to figdown '+need+' or write "'+want+'" (MIGRATIONS 0.2)';
// Why each genre's word is its word — quoted in the diagnostic, because
// "not allowed in genre X" tells an author nothing about what to write.
const WORD_WHY={
  edge:'a block or topology figure is a graph, and `edge` is the graph word (DOT)',
  flowline:'the connecting line in a flowchart is a FLOWLINE — the term the flowchart domain commonly uses for the symbol ISO 5807 §9.3.1 names "Line"',
  transition:'the connecting line in a statechart is a TRANSITION — the term UML 2.5.1 §14 uses for it',
  node:'this genre has more kinds of thing than it has words for, so `node` is the general one',
  state:'a statechart has exactly ONE kind of node and it is a STATE (UML 2.5.1 §14)',
  // `SEQUENCE-GENRE-VOCABULARY`: both are WHOLE borrows from the genre's source
  // standard, verified against the clause text rather than against a
  // secondary description (spec/standards-claims.tsv).
  lifeline:'a sequence figure has exactly ONE kind of participant column and it is a LIFELINE — the term UML 2.5.1 §17.3.3.1 defines and §17.3.4.1 draws',
  message:'the line between two participants in a sequence figure is a MESSAGE — the term UML 2.5.1 §17.4.4.1 uses for its notation'
};
protoless(WORD_WHY);
// The named diagnostic `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING` owe: it says WHICH word this genre uses and
// WHY, and it names the migration, because every connector line in a
// reclassified document has to be rewritten (the cost `GENRE-CONNECTOR-SPELLING` accepted).
const WRONG_WORD=(surf,want,genre)=>
  '"'+surf+'" is not the word genre '+genre+' uses for this — write "'+want+'": '+WORD_WHY[want]+
  '. Each genre takes the term its own domain uses (block/topology `node` `edge`, flowchart `node` `flowline`, statechart `state` `transition`, sequence `lifeline` `message`) — run tools/migrate-figdown.js to rewrite it (MIGRATIONS 0.2)';
// `LANGUAGE-EXTENSION-POLICY`/`RESERVED-PREFIX-ENFORCEMENT` (2026-08-23): the `x-` prefix is RESERVED against FigDown's own
// vocabulary and is NOT an extension namespace. Until this entry it was the
// one reservation core §10 wrote down by name and NOTHING enforced: `x-note`
// earned `"x-note" is not allowed in genre block` — the same words a typo
// gets — while `page`, `;` and `step` each got a diagnostic naming their
// reservation. `SEMICOLON-STATUS`'s own title says a reservation that is not enforced is not
// a reservation, so this is what makes `x-` one.
//
// The message says three things, and the THIRD is the whole value: `LANGUAGE-EXTENSION-POLICY`
// RETIRED the promise of a future extension mechanism, so an author who reads
// core §10's pre-0.5 wording is being told the opposite of the rule. It must
// say the prefix will not open, not merely that it is taken.
//
// IT MUST NOT REACH IDENTIFIERS. The reservation is about the language's own
// vocabulary; an id is the author's. `node x-foo "A"` and `class x-bar
// "meaning"` parsed and rendered before this entry and still do, which is why
// both call sites below are in KEYWORD position and OPTION-KEY position and
// nowhere else.
const X_RESERVED_WHY =
  ': the "x-" prefix is reserved against FigDown\'s OWN vocabulary — no standard '+
  'keyword or option key may begin "x-" — and it is NOT an extension namespace. '+
  'The language is CLOSED, so this does not become legal by waiting (core §10, `LANGUAGE-EXTENSION-POLICY`). '+
  'Record the fact in a publication manifest instead, spelled x-<owner>-<key> '+
  '(spec/figdown-manifest.md §2.1); propose the construct through .github/CONTRIBUTING.md §2; '+
  'or fork with your own header token. Identifiers are untouched: node x-foo "A" and '+
  'class x-bar "meaning" both parse';
const X_RESERVED_KW  = kw => '"'+kw+'" is RESERVED, not an extension keyword'+X_RESERVED_WHY;
const X_RESERVED_OPT = k  => 'option "'+k+'=" is RESERVED, not an extension option key'+X_RESERVED_WHY;
const isXReserved = s => typeof s==='string' && s.slice(0,2)==='x-';
// `SCENE-KEYWORD-MEMBERSHIP`: a word WITHDRAWN FROM ONE GENRE is not an unknown word,
// and `"threshold" is not allowed in genre topology` would send an author
// looking for a typo. Each cell below was legal until 0.3 and states
// WHY that genre no longer declares it — the ruling's own ground, per cell,
// because the grounds differ and a single sentence could not carry them.
// Every one of these withdrawals was FREE: `topology`, `flowchart` and
// `statechart` are EXPERIMENTAL genres outside the compatibility promise, and
// in `block` the two withdrawn words were EXPERIMENTAL keywords (`EDGE-GEOMETRY-CONSTRUCTS` precedent:
// experimental withdrawal, no gate, no rewrite owed).
const WITHDREW_AT=' (withdrawn, `SCENE-KEYWORD-MEMBERSHIP`; MIGRATIONS 0.3)';
const GENRE_WITHDRAWN={
  block:{
    bundle:'`bundle` is now declared by `topology` only. It had ZERO authored uses under `block` — every authored link bundle in the corpus is a topology document — and the construct is defined by a REFERENT that only that genre has: a LAG (IEEE 802.1AX), an ECMP set, an EVPN Ethernet Segment. Under `block` it was a ring around parallel edges with nothing to name.'
  },
  topology:{
    threshold:'`threshold` is now declared by `block` only. It had ZERO occurrences under `topology` in the whole corpus, and in this genre\'s domain a threshold is a QUEUE DEPTH WITH A NUMERIC VALUE (RFC 2309 minth/maxth, RFC 7567) — while FigDown\'s takes no value= and its offset= is a fraction of the target\'s rendered extent, not a quantity. Author the figure as `block`, where the `GENRE-EARNING-THRESHOLD` scalar-marker evidence lives.',
    band:'`band` is now declared by `block` only. Its two occurrences under `topology` were both conformance fixtures, never a figure anyone needed, and in this genre a BAND is a frequency band — radio, wireless, microwave, optical transport — which is exactly the kind of figure a topology document draws. Author the figure as `block`.'
  },
  flowchart:{
    group:'`flowchart` no longer declares `group`. Its one occurrence in the corpus was this genre\'s own reference figure, which exists to demonstrate every form of every keyword — so citing it as evidence of need is circular. There were no authored uses.',
    threshold:'`flowchart` no longer declares `threshold`. Zero occurrences, and the construct does not apply: a threshold is a labelled reference value drawn at a percentage of the target\'s RENDERED EXTENT, and a process box\'s extent is an artifact of its label length, so the line asserts nothing a reader can read.',
    band:'`flowchart` no longer declares `band`. Zero occurrences, and a band is a RANGE over that same meaningless extent.',
    bundle:'`flowchart` no longer declares `bundle`. Zero occurrences, and parallel flowlines between the same two stages are different CONDITIONS; drawing a ring round them hides what the figure is for.'
  },
  statechart:{
    group:'`statechart` declares NO subject vocabulary at all. UML\'s grouping construct is the COMPOSITE STATE and its REGIONS, and under the single-source-vocabulary rule a statechart that needed grouping should take UML 2.5.1 §14\'s word for it — declared in this genre\'s own document — rather than inherit another genre\'s.',
    external:'`statechart` declares NO subject vocabulary at all, and `external` is additionally RESERVED here: UML 2.5.1 §14 defines TransitionKind as `external | internal | local`, so in this genre\'s own source standard "external" already names A TRANSITION THAT EXITS AND RE-ENTERS ITS SOURCE STATE. FigDown\'s `external` means an endpoint outside the figure that is never drawn — same word, same genre, same standard, unrelated meanings.',
    threshold:'`statechart` declares NO subject vocabulary at all. A state has no extent that means anything — its box is sized by its label — so a reference value drawn 60% down it asserts nothing.',
    band:'`statechart` declares NO subject vocabulary at all, and a band is a range over that same meaningless extent.',
    bundle:'`statechart` declares NO subject vocabulary at all, and here `bundle` is an ANTI-FEATURE: two transitions between the same pair of states are two different TRIGGERS, and the trigger is the whole content of the arc. Bundling them draws away exactly what the figure is for.'
  }
};
protoless(GENRE_WITHDRAWN);
const WITHDRAWN_FROM_GENRE=(kw,genre)=>
  '"'+kw+'" is not allowed in genre '+genre+' — it was WITHDRAWN from this genre, not misspelled: '+
  GENRE_WITHDRAWN[genre][kw]+
  ' Subject vocabulary is per genre (core §1, `GENRE-VOCABULARY-OBLIGATION`): a spelling accepted by several genres is several '+
  'independent declarations, and this genre\'s was withdrawn without touching any other\'s.'+WITHDREW_AT+LEGACY_STILL;
// `SEQUENCE-TIME-GAP`/`SEQUENCE-PARTICIPANT-GROUPING`: THE OTHER HALF OF `SCENE-KEYWORD-MEMBERSHIP` — a spelling a genre REFUSED
// AT BIRTH. It is a SEPARATE table from `GENRE_WITHDRAWN` and not a sixth row
// of it, because the two state different facts and only one of them is a
// migration: a WITHDRAWAL took a word away from documents that legally used
// it (so the message names the release and the rewrite tool), while a REFUSAL
// means the genre never declared the word and no document can have been
// written against it. Folding them would make the engine tell a `sequence`
// author "it was WITHDRAWN from this genre" about a keyword this genre has
// never had, and would date every refusal to a migration that did not happen.
// What the two SHARE is the thing `SCENE-KEYWORD-MEMBERSHIP` was for: the author gets the GROUND,
// and what to write instead, rather than a spellcheck.
//
// The refusal is FREE in the `EDGE-GEOMETRY-CONSTRUCTS` sense — `sequence` is EXPERIMENTAL and this
// is the release that gives it a vocabulary at all, so no document loses a
// line. Each cell states its own ruling's ground, because the grounds differ.
const REFUSED_IN={
  sequence:{
    gap:'`sequence` does not declare `gap`, and the refusal is about the AXIS, not the spelling (`SEQUENCE-TIME-GAP`). UML 2.5.1 §17.3.3.1 makes the vertical axis NON-PROPORTIONAL — "The distance between two events on a time-line does not represent any literal measurement of time, only that non-zero time has passed" — so non-zero time has ALREADY passed between every adjacent pair of events in every sequence figure, by the source\'s own semantics. A `gap` line would therefore state a fact the reading rule gives everywhere, and what the author actually wants — draw more vertical space here — is a RENDERING request, which `PRESENTATION-AS-MEANING-CARRIER` keeps off the language\'s side of the line. `timing`\'s `gap` is a different construct: there the horizontal axis IS a tick count, so a break in it removes ticks that would otherwise be asserted. WRITE INSTEAD: put the elapsed time in the following message\'s label — `message c -> s "DHCPREQUEST (T1, 0.5x lease)"` — or in its `description=`. Reopens if this genre ever lands a construct that makes vertical position denote a quantity, because a discontinuity then has something to interrupt.',
    group:'`sequence` does not declare `group` (`SEQUENCE-PARTICIPANT-GROUPING`), on three grounds. ZERO measured need: the row was admitted as Mermaid `box` parity and the genre was then re-scoped to real-figure coverage without the row being re-tested. NOTHING TO BORROW: UML clause 17 has no lifeline-grouping construct — `PartDecomposition` (§17.7.3.2) decomposes ONE lifeline into a sub-interaction, and gates and the frame bound an interaction rather than a subset of its lifelines. And the GEOMETRY IS ALREADY TAKEN: `band` = membership is locked into the scene genres (the band contains every member and nothing else, core §2.6), while a `group` here would span min..max COLUMNS with no contiguity rule, so a band over two non-adjacent lifelines silently encloses a third that is not a member — one word carrying two different geometric promises, which `GENRE-VOCABULARY-OBLIGATION` forbids opening without evidence. WRITE INSTEAD: `class` naming what the participants have in common, plus `class=` on each `lifeline` — it earns a legend entry and asserts membership without asserting adjacency. Reopens on a count of real figures whose lifelines are drawn in labelled bands, and the re-proposal owes a contiguity check either way.'
  }
};
protoless(REFUSED_IN);
const REFUSED_AT=' (refused; MIGRATIONS 0.4)';
const REFUSED_IN_GENRE=(kw,genre)=>
  '"'+kw+'" is not allowed in genre '+genre+' — this genre REFUSED it, it is not a typo and not a withdrawal: '+
  REFUSED_IN[genre][kw]+
  ' Subject vocabulary is per genre (core §1, `GENRE-VOCABULARY-OBLIGATION`), so a spelling another genre declares is that genre\'s '+
  'declaration and never this one\'s.'+REFUSED_AT;
// `MEMBERSHIP-KEY-ACCEPTANCE`: THE OPTION-KEY HALF OF `SCENE-KEYWORD-MEMBERSHIP`. A per-genre withdrawal can
// strand an option KEY as easily as it strands a keyword: `in=` states
// membership and its ONLY value domain is the id of a containing `group`, so
// once `SCENE-KEYWORD-MEMBERSHIP` stopped `flowchart` and `statechart` from declaring a `group` the
// key stayed accepted with nothing it could name. The measured symptom was
// `process a "A" in=g` answering `unknown group "g"` with NO spelling that
// succeeds — a dangling reference every author reaches by writing the key at
// all. The other acceptors of `in=` in the language are `threshold` and
// `band`, whose domain `MARKER-TARGET-KINDS` widened to REGION ids; neither is a keyword of
// either genre since `SCENE-KEYWORD-MEMBERSHIP`, and the widening never reached `node`, so a
// `flowchart` document that declares `table q` still answers `unknown group
// "q"` for `node a "A" in=q`. Nothing in either genre was left un-stranded,
// which is why the withdrawal is by KEY here and not directive by directive.
//
// The grounds differ per genre and are stated per cell, as `SCENE-KEYWORD-MEMBERSHIP`'s are:
// `flowchart`'s is that every value is a dead end, `statechart`'s is that the
// spelling is RESERVED for a different domain. Both genres are EXPERIMENTAL,
// so both withdrawals are free — the `EDGE-GEOMETRY-CONSTRUCTS` precedent, no gate and no rewrite
// owed — which is also what makes re-adding `in=` to `statechart` later with
// a `state`-id domain cost nothing.
const WITHDREW_OPT_AT=' (withdrawn, `MEMBERSHIP-KEY-ACCEPTANCE`; MIGRATIONS 0.3)';
const GENRE_WITHDRAWN_OPT={
  flowchart:{
    in:'`flowchart` no longer accepts `in=`. Its only value domain was the id of a containing `group`, and this genre has not declared `group` (`SCENE-KEYWORD-MEMBERSHIP`) — so EVERY value was a dead end: `in=x` answered `unknown group "x"` and no spelling succeeded. An unknown-option error that names the reason beats a dangling reference no author can satisfy. What expresses membership TODAY is `class=`: declare `class ingress "Ingress phase"` and write `class=ingress` on each stage — it earns a legend entry and applies to every member at once. Containment in a flowchart is an OPEN question and the construct the need is waiting on is a swimlane, not a box (spec/genres/experimental/flowchart.md, What is excluded).'
  },
  statechart:{
    in:'`statechart` no longer accepts `in=`, and the spelling is RESERVED rather than merely dropped. This genre declares NO subject vocabulary (`SUBJECT-VOCABULARY-SCOPE`), so the `group` id that was `in=`\'s only value domain cannot exist here and every value was a dead end. The reason for withdrawing rather than leaving it is the RESERVATION: `in=`\'s future domain in this genre is a STATE id — UML 2.5.1 §14.2.3.4 composite states would arrive as nesting on `state`, through this exact key — so a live key with a group-id domain taught the WRONG model using the very spelling reserved for the right one. Delete the key: a category shared by several states is a `class=` meaning. `in=` is expected back with a state-id domain when composite-state nesting is earned (`MEMBERSHIP-KEY-ACCEPTANCE`).'
  }
};
protoless(GENRE_WITHDRAWN_OPT);
const WITHDRAWN_OPT_FROM_GENRE=(key,genre)=>
  key+'= is not allowed in genre '+genre+' — it was WITHDRAWN from this genre, not misspelled: '+
  GENRE_WITHDRAWN_OPT[genre][key]+
  ' An option key is per genre for the same reason a keyword is (core §1, `GENRE-VOCABULARY-OBLIGATION`): the key is accepted '+
  'by the directive AND by the genre, and this genre\'s acceptance was withdrawn without touching any other\'s.'+
  WITHDREW_OPT_AT+LEGACY_STILL;
// `UNDELIVERED-MESSAGE-MARKING`: the OPTION-KEY half of the refusal table, and the one
// place in this engine where a diagnostic fires for a key that is NOT in
// `OPT_KEYS`. That is deliberate and is the ruling's headline: `lost=` was
// proposed and REFUSED, so registering the spelling to get a named message
// would put the key in the language's closed option registry — the exact
// thing the ruling declines — and a reader counting `OPT_KEYS` would find a
// key no directive accepts. So the refusal rides the UNKNOWN-OPTION path
// instead: `badOpts` and the connector scanner both consult this table before
// they say `unknown option`, which costs one lookup and adds no surface.
const REFUSED_OPT_IN={
  sequence:{
    lost:'`sequence` does not accept `lost=`; it was proposed and REFUSED (`UNDELIVERED-MESSAGE-MARKING`), and NO option key was added to the language for this genre. The model it wanted is not UML\'s: UML 2.5.1 §17.4.3.1\'s lost Message is one whose "destination ... is outside the scope of the description" — the recipient is NOT MODELLED — while the proposed key meant the recipient is modelled, named and drawn AND DELIVERY FAILED, which is ITU-T Z.120 §4.3\'s model ("a message is sent but not consumed") under UML\'s spelling. Carrying one standard\'s word with another standard\'s meaning is the cross-source mix RULE 4.1 calls a last resort, and it was undeclared. WRITE INSTEAD: declare the meaning once and reference it — `class dropped "Sent, never delivered"` then `message c -> s "DHCPREQUEST" class=dropped description="renewal unicast never reaches the issuing server"`. The class carries the fact and earns a legend entry; `description=` carries the per-message reason. The NEED stays on the record: reopens on a measured rate of readers taking a dropped message for a delivered one, at 22%, and any re-proposal must be grounded on Z.120 §4.3 rather than on UML §17.4.3.1.'
  }
};
protoless(REFUSED_OPT_IN);
const REFUSED_OPT_IN_GENRE=(key,genre)=>
  key+'= is not allowed in genre '+genre+' — this genre REFUSED the key, it is not a typo and not a withdrawal: '+
  REFUSED_OPT_IN[genre][key]+
  ' The spelling is not in the language\'s option registry at all, so no other genre accepts it either.'+
  REFUSED_AT;
const GENRE_KW={
  block:new Set(SCENE_HOST_KW.concat(BLOCK_SUBJECT_KW, ['node','edge'])),
  topology:new Set(SCENE_HOST_KW.concat(TOPOLOGY_SUBJECT_KW, ['node','edge'])),
  flowchart:new Set(SCENE_HOST_KW.concat(FLOWCHART_SUBJECT_KW, ['node','flowline'], FLOWCHART_ROLE_KW)),
  // `STATECHART-GENRE-SCOPE`: `statechart` added no keyword of its own — it was the
  // scene host set and nothing else. `GENRE-NODE-SPELLING` gives it its two: the
  // scene host set with `state` and `transition` in the slots `node` and
  // `edge` occupy elsewhere. It still does NOT inherit `process`/`decision`/
  // `terminator`: those are flowchart's words (`GENRE-NAMESPACE` `GENRE-VOCABULARY-OBLIGATION`), and a `decision` in a
  // statechart is a category error, not a shorthand. The allowlist is what
  // makes that a line error with no extra code.
  // `SUBJECT-VOCABULARY-SCOPE`: its subject vocabulary is the empty array above, so
  // `state` + `transition` + core + layout + styling + region openers is now
  // the WHOLE of what a statechart document may write at top level.
  statechart:new Set(SCENE_HOST_KW.concat(STATECHART_SUBJECT_KW, ['state','transition'])),
  bitfield:new Set(GENRE_FREE_KW.concat(['class','bitfield'])),
  // chart is experimental and attaches to a table id in the same document
  table:new Set(GENRE_FREE_KW.concat(['class','table','chart'])),
  timing:new Set(GENRE_FREE_KW.concat(['class','timing'])),
  // `SEQUENCE-GENRE-VOCABULARY`: `sequence` gets its row, and the row is what
  // closes the Batch-1 finding that the genre "states a reading and constrains
  // nothing". It is NOT built on `SCENE_HOST_KW`, and the three absences are
  // each a decision rather than an oversight:
  //  - `flow` and `rank` are REFUSED. A sequence figure's two axes are BOTH
  //    declaration-ordered — lifelines left-to-right in declaration order,
  //    occurrences top-to-bottom in declaration order (draft §7) — so a key
  //    that reverses or re-ranks a drawing would make the picture disagree
  //    with the source, which `DECLARATION-ORDER-SEMANTICS` forbids. There is nothing for them to set.
  //  - `group` is REFUSED (`SEQUENCE-PARTICIPANT-GROUPING`, `REFUSED_IN` above).
  //  - the REGION openers `bitfield`/`table`/`timing`/`chart` are absent
  //    because this genre has no scene to compose them into: `GENRE-COMPOSITION` composition
  //    stacks a region OUTSIDE the scene, and a ladder has no outside yet.
  //    They are absent, not refused — a `sequence` document that wanted a
  //    register layout beside its exchange is a real want with no ruling, and
  //    it stays an open question rather than a silent no.
  // What is left is the genre-free core, `class`, this genre's two spellings
  // and its three subject words — nine top-level keywords, and that is the
  // whole of what a `figdown 0.4 sequence` document may write.
  sequence:new Set(GENRE_FREE_KW.concat(['class'], SEQUENCE_SUBJECT_KW,
                                        ['lifeline','message']))
};
protoless(GENRE_KW);
const CHILD_KW=new Set(['field','break','cell','width','signal','gap']);
// Every directive spelling in any genre, plus the header word: a quoted
// token that spells one of these was meant AS the keyword.
// Any other quoted word keeps its own not-allowed / unknown diagnostic.
const ANY_KW=new Set(['figdown',...CHILD_KW,...Object.values(GENRE_KW).flatMap(s=>[...s])]);

// Multi-section files (`MULTI-FIGURE-DOCUMENTS`): each `figdown 0.1 <genre>` starts a section.
// Comments/blanks before the first header belong to section 0.
function splitFigdownSections(text){
  const lines=String(text).split('\n');
  const at=[];
  for(let i=0;i<lines.length;i++){
    let t=lines[i];
    const hi=findComment(t); if(hi>=0) t=t.slice(0,hi);
    if(/^figdown(\s|$)/.test(t.trim())) at.push(i);
  }
  if(at.length<=1) return null;
  const secs=[];
  for(let s=0;s<at.length;s++){
    const from=s===0?0:at[s];
    const to=s+1<at.length?at[s+1]:lines.length;
    secs.push({startLine:from+1, text:lines.slice(from,to).join('\n')});
  }
  return secs;
}

// `SEQUENCE-GENRE-VOCABULARY`: the `sequence` genre's DERIVED reading, in one
// function so the parser's checks and (from a later increment) the renderer
// cannot disagree about what a document says.
//
// Two things are derived and nothing else is:
//   ROWS  — the figure's total order. `messages` and `states` are the two
//           collections that carry an occurrence; each element records the
//           source `line` it was written on, and sorting the union of the two
//           on that number IS the order (draft §31: declaration order, and
//           the order is TOTAL — a declared divergence from UML's partial
//           order, taken so a reader never has to compute one).
//   CHAIN — the containment tree from `in=`. A fragment or an operand may
//           name a fragment or an operand, so the chain alternates in
//           practice but the walk does not assume it.
// EXTENT is the span of row slots a container owns, transitively: an occurrence
// inside an operand is inside that operand's fragment too. `cycles` names any
// container that reaches itself, so a caller can refuse to read a tree that is
// not one instead of walking it to a guard.
function seqModel(doc){
  const rows=[];
  for(const m of doc.messages||[]) rows.push({kind:'message',el:m,line:m.line});
  for(const s of doc.states||[])   rows.push({kind:'state',  el:s,line:s.line});
  rows.sort((a,b)=>a.line-b.line);
  rows.forEach((r,i)=>{ r.slot=i; });
  const cont=Object.create(null);
  for(const f of doc.fragments||[]) cont[f.id]={kind:'fragment',el:f,parent:f['in']||null};
  for(const o of doc.operands||[])  cont[o.id]={kind:'operand', el:o,parent:o['in']||null};
  const cycles=[];
  const chain=(id)=>{
    const out=[], seen=new Set();
    let c=id;
    while(c && cont[c]){
      if(seen.has(c)) break;
      seen.add(c); out.push(c); c=cont[c].parent;
    }
    return out;
  };
  for(const id in cont){
    const seen=new Set(); let c=cont[id].parent;
    while(c && cont[c] && !seen.has(c)){ if(c===id){ cycles.push(id); break; } seen.add(c); c=cont[c].parent; }
  }
  const owned=Object.create(null); for(const id in cont) owned[id]=[];
  for(const r of rows){
    const inId=r.el['in']||null;
    r.chain=inId?chain(inId):[];
    for(const id of r.chain) if(owned[id]) owned[id].push(r.slot);
  }
  const extent=Object.create(null);
  for(const id in cont)
    extent[id]=owned[id].length?{lo:minOf(owned[id]),hi:maxOf(owned[id])}:null;
  return {rows,cont,owned,extent,chain,cycles};
}

// `XML-CHARACTER-LEGALITY` (core §15.5) — XML-ILLEGAL CHARACTERS ARE A LINE ERROR.
//
// Every artifact is an XML document (core §7 embeds the source in one), and
// XML 1.0 forbids a fixed set of code points OUTRIGHT: they cannot appear
// literally, and they cannot be written as a character reference either, so
// there is no escaping that rescues them. Until this rule the engine passed
// them through: a label containing a raw U+0000 parsed clean, rendered clean,
// and produced an `.svg` that NO conforming XML reader will open. Nothing
// caught it — not the parser, which had no opinion, and not any gate, because
// every document in the tree was clean.
//
// Refusing is the §8 principle, not a new one: a document with errors renders
// NOTHING, because a drawing the engine cannot stand behind is worse than no
// drawing. An artifact that is not well-formed is exactly that case — the
// figure is unreadable by the machine reader the whole format exists to serve
// — so it costs a line error, at parse time, before anything is drawn.
// Determinism over convenience.
//
// THE SET, and why it is stated as ranges rather than "control characters":
//   U+0000–U+0008, U+000B, U+000C, U+000E–U+001F   C0 controls, EXCEPT
//                                                  U+0009 tab, U+000A LF and
//                                                  U+000D CR, which are legal
//                                                  (CR only as the CR of a
//                                                  CRLF; bare CR: 0.5)
//   U+FFFE, U+FFFF                                 permanently unassigned
//   an UNPAIRED surrogate (U+D800–U+DFFF)          not a character at all; a
//                                                  correctly paired astral
//                                                  character is legal and is
//                                                  NOT flagged
// U+007F DEL and the C1 range are legal XML 1.0 characters and are NOT
// refused — this rule enforces XML's list, not a taste for printability.
const XML_ILLEGAL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/;
function xmlIllegalErrors(text){
  const out=[];
  const lines=String(text).split('\n');
  for(let li=0; li<lines.length; li++){
    const line=lines[li];
    const seen=new Set();
    for(let i=0;i<line.length;i++){
      const c=line.charCodeAt(i);
      let bad=false;
      // A BARE CR ends no line (core §1), and XML turns it
      // into LF inside the artifact's CDATA (XML 1.0 §2.11), so the embedded
      // source could not be recovered. Only the CR of a CRLF is a line end.
      if(c===0x0D){
        if(i===line.length-1&&li<lines.length-1) continue;
        const cp='U+000D'; if(seen.has(cp)) continue; seen.add(cp);
        out.push('Line '+(li+1)+': illegal character U+000D — a CR not followed by LF ends no line (core §1), and XML would turn it into a line break inside the artifact, so the source could not be recovered; end lines with LF or CRLF');
        continue;
      }
      if(XML_ILLEGAL.test(line[i])) bad=true;
      else if(c>=0xD800&&c<=0xDBFF){            // high surrogate: needs a low one
        const n=line.charCodeAt(i+1);
        if(!(n>=0xDC00&&n<=0xDFFF)) bad=true; else i++;
      }
      else if(c>=0xDC00&&c<=0xDFFF) bad=true;   // lone low surrogate
      if(!bad) continue;
      // One error per DISTINCT character per line. A 1 MB label of NULs is one
      // defect and one fix, and 1 000 000 identical lines would bury every
      // other diagnostic in the pass — the same reason §8.1 caps duplication.
      const cp='U+'+c.toString(16).toUpperCase().padStart(4,'0');
      if(seen.has(cp)) continue;
      seen.add(cp);
      // The tail names the RULE the character broke, and there are two rules,
      // so there are two tails. One generic sentence would be wrong for half
      // the set — "only tab, newline and carriage return are allowed" says
      // nothing true about U+FFFF — and a diagnostic that misdescribes the
      // rule sends the author to the wrong fix.
      const tail = c<0x20
        ? ' (below U+0020 only tab, newline and carriage return are allowed)'
        : ' (U+FFFE, U+FFFF and unpaired surrogates are not characters — no escape writes one)';
      out.push('Line '+(li+1)+': illegal character '+cp+
               ' — XML forbids it, so the artifact could not be well-formed'+tail);
    }
  }
  return out;
}

// parse(text) -> {doc, errs, docs}
// Single-section: docs=[doc] (backward-compatible doc/errs).
// Multi-section: one doc per figdown header; errs use full-file line numbers;
// doc is docs[0] for naive callers. Render stacks sections into one SVG (`MULTI-FIGURE-DOCUMENTS`).
function parse(text){
  // 0.1: strip a leading U+FEFF BOM EXPLICITLY (core §1). It was
  // already tolerated, but only because JS `\s` happens to include U+FEFF, so
  // `.trim()` ate it — an accident of the host language that a second
  // implementation had no way to know it had to reproduce. Stripping it here
  // makes the normative rule ("a BOM at the very start of the document is
  // ignored") implementable from the spec alone. Behaviour is unchanged.
  text=String(text).replace(/^\uFEFF/,'');
  // `XML-CHARACTER-LEGALITY`: the XML-illegal-character sweep runs HERE \u2014 over the whole document,
  // before it is split into sections \u2014 for two reasons. Its line numbers are
  // already full-file, which is what every other message is re-based to below;
  // and the rule is about the SOURCE, not about any directive, so it must see
  // comments and blank lines too. Its findings JOIN the pass rather than
  // replacing it (\u00A78: all errors report in one pass), so an author fixing a
  // NUL still sees the typo on the next line in the same run.
  const xmlErrs=xmlIllegalErrors(text);
  const secs=splitFigdownSections(text);
  if(!secs){
    const r=parseOne(String(text));
    return {doc:r.doc, errs:xmlErrs.concat(r.errs), docs:[r.doc]};
  }
  const docs=[]; const errs=xmlErrs.slice();
  for(const sec of secs){
    const r=parseOne(sec.text,sec.startLine-1);
    // A section's element `.line` values are section-local, and a GEOMETRY-time
    // error (one only `render` can raise) is built long after this loop has
    // finished re-basing the parse messages. Record the offset on the doc so
    // that error can quote the same full-file line the author is looking at.
    r.doc.lineOffset=sec.startLine-1;
    for(const e of r.errs){
      const m=/^Line (\d+): ([\s\S]*)$/.exec(e);
      if(m) errs.push('Line '+(+m[1]+sec.startLine-1)+': '+m[2]);
      else errs.push(e);
    }
    docs.push(r.doc);
  }
  return {doc:docs[0], errs, docs};
}

// ── THE CONNECTOR SCANNER, WITH A RETURN VALUE ────────────────
// `EDGE-LABEL-PLACEMENT`/`REVERSE-ARROW-OPERATOR`'s connector grammar — `<kw> <id> [tail] <op> [head] <id>` — used to
// live entirely INSIDE `parseOne`, as `parseEdgeLine`'s local scanner, and it
// reported only through `err()` and a push into `doc.edges`/`doc.messages`.
// That put it out of reach of the editor's GUI half: the code in the UI
// section needs the SOURCE OFFSETS of each part of a connector line to edit
// one label, one operator or one endpoint in place, leaving every other byte of
// line alone (the editor's edge-editing requirement). A GUI cannot answer that
// with a pattern of its own — a second grammar is a second answer to
// `edge a -[hop #1]-> b`, to `edge a--b`, to `["]"]`, to `-[x]->` and to every
// other case this scanner already settles, and the two answers would drift the
// first time either side moved. That is the drift class `NODE_KW_ALT` was
// created to close for node lines and it is the same class here.
//
// So the tokenizer moved OUT and grew a return value; NOTHING about the
// grammar changed. There is still exactly ONE connector grammar, now with two
// callers: `parseEdgeLine`, which adds the option pass, every semantic check
// and the model write, and `scanConnectorLine`, which adds nothing and writes
// nothing. Every syntax diagnostic is produced HERE and merely relayed by the
// parser, so the two callers cannot disagree about what is legal.
//
// Offsets are UTF-16 indices into the string passed in — the parser passes the
// line already trimmed, exactly as it did before.
function scanConnector(s,kw){
  kw=kw||'edge';
  let i=kw.length; // past the connector keyword
  const bad=(m)=>({ok:false,error:m});
  // 0.5: the advice lists only operators the genre accepts;
  // `--` is a line error under sequence (SEQ_OPERATORS), so naming it there
  // sent the author from one error to the next.
  const opList=()=>kw==='message'?'-> <- <->':'-> <- -- <->';
  const ws=()=>{ while(i<s.length&&/\s/.test(s[i])) i++; };
  // `LINK-OPERATOR-IN-IDS`: a hyphen is an id character only when it is NOT
  // followed by a second one, because `--` is the link operator. This is
  // what lets `edge a--b` mean the same thing as `bundle t1 a--b`; before
  // the ban the greedy scanner ate `a--b` as one id and then reported
  // "edge needs an operator", so the same token read oppositely two lines
  // apart (SYNTAX-STYLE §6.3).
  const readId=()=>{ const m=/^[A-Za-z_](?:[A-Za-z0-9_]|-(?!-))*/.exec(s.slice(i));
    if(!m) return null; i+=m[0].length; return m[0]; };
  // `QUOTED-IDS`: an endpoint is an id position. A quoted token or a spelling that
  // is not an id gets the ID RULE — not "edge needs <id> …", which named
  // the wrong thing when the operator was plainly there.
  const idHere=()=>i<s.length&&!/[\s[\-<>]/.test(s[i]);
  const readLbl=()=>{               // called at '['
    i++;
    if(s[i]==='"'){                 // ["..."] — quoted content
      i++; let v='';
      while(i<s.length&&s[i]!=='"'){
        if(s[i]==='\\'){ const e=s[i+1];
          if(e==='n'){ v+='\n'; i+=2; continue; }
          if(e==='"'){ v+='"'; i+=2; continue; }
          if(e==='\\'){ v+='\\'; i+=2; continue; }
          return {error:'unknown escape "\\'+(e||'')+'" (allowed: \\n \\" \\\\)'}; }
        v+=s[i]; i++;
      }
      if(i>=s.length) return {error:'unterminated string in [label]'};
      i++;
      if(s[i]!==']') return {error:'expected ] after quoted label'};
      i++;
      if(!v) return {error:'empty [label]'};
      return {v};
    }
    let depth=1,v='';
    while(i<s.length){
      const c=s[i];
      if(c==='[') depth++;
      else if(c===']'){ depth--; if(!depth){ i++;
        v=v.trim();
        if(!v) return {error:'empty [label]'};
        return {v}; } }
      v+=c; i++;
    }
    return {error:'unterminated [label] — for unbalanced brackets use ["..."]'};
  };
  // Spans are recorded in SOURCE ORDER and are half-open [start,end). A label
  // span covers its BRACKETS as well as its text, because the edit a GUI makes
  // to a written label is a replacement of the whole `[...]` (deleting one
  // means deleting its brackets too); `mid` is the one span nested inside
  // another, since `-[x]->` is one operator with a label in the middle of it.
  // An ABSENT label gets no span at all, which is how a caller tells
  // `edge a -> b` from `edge a [t] -> b` — the value is `null` in both the
  // field and the span, and an empty `[]` is a line error, never a third state.
  const sp={};
  ws();
  if(s[i]==='"') return bad(ID_RULE);
  const aAt=i;
  const a=readId();
  if(!a) return bad(idHere()?ID_RULE:kw+' needs <id> ->|<-|--|<-> <id>');
  if(idHere()) return bad(ID_RULE);
  sp.a={start:aAt,end:i};
  ws(); let tail=null;
  if(s[i]==='['){ const at=i; const r=readLbl(); if(r.error) return bad(r.error);
    tail=r.v; sp.tail={start:at,end:i}; }
  ws();
  const opAt=i;
  let lh=null;
  if(s.startsWith('<-',i)){ lh='<-'; i+=2; }
  else if(s[i]==='-'){ lh='-'; i++; }
  else return bad(kw+' needs an operator: '+opList()+' (a [mid] label splits it: -[x]->)');
  let mid=null, op=null;
  if(s[i]==='['){
    const at=i; const r=readLbl(); if(r.error) return bad(r.error);
    mid=r.v; sp.mid={start:at,end:i};
    if(s.startsWith('->',i)){ op=lh==='<-'?'<->':'->'; i+=2; }
    else if(s[i]==='-'){ op=lh==='<-'?'<-':'--'; i++; }
    else return bad('expected - or -> to close the operator after [label]');
  } else if(lh==='<-'){
    if(s[i]==='>'){ op='<->'; i++; } else op='<-';
  } else {
    if(s[i]==='-'){ op='--'; i++; }
    else if(s[i]==='>'){ op='->'; i++; }
    else return bad(kw+' needs an operator: '+opList());
  }
  sp.connector={start:opAt,end:i};
  ws(); let head=null;
  if(s[i]==='['){ const at=i; const r=readLbl(); if(r.error) return bad(r.error);
    head=r.v; sp.head={start:at,end:i}; }
  ws();
  if(s[i]==='"') return bad(ID_RULE);
  const bAt=i;
  const b=readId();
  if(!b) return bad(idHere()?ID_RULE:kw+' needs a target id after the operator');
  if(idHere()) return bad(ID_RULE);
  sp.b={start:bAt,end:i};
  // Everything after endpoint `b` is the OPTION REGION, and it starts at `b`'s
  // last byte, not at the next non-space: an option edit that began anywhere
  // earlier could reach back into `[head]`, which is the one thing the caller
  // asked this span to make impossible. The parser tokenizes exactly this
  // slice, and `message`'s trailing quoted label lives in it too.
  sp.options={start:i,end:s.length};
  return {ok:true,keyword:kw,a,b,op,tail,mid,head,spans:sp};
}

// The connector word this genre spells at this version, or the diagnostic that
// says so. `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`'s answer lives here rather than at the dispatch below
// because the parser and `scanConnectorLine` must give the same one: a GUI
// that offered to edit a `flowline` line in a `block` document would be
// offering to edit a line error.
const connectorWordError=(surf,genre,version)=>{
  const want=connectorKwAt(genre,version);
  if(!want) return '"'+surf+'" is not allowed in genre '+genre;
  if(surf===want) return null;
  const need=CONNECTOR_MIN_VERSION[surf];
  // The author wrote a word this genre really does use — just not in
  // the version they declared. That is a different mistake from the
  // wrong domain's word, and it has a different one-step fix.
  if(need && version && verIdx(version)>=0 && verIdx(need)>verIdx(version) && GENRE_CONNECTOR_KW[genre]===surf)
    return WRONG_VERSION_WORD(surf,want,genre,need,version);
  return WRONG_WORD(surf,want,genre);
};

// scanConnectorLine(code, genre, version) — the connector grammar, READ-ONLY,
// for a caller that has one line and wants to know what is where in it.
//
//   {ok:true,  keyword, a, b, op, tail, mid, head,
//              spans:{a, tail?, connector, mid?, head?, b, options}}
//   {ok:false, error}
//
// `code` is a CODE-ONLY line: the caller has already cut any trailing comment
// (`findComment`), because a `#` inside `[a hop #1]` is not a comment and only
// the caller knows where its line came from. Leading and trailing whitespace
// are tolerated and the offsets account for them, so a span can be spliced
// straight back into the string that was passed in.
//
// It mutates nothing, appends to no error array, and never throws for input:
// a line that is not a connector at all — or is one the genre does not use, or
// is malformed — comes back as `{ok:false,error}` carrying the same sentence
// the parser would have reported for it.
function scanConnectorLine(code, genre, version){
  if(typeof code!=='string') return {ok:false,error:'connector line must be a string'};
  const s=code.trim();
  const off=code.length-code.replace(/^\s+/,'').length;
  const m=CONN_LINE_RE.exec(s);
  if(!m) return {ok:false,error:'not a connector line — it does not begin with '+
    [...CONNECTOR_SPELLINGS].join(', ')};
  const surf=m[1];
  // The genre gate is OPTIONAL: with no genre named, any of the four spellings
  // scans, which is what a caller inspecting a fragment out of context needs.
  if(genre && GENRE_KW[genre]){
    const e=connectorWordError(surf,genre,version);
    if(e) return {ok:false,error:e};
  }
  const r=scanConnector(s,surf);
  if(!r.ok) return r;
  for(const k in r.spans){
    r.spans[k]={start:r.spans[k].start+off,end:r.spans[k].end+off};
  }
  // The option region runs to the END of the line the caller passed, trailing
  // whitespace included, so replacing that span replaces every option and
  // nothing else.
  r.spans.options.end=code.length;
  return r;
}

function parseOne(text,lineBase=0){
  const errs=[];
  // `EMPTY-LABEL-STATE`: `title` and a plane label start ABSENT (null), never as an empty
  // string — an author who writes `title ""` has made a distinction the model
  // must keep, and the implicit `base` plane wrote no label at all.
  // `DRAWN-ANNOTATION-FORM`: `note` sits beside `title` and starts ABSENT (null), on
  // `EMPTY-LABEL-STATE`'s rule for `title` itself — an author who writes `note=""` has made
  // a distinction the model must keep.
  const doc={title:null,note:null,nodes:[],groups:[],edges:[],planes:[{id:'base',label:null,z:0}],
             flow:'right',ranks:[],pins:Object.create(null),blocks:[],trunks:[],thresholds:[],bands:[],
             classes:[],boundaries:[],
             // `SEQUENCE-GENRE-VOCABULARY`: the `sequence` model. FIVE collections,
             // one per keyword, and they are separate arrays rather than
             // aliases of `nodes`/`edges` because a message is not an edge: an
             // edge is a relation between two nodes and has no position, while
             // a message is an OCCURRENCE with a place in a total order (draft
             // §31 — order is declaration order and it is TOTAL). Folding them
             // into `nodes`/`edges` would let the scene renderer reach them
             // and would put a time-ordered thing in a collection whose model
             // says order is not meaning.
             //
             // The ORDER of `messages`, `states` and the containment they
             // declare is recovered from the `line` each element carries: the
             // parser appends in source order, so each array is already
             // ordered and the union of `messages` and `states` sorted on
             // `line` is the figure's trace. Nothing else records time.
             //
             // These stay EMPTY in every non-`sequence` document, and the
             // canonical JSON binding omits an empty one (the `externals`
             // rule), so no existing golden moves a byte.
             lifelines:[],messages:[],states:[],fragments:[],operands:[]};
  const nodeIds=new Set(), groupIds=new Set(), planeIds=new Set(['base']), classIds=new Set(),
        bundleIds=new Set(), boundaryIds=new Set(), blockIds=new Set(),
        // `CONNECTOR-IDENTITY-KEY`: the connector ids written with `id=`. They are a
        // SET beside the others only for bookkeeping — for UNIQUENESS they are
        // part of the one shared namespace `dupId` tests, because a `bundle`
        // member that is a bare token must resolve to exactly one kind of
        // thing. A separate namespace would have made `bundle t1 "T" x` mean
        // one thing when `x` is a node and another when it is a connector, and
        // both at once when it is both.
        edgeIds=new Set();
  // §1: "IDs are ... unique per document" — nodes, groups, boundaries AND the
  // typed blocks (bitfield/table/timing) share ONE namespace, so a bare id in
  // `edge`/`pin`/`chart` can never be ambiguous. `plane`, `class` and
  // `bundle` keep their own namespaces: each is referenced through a dedicated
  // option or keyword, never as a bare id.
  // fragment and operand ids share the section's id namespace too (§1), so a
  // later declaration of any kind collides with them, not only the reverse.
  const dupId=id=>nodeIds.has(id)||groupIds.has(id)||boundaryIds.has(id)||blockIds.has(id)||edgeIds.has(id)||
    doc.fragments.some(f=>f.id===id)||doc.operands.some(o=>o.id===id);
  let cur=null;             // current typed block (bitfield/table/timing)
  // `REPEATED-DIRECTIVE-HANDLING`: `title`, `flow`, `layout` and a per-id `pin` are SINGLE-VALUED — a
  // repetition is a line error on the second occurrence, never a silent
  // last-one-wins (§8: malformed input is an error, never ignored).
  let sawHeader=false, firstContent=true, sawLayout=false, sawTitle=false, sawFlow=false;
  const LAYOUT_DIRECTIVES=new Set(['pin']);   // `EDGE-GEOMETRY-CONSTRUCTS`: `pin` is the whole layout namespace
  const lines=text.split('\n');
  // 0.5: a rejected `field` or `signal` line inside an open
  // typed block marks the block, so its emptiness check below does not add a
  // second, false diagnostic ("bitfield has no fields") about the very line
  // that already failed. Only the line that would have FILLED the block
  // counts: a stray `break` in an empty bitfield leaves "no fields" true.
  // The two retired option keys this document's header still declares.
  const legacyPlaneKey=rk=>(rk==='plane'||rk==='z-index')&&legacyPlane(doc);
  const err=(n,m)=>{ errs.push('Line '+n+': '+m);
    if(cur&&n>cur.line&&/^\s*(field|signal)\b/.test(lines[n-1]||'')) cur.childErr=true; };
  // `RULE-POSITION-ENUMERATION`: the typed-block openers' LABEL is a positional string
  // and takes RULE 2.1's mandatory quotes, exactly as `node`, `group`,
  // `external`, `plane`, `class` and `bundle` already do. Until now
  // `bitfield b Hdr` and `table t Caption` were accepted with the label
  // `Hdr`/`Caption` while `node a Hdr` was a line error, and BOTH genre
  // documents write the form as `<keyword> <id> ["label"]` — so the docs
  // taught a rule the engine did not enforce, at 3 of 15 labelled positions.
  // It is the failure §2.1 says it retired: an unquoted multi-word
  // positional is not a spelling, it is a hole — `table t My Caption`
  // reported `unexpected argument "Caption"`, naming a surplus argument when
  // the defect was a missing quote. Returns true when it reported.
  const BLK_LBL=(n,kw,id,pos,posq)=>{
    if(pos[2]===undefined||posq[2]) return false;
    err(n,kw+' label must be quoted: '+kw+' '+id+' "'+pos[2]+'" — '+Q_WHY);
    return true;
  };

  // `EDGE-LABEL-PLACEMENT`/`REVERSE-ARROW-OPERATOR`: edge <id> [tail] <op> [head] <id> — a [mid] label splits the
  // operator into halves: -[x]-  -[x]->  <-[x]-  <-[x]->. Bracket content:
  // balanced brackets nest verbatim ([flags[3:0]] just works); ["..."] takes
  // the standard quoted-string escapes for unbalanced brackets / \n.
  // `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`: `kw` is the SURFACE spelling the author wrote —
  // `edge`, `flowline` or `transition`. One scanner, three words: every
  // message names the word on the line, and nothing downstream of here knows
  // the difference (the model records a connector, not a spelling).
  //
  // 0.4: the scanner itself is `scanConnector`, at top level, so the
  // editor's GUI half can read the same grammar through `scanConnectorLine`.
  // What is left here is everything a SCAN cannot do: the option pass, the
  // semantic checks, and the model write. Every syntax diagnostic below the
  // call is relayed verbatim from the scanner, so this function reports
  // exactly what it reported when the scanner was local to it.
  function parseEdgeLine(s,n,kw){
    kw=kw||'edge';
    const sc=scanConnector(s,kw);
    if(!sc.ok){ err(n,sc.error); return; }
    const {a,b,op,tail,mid,head}=sc;
    const tk2=tokenize(s.slice(sc.spans.options.start).trim());
    if(tk2.error){ err(n,tk2.error); return; }
    const {pos:p2,posq:pq2,opts:o2,optT:oT2,unk:u2,dup:d2}=splitOpts(tk2.toks);
    if(d2){ err(n,'duplicate option "'+d2+'=" on one line'); return; }
    // `UNDELIVERED-MESSAGE-MARKING`: the connector's copy of the genre REFUSAL check for
    // an option key the language does not register. It sits on the
    // unknown-option path because `lost=` is not in `OPT_KEYS` — see
    // `REFUSED_OPT_IN` — and it must be here as well as in `badOpts` because
    // `message` is scanned by this function and never reaches that one.
    if(u2.length){
      const ro=(doc.genre&&REFUSED_OPT_IN[doc.genre])||null;
      // `RESERVED-PREFIX-ENFORCEMENT` (2026-08-23): CALL SITE 2a of 2 — the reserved `x-` prefix in
      // OPTION-KEY position, on the connector path. `message` is scanned by
      // this function and never reaches `badOpts`, which is why the check has
      // to exist in both places (the same reason `UNDELIVERED-MESSAGE-MARKING`'s genre refusal does).
      if(isXReserved(u2[0])) err(n,X_RESERVED_OPT(u2[0]));
      else if(ro && ro[u2[0]]!==undefined) err(n,REFUSED_OPT_IN_GENRE(u2[0],doc.genre));
      else err(n,'unknown option "'+u2[0]+'="'+didYouMean(u2[0]+'=',[...OPT_KEYS].filter(k=>!belowOptVersion(k,doc.version)).map(k=>k+'=')));
      return; }
    // `SEQUENCE-GENRE-VOCABULARY`: `message` adds ONE trailing positional — the
    // quoted message label — to the connector grammar, because that is where
    // every sequence source in the corpus writes it and the `[mid]` form
    // reads as an annotation rather than as the message itself. Every other
    // connector spelling keeps the grammar unchanged, so the surplus-argument
    // error is still the right answer for them.
    let seqLabel=null;
    if(kw==='message'){
      if(p2.length>1){ err(n,'unexpected argument "'+p2[1]+'"'); return; }
      if(p2.length===1){
        if(!pq2[0]){ err(n,'message label must be quoted: message '+a+' '+op+' '+b+' "'+p2[0]+'" — '+Q_WHY); return; }
        if(mid!==null){ err(n,'message has two labels — the inline -['+mid+']-> mid-label and the trailing "'+p2[0]+'". Write one'); return; }
        seqLabel=p2[0];
      }
    } else if(p2.length){
      // A quoted trailing string is a connector label written the `message`
      // way. Only `message` takes it there; here the label goes INSIDE the
      // connector, so name that spelling instead of a surplus argument.
      const inl=pq2[0]&&mid===null?(op==='->'?'-['+p2[0]+']->':op==='--'?'-['+p2[0]+']-':null):null;
      err(n,'unexpected argument "'+p2[0]+'"'+(inl?' — '+kw+' puts its label inside the connector: '+kw+' '+a+' '+inl+' '+b:''));
      return; }
    // 0.1: `edge` has its own scanner, so the language-wide retired
    // keys need their own check here or `edge` would be the one directive
    // that reports the generic message for a retired spelling.
    for(const rk in RETIRED_OPT_KEYS)
      if(o2[rk]!==undefined&&!legacyPlaneKey(rk)){ err(n,RETIRED_OPT_KEYS[rk]); return; }
    for(const k in o2)
      if(!directiveOptsAt(kw,doc).includes(k)){ err(n,k==='weight'&&!belowOptVersion('weight',doc.version)?WEIGHT_ON_ELEMENT(kw):kw+' does not take '+k+'='); return; }
    for(const k of ['label','taillabel','headlabel'])
      if(o2[k]!==undefined){ err(n,k+'= is retired — write the label inline: '+kw+' A [tail] -[mid]-> [head] B (MIGRATIONS 0.1)'); return; }
    if(o2.fill!==undefined){ err(n,FILL_NO_INTERIOR(kw)); return; }
    for(const k of ['fill','stroke'])
      if(o2[k]!==undefined && !isColor(o2[k])){ err(n,'unknown color "'+o2[k]+'" (#hex or CSS color name)'); return; }
    // `RULE-POSITION-ENUMERATION`: `edge` was the ONE id position in the language that
    // tolerated a quoted id. `parseEdgeLine` has its own scanner and
    // therefore its own copies of the genre gate, the layout-zone gate and
    // the retired-key sweep — but it never got a copy of the id-quoting
    // check that `badOpts` applies to `in=`/`plane=` everywhere else, so
    // `node c "C" plane="over"` was a line error and
    // `edge a -> b plane="over"` was accepted. The endpoints were already
    // covered (the scanner rejects a leading `"`); this is the option value.
    if(o2.plane!==undefined){
      const e=idErr(o2.plane, optHasQ(oT2,'plane'), null);
      if(e){ err(n,e); return; }
    }
    // `DRAWN-ANNOTATION-FORM`: the connector's copy of the `note=` version gate and
    // of the `QUOTING-RULES` quoted-prose rule. A connector is the acceptor the ruling
    // called decisive — an edge has no id, so an attribute is the ONLY form
    // that can reach it — and this scanner has to carry every language-wide
    // check itself or the one construct that most needs the key is the one
    // construct where the key is unchecked.
    if(o2.note!==undefined){
      if(belowOptVersion('note',doc.version)){ err(n,NOTE_VERSION(doc.version)); return; }
      if(!optQ(oT2,'note')){ err(n,'note= must be quoted: note="'+o2.note+'" — '+Q_WHY); return; }
    }
    // `CONNECTOR-IDENTITY-KEY`: `id=` — the connector's optional handle. Three checks
    // in the order an author's next move is decided by:
    //   1. the VERSION GATE, first, so a 0.4 document is told the one thing it
    //      can do about the line rather than being told its id is malformed;
    //   2. the ID LEXIS, `QUOTED-IDS`'s one wording for every id position, so a
    //      connector id is spelled exactly as a node id is (bare, no `--`);
    //   3. UNIQUENESS. A connector id joins the SECTION's existing
    //      node/group/external/region namespace, which is what makes a bare
    //      single-token `bundle` member decidable — a member either resolves to
    //      one connector or names something that is not one, and never both. So
    //      the diagnostic is `duplicate id`, the one §8.1 already has, and not a
    //      new one: this is the same namespace, not a parallel one.
    let eid;
    if(o2.id!==undefined){
      if(belowOptVersion('id',doc.version)){ err(n,ID_VERSION(doc.version)); return; }
      const e=idErr(o2.id, optHasQ(oT2,'id'), 'id= needs an id: '+kw+' '+a+' '+op+' '+b+' id=<id>');
      if(e){ err(n,e); return; }
      if(dupId(o2.id)){ err(n,'duplicate id "'+o2.id+'"'); return; }
      eid=o2.id;
    }
    // `RULE-POSITION-ENUMERATION`: and the enum half of RULE 2.4, for the one enum key `edge` takes.
    // Checked before the value, exactly as `badOpts` does it.
    if(o2.style!==undefined && optHasQ(oT2,'style')){ err(n,ENUM_BARE('style='+o2.style)); return; }
    if(o2.style!==undefined && !STYLES.includes(o2.style)){ err(n,'style must be solid|dashed|dotted'); return; }
    let ecls;
    if(o2['class']!==undefined){
      const pc=parseClassList(o2['class'],optList(oT2,'class'));
      if(!pc.ok){ err(n,pc.err); return; }
      ecls=pc.ids;
    }
    // `SEQUENCE-GENRE-VOCABULARY`: the `sequence` fork. It is the SAME scanner with
    // a different reading, and the model it writes is a different collection:
    // a message is an OCCURRENCE with a place in the figure's total order
    // (draft §31), an edge is a relation with no position at all.
    if(kw==='message'){
      // Draft §8.2/§15.4. `--` parses everywhere else and is a line error
      // here, so the check is at the fork rather than in the operator scanner.
      if(!SEQ_OPERATORS.has(op)){
        err(n,'message needs a direction: -> <- <-> — a Message has a sending event occurrence AND a receiving event occurrence (UML 2.5.1 §17.4.3.1 defines the LOST case as the one where the receiving occurrence is absent), so a message with unstated direction is not a thing this genre has. "--" is a line error under sequence; for a sustained two-way exchange whose individual messages are not enumerated write <->');
        return; }
      // 0.5: the shared scanner's end positions are refused here.
      // A UML Message has one name and no end labels (§17.4.4.1), and a
      // message end sits on a lifeline, where a label has no room of its own.
      if(tail!==null||head!==null){
        err(n,'message takes no [tail] or [head] label — a UML Message has one name and no end labels (UML 2.5.1 §17.4.4.1); write the text as the message label ("…") or as note="…"');
        return; }
      if(o2['in']!==undefined){
        const e=idErr(o2['in'], optHasQ(oT2,'in'), null);
        if(e){ err(n,e); return; }
      }
      if(o2.description!==undefined && !optQ(oT2,'description')){
        err(n,'description= must be quoted: description="'+o2.description+'" — '+Q_WHY); return; }
      // ONE label field, fed by either spelling. The shared scanner also
      // accepts the inline `-[mid]->` form, and the check above makes writing
      // both a line error, so the model can never hold two — but the model
      // must not hold the same text under two keys either, so `mid` is NOT
      // projected beside `label` here the way it is on an edge. That the two
      // spellings both reach this field at all is an ALIAS in `IDENTITY-ASSERTION`'s sense
      // and is a FINDING for the genre document (Batch 5) rather than a
      // ruling taken here: the draft settles the trailing form and says
      // nothing about the brackets. `[tail]` and `[head]` are refused above.
      if(eid!==undefined) edgeIds.add(eid);
      doc.messages.push({id:eid,a,b,op,
                         label:seqLabel!==null?seqLabel:mid,
                         style:o2.style,cls:ecls,stroke:o2.stroke,note:o2.note,
                         desc:o2.description,in:o2['in']||null,line:n});
      return;
    }
    // §5 on an edge: the line IS a stroke and has no interior, so `stroke=`
    // and `fill=` name the same channel (`stroke=` wins when both are
    // written); `text=` colours the [tail]/[mid]/[head] labels.
    if(eid!==undefined) edgeIds.add(eid);
    doc.edges.push({id:eid,a,b,op,tail,mid,head,style:o2.style,cls:ecls,
                    stroke:o2.stroke,note:o2.note,
                    plane:o2.plane||'base',line:n});
  }

  // `SEQUENCE-GENRE-VOCABULARY`: the four `sequence` directives that are not the
  // connector. Reached only from the `doc.genre==='sequence'` dispatch, so
  // `state` under `statechart` never arrives here. Every option-VALUE check
  // (colours, `style=` enum, `class=` list, `in=` id spelling, `note=` and
  // `description=` quoting, `type=`'s bare-value rule) has already run in
  // `badOpts`; what is left is arity, mandatory arguments, and this genre's
  // own enum.
  const seqCls=(opts,optT)=>opts['class']!==undefined
    ? parseClassList(opts['class'],optList(optT,'class')).ids : undefined;
  function parseSeqDirective(kw,n,pos,posq,posh,opts,optT){
    if(kw==='lifeline'){
      // `lifeline <id> ["label"]` — the participant column. It DECLARES an id
      // and joins the section's id namespace, so a lifeline cannot share
      // a spelling with a fragment or an operand.
      const id=pos[1];
      const e=idErr(id,posh[1],'lifeline needs <id> ["label"]');
      if(e){ err(n,e); return; }
      if(dupId(id)||doc.lifelines.some(l=>l.id===id)){ err(n,'duplicate id "'+id+'"'); return; }
      if(BLK_LBL(n,'lifeline',id,pos,posq)) return;
      if(pos[3]!==undefined){ err(n,'unexpected argument "'+pos[3]+'"'); return; }
      nodeIds.add(id);
      doc.lifelines.push({id,label:pos[2]!==undefined?pos[2]:null,in:opts['in']||null,
                          cls:seqCls(opts,optT),fill:opts.fill,stroke:opts.stroke,
                          style:opts.style,note:opts.note,desc:opts.description,line:n});
      return;
    }
    if(kw==='state'){
      // `state <lifeline-id> "<state name>"` — a StateInvariant (UML 2.5.1
      // §17.12.25). Slot 1 REFERENCES a lifeline; it does NOT declare an id,
      // because nothing in this genre refers to a state occurrence. That is
      // the asymmetry with `statechart`'s `state`, where slot 1 declares
      // (draft §29, Q5), and it is why the two share a spelling and nothing
      // else. Slot 2 is MANDATORY: a state occurrence with no name asserts
      // nothing at all.
      const ref=pos[1];
      const e=idErr(ref,posh[1],'state needs <lifeline-id> "<state name>"');
      if(e){ err(n,e); return; }
      if(pos[2]===undefined){ err(n,'state needs a quoted state name: state '+ref+' "LISTEN" — under sequence a state occurrence names the lifeline it is ON and the state it is IN, and a state with no name asserts nothing'); return; }
      if(!posq[2]){ err(n,'state name must be quoted: state '+ref+' "'+pos[2]+'" — '+Q_WHY); return; }
      if(pos[3]!==undefined){ err(n,'unexpected argument "'+pos[3]+'"'); return; }
      doc.states.push({ref,name:pos[2],in:opts['in']||null,
                       cls:seqCls(opts,optT),fill:opts.fill,stroke:opts.stroke,
                       style:opts.style,note:opts.note,desc:opts.description,line:n});
      return;
    }
    if(kw==='fragment'){
      // `fragment <id> ["label"] type=<operator>` — a CombinedFragment
      // (§17.12.3). `type=` is MANDATORY where UML defaults it to `seq`: a
      // fragment with no interaction operator draws a box that asserts
      // nothing, and a default would make the box look like an assertion.
      const id=pos[1];
      const e=idErr(id,posh[1],'fragment needs <id> ["label"] type=<operator>');
      if(e){ err(n,e); return; }
      if(dupId(id)||doc.fragments.some(f=>f.id===id)||doc.operands.some(o=>o.id===id)){
        err(n,'duplicate id "'+id+'"'); return; }
      if(BLK_LBL(n,'fragment',id,pos,posq)) return;
      if(pos[3]!==undefined){ err(n,'unexpected argument "'+pos[3]+'"'); return; }
      if(opts.type===undefined){
        err(n,'fragment needs type=<operator> — a fragment with no interaction operator asserts nothing ('+
              SEQ_OPERATORS_FRAG.join('|')+', '+SEQ_FRAG_CLAUSE+'). UML defaults the attribute to seq and FigDown does not: a default would draw a frame that looks like an assertion and is not one'); return; }
      if(!SEQ_OPERATORS_FRAG.includes(opts.type)){
        err(n,'unknown interaction operator "'+opts.type+'" — write one of '+
              SEQ_OPERATORS_FRAG.join('|')+' ('+SEQ_FRAG_CLAUSE+' InteractionOperatorKind, taken whole)'); return; }
      doc.fragments.push({id,label:pos[2]!==undefined?pos[2]:null,type:opts.type,
                          in:opts['in']||null,cls:seqCls(opts,optT),stroke:opts.stroke,
                          style:opts.style,note:opts.note,desc:opts.description,line:n});
      return;
    }
    if(kw==='operand'){
      // `operand <id> ["guard"] in=<fragment-id>` — an InteractionOperand
      // (§17.12.14). `in=` is MANDATORY: an operand is a COMPARTMENT OF a
      // fragment and has no meaning apart from one.
      const id=pos[1];
      const e=idErr(id,posh[1],'operand needs <id> ["guard"] in=<fragment-id>');
      if(e){ err(n,e); return; }
      if(dupId(id)||doc.fragments.some(f=>f.id===id)||doc.operands.some(o=>o.id===id)){
        err(n,'duplicate id "'+id+'"'); return; }
      if(BLK_LBL(n,'operand',id,pos,posq)) return;
      if(pos[3]!==undefined){ err(n,'unexpected argument "'+pos[3]+'"'); return; }
      if(opts['in']===undefined){
        err(n,'operand needs in=<fragment-id> — an operand is a compartment OF a fragment and has no meaning apart from one (UML 2.5.1 §17.12.14)'); return; }
      doc.operands.push({id,label:pos[2]!==undefined?pos[2]:null,in:opts['in'],
                         cls:seqCls(opts,optT),stroke:opts.stroke,style:opts.style,
                         note:opts.note,desc:opts.description,line:n});
      return;
    }
  }

  for(let li=0; li<lines.length; li++){
    const n=li+1;
    let raw=lines[li];
    // pipe rows are raw GFM content: no comment stripping inside them
    if(!raw.trimStart().startsWith('|')){
      const hi=findComment(raw); if(hi>=0) raw=raw.slice(0,hi);
    }
    if(!raw.trim()) continue;

    // GFM pipe row (table content)
    if(raw.trim().startsWith('|')){
      if(!cur||cur.type!=='table'){ err(n,'pipe row outside a table block'); continue; }
      const s=raw.trim();
      if(!s.endsWith('|')){ err(n,'pipe row must end with |'); continue; }
      const inner=s.slice(1,-1);
      const segs=[]; let acc='';
      for(let i=0;i<inner.length;i++){
        if(inner[i]==='\\'&&inner[i+1]==='|'){ acc+='|'; i++; }
        else if(inner[i]==='|'){ segs.push(acc); acc=''; }
        else acc+=inner[i];
      }
      segs.push(acc);
      const isSep=segs.every(x=>/^\s*:?-+:?\s*$/.test(x)) && segs.length>0;  // GFM: 1+ hyphens
      if(isSep){
        if(cur.sep){ err(n,'duplicate delimiter row'); continue; }
        if(!cur.heads.length){ err(n,'delimiter row before any header row'); continue; }
        if(segs.length!==cur.cols.length){ err(n,'delimiter row has '+segs.length+' columns, expected '+cur.cols.length); continue; }
        cur.sep=true;
        cur.aligns=segs.map(x=>{ x=x.trim();
          const l=x.startsWith(':'), r=x.endsWith(':');
          return l&&r?'center':(r?'right':(l?'left':null)); });
        continue;
      }
      // content row: raw empty segment = colspan-left (multimd "||");
      // cell exactly ^^ = rowspan-up (multimd). The only cell escapes are
      // \| (handled during segmentation) and \^^ (literal caret pair) —
      // any other backslash (including \n) is literal cell text (`TABLE-CELL-BACKSLASH`).
      // Multi-line cells (Br2): GFM-style HTML line breaks
      // <br> / <br/> / <br /> only — normalized to U+000A in the model;
      // other HTML is literal text, never markup.
      const tokSpan=colspanToken(doc.version);
      let emptySeg=false;
      const cells=segs.map(x=>{
        if(x.length===0){ if(tokSpan){ emptySeg=true; return {v:'',m:null}; } return {v:'', m:'left'}; }
        const t=x.trim();
        if(t==='^^') return {v:'', m:'up'};
        if(tokSpan&&t===COLSPAN_TOKEN) return {v:'', m:'left'};
        let v=t.startsWith('\\^^')||(tokSpan&&t==='\\'+COLSPAN_TOKEN)?t.slice(1):t;
        v=v.replace(/<br\s*\/?>/gi,'\n');
        return {v, m:null};
      });
      if(emptySeg){ err(n,COLSPAN_EMPTY); continue; }
      if(cells[0].m==='left'){ err(n,'colspan cannot start in the first column'); continue; }
      if(cur.heads.length===0 && cells.some(c=>c.m==='up')){ err(n,'"^^" cannot appear in the first row'); continue; }
      if(!cur.sep){
        if(cur.heads.length && cells.length!==cur.cols.length){ err(n,'header row has '+cells.length+' cells, expected '+cur.cols.length); continue; }
        cur.heads.push(cells);
        if(cur.heads.length===1) cur.cols=cells.map(c=>c.v);
      } else {
        if(cells.length!==cur.cols.length){ err(n,'row has '+cells.length+' cells, expected '+cur.cols.length); continue; }
        // rowspan cannot cross the thead/tbody boundary (multimd prior
        // art): "^^" in the first data row is a line error (`MERGE-ACROSS-DELIMITER-ROW`).
        if(!cur.rows.length && cells.some(c=>c.m==='up')){ err(n,'"^^" cannot appear in the first data row (rowspan does not cross the header delimiter row)'); continue; }
        cur.rows.push({cells,hl:false,line:n});
      }
      continue;
    }
    // `SEMICOLON-STATUS`: the `;` reservation, enforced. Runs after the pipe-row
    // block (a table cell is raw GFM content) and before every other line
    // form, so no directive can quietly give `;` a meaning.
    if(findReservedSemi(raw)>=0){ err(n,RESERVED_SEMI); continue; }
    // edge lines carry inline [labels] with free text — dedicated scanner,
    // not the generic tokenizer
    // `GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`: all THREE connector spellings are scanned here.
    // The wrong one for the genre must reach the named diagnostic below, so
    // the dispatch cannot be narrowed to the genre's own word — a `flowline`
    // under `block` would then fall through to `unrecognized line`, which is
    // exactly the answer these rulings owe an author better than.
    // `SEQUENCE-GENRE-VOCABULARY`: `message` is the FOURTH spelling scanned here,
    // and it is derived from `CONNECTOR_SPELLINGS` rather than spelled again,
    // so a fifth genre's connector reaches the named diagnostic by joining
    // that set and not by remembering to edit a regex.
    const mConn=CONN_LINE_RE.exec(raw.trim());
    if(mConn){
      const ckw=mConn[1];
      if(firstContent){ firstContent=false; err(n,HEADER_FIRST); }
      cur=null;
      // `CONTENT-LAYOUT-ZONE-SPLIT`: a connector is a semantic directive, and it is dispatched here —
      // before the generic layout-zone gate below — so it needs its own copy
      // of that gate, or it is the one semantic line that escapes the zone.
      if(sawLayout){ err(n,'"'+ckw+'" is a semantic directive — it must appear before the layout zone (`CONTENT-LAYOUT-ZONE-SPLIT`)'); continue; }
      // `GENRE-KEYWORD-ALLOWLIST`: a connector is scene vocabulary only — and in a scene genre it is
      // THAT genre's connector word (`GENRE-CONNECTOR-SPELLING`/`GENRE-NODE-SPELLING`), not any of the three.
      // `KEYWORD-RENAME-SCOPE`: the word this genre uses is read AT THE DECLARED VERSION, not
      // at the newest one. A genre with no connector at all (bitfield, table,
      // timing) still gets the allowlist message.
      // 0.4: the three answers this gate can give are spelled once, in
      // `connectorWordError`, because `scanConnectorLine` has to give the same
      // three to the GUI. The `sawHeader` guard stays here: it is about where
      // the parser is in the document, which no scanner of one line can know.
      if(sawHeader && doc.genre && GENRE_KW[doc.genre]){
        const e=connectorWordError(ckw, doc.genre, doc.version);
        if(e){ err(n,e); continue; }
      }
      parseEdgeLine(raw.trim(),n,ckw);
      continue;
    }
    const tk=tokenize(raw.trim());
    if(tk.error){ err(n,tk.error); continue; }
    const lead=(tk.toks.length&&!tk.toks[0].q)?tk.toks[0].v:'';
    const {pos,posq,posh,posT,opts,optT,unk,dup}=splitOpts(tk.toks, lead==='signal');
    const kw=pos.length?pos[0]:tk.toks[0].v;
    // 0.5: the leading keyword is BARE (core §1). A quote anywhere in
    // it (`"node" a`, `no"de" a`) used to be stripped silently.
    // A quoted `figdown` on the first significant line is still read as the
    // header (one error, below), so the genre holds and the next line is
    // not also reported as `first line must be …`.
    const kwQ=posT[0]===tk.toks[0]&&posh[0]&&ANY_KW.has(kw);
    if(kwQ&&!(firstContent&&kw==='figdown')){ err(n,'a keyword is written bare: '+kw); continue; }
    // `INAPPLICABLE-OPTION-KEYS`/`UNKNOWN-OPTION-DEGRADATION`/`COLOUR-VALUE-VALIDATION`: uniform per-directive option checks —
    // unknown keys, registered-but-inapplicable keys, invalid colors.
    // Directives not in DIRECTIVE_OPTS (title's single quoted string, unknown
    // keywords) are handled by their own paths.
    const badOpts=(k)=>{
      // `SEQUENCE-GENRE-VOCABULARY`: the row is read GENRE-FIRST. `state` is one
      // spelling with two declarations and two option sets (`GENRE-VOCABULARY-OBLIGATION`), and
      // `GENRE_DIRECTIVE_OPTS` is the only place that fact is recorded.
      const allowed=directiveOptsAt(k,doc);
      if(!allowed) return false;
      let bad=false;
      // same-line repeated option key (last-wins was silent data loss)
      if(dup){ err(n,'duplicate option "'+dup+'=" on one line'); bad=true; }
      // `UNDELIVERED-MESSAGE-MARKING`: a genre REFUSAL of a key the language never
      // registered is answered here, on the unknown-option path, because that
      // is the only path it can reach: `lost=` is deliberately absent from
      // `OPT_KEYS` (the ruling adds no option key), so `splitOpts` reports it
      // as unknown. Checked BEFORE the generic message so the author gets the
      // ground and the replacement spelling instead of a spellcheck.
      const roOpt=(doc.genre&&REFUSED_OPT_IN[doc.genre])||null;
      for(const u of unk){
        // `RESERVED-PREFIX-ENFORCEMENT` (2026-08-23): CALL SITE 2b of 2 — the reserved `x-` prefix in
        // OPTION-KEY position, on the ordinary directive path. Checked before
        // the genre refusal and before the generic message, because a key the
        // language will never register is a stronger fact than either.
        if(isXReserved(u)) err(n,X_RESERVED_OPT(u));
        else if(roOpt && roOpt[u]!==undefined) err(n,REFUSED_OPT_IN_GENRE(u,doc.genre));
        else err(n,'unknown option "'+u+'="'+didYouMean(u+'=',[...OPT_KEYS].filter(k=>!belowOptVersion(k,doc.version)).map(k=>k+'=')));
        bad=true; }
      // `MEMBERSHIP-KEY-ACCEPTANCE`: the PER-GENRE option-key withdrawal, checked here —
      // after `unknown option`, so a key the LANGUAGE does not have keeps its
      // own answer, and before every value check, so a withdrawn key is never
      // told what its value would have meant. `gwHit` suppresses the id-value
      // rule below for the same key: ONE token, ONE error, the convention
      // `enumQ` already follows. The line is abandoned by the caller
      // (`if(badOpts(kw)) continue;`), so no cascade reaches the resolver and
      // the author never sees the `unknown group "…"` this ruling removes.
      const gwOpt=(doc.genre&&GENRE_WITHDRAWN_OPT[doc.genre])||null;
      const gwHit=new Set();
      if(gwOpt && !legacyHeader(doc.version)) for(const o in opts)
        if(gwOpt[o]!==undefined && allowed.includes(o)){
          err(n,WITHDRAWN_OPT_FROM_GENRE(o,doc.genre)); gwHit.add(o); bad=true; }
      // Retired spelling: `color=` → `fill=`. Fires only where
      // the key was accepted; on a directive that never took it the existing
      // `<directive> does not take color=` is still the right answer.
      if(opts.fill!==undefined && NO_INTERIOR.has(k)){ err(n,FILL_NO_INTERIOR(k)); bad=true; }
      if(opts.style!==undefined && NO_ITEM_STYLE.has(k)){ err(n,STYLE_NO_ITEM(k)); bad=true; }
      // 0.1 retirements: reported on every directive, because the
      // spelling left the language rather than moving between directives.
      for(const rk in RETIRED_OPT_KEYS)
        if(opts[rk]!==undefined&&!legacyPlaneKey(rk)){ err(n,RETIRED_OPT_KEYS[rk]); bad=true; }
      // `DRAWN-ANNOTATION-FORM`: the two `note=` refusals, in the order that gives
      // ONE error per line. `field` is checked first and unconditionally,
      // because it refuses the key at every version — telling a `figdown 0.2`
      // bitfield author to raise their header would send them to a version
      // that still refuses them. Every directive that does NOT list `note` in
      // its row falls through to the generic `<directive> does not take note=`
      // below, which is the right answer for `external`, `threshold`, `band`,
      // `bundle`, `plane`, `class` and `cell`: the key is in OPT_KEYS, so none
      // of them can report `unknown option` for a spelling the language has.
      if(opts.note!==undefined && allowed.includes('note')){
        if(k==='field'){ err(n,NOTE_ON_FIELD); bad=true; }
        else if(belowOptVersion('note',doc.version)){ err(n,NOTE_VERSION(doc.version)); bad=true; }
      }
      // `POSITIONAL-FLAG-SPELLING`: `mark=` is gated like every added spelling
      // (§13.7.2a). It has no prior meaning, so the message offers the two ways
      // out: raise the header, or keep the bare word the older header has.
      if(opts.mark!==undefined && allowed.includes('mark') && belowOptVersion('mark',doc.version)){
        err(n,MARK_VERSION(doc.version)); bad=true; }
      if(opts.weight!==undefined && allowed.includes('weight') && belowOptVersion('weight',doc.version)){
        err(n,WEIGHT_VERSION_MSG(doc.version)); bad=true; }
      // `RULE-POSITION-ENUMERATION`: RULE 2.4's enum half on the OPTION keys. One loop
      // for every enum-valued key, the same device the id-valued keys below
      // use — so a key that gains an enum grammar later is covered by
      // listing it in ENUM_OPT_KEYS, not by remembering to write a check.
      // It runs BEFORE the value checks and suppresses them for that key
      // (`enumQ`): ONE TOKEN, ONE ERROR. A quoted enum has not been
      // established to be IN the position at all, so reporting what its
      // CONTENT would have meant is premature — `shape="bkx"` says the
      // spelling is wrong, once, rather than the spelling and `unknown
      // shape` on one line. This is the convention `idErr` has followed at
      // every id position (a quoted id gets the ID RULE and
      // nothing else), `parseClassList` follows, and the `edge` scanner
      // follows by returning; the `figdown` header was made to follow it
      // here too, so all four sites agree.
      const enumQ=new Set();
      // a key the header's version does not have is refused once, by the
      // version gate above; its quoting is not a second error on the token
      for(const k of ENUM_OPT_KEYS)
        if(opts[k]!==undefined && allowed.includes(k) && optHasQ(optT,k) && !belowOptVersion(k,doc.version)){
          err(n,ENUM_BARE(k+'='+opts[k])); enumQ.add(k); bad=true; }
      for(const o in opts){
        if(RETIRED_OPT_KEYS[o]&&!legacyPlaneKey(o)) continue;          // already reported above
        if(o==='style'&&NO_ITEM_STYLE.has(k)) continue;   // `STYLE-KEY-SCOPE`: named above
        if(allowed.includes(o)) continue;
        if(k==='group'&&o==='in') err(n,'group does not take in= — nesting is one level (node in=group) in v0.1');
        else if(k==='signal'&&o==='class'&&doc.genre==='timing') err(n,SIGNAL_CLASS_GATED(doc.version));
        else if(o==='description'&&isNodeDesc(k,doc.genre)) err(n,NODE_DESC_GATED(k,doc.version));
        else if(o==='weight'&&!belowOptVersion('weight',doc.version)) err(n,WEIGHT_ON_ELEMENT(k));
        else err(n,k+' does not take '+o+'=');
        bad=true;
      }
      for(const o of ['fill','stroke'])
        if(opts[o]!==undefined && allowed.includes(o) && !isColor(opts[o])){
          err(n,'unknown color "'+opts[o]+'" (#hex or CSS color name)'); bad=true; }
      // §5 style enum — checked once, for every directive that takes style=
      if(opts.style!==undefined && allowed.includes('style') && !enumQ.has('style') && !STYLES.includes(opts.style)){
        err(n,'style must be solid|dashed|dotted'); bad=true; }
      if(opts.weight!==undefined && allowed.includes('weight') && !enumQ.has('weight') && !belowOptVersion('weight',doc.version) && !WEIGHTS.includes(opts.weight)){
        err(n,'weight must be thin|normal|thick'); bad=true; }
      // class= multi-value form: validate spelling here so every
      // directive that accepts class= shares one check; the parsed list is
      // re-derived at the push site via parseClassList.
      if(opts['class']!==undefined && allowed.includes('class')){
        const pc=parseClassList(opts['class'],optList(optT,'class'));
        if(!pc.ok){ err(n,pc.err); bad=true; }
      }
      // `QUOTING-RULES`: a STRING-typed option value in a whitespace-
      // delimited position is quoted — the same rule that governs a
      // positional string. Without the quotes `description=a b` silently
      // keeps only `a` and turns `b` into a surplus positional on a
      // different line of the diagnostic. There are TWO string-typed option
      // values: `description=` (`DESCRIPTION-KEY-SPELLING`, spelled `note=`
      // until then) and `present=` (`PRESENCE-CONDITION-EXPRESSION`). `present=""` is legal and is the
      // "conditional, condition not stated" form — an EMPTY quoted value,
      // not an unquoted one, so the same rule admits it.
      // `DRAWN-ANNOTATION-FORM`: THREE since `note=` revived. It is prose in the
      // same sense, and it revives with the value shape it retired with —
      // which is RULE 4.9 obligation 2 satisfied in the parser rather than
      // only on paper.
      for(const sk of ['description','present','note'])
        if(opts[sk]!==undefined && allowed.includes(sk) && !optQ(optT,sk)){
          err(n,sk+'= must be quoted: '+sk+'="'+opts[sk]+'" — '+Q_WHY); bad=true; }
      // `QUOTED-IDS`: `in=` and `plane=` are ID-VALUED options, so the
      // same rule that governs a positional id governs them. An empty value
      // keeps its directive-specific message (`threshold needs in=…`); a written
      // one that is quoted or not a legal id gets the ID RULE.
      for(const k of ['in','plane'])
        if(opts[k]!==undefined && allowed.includes(k) && !gwHit.has(k)){
          const e=idErr(opts[k], optHasQ(optT,k), null);
          if(e){ err(n,e); bad=true; }
        }
      // `RULE-POSITION-ENUMERATION`: RULE 2.4's enum half on the OPTION keys. One loop
      // for every enum-valued key, the same device the id-valued keys above
      // use — so a key that gains an enum grammar later is covered by
      // listing it once, not by remembering to write a check.
      return bad;
    };

    if(firstContent){
      firstContent=false;
      if(kw==='figdown'){
        if(kwQ) err(n,'a keyword is written bare: figdown');
        sawHeader=true;
        // `RULE-POSITION-ENUMERATION`: the version and the genre are both enum
        // positions (vocabulary-sources.tsv `figdown.version`,
        // `figdown.genre`), so both are BARE.
        //
        // ONE TOKEN, ONE ERROR — the convention `idErr` has followed at
        // every id position, and `parseClassList` and the
        // `edge` scanner follow too. A quoted token has not been established
        // to be IN the position at all, so reporting what its CONTENT would
        // have meant is premature: `figdown 0.1 "blok"` says the spelling is
        // wrong, once, rather than the spelling and `unknown genre` on one
        // line. So the quoting check runs first and suppresses the value
        // check for that token, exactly as `badOpts` does for `shape=`.
        const hq1=!!posh[1], hq2=!!posh[2];
        // `STATECHART-GENRE-SCOPE`: the language version is now a SET, not a constant, so every
        // message that echoes a corrected header echoes the version the
        // author actually declared — an author on `0.2` must not be shown a
        // `0.1` example. An unrecognised version falls back to `0.1` for the
        // purpose of these examples only; it has already errored on its own.
        const verOK=!hq1 && LANG_VERSIONS.includes(pos[1]);
        const ver=verOK?pos[1]:'0.1';
        if(hq1) err(n,ENUM_BARE('figdown '+pos[1]+' <genre>'));
        else if(hq2) err(n,ENUM_BARE('figdown '+ver+' '+pos[2]));
        if(!hq1 && !LANG_VERSIONS.includes(pos[1])) err(n,'unsupported version "'+(pos[1]||'')+'" (expected '+LANG_VERSIONS.join(' or ')+')');
        // 0.1: the genre token is REQUIRED. `bitfield`/`table`/`timing`
        // documents declare their kind in their content, but `block`,
        // `topology` and `flowchart` share the SAME vocabulary
        // (node/edge/group) and differ only in default flow — so the header
        // is the ONLY place such a document states which kind of figure it
        // is, and omitting it destroys the distinction with no recoverable
        // fallback. The message lists the legal values so an authoring
        // agent fixes it in one step — the values legal AT THE DECLARED
        // VERSION, since listing `statechart` to a `figdown 0.1` author would
        // name a genre that document may not use.
        const GENRES=GENRES_BY_VERSION[ver];
        const GLIST='('+GENRES.join('|')+')';
        if(pos[2]===undefined) err(n,'figdown header requires a genre '+GLIST);
        else if(hq2){ /* the quoting error above is this token's one error */ }
        else if(pos[2]==='wave') err(n,RETIRED_WAVE);
        else if(!GENRES.includes(pos[2])){
          // A genre that exists but only LATER is its own diagnostic, not
          // `unknown genre`. core §13.7 forbids guessing a version, and the
          // author's one-step fix is to raise the header — which the message
          // SPELLS OUT, because "unknown genre statechart" would send them
          // looking for a typo that is not there. The trailing `— write: …`
          // is the same shape WRONG_VERSION_WORD ends with: name the fix, do
          // not leave the author to derive it.
          const later=verIdx(ver)<0?undefined:Object.keys(GENRES_BY_VERSION)
            .sort((a,b)=>verIdx(a)-verIdx(b))
            .find(v=>verIdx(v)>verIdx(ver) && GENRES_BY_VERSION[v].includes(pos[2]));
          if(later) err(n,'genre "'+pos[2]+'" requires figdown '+later+' (this document declares '+ver+') — write: figdown '+later+' '+pos[2]);
          else err(n,'unknown genre "'+pos[2]+'" '+GLIST);
        }
        else{ doc.genre=pos[2];
          // The DECLARED language version is part of the model (core §12.5
          // `header.version`): a reader must be able to tell what contract
          // the author wrote against without re-reading the source.
          doc.version=ver;
          // genre defaults (`GENRE-NAMESPACE`/`DEFAULT-VALUE-SELECTION`): flowchart figures flow down —
          // the census-dominant direction; an explicit `flow` directive overrides.
          // `statechart` takes the SCENE default (`right`) and adds no rule
          // of its own — `STATECHART-GENRE-SCOPE` lands a dispatch point, not a layout.
          if(pos[2]==='flowchart') doc.flow='down'; }
        // §1: a directive line carrying positional arguments its grammar does
        // not accept MUST be rejected — the header is a directive like any other
        if(pos.length>3) err(n,'unexpected argument "'+pos[3]+'"');
        badOpts('figdown');
        continue;
      } else { err(n,HEADER_FIRST); }
    } else if(kw==='figdown'){ err(n,'duplicate version header'); continue; }

    // `RESERVED-PREFIX-ENFORCEMENT` (2026-08-23): CALL SITE 1 of 2 — the reserved `x-` prefix in
    // KEYWORD position. It sits here, above every other keyword answer, for
    // two reasons: no registered keyword begins `x-`, so it can pre-empt
    // nothing legitimate; and every downstream answer this would otherwise
    // reach (`not allowed in genre <g>`, `not valid inside <block>`,
    // `unrecognized line`) is a message about a typo, which is what §8.4 of
    // decisions/registry.md measured and what this replaces.
    // It sits BELOW the first-line header check deliberately: "first line
    // must be figdown …" is the more important thing to tell an author, and
    // an `x-` first line reports both, exactly as it reported two before.
    if(isXReserved(kw)){ err(n,X_RESERVED_KW(kw)); continue; }

    // Retired spelling: `colw` → `width`. Keyword naming
    // discipline — one lowercase word, borrowed standard terminology; `colw`
    // was the only invented abbreviation in the registry. Reported wherever
    // it appears (inside a block or not) so the migration is unmissable.
    if(kw==='colw'){ err(n,'colw has been renamed: use width (one lowercase word; the table block scopes it to columns)'); continue; }

    // Retired spellings: four keywords whose names collided with
    // something else in the language.
    //  - `line` collided with the model's own `line` field (the source line
    //    number every element carries) and read as "draw a line", which it is
    //    not; §2.6's prose already called it a guide. 0.1 (`THRESHOLD-KEYWORD-SPELLING`) renamed
    //    that replacement again, to `threshold`, so this message names the
    //    CURRENT spelling — a two-hop migration is one lookup, not two;
    //  - `fill` read as "fill colour" (which was `color=` then) and was also an
    //    option key, so one word lived in two namespaces; §2.6's prose already
    //    called it a range band. 0.1 gave the word back to the OPTION-KEY
    //    namespace only (`color=` → `fill=`); the KEYWORD stays retired, so
    //    `fill` at line start is still this error. §10 records the declared
    //    exception to `UNSAFE-DEFAULT-ELIMINATION` that this one-directional reuse costs;
    //  - `route` sat three characters from the document-level `routing`, which
    //    is ALSO an option key on the same directive, so a typo produced
    //    another legal directive instead of an error, and `route` is a domain
    //    noun in a topology figure (`SHAPE-ENUM-VOCABULARY`: no domain nouns in the presentation
    //    vocabulary) while the directive means geometric waypoints;
    //  - `render` was a verb naming a zone that admits only geometry
    //    (`pin` — and, until 0.1, `path` and `routing`), and it
    //    collided with the renderer
    //    and the render options of §7. `layout` is the cross-tool word for
    //    this half of a diagram language, and the zone it opens carried the
    //    `# --- layout` comment convention before it became a keyword.
    // 0.1 (`EDGE-GEOMETRY-CONSTRUCTS`) added `path` and `routing` to this block, and they are
    // the first entries in it that name NO replacement. `route`'s own message
    // has to change with them: it pointed at `path`, which no longer exists,
    // so it now states the whole chain and ends where the others end.
    if(kw==='line'){ err(n,'line has been renamed: use threshold (a labelled reference value drawn across the target'+"'"+'s box; "line" now only names a source line number, and the 0.1 replacement `guide` was itself retired) (MIGRATIONS 0.1)'); continue; }
    if(kw==='fill'){ err(n,'fill has been renamed: use band (a range band; the KEYWORD is retired — fill= is the presentation option key)'); continue; }
    if(kw==='route'){ err(n,'route has been WITHDRAWN: it was renamed path, and path was withdrawn from the language (`EDGE-GEOMETRY-CONSTRUCTS`). There is no replacement spelling. Delete the line: the edge draws under auto layout.'+WITHDRAWN_WHERE); continue; }
    if(kw==='path'){ err(n,RETIRED_PATH); continue; }
    if(kw==='routing'){ err(n,RETIRED_ROUTING); continue; }
    if(kw==='render'){ err(n,'render has been renamed: use layout (the zone takes only pin — geometry, not presentation) (MIGRATIONS 0.1)'); continue; }
    if(kw==='wrap'){ err(n,RETIRED_WRAP); continue; }
    if(kw==='boundary'){ err(n,RETIRED_BOUNDARY); continue; }
    if(kw==='layer'){ err(n,RETIRED_LAYER); continue; }
    // `PAINT-ORDER-CONSTRUCT`: `plane` joins this block. RULE 6.2 placement — the
    // spelling left the LANGUAGE, not one genre, so it fires wherever it
    // appears at line start, in every genre, AHEAD of the `GENRE-KEYWORD-ALLOWLIST` allowlist. A
    // `plane` line under `bitfield` gets the withdrawal, not "not allowed in
    // genre bitfield", which would be true and useless.
    if(kw==='plane'&&!legacyPlane(doc)){ err(n,RETIRED_PLANE); continue; }
    if(kw==='guide'){ err(n,RETIRED_GUIDE); continue; }
    if(kw==='wave'){ err(n,RETIRED_WAVE); continue; }
    if(kw==='size'){ err(n,RETIRED_SIZE); continue; }
    if(kw==='plot'){ err(n,'plot has been renamed: use chart (plot reads as an imperative — the reason render was retired — while every other block opener is a noun; ECharts, Chart.js and Mermaid all name the object a chart) (MIGRATIONS 0.1)'); continue; }

    // typed-block children
    if(cur && ['field','break','cell','width','signal','gap'].includes(kw)){
      if(badOpts(kw)) continue;
      if(cur.type==='bitfield' && kw==='field'){
        // Compact form (C bit-field convention): field F1:16,F2:8 SYN:1 ...
        // — bare name:width items separated by commas and/or spaces, no
        // per-field options. Classic form: field <name> <width> [options].
        // Classic form: field <name> <width-in-bits|*> [fill=] [description=]
        //                                             [present=]
        // Conditional presence was a POSITIONAL FLAG until 0.1:
        // `optional` (…0.1), `conditional` (0.1…0.1),
        // `optional` again (`PRESENCE-FLAG-SPELLING`). `PRESENCE-CONDITION-EXPRESSION` replaces the flag with
        // `present=`, an option key whose value is the presence CONDITION as
        // authored prose. Tri-state: key absent = no presence claim;
        // present="" = conditional, condition not stated; present="C = 1" =
        // conditional, condition stated.
        // '*' = variable-length field: fills the remainder of the current row.
        // At most one '*' per bitfield block (maintainer A):
        // '*' is "row remainder / trailing blob", not present-only-if-and-fixed
        // (use `present=`) and not multi-segment TLV (use table / description=
        // / v0.2).
        const cname=pos[1], cw=pos[2];
        if(cname!==undefined && (/^\d+$/.test(cw||'')&&+cw>=1 || cw==='*')){
          // `QUOTING-RULES`: the CLASSIC form's name is a whitespace-
          // delimited string position, so it is quoted. The compact form's
          // names are comma-delimited and stay bare (see below).
          if(!posq[1]){ err(n,'field name must be quoted in the classic form: field "'+cname+'" '+cw+' — '+Q_WHY); continue; }
          if(cw!=='*'&&notFinite(cw)){ err(n,NOT_FINITE(cw)); continue; }
          const fextra=pos[3];
          if(fextra==='optional'){ err(n,RETIRED_FIELD_OPTIONAL); continue; }
          if(fextra==='conditional'){ err(n,RETIRED_FIELD_CONDITIONAL); continue; }
          if(fextra!==undefined){ err(n,'unexpected argument "'+fextra+'"'); continue; }
          // `BITFIELD-REPETITION-CONSTRUCT`: `index=` states that this field is one element
          // of a repeated run. It is refused on a `*` field: `*` already means
          // "the length is not in the document", so "an element of unstated
          // width, n times" states nothing at all — two indeterminacies
          // multiplied, with a picture that would look like knowledge.
          if(cw==='*' && opts.index!==undefined){
            err(n,'index= does not apply to a * field: * means the length is NOT in the document, so "an element of unstated width, repeated" asserts nothing a reader could use. Give the repeated element its real width and put the range on it (field "Segment List" 128 index="0..Last Entry"), or keep * and drop index='); continue; }
          const irange=parseIndexRange(opts.index);
          if(!irange.ok){ err(n,irange.err); continue; }
          if(cw==='*'){
            if(cur.starCount){ err(n,'only one * field is allowed per bitfield (* fills the remainder of the row)'); continue; }
            cur.starCount=1;
          }
          cur.fields.push({name:cname,w:cw==='*'?'*':+cw,present:opts.present,
                           index:irange.val,
                           fill:opts.fill,stroke:opts.stroke,
                           cls:parseClassList(opts['class'],optList(optT,'class')).ids,
                           description:opts.description,line:n});
          cur.rowFields=true;
          continue;
        }
        // Compact form (C bit-field convention): field a:1,b:2,"Long Name":16
        //
        // 0.1: the list is read from `pos` — the OPTION-STRIPPED token
        // stream — not from the raw source line, so line-wide options apply
        // to every item.
        //
        // `COMMA-LIST-WHITESPACE`: the list is ONE whitespace-free token (RULE 3.1 —
        // a positional list must terminate, and whitespace is the only
        // terminator available). `field a:1, b:2` used to be accepted and is
        // now an error: one policy for every comma list in the language.
        // `QUOTING-RULES`: an ELEMENT is comma-delimited, so it is bare unless it
        // contains whitespace, a comma, a quote, a paren or `#` — and the
        // quotes now protect a comma inside the element too (`LINK-OPERATOR-IN-IDS` splitList).
        const items0=pos.slice(1);
        if(!items0.length||!items0.some(t=>t.includes(':'))){ err(n,'field needs <name> <width-in-bits>, or a name:width list'); continue; }
        // `BITFIELD-REPETITION-CONSTRUCT`: `index=` is CLASSIC-FORM ONLY in v0.1. Every
        // other `field` option is LINE-wide on the compact form, which is
        // right for presentation and for a shared condition — and wrong here:
        // one index range applied to every item in the list would say that
        // each of them repeats over the SAME indices, which is a claim no
        // author has yet wanted to make and which the drawing cannot show.
        if(opts.index!==undefined){
          err(n,'index= is not available on the compact field form — the range would apply LINE-wide, saying that every item repeats over the same indices. Write the repeated element in the classic form on its own line: field "<name>" <width> index=0..7'); continue; }
        if(items0.length>1){
          err(n,'field: the item list is ONE comma-delimited token — unexpected argument "'+items0[1]+'" (write field a:1,b:2 with no space after the comma; quote a name that contains whitespace: "Long Name":16) (MIGRATIONS 0.1)'); continue; }
        let bad=null; const parsed=[];
        for(const el of splitList(posT[1],0)){
          const it=el.v; if(!it) continue;
          const m=/^(.+):(\d+|\*)$/.exec(it);
          if(!m||(m[2]!=='*'&&+m[2]<1)){
            bad=it.includes(':')
              ? 'bad item "'+it+'" (expected name:width)'
              : 'bad item "'+it+'" (expected name:width; quote a name that contains spaces: "Long Name":16)';
            break; }
          const nm=m[1];
          // Bit-width overflow (genre doc: "beyond `word` on a NON-SPANNING
          // field"). A classic `field X 128` wider than the row is the
          // documented spanning case and stays legal; the compact form is the
          // C bit-field convention, where an item must fit its storage unit,
          // and its options are LINE-wide, so no single item in the list can
          // say "this one is meant to span". So an over-word compact item is
          // the overflow.
          if(m[2]!=='*' && notFinite(m[2])){ bad=NOT_FINITE(m[2]); break; }
          if(m[2]!=='*' && +m[2]>cur.word){
            // The suggestion spells the CLASSIC form, and the classic name is
            // QUOTED (`QUOTING-RULES`). Until 0.1 this string said
            // `write "field P 64"` — a second line error, so a user who
            // followed the diagnostic was told off twice.
            bad='"'+nm+':'+m[2]+'" is wider than word='+cur.word+' — a compact item must fit one row; write it in the classic form to span rows: field "'+nm+'" '+m[2]; break; }
          if(m[2]==='*'){
            if(cur.starCount){ bad='only one * field is allowed per bitfield (* fills the remainder of the row)'; break; }
            cur.starCount=1;
          }
          parsed.push({name:nm,w:m[2]==='*'?'*':+m[2]});
        }
        // On error, still keep any items parsed before the bad one so a
        // second `*` does not also cascade into "bitfield has no fields".
        if(parsed.length){
          // 0.1: line-wide options apply to every item in the list.
          for(const it of parsed) cur.fields.push({name:it.name,w:it.w,present:opts.present,
                                                   fill:opts.fill,stroke:opts.stroke,
                                                   cls:parseClassList(opts['class'],optList(optT,'class')).ids,
                                                   description:opts.description,line:n});
          cur.rowFields=true;
        }
        if(bad){ err(n,bad); continue; }
      } else if(cur.type==='bitfield' && kw==='break'){
        if(pos.length>1){ err(n,'unexpected argument "'+pos[1]+'"'); continue; }
        // `break` ends the row after the fields declared since the block
        // opened (or since the previous break). With none there is nothing to
        // break — genre doc: "break with no preceding field in the current row".
        // Spelled `wrap` until 0.1 (`ROW-BREAK-NAMING`): in CSS/typography `wrap` is
        // AUTOMATIC reflow — a mode — while this is an EXPLICIT break, an
        // event; CSS Fragmentation calls exactly this "a forced break …
        // explicitly indicated by the … author" and HTML spells it `br`.
        // is a line error. A field that ends exactly on a row boundary still
        // counts: it IS the preceding field of the row being closed.
        if(!cur.rowFields){ err(n,'break has no preceding field in the current row'); continue; }
        cur.fields.push({wrap:true,line:n});
        cur.rowFields=false;
      } else if(cur.type==='table' && kw==='width'){
        if(cur.width){ err(n,'duplicate width'); continue; }
        // 0.1: `width auto,90,auto,25%` — ONE comma-delimited token —
        // is the canonical spelling; it terminates at the first whitespace
        // instead of consuming the rest of the line. The space form
        // `width auto 90 auto 25%` stays accepted (same reasoning as `rank`);
        // mixing the two on one line is an error.
        // `POSITIONAL-LIST-SPELLING`: comma form only; the space form is retired.
        const wtoks=pos.slice(1);
        if(wtoks.length>1){
          err(n,'width takes ONE comma-delimited token: write width '+joinListForm(wtoks)+' — the space form is retired (MIGRATIONS 0.1)'); continue; }
        const vals=wtoks.length?splitList(posT[1],0).map(e=>e.v):[];
        if(!vals.length){ err(n,'width needs one value per column (auto | <px> | <n>%)'); continue; }
        let badw=null;
        const parsed=vals.map(v=>{
          if(v==='auto') return {t:'auto'};
          // 0.1: a `px` SUFFIX is rejected. `pin width=90px` was
          // already an error, and RULE 4.4 says two constructs that share a
          // spelling on purpose must share the value grammar too.
          // 0.5: `0` and `0%` drew a zero-width column, while
          // `pin width=0` is refused. RULE 4.4: one spelling, one value grammar.
          // A zero with a unit (`0px`) gets this error too, not the unit hint.
          let m=/^(\d+(?:\.\d+)?)(?:%|px)?$/.exec(v);
          if(m && notFinite(m[1])){ badw=NOT_FINITE(m[1]); return null; }
          if(m && !(+m[1]>0)){ badw='bad width "'+v+'" — a column needs a positive width (auto | <px> | <n>%)'; return null; }
          m=/^(\d+(?:\.\d+)?)$/.exec(v);
          if(m) return {t:'px',v:+m[1]};
          m=/^(\d+(?:\.\d+)?)%$/.exec(v);
          if(m) return {t:'pct',v:+m[1]};
          badw=/^\d+(?:\.\d+)?px$/.test(v)
            ? 'bad width "'+v+'" — write the number without a unit: '+v.replace(/px$/,'')+' (auto | <px> | <n>%)'
            : 'bad width "'+v+'" (auto | <px> | <n>%)';
          return null;
        });
        if(badw){ err(n,badw); continue; }
        cur.width={vals:parsed,line:n};
      } else if(cur.type==='table' && kw==='cell'){
        // cell h<k>,<c> | <r>,<c> fill=…  (h1..hN = header tiers top-down;
        // data rows 1-based below the delimiter row);  cell <r> highlight
        // 0.1 (RULE 1.1a): a grid ADDRESS is a point, so the two-part
        // form is parenthesised — `cell (h1,2)`, `cell (3,4)`. The
        // single-valued row form (`cell 3 highlight`) is not a point and
        // stays bare, exactly as `threshold offset=50%` does.
        const cadr=pos[1]||'';
        if(/^h?\d+,\d+$/.test(cadr)){
          err(n,'cell address is now a paren point: cell ('+cadr+') — a bare comma pair is a list of two numbers, not an address (MIGRATIONS 0.1)'); continue; }
        const rc=/^\((h?)(\d+),(\d+)\)$/.exec(cadr)||/^(h?)(\d+)$/.exec(cadr);
        // `RULE-POSITION-ENUMERATION`: `highlight` is a bare keyword FLAG
        // (vocabulary-sources.tsv `cell.highlight`), so RULE 2.4 governs it
        // exactly as it governs an enum value: `cell 1 "highlight"` used to
        // be accepted and set the row mark. The index is found first so the
        // quotedness can be read off `posh` at the SAME index.
        const hli=pos.indexOf('highlight');
        const keyForm=rowMarkKey(doc.version);
        if(hli>0&&keyForm){ err(n,BARE_HIGHLIGHT); continue; }
        if(hli>0&&posh[hli]){ err(n,ENUM_BARE('cell '+pos[1]+' highlight')); continue; }
        // `POSITIONAL-FLAG-SPELLING`: `mark=` is the key form. The version gate and
        // the bare-enum rule ran above, with every other key; what is left is
        // its value, a comma list drawn from ROW_MARKS with no repeats.
        let markVals=null;
        if(opts.mark!==undefined){
          markVals=opts.mark.split(',');
          const bm=markVals.find(v=>!ROW_MARKS.includes(v));
          if(bm!==undefined){ err(n,'unknown row mark "'+bm+'" — mark= takes a comma list of '+ROW_MARKS.join('|')); continue; }
          if(new Set(markVals).size!==markVals.length){ err(n,'duplicate row mark in mark='+opts.mark); continue; }
        }
        const hl=hli>0||markVals!==null;
        const cextra=pos.slice(2).find(x=>x!=='highlight');
        if(cextra!==undefined){ err(n,'unexpected argument "'+cextra+'"'); continue; }
        // any §5 presentation attribute is annotation enough to address a cell
        const cpres=opts.fill!==undefined||opts.stroke!==undefined;
        if(!rc||(!cpres&&!opts['class']&&!hl)){ err(n,rowMarkText(doc.version,'cell needs ([h]<row>,<col>) with fill=…/class=…, or <row> highlight')); continue; }
        { const big=[rc[2],rc[3]].find(x=>x!==undefined&&notFinite(x)); if(big){ err(n,NOT_FINITE(big)); continue; } }
        if(!rc[1]&&+rc[2]===0){ err(n,'row 0 is retired — address header tiers as h1..hN (top-down)'); continue; }
        // `ROW-HIGHLIGHT-CELL-FILL-COLLISION`: `highlight` is a ROW mark, `fill=` is a CELL
        // mark, and both paint the SAME channel — the cell interior. Written
        // for one cell they used to resolve silently, and the resolution ran
        // the wrong way: the flag was DISCARDED and never reached the model.
        // Two keys for one channel with a silent precedence is the `color=`
        // and the §8.4 `fill=`/`stroke=` defect, and this project's answer to
        // it has always been a named line error, never a precedence rule.
        if(hl&&rc[3]!==undefined){ err(n,rowMarkText(doc.version,CELL_HL_ON_CELL)); continue; }
        if(hl&&rc[3]===undefined){
          if(rc[1]){ err(n,'highlight applies to data rows only'); continue; }
          if(cpres||opts['class']!==undefined){ err(n,rowMarkText(doc.version,CELL_HL_ROW_OPTS)); continue; }
          cur.rowmarks=cur.rowmarks||[];
          cur.rowmarks.push({r:+rc[2],line:n});
        } else if(rc[3]!==undefined&&(cpres||opts['class'])){
          cur.marks=cur.marks||[];
          // One cell, one mark line: a second line for the
          // same cell used to be dropped at paint time, where the first
          // mark won and the second's options vanished without a word. As
          // with `duplicate width`, the second line is the error.
          const dupMk=cur.marks.find(m=>m.hdr===!!rc[1]&&m.r===+rc[2]&&m.c===+rc[3]);
          if(dupMk){ err(n,'duplicate mark for cell ('+rc[1]+rc[2]+','+rc[3]+') — first on line '+(dupMk.line+lineBase)+'; write all its options on that one line'); continue; }
          cur.marks.push({hdr:!!rc[1],r:+rc[2],c:+rc[3],fill:opts.fill,stroke:opts.stroke,
                          cls:parseClassList(opts['class'],optList(optT,'class')).ids,line:n});
        } else { err(n,rowMarkText(doc.version,'cell needs ([h]<row>,<col>) with fill=…/class=…, or <row> highlight')); }
      } else if(cur.type==='timing' && kw==='signal'){
        const name=pos[1], lane=pos[2];
        if(!name||!lane){ err(n,'signal needs <name> <lane>'); continue; }
        if(pos.length>3){
          // 0.5: option-key position in LANE mode. `splitOpts`
          // keeps an unregistered `k=v` positional here (a lane may hold `=`),
          // so an `x-` key never reached `badOpts` and earned the surplus-
          // argument text. It is still option-key position (`RESERVED-PREFIX-ENFORCEMENT`'s second
          // call site, reached by a third path), and gets the same answer.
          const xk=/^([^=]+)=/.exec(pos[3]);
          if(xk && isXReserved(xk[1])) err(n,X_RESERVED_OPT(xk[1]));
          else if(posq[2]&&!posq[1]) err(n,'signal takes a name and a lane, not an id and a label: the name IS the label — write signal "'+pos[2]+'" '+pos[3]+(pos.length>4?' …':''));
          else err(n,'unexpected argument "'+pos[3]+'"');
          continue; }
        // `TIMING-LANE-ALPHABET`: `2`-`9` LEFT the alphabet. WaveDrom's schema gives
        // them "value with color 2".."value with color 9" and `=` "value
        // (default color 2)", so `=` and `2` are the same brick and a
        // WaveDrom-literate reader counts every contiguous value cell as
        // needing a data entry. FigDown instead drew the digit CHARACTER as
        // the box label and consumed no entry, so `x..=3=5x data=cfg,val`
        // read as four data cells to them and as boxes cfg,3,val,5 here —
        // legal, different, and silent. Named diagnostic, not `unknown
        // character`, because the author's mental model is the thing to fix.
        if(/[2-9]/.test(lane)){ err(n,RETIRED_LANE_DIGIT); continue; }
        if(!/^[01pnx=.]+$/.test(lane)){ err(n,'lane may contain only 0 1 p n x = .'); continue; }
        //  / `TYPED-BLOCK-SILENT-FALLBACK`: data= is ABSENCE vs presence. An empty value, empty
        // members (a,,b), or a count that does not match the lane's `=`
        // cells are all line errors — never silent drop or shift.
        // Spelled `labels=` until 0.1 (`SIGNAL-DATA-KEY-SPELLING`): WaveDrom's own key is
        // `data`, "an array of signal labels" naming every value cell, and
        // after the `2`-`9` retirement (`TIMING-LANE-ALPHABET`) the two scopes coincide exactly.
        let labels;
        if(opts.data!==undefined){
          if(opts.data===''){ err(n,'data= must not be empty'); continue; }
          // `LINK-OPERATOR-IN-IDS`/2g: split on UNQUOTED commas, so a quoted
          // element protects its own comma (`data="a,b"` is ONE label).
          // Before this the tokenizer discarded quotedness before the split
          // and the language had no spelling at all for such an element.
          // Whether a data= element SHOULD be allowed to contain a comma is
          // deliberately left open (202 elements observed, 0 needing one, and
          // the construct is experimental) — this only makes it expressible.
          const parts=optList(optT,'data').map(e=>e.v);
          if(parts.some(p=>p==='')){ err(n,'data= must not contain empty members'); continue; }
          const eqN=(lane.match(/=/g)||[]).length;
          if(parts.length!==eqN){
            err(n,'data= has '+parts.length+' label'+(parts.length===1?'':'s')+', expected '+eqN+' (one per = in the lane)');
            continue;
          }
          labels=parts;
        }
        cur.signals.push({name,lane,labels,
                          cls:parseClassList(opts['class'],optList(optT,'class')).ids,
                          fill:opts.fill,stroke:opts.stroke,line:n});
      } else if(cur.type==='timing' && kw==='gap'){
        // `TYPED-BLOCK-SILENT-FALLBACK`: integer only (no parseInt truncation of 1.5→1), no silent
        // duplicates, range checked after the block closes (needs all lanes).
        const raw=pos[1];
        if(raw===undefined||!/^\d+$/.test(raw)){ err(n,'gap needs a non-negative integer cycle'); continue; }
        if(pos.length>2){ err(n,'unexpected argument "'+pos[2]+'"'); continue; }
        if(notFinite(raw)){ err(n,NOT_FINITE(raw)); continue; }
        const t=+raw;
        if(cur.gaps.some(g=>g.t===t)){ err(n,'duplicate gap at cycle '+t); continue; }
        cur.gaps.push({t,line:n});
      } else { err(n,'"'+kw+'" not valid inside '+cur.type); }
      continue;
    }
    cur=null; // any other keyword closes the block
    // Dynamic-profile reserved words keep their dedicated message (before `GENRE-KEYWORD-ALLOWLIST`).
    if(kw==='page'||kw==='set'||kw==='pulse'){
      err(n,'"'+kw+'" is reserved for the dynamic profile (not in v0.1)'); continue; }
    // `SEQUENCE-TIME-GAP`: a genre REFUSAL is consulted BEFORE the typed-block
    // child exemption below, because `gap` is BOTH — `timing`'s child keyword
    // and the one spelling `sequence` refused that is also a child word. Left
    // in the old order, `gap "T1 fires"` in a sequence document answered
    // `"gap" is a typed-block child — it needs a bitfield/table/timing block
    // above it`, which is TRUE OF THE LANGUAGE and says nothing about the
    // ruling the author has actually run into. This clause fires only for a
    // spelling that is a child keyword AND refused by this genre, so no other
    // genre's answer moves; every other refused or withdrawn word reaches its
    // own message through the ordinary chain below.
    if(sawHeader && doc.genre && CHILD_KW.has(kw) &&
       REFUSED_IN[doc.genre] && REFUSED_IN[doc.genre][kw]){
      err(n, REFUSED_IN_GENRE(kw, doc.genre)); continue; }
    // `GENRE-KEYWORD-ALLOWLIST`: after closing a typed region, top-level keywords
    // must be in the header genre allowlist. Child keywords still use the
    // "needs a bitfield/table/timing above" path when they appear with no cur.
    if(sawHeader && doc.genre && GENRE_KW[doc.genre] && !CHILD_KW.has(kw) && !GENRE_KW[doc.genre].has(kw)
       && !(legacyHeader(doc.version) && GENRE_WITHDRAWN[doc.genre] && GENRE_WITHDRAWN[doc.genre][kw])
       && !(kw==='plane' && legacyPlane(doc))){
      // `GENRE-NODE-SPELLING`: a word this genre SPELLS DIFFERENTLY is not an
      // unknown word, and "not allowed in genre statechart" would send an
      // author looking for a construct they cannot have instead of the one
      // they already wrote. The named diagnostic says which word and why.
      // (`edge`/`flowline`/`transition` never reach here — they are
      // dispatched by their own scanner above.)
      if(NODE_SPELLINGS.has(kw) && GENRE_NODE_KW[doc.genre])
        err(n, WRONG_WORD(kw, GENRE_NODE_KW[doc.genre], doc.genre));
      // `SCENE-KEYWORD-MEMBERSHIP`: same argument one step further. A word this genre
      // WITHDREW is not an unknown word either, and the author holding it
      // needs the ground, not a spellcheck.
      else if(GENRE_WITHDRAWN[doc.genre] && GENRE_WITHDRAWN[doc.genre][kw])
        err(n, WITHDRAWN_FROM_GENRE(kw, doc.genre));
      // `SEQUENCE-TIME-GAP`/`SEQUENCE-PARTICIPANT-GROUPING`: and one step further again. A word this genre
      // REFUSED is not an unknown word either, and it is not a withdrawal —
      // the author needs the ruling's ground and the spelling that works.
      else if(REFUSED_IN[doc.genre] && REFUSED_IN[doc.genre][kw])
        err(n, REFUSED_IN_GENRE(kw, doc.genre));
      else
        err(n,'"'+kw+'" is not allowed in genre '+doc.genre+didYouMean(kw,GENRE_KW[doc.genre]));
      continue;
    }
    if(badOpts(kw)) continue;

    // `CONTENT-LAYOUT-ZONE-SPLIT`: layout zone — after `layout`, only layout directives are legal
    if(sawLayout && !LAYOUT_DIRECTIVES.has(kw) && kw!=='layout'){
      err(n,'"'+kw+'" is a semantic directive — it must appear before the layout zone (`CONTENT-LAYOUT-ZONE-SPLIT`)');
      continue;
    }

    // `SEQUENCE-GENRE-VOCABULARY`: the `sequence` genre's four own directives.
    // Dispatched BEFORE the switch and scoped by `doc.genre`, which is what
    // keeps `state` reaching `statechart`'s node parser under `statechart` —
    // `GENRE-VOCABULARY-OBLIGATION` in the dispatcher, not only in the allowlist.
    if(doc.genre==='sequence' && SEQ_KW.has(kw)){
      parseSeqDirective(kw,n,pos,posq,posh,opts,optT); continue; }

    switch(kw){
      case 'title': {
        if(sawTitle){ err(n,'duplicate title line'); break; }
        // 0.1: the string MUST be quoted. `title` was the only
        // directive that accepted an unquoted string containing spaces —
        // `node`, `class`, `group` and `external` all report
        // `unexpected argument "…"` for the second word — and the
        // rest-of-line form carried three defects of its own: a title
        // could never contain a `#` (the comment scanner cut it), inner
        // quotes ended up inside the value, and escapes resolved ONLY in
        // the quoted form, so `title A\nB` and `title "A\nB"` produced
        // different values for the same visible text. One form, one
        // meaning: the token is a normal quoted string and the generic
        // tokenizer above has already resolved its escapes.
        // `DRAWN-ANNOTATION-FORM`: read the POSITIONALS, not the raw token stream.
        // `title` took no options until this release, so `tk.toks[1]` and
        // `tk.toks.length>2` were the same thing as `pos[1]` and
        // `pos.length>2`. They stop being the same thing the moment the line
        // may carry `note=`, and testing the raw stream would report the
        // annotation as a surplus positional. This is `OPTION-POSITION-PARSING`'s lesson (`bundle`
        // and `threshold` read `posq` for exactly this reason) applied to the
        // one directive that had never needed it.
        const t0v=pos[1], t0q=posq[1];
        if(t0v===undefined||!t0q){ err(n,'title needs a quoted string: title "<text>" (MIGRATIONS 0.1)'); break; }
        if(pos.length>2){ err(n,'unexpected argument "'+pos[2]+'"'); break; }
        doc.title=t0v; sawTitle=true;
        // The figure-level note lives on the document, not on an element —
        // there is no element for it to live on, which is the whole reason
        // `title` is an acceptor.
        if(opts.note!==undefined) doc.note=opts.note;
        break;
      }
      case 'class': {
        // semantic class (`CATEGORICAL-MEANING-MAPPING`): meaning + presentation defaults declared
        // once; elements join via class=<id>; the legend strip derives
        const id=pos[1];
        { const e=idErr(id,posh[1],'class needs an id'); if(e){ err(n,e); break; } }
        if(classIds.has(id)){ err(n,'duplicate class "'+id+'"'); break; }
        // 0.1 (`CLASS-EMPTY-MEANING`): the meaning field is syntactically MANDATORY and
        // its value may be EMPTY — the language's own absent/""/"text"
        // tri-state (`EMPTY-LABEL-STATE`, `EMPTY-LABEL-DIRECTIVE-COVERAGE`), the same rule labels already follow.
        //   class x            -> line error (the field is missing)
        //   class x ""         -> legal; the author claims NO meaning, so the
        //                         class is pure attribute grouping and draws
        //                         no legend entry
        //   class x "Hot path" -> legal; the entry is drawn
        // The test is ABSENCE, never truthiness: `!pos[2]` treated `""` as
        // missing, which is exactly the collapse `EMPTY-LABEL-STATE` exists to prevent.
        if(pos[2]===undefined){ err(n,'class needs a meaning: class '+id+' "<meaning>" (write "" to declare no meaning: the class then groups attributes only and draws no legend entry)'); break; }
        if(!posq[2]){ err(n,'class meaning must be quoted: class '+id+' "'+pos[2]+'" — '+Q_WHY); break; }
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        classIds.add(id);
        // `plane=` on a class is the members' default plane (an element's own
        // `PAINT-ORDER-CONSTRUCT`: `plane=` is withdrawn, so a class carries the
        // FOUR §5 attributes it can still set. The paint-order attribute is
        // gone from the language, not merely off this directive.
        doc.classes.push({id,label:pos[2],fill:opts.fill,stroke:opts.stroke,
                          style:opts.style,weight:opts.weight,plane:legacyPlane(doc)?opts.plane:undefined,line:n});
        break;
      }
      // `FLOWCHART-ROLE-KEYWORDS`: `process` / `decision` / `terminator` DESUGAR to
      // `node` plus a `role` field. One case, four spellings, so there is
      // exactly one place where a node is built and no second id namespace:
      // a role line shares the node/group/external/typed-block id space and
      // is addressable by `edge`, `pin` and `rank` like any node.
      //
      // A bare `node` under `flowchart` stays ROLE-UNSTATED — it does NOT
      // default to `process`. `UNSAFE-DEFAULT-ELIMINATION` §3: a default is legitimate only when
      // being wrong is harmless, and a flowchart node may be a datastore, an
      // annotation or a state, so `role:"process"` by default would let the
      // model assert a falsehood the figure cannot be inspected to catch.
      // `GENRE-NODE-SPELLING`: `state` joins the same case. It is `node` renamed
      // for one genre, not a role — a statechart node has exactly one kind,
      // so there is no role to record and `role` stays null, exactly as a
      // bare `node` does. The DRAWING was unchanged too (`shape=box` default),
      // which is what let the five corpus figures migrate byte-identically;
      // 0.4 gave `state` its own derived geometry (KW_SHAPE, rounded)
      // because the box default was making the genre's `SHAPE-ENUM-VOCABULARY` rule unfollowable.
      case 'process': case 'decision': case 'terminator':
      case 'state':
      case 'node': {
        const role=(kw==='node'||kw==='state')?null:kw;
        const id=pos[1];
        { const e=idErr(id,posh[1],kw+' needs an id'); if(e){ err(n,e); break; } }
        if(dupId(id)){ err(n,'duplicate id "'+id+'"'); break; }
        if(opts.width!==undefined||opts.height!==undefined){ err(n,kw+' does not take width=/height= — use a pin line'); break; }
        // Geometry is DERIVED from the role, and `shape=` overrides the
        // DRAWING only. §12.7: presentation is not meaning on its own, so
        // `decision q "…" shape=box` is still a decision in the model — the
        // role is the model, the shape is how it happens to be drawn.
        const shape=opts.shape||(role?ROLE_SHAPE[role]:KW_SHAPE[kw]||'box');
        if(RETIRED_SHAPES[shape]){ err(n,RETIRED_SHAPES[shape]); break; }
        if(!SHAPES.includes(shape)){ err(n,'unknown shape "'+shape+'" ('+SHAPES.join('|')+')'); break; }
        if(pos[2]!==undefined&&!posq[2]){ err(n,kw+' label must be quoted: '+kw+' '+id+' "'+pos[2]+'" — '+Q_WHY); break; }
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        nodeIds.add(id);
        // `OMITTED-LABEL-RECORDING`: an omitted label is recorded as ABSENT (null), never silently
        // replaced by the id — a reading agent must be able to tell "the author
        // wrote no label" from "the author's label happens to equal the id".
        // Display falls back to the id in render(), so the figure is unchanged.
        doc.nodes.push({id,label:pos[2]!==undefined?pos[2]:null,shape,role,fill:opts.fill,stroke:opts.stroke,
                        style:opts.style,cls:parseClassList(opts['class'],optList(optT,'class')).ids,
                        note:opts.note,desc:opts.description,
                        group:opts['in']||null,plane:opts.plane||'base',line:n});
        break;
      }
      case 'group': {
        const id=pos[1];
        { const e=idErr(id,posh[1],'group needs an id'); if(e){ err(n,e); break; } }
        if(dupId(id)){ err(n,'duplicate id "'+id+'"'); break; }
        if(pos[2]!==undefined&&!posq[2]){ err(n,'group label must be quoted: group '+id+' "'+pos[2]+'" — '+Q_WHY); break; }
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        groupIds.add(id);
        let ggap;
        if(opts.gap!==undefined){
          // the numeric-value rule: exact number grammar (non-negative, including 0 for flush)
          if(!/^\d+(\.\d+)?$/.test(opts.gap)){ err(n,'gap must be a non-negative number'); break; }
          ggap=parseFloat(opts.gap);
          if(!isFinite(ggap)){ err(n,NOT_FINITE(opts.gap)); break; }
          if(ggap<0){ err(n,'gap must be a non-negative number'); break; }
        }
        doc.groups.push({id,label:pos[2]!==undefined?pos[2]:null,fill:opts.fill,stroke:opts.stroke,
                         style:opts.style,gap:ggap,cls:parseClassList(opts['class'],optList(optT,'class')).ids,
                         note:opts.note,
                         plane:opts.plane||null,line:n});
        break;
      }
      case 'plane': {
        // Reached only under a header that still declares `plane` (see
        // `legacyPlane`); under `figdown 0.3` or later the keyword is refused
        // before dispatch.
        const id=pos[1];
        { const e=idErr(id,posq[1],'plane needs an id'); if(e){ err(n,e); break; } }
        if(planeIds.has(id)){ err(n,'duplicate plane id "'+id+'"'); break; }
        if(pos[2]!==undefined&&!posq[2]){ err(n,'plane label must be quoted: plane '+id+' "'+pos[2]+'" — '+Q_WHY); break; }
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        let z=doc.planes.length;
        const zi=opts['z-index'];
        if(zi!==undefined){
          if(!/^-?\d+$/.test(zi)){ err(n,'z-index must be a number'); break; }
          z=parseInt(zi,10);
        }
        planeIds.add(id);
        doc.planes.push({id,label:pos[2]!==undefined?pos[2]:null,z});
        break;
      }
      case 'external': {
        // external I/O endpoint (`EXTERNAL-EDGE-ENDPOINTS`): "the outside world", not a
        // participant node. Referenced by edges like a node, pinnable for
        // layout, NEVER drawn as a shape — the edge simply ends open at an
        // invisible anchor, optionally with the small label beyond the end.
        // Shares the node/group/block id namespace. Of the §5 attributes it
        // can carry only the two that need no drawn shape: `text=` (the label
        // colour) and `plane=` (organizational, exactly as on a node).
        // Spelled `boundary` until 0.1 (`EXTERNAL-ENDPOINT-NAMING`): three standards claim that
        // word for the OPPOSITE meaning (UML ECB «boundary» is an internal
        // interface object, C4 System_Boundary is a dashed grouping container,
        // BPMN's is an event), and this spec's own prose had already stopped
        // using it — §2.8 says "declares an external I/O endpoint".
        const id=pos[1];
        { const e=idErr(id,posh[1],'external needs an id'); if(e){ err(n,e); break; } }
        if(dupId(id)){ err(n,'duplicate id "'+id+'"'); break; }
        if(pos[2]!==undefined&&!posq[2]){ err(n,'external label must be quoted: external '+id+' "'+pos[2]+'" — '+Q_WHY); break; }
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        boundaryIds.add(id);
        // `EMPTY-LABEL-STATE`: the `OMITTED-LABEL-RECORDING` batch never converted this line; `pos[2]||undefined`
        // collapsed an explicitly empty label into absence. Same form as the
        // other eight label-bearing directives now.
        doc.boundaries.push({id,label:pos[2]!==undefined?pos[2]:null,plane:opts.plane,line:n});
        break;
      }
      case 'flow': {
        if(sawFlow){ err(n,'duplicate flow directive'); break; }
        // `RULE-POSITION-ENUMERATION`: `flow.direction` is an enum position — bare.
        if(posh[1]){ err(n,ENUM_BARE('flow '+pos[1])); break; }
        if(!['right','down','left','up'].includes(pos[1])){ err(n,'flow needs right|down|left|up'); break; }
        if(pos.length>2){ err(n,'unexpected argument "'+pos[2]+'"'); break; }
        doc.flow=pos[1]; sawFlow=true; break;
      }
      case 'rank': {
        // 0.1: `rank a,b,c` — ONE comma-delimited token — is the
        // canonical spelling. It terminates at the first whitespace, so the
        // rest of the line stays free for future `key=` options, and it reads
        // as one list rather than as a directive whose arity is "the rest of
        // the line". The space form `rank a b c` is NOT deprecated and stays
        // accepted: options are extracted by shape (`key=`) from anywhere on
        // the line, so the space form blocks only a trailing bare positional.
        // Migration cost of the comma form is zero — it was unreachable
        // before (a comma-bearing id is not a legal id), so no document can
        // have used it. Mixing the two spellings on one line is an error.
        // `QUOTED-IDS`: the elements are read quote-aware, so
        // `rank "a",b` reports the ID RULE instead of the old — and simply
        // wrong — "do not mix the comma form with the space form", which
        // fired because the lexer split `"a",b` into two tokens.
        // `POSITIONAL-LIST-SPELLING` REVERSES `POSITIONAL-LIST-SPELLING`'s disposition: the SPACE form is
        // retired and `rank a,b,c` is the only spelling. `POSITIONAL-LIST-SPELLING` kept both on a
        // measured migration cost (360 downstream lines, 25 local); the
        // maintainer has since ruled that cost is not a language argument
        // before the freeze, and `POSITIONAL-LIST-SPELLING`'s own words concede the change is "a
        // notation-only improvement" — while the notation IS the language.
        // Two spellings of one meaning give a generating model two attractors
        // (`PRIOR-ART-BORROWING`), and this pair is the worst of the three because `bundle`
        // could not even detect a half-converted line.
        const rtoks=pos.slice(1), rT=posT.slice(1);
        if(rtoks.length>1){
          err(n,'rank takes ONE comma-delimited token: write rank '+joinListForm(rtoks)+' — the space form is retired (MIGRATIONS 0.1)'); break; }
        const rels=rtoks.length?splitList(rT[0],0):[];
        let badr=null;
        for(const e of rels){
          const m2=idErr(e.v,e.h,'rank ids must not be empty (write rank a,b,c)');
          if(m2){ badr=m2; break; }
        }
        if(badr){ err(n,badr); break; }
        const ids=rels.map(e=>e.v);
        if(ids.length<2){ err(n,'rank needs two or more node ids'); break; }
        doc.ranks.push({ids,line:n}); break;
      }
      case 'bundle': {
        // semantic link bundle (LAG / Ethernet Segment): the renderer draws
        // the dashed ellipse around the member links automatically
        const id=pos[1];
        { const e=idErr(id,posh[1],'bundle needs an id'); if(e){ err(n,e); break; } }
        if(bundleIds.has(id)){ err(n,'duplicate bundle id "'+id+'"'); break; }
        // `OPTION-POSITION-PARSING`: quotedness is tested `pos`-aligned (posq), so an option may
        // precede the label exactly as it may on node/group/class/plane.
        let restT=posT.slice(2), tlabel=null;   // `OMITTED-LABEL-RECORDING`: absent label stays absent
        if(posq[2]){ tlabel=pos[2]; restT=posT.slice(3); }
        // 0.1 (EXPERIMENTAL, `bundle` is a demoted construct):
        // the member list may be ONE comma-delimited token —
        // `bundle t1 "LAG" a--b,c--d` — so it terminates at whitespace
        // instead of resting entirely on the `A--B` shape test. The
        // whitespace-separated form stays accepted, including the trailing
        // comma per token (`a--b, c--d`) that the old member regex already
        // tolerated and that local documents already use; that tolerance is
        // why `bundle` — unlike `rank` and `width` — cannot reject "mixing":
        // the two spellings were never distinguishable here.
        //
        // `LINK-OPERATOR-IN-IDS`: a member is SPLIT on `--`, not matched by a
        // greedy two-id regex. With `--` banned inside an id the split is
        // total: exactly two parts, each a legal id, or the line is an
        // error. `a-x--b` no longer silently picks one of two readings.
        // `POSITIONAL-LIST-SPELLING`: comma form only; the space form is retired. It
        // is now detectable — a second positional token after the label is
        // the half-converted line the old tolerance could not report.
        if(restT.length>1){
          err(n,'bundle members take ONE comma-delimited token: write bundle '+id+(tlabel===null?'':' "'+tlabel+'"')+' '+joinListForm(restT.map(t=>t.v))+' — the space form is retired (MIGRATIONS 0.1)'); break; }
        // `CONNECTOR-IDENTITY-KEY`: a member is an endpoint PAIR or a connector ID,
        // in the same comma list, told apart by LEXIS and not by a flag: `--`
        // cannot occur inside an id (`LINK-OPERATOR-IN-IDS`), so a member either contains it and
        // is a pair or does not and is an id. RULE 5 is satisfied because each
        // form reaches input the other cannot — the pair form reaches ANONYMOUS
        // connectors, which have no id to name; the id form reaches PARALLEL
        // connectors, which no pair can address — so neither is a spelling
        // variant of the other. Mixed lists need no rule of their own: every
        // member resolves independently.
        //
        // `members` is the AUTHORED list in source order and is what the model
        // projects. `pairs` stays what it always was — the endpoint pairs the
        // ring geometry reads — and an id member appends its resolved pair to
        // it in the semantic pass below, once the connector it names exists.
        const pairs=[], members=[]; let badp=null;
        outerB:
        for(const t of restT){
          for(const s of splitList(t,0)){
            const mem=s.v.trim();
            // 0.5: an empty member is an error, as in rank and
            // class=; `e1,,e2` and a stray leading or trailing comma were
            // dropped silently, the one comma list that forgave them.
            if(!mem){ badp='bundle members must not be empty (write bundle '+id+(tlabel===null?'':' "'+tlabel+'"')+' a--b,c--d)'; break outerB; }
            if(s.h){ badp=ID_RULE; break outerB; }
            if(!mem.includes('--')){
              // A bare token. Under figdown 0.4 and below there is no id form,
              // so the answer is the one it always was: this is a malformed
              // pair. Naming the id form to a document that cannot write it
              // would send the author to a key their header does not have.
              if(belowOptVersion('id',doc.version)){
                badp='bad member "'+mem+'" (expected A--B)'; break outerB; }
              if(!isId(mem)){
                badp='bad member "'+mem+'" (expected A--B or a connector id)'; break outerB; }
              members.push({id:mem});
              continue;
            }
            const parts=mem.split('--');
            if(parts.length!==2||!isId(parts[0])||!isId(parts[1])){
              badp='bad member "'+mem+'" (expected A--B)'; break outerB; }
            pairs.push([parts[0],parts[1]]);
            members.push({a:parts[0],b:parts[1]});
          }
        }
        if(badp){ err(n,badp); break; }
        if(!members.length){ err(n,'bundle needs at least one member link A--B'); break; }
        bundleIds.add(id);
        // §5 on the derived ring: `fill=` stays the ring colour (stroke +
        // label) as before, `stroke=`/`text=` split it, `style=` picks the
        // dash (the conventional default is dashed), `plane=` orders this
        // ring against the other rings.
        doc.trunks.push({id,label:tlabel,pairs,members,stroke:opts.stroke,
                         style:opts.style,plane:opts.plane,line:n});
        break;
      }
      case 'threshold': {
        // horizontal threshold marker across the target's box:
        // threshold "<label>" in=<group|node> offset=<0..100>%
        // Spelled `guide` in an earlier release (`THRESHOLD-KEYWORD-SPELLING`): in every
        // vector editor a "guide" is an author-only construction line that is
        // never rendered, so the name was inverted; `threshold` is Grafana's,
        // with IETF RED/AQM min_th/max_th as the secondary source.
        // The target may be a GROUP or a single NODE, exactly like `band`
        // (§2.6: scope follows the meaning, `AUTHORING-INTENT-OVER-RENDERING`) — the pair is symmetric.
        // `OPTION-POSITION-PARSING`: `pos`-aligned quotedness — `threshold in=a "Thr" offset=50%`
        // is legal.
        // 0.1 (`THRESHOLD-VALUE-SCOPE`): NO `value=` and NO `ref=`. Zero corpus figures
        // carry a literal numeric value — every reference is a named
        // software-configurable register, and the name already lives in the
        // mandatory label. A second carrier has no demonstrated need.
        const glabel=posq[1]?pos[1]:null;
        if(glabel===null){ err(n,'threshold needs a quoted "<label>" first'); break; }
        if(pos.length>2){ err(n,'unexpected argument "'+pos[2]+'"'); break; }
        if(!opts['in']){ err(n,'threshold needs in=<node-or-group-id>'); break; }
        // 0.1: `at=` -> `offset=`. `at=` carried TWO value shapes —
        // a point in canvas px on `pin`, a percentage here — and no reader
        // can predict which applies without knowing the directive (RULE
        // 4.3). SVG already spells "a position along an extent, as a
        // percentage" `offset` (on <stop>), which is the same source the
        // paint keys come from, so nothing is invented.
        if(opts.at!==undefined){
          err(n,'threshold at= has been renamed: use offset=<0..100>% (at= is the pin POINT in canvas px; SVG spells a position along an extent "offset") (MIGRATIONS 0.1)'); break; }
        const m=/^(\d+(?:\.\d+)?)%$/.exec(opts.offset||'');   // % is mandatory (`BARE-FRACTION-VALUES`)
        if(!m||+m[1]<0||+m[1]>100){ err(n,'threshold needs offset=<0..100>% (with the % sign)'); break; }
        // §5: `stroke=` is the marker colour, `color=` the label colour,
        // `style=` picks the dash (default dashed), `plane=` orders this
        // marker against the other markers.
        doc.thresholds.push({label:glabel,target:opts['in'],pct:+m[1],
                         stroke:opts.stroke,style:opts.style,
                         plane:opts.plane,line:n});
        break;
      }
      case 'chart': {
        // chart family: chart <table-id> [type=bar3d]
        // rows -> X, columns -> Y, numeric cells -> Z (the table IS the data)
        // Spelled `plot` with `kind=bars3d` until 0.1 (`CHART-BLOCK-NAMING`).
        // 0.1 (`CHART-LEVEL-KEY`): `level=` is DELETED. Zero uses corpus-wide, zero
        // 3-D bar charts, zero requests; one in-repo example and two fixtures.
        // It was the only construct whose caption the ENGINE wrote rather than
        // the author, and its parseFloat grammar uniquely accepted `1e3`,
        // breaking the otherwise-uniform \d+(\.\d+)? numeric grammar. The
        // retirement message lives in RETIRED_OPT_KEYS.
        const tid=pos[1];
        { const e=idErr(tid,posh[1],'chart needs a table id'); if(e){ err(n,e); break; } }
        if(pos.length>2){ err(n,'unexpected argument "'+pos[2]+'"'); break; }
        const ptype=opts.type||'bar3d';
        if(ptype!=='bar3d'){ err(n,'unknown chart type "'+ptype+'" (bar3d)'); break; }
        // NB: the block discriminator is already `type`, so the chart-type
        // value is stored as `ctype` and surfaced in the model as `type`.
        doc.blocks.push({type:'chart',id:'chart_'+doc.blocks.length,tid,ctype:ptype,line:n});
        break;
      }
      case 'band': {
        // zone band: band "<label>" <pct>% | <a>..<b>%  in=<node|group> [extend=]
        // "band 15%" = 0..15; "band 15..35%" = the range in one token
        if(opts.from!==undefined||opts.to!==undefined){ err(n,'from=/to= retired — write the range positionally: band "<label>" 15% or band "<label>" 15..35%'); break; }
        // 0.1 (`BAND-LABEL-STATUS`): the label is MANDATORY and QUOTED. Until now
        // `band` had no label slot at ALL, so its complete model was
        // {target, from, to, extend, fill, line}; strip `fill=`, which §5/`PRESENTATION-AS-MEANING-CARRIER`
        // entitle a reader to discard, and a band asserted NOTHING — its
        // meaning rode on colour alone, which §5 declares must never happen.
        // Every interval region in the measured corpus is a NAMED one
        // (Headroom/Share/Guarantee, Latency/Block/Transmit, G/Y/R), and the
        // buffer-region figure was forced to carry those names in three
        // `class` declarations all literally spelled "region".
        // The label comes FIRST — the position every other labelled directive
        // in the language puts it in (`node`, `group`, `external`, `bundle`,
        // `threshold`), so one reader rule covers the whole vocabulary and
        // the sibling pair `threshold "X" in=… ` / `band "X" 15..35% in=…`
        // reads the same way. `OPTION-POSITION-PARSING` quotedness is `pos`-aligned, so an option
        // may still precede it.
        const flabel=posq[1]?pos[1]:null;
        if(flabel===null){ err(n,'band needs a quoted "<label>" first: band "<name>" <a>..<b>% in=<node-or-group-id> (a band with no label asserts nothing a reader may keep — fill= is presentation, and §5 forbids meaning riding on colour alone) (MIGRATIONS 0.1)'); break; }
        if(!opts['in']){ err(n,'band needs in=<node-or-group-id>'); break; }
        // 0.1: the `%` is MANDATORY, matching `threshold offset=` (`BARE-FRACTION-VALUES`).
        // `band 15`, `band 15-35` and `band 15%-35` all parsed before (the
        // separator was a hyphen until 0.1); one concept in one
        // document must not have two value grammars (RULE 4.4).
        // `RANGE-SPELLING`: the separator is `..`, and the HYPHEN form it
        // replaces gets its own named diagnostic. `15-35%` reads as
        // subtraction, and it was the language's SECOND range spelling — the
        // first being `index=` (`BITFIELD-REPETITION-CONSTRUCT`, same release), which is single-sourced
        // from Ada (ISO/IEC 8652 `1 .. 10`) and Pascal (ISO 7185
        // `array [1..10]`), both inclusive, with X.680's `SIZE(1..4)` already
        // cited by `bitfield`. `band` is EXPERIMENTAL (`CONSTRUCT-STATUS-TIERS`), so no
        // compatibility promise is owed; the diagnostic is owed anyway.
        if(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)%$/.test(pos[2]||'')){
          err(n,'the hyphen range "'+pos[2]+'" is no longer the spelling: write band "'+flabel+'" '+String(pos[2]).replace('-','..')+' in=… — FigDown has ONE range grammar, "..", and a hyphen between two numbers reads as subtraction (MIGRATIONS 0.1)'); break; }
        const m=/^(\d+(?:\.\d+)?)%$|^(\d+(?:\.\d+)?)\.\.(\d+(?:\.\d+)?)%$/.exec(pos[2]||'');
        if(!m){ err(n,'band needs a range with the % sign: band "<label>" <pct>% or band "<label>" <a>..<b>%'); break; }
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        const from=m[1]!==undefined?0:+m[2];
        const to=m[1]!==undefined?+m[1]:+m[3];
        if(from<0||to>100||from>=to){ err(n,'band range needs 0 <= from < to <= 100'); break; }
        // 0.1: `dir=` -> `extend=` (`UNSAFE-DEFAULT-ELIMINATION`: `dir` is HTML's text writing
        // direction; this says which way the band extends from its anchor).
        const fdir=opts.extend||'up';
        if(!['up','down','left','right'].includes(fdir)){ err(n,'extend must be up|down|left|right'); break; }
        // §5: `fill=` is the band fill; `stroke=` and/or `style=` draw the
        // band outline; `color=` is the label colour (with the
        // label); `plane=` orders this band against the other bands.
        doc.bands.push({label:flabel,target:opts['in'],from,to,dir:fdir,fill:opts.fill||'#e5e7eb',
                        stroke:opts.stroke,style:opts.style,plane:opts.plane,line:n});
        break;
      }
      // `ELEMENT-GEOMETRY-DIRECTIVE`: ONE directive for an element's declared geometry.
      // `at=` places it, `width=`/`height=` extend it; all three are optional
      // and at least one is required, because a `pin` line that declares
      // nothing is not a weaker constraint — it is a typo.
      case 'pin': {
        const id=pos[1], at=opts.at;
        const PIN_SHAPE='pin needs <id> and at=(<x>,<y>) and/or width=<px> and/or height=<px>';
        if(pos.length>2){ err(n,'unexpected argument "'+pos[2]+'"'); break; }
        // the numeric-value rule: value grammar is exactly -?\d+(\.\d+)? per component —
        // no scientific notation, no trailing junk, no multi-dot.
        // Negative values stay legal (canvas can place off-origin).
        { const e=idErr(id,posh[1],null); if(e){ err(n,e); break; } }
        if(!id){ err(n,PIN_SHAPE); break; }
        // 0.1 (RULE 1.1a): the pair is PARENTHESISED — at=(x,y).
        if(at!==undefined&&/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(at)){
          err(n,'pin at= now takes a paren point: at=('+at+') — a bare comma pair is a list of two numbers, not a point (MIGRATIONS 0.1)'); break; }
        const m=at===undefined?null:/^\((-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\)$/.exec(at);
        // A WRITTEN `at=` that does not parse is its own error, never the
        // whole-line shape message: the author declared a point and got the
        // point wrong, and telling them the line "needs an id" hides that.
        if(at!==undefined&&!m){ err(n,'pin at= needs a paren point: at=(<x>,<y>)'); break; }
        if(m&&(notFinite(m[1])||notFinite(m[2]))){ err(n,NOT_FINITE(notFinite(m[1])?m[1]:m[2])); break; }
        let badsz=false;
        const dim=(k)=>{                       // px only (`NON-NUMERIC-EXTENT`/`PERCENT-VALUES-LOST`)
          const v=opts[k]; if(v===undefined) return null;
          if(v===''){ err(n,k+' must be a positive number (px)'); badsz=true; return null; }
          if(/%$/.test(v)){ err(n,'percentage sizes are not in v0.1 — use px'); badsz=true; return null; }
          // 0.1 (RULE 4.4): the `width` KEYWORD and the `width=`
          // OPTION share one unit grammar — a bare number in px, `<n>%`, or
          // `auto`. `%` and `auto` are outside v0.1 SCOPE on `pin` (a node
          // has no containing extent for a percentage to resolve against,
          // and `auto` is what an absent extent already means), so each gets
          // its own named diagnostic instead of the generic number message.
          if(v==='auto'){ err(n,k+'=auto is the default — omit the key (a node with no width=/height= is already auto-sized)'); badsz=true; return null; }
          // the numeric-value rule: exact grammar \d+(\.\d+)? — rejects em/px suffixes,
          // hex (0x10), scientific notation, negatives, and zero. `at=`
          // keeps negatives; an extent is a box dimension and must be positive.
          if(!/^\d+(\.\d+)?$/.test(v)){ err(n,k+' must be a positive number (px)'); badsz=true; return null; }
          const f=parseFloat(v);
          if(!isFinite(f)){ err(n,NOT_FINITE(v)); badsz=true; return null; }
          if(f<=0){ err(n,k+' must be a positive number (px)'); badsz=true; return null; }
          return f;
        };
        const w=dim('width'), h=dim('height');
        if(badsz) break;
        // Declares nothing: no position and no extent (§3, `ELEMENT-GEOMETRY-DIRECTIVE`).
        if(!m&&w===null&&h===null){ err(n,PIN_SHAPE); break; }
        // single-valued PER ID (`REPEATED-DIRECTIVE-HANDLING` / ): `pin a` + `pin b` is fine,
        // `pin a` twice is a line error — one element cannot sit at two
        // places or carry two extents, and last-wins would silently delete
        // whichever keys the second line omitted.
        if(doc.pins[id]!==undefined){ err(n,'duplicate pin for "'+id+'"'); break; }
        doc.pins[id]={fx:m?parseFloat(m[1]):null,fy:m?parseFloat(m[2]):null,w,h,line:n};
        break;
      }
      case 'layout': {
        if(sawLayout){ err(n,'duplicate layout line'); break; }
        if(pos.length>1){ err(n,'layout takes no arguments'); break; }
        sawLayout=true; break;
      }
      case 'bitfield': {
        const id=pos[1];
        { const e=idErr(id,posh[1],'bitfield needs an id'); if(e){ err(n,e); break; } }
        if(dupId(id)){ err(n,'duplicate id "'+id+'"'); break; }
        if(BLK_LBL(n,kw,id,pos,posq)) break;
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        blockIds.add(id);
        // §5 on a typed block: `fill=` is the default cell fill, `stroke=`
        // the cell border colour, `text=` the block caption colour.
        // `TYPED-BLOCK-SILENT-FALLBACK`: word= empty or non-integer was a silent fallback/truncation
        // (word= → 32, word=8.5 → 8). Positive integer only; absence → 32.
        // Spelled `unit=` until 0.1 (`BITS-PER-ROW-KEY-NAMING`).
        let word=32;
        if(opts.word!==undefined){
          if(/^\d+$/.test(opts.word)&&notFinite(opts.word)){ err(n,NOT_FINITE(opts.word)); word=32; }
          else if(opts.word===''||!/^\d+$/.test(opts.word)||+opts.word<1){
            err(n,'word must be a positive integer');
            word=32; // keep a usable value so field lines still check
          } else word=+opts.word;
        }
        cur={type:'bitfield',id,label:pos[2]!==undefined?pos[2]:null,word,
             numbering:opts.numbering||'lsb0',fields:[],starCount:0,
             fill:opts.fill,stroke:opts.stroke,
             cls:parseClassList(opts['class'],optList(optT,'class')).ids,line:n};
        // 0.1: `numbering=` is REQUIRED — there is no default. Unlike an
        // absent label (which has a harmless rendering fallback), bit-numbering
        // direction has no harmless fallback: whichever value were defaulted,
        // the other half of the corpus would silently render a ruler that
        // asserts something false. Bit numbering is meaning, and under `MEANING-RECOVERY-SOURCE`
        // meaning comes from syntax, never from a silent default. The block
        // still opens (with the old lsb0 behaviour) so the `field` lines below
        // report their own problems in the same pass.
        if(opts.numbering===undefined) err(n,'bitfield requires numbering= (lsb0 or msb0)');
        else if(!['lsb0','msb0'].includes(cur.numbering)) err(n,'numbering must be lsb0 or msb0');
        doc.blocks.push(cur); break;
      }
      case 'table': {
        const id=pos[1];
        { const e=idErr(id,posh[1],'table needs an id'); if(e){ err(n,e); break; } }
        if(dupId(id)){ err(n,'duplicate id "'+id+'"'); break; }
        if(BLK_LBL(n,kw,id,pos,posq)) break;
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        blockIds.add(id);
        cur={type:'table',id,label:pos[2]!==undefined?pos[2]:null,cols:[],heads:[],rows:[],
             fill:opts.fill,stroke:opts.stroke,
             cls:parseClassList(opts['class'],optList(optT,'class')).ids,line:n};
        doc.blocks.push(cur); break;
      }
      case 'timing': {
        const id=pos[1];
        { const e=idErr(id,posh[1],'timing needs an id'); if(e){ err(n,e); break; } }
        if(dupId(id)){ err(n,'duplicate id "'+id+'"'); break; }
        if(BLK_LBL(n,kw,id,pos,posq)) break;
        if(pos.length>3){ err(n,'unexpected argument "'+pos[3]+'"'); break; }
        blockIds.add(id);
        cur={type:'timing',id,label:pos[2]!==undefined?pos[2]:null,signals:[],gaps:[],
             fill:opts.fill,stroke:opts.stroke,
             cls:parseClassList(opts['class'],optList(optT,'class')).ids,line:n};
        doc.blocks.push(cur); break;
      }
      // `step` was released: the §6 dynamic sketch uses
      // `page`/`set`/`pulse` only, and no genre claimed the word.
      case 'page': case 'set': case 'pulse':
        err(n,'"'+kw+'" is reserved for the dynamic profile (not in v0.1)'); break;
      case 'field': case 'break': case 'cell': case 'width': case 'signal': case 'gap':
        err(n,'"'+kw+'" is a typed-block child — it needs a bitfield/table/timing block above it'); break;
      default:
        err(n,'unrecognized line (unknown keyword "'+kw+'")');
    }
  }
  if(!sawHeader && text.trim()) { /* already reported on first content line */ }

  // semantic checks
  for(const nd of doc.nodes){
    if(nd.group && !groupIds.has(nd.group)) errs.push('Line '+nd.line+': unknown group "'+nd.group+'"'+didYouMean(nd.group,groupIds));
    if(nd.plane && !planeIds.has(nd.plane)) errs.push('Line '+nd.line+': unknown plane "'+nd.plane+'"');
  }
  for(const g of doc.groups){
    if(g.plane && !planeIds.has(g.plane)) errs.push('Line '+g.line+': unknown plane "'+g.plane+'"');
  }
  const grpOfNode=Object.create(null), grpSize=Object.create(null);
  for(const nd of doc.nodes) if(nd.group){ grpOfNode[nd.id]=nd.group; grpSize[nd.group]=(grpSize[nd.group]||0)+1; }
  const gEnd=groupEndpoint(doc.version);
  const endIds=gEnd?[...nodeIds,...boundaryIds,...groupIds]:[...nodeIds,...boundaryIds];
  for(const e of doc.edges){
    const ga=groupIds.has(e.a), gb=groupIds.has(e.b);
    if(!nodeIds.has(e.a)&&!ga&&!boundaryIds.has(e.a)) errs.push('Line '+e.line+': unknown endpoint "'+e.a+'"'+didYouMean(e.a,endIds));
    else if(ga&&!gEnd) errs.push('Line '+e.line+': '+GROUP_END_GATED(e.a,doc.version));
    if(!nodeIds.has(e.b)&&!gb&&!boundaryIds.has(e.b)) errs.push('Line '+e.line+': unknown endpoint "'+e.b+'"'+didYouMean(e.b,endIds));
    else if(gb&&!gEnd) errs.push('Line '+e.line+': '+GROUP_END_GATED(e.b,doc.version));
    // A group endpoint (figdown 0.7) is the group AS A UNIT. Three shapes have
    // no such reading and are refused by name rather than drawn as something.
    if(gEnd&&(ga||gb)){
      const empty=ga&&!grpSize[e.a]?e.a:(gb&&!grpSize[e.b]?e.b:null);
      if(ga&&gb&&e.a===e.b) errs.push('Line '+e.line+': an edge from group "'+e.a+'" to itself states nothing — a group endpoint is the group as a unit; connect two of its members instead');
      else if(empty) errs.push('Line '+e.line+': edge endpoint "'+empty+'" is a group with no members — there is no band to end on; put a node in it (in='+empty+') or connect to a node');
      else if(ga&&!gb&&grpOfNode[e.b]===e.a) errs.push('Line '+e.line+': "'+e.b+'" is a member of group "'+e.a+'" — containment is not an edge; an edge to a group is a relation with the whole group, from outside it');
      else if(gb&&!ga&&grpOfNode[e.a]===e.b) errs.push('Line '+e.line+': "'+e.a+'" is a member of group "'+e.b+'" — containment is not an edge; an edge to a group is a relation with the whole group, from outside it');
    }
    if(e.plane && !planeIds.has(e.plane)) errs.push('Line '+e.line+': unknown plane "'+e.plane+'"');
  }
  // ── `SEQUENCE-GENRE-VOCABULARY`: the `sequence` genre's semantic checks ────────
  // Everything here needs the WHOLE document, so none of it can live in
  // `parseSeqDirective`: forward references are legal (fixture 021 pins that
  // for the scene genres and the rule is language-wide), so an id can only be
  // resolved once every declaration has been read.
  if(doc.genre==='sequence'){
    const llIds=new Set(doc.lifelines.map(l=>l.id));
    const fragIds=new Set(doc.fragments.map(f=>f.id));
    const opIds=new Set(doc.operands.map(o=>o.id));
    // The `in=` OBJECT rule (`SEQUENCE-CONTAINMENT-SCOPE`), in one place because it is one rule: on
    // all five acceptors `in=` is sense 1 — *the element this one lives
    // inside* — and its value domain is a `fragment` or an `operand` id and
    // nothing else. The message names the domain AND the acceptor list,
    // because an author who wrote a lifeline id there has the relation right
    // and the object wrong, and needs to be told which.
    const IN_ACCEPTORS='message, operand, lifeline, state and fragment';
    const inErr=(line,val,what)=>{
      if(fragIds.has(val)||opIds.has(val)) return;
      errs.push('Line '+line+': unknown fragment or operand "'+val+'" — in= on a '+what+
        ' names the fragment or operand this '+what+' occurs inside'+
        (llIds.has(val)?', and "'+val+'" is a LIFELINE. A message already names its lifelines through its two endpoints; a state names its lifeline in slot 1. in= is containment, not participation':'')+
        '. Under sequence in= is accepted on '+IN_ACCEPTORS+' — five acceptors, all sense 1 (UML 2.5.1 §17.12.13: a StateInvariant and a CombinedFragment are both InteractionFragments, so an InteractionOperand contains them both) — and its value is always a fragment or an operand id (sequence.md, "in= — five acceptors")');
    };
    for(const l of doc.lifelines) if(l['in']) inErr(l.line,l['in'],'lifeline');
    for(const m of doc.messages){
      if(!llIds.has(m.a)) errs.push('Line '+m.line+': unknown lifeline "'+m.a+'"');
      if(!llIds.has(m.b)) errs.push('Line '+m.line+': unknown lifeline "'+m.b+'"');
      if(m['in']) inErr(m.line,m['in'],'message');
    }
    for(const st of doc.states){
      if(!llIds.has(st.ref)) errs.push('Line '+st.line+': unknown lifeline "'+st.ref+'" — state slot 1 REFERENCES a lifeline (it does not declare one: nothing in this genre refers to a state occurrence, so it takes no id of its own)');
      if(st['in']) inErr(st.line,st['in'],'state');
    }
    for(const f of doc.fragments) if(f['in']) inErr(f.line,f['in'],'fragment');
    // An operand's `in=` is MANDATORY and its object is narrower than the
    // general rule: a compartment belongs to a FRAGMENT, never to another
    // compartment, so an operand id there is a specific mistake with a
    // specific answer.
    for(const o of doc.operands)
      if(!fragIds.has(o['in']))
        errs.push('Line '+o.line+': unknown fragment "'+o['in']+'" — operand in= names a FRAGMENT'+
          (opIds.has(o['in'])?', not another operand: an operand is a compartment of a fragment, and a compartment has no compartments of its own (UML 2.5.1 §17.12.3: a CombinedFragment owns its operands)'
           :llIds.has(o['in'])?', not a lifeline: an operand is a compartment of a fragment, and a fragment spans lifelines rather than belonging to one'
           :''));
    // Two CONSECUTIVE `state` lines naming the same lifeline and the same
    // state name are a line error (draft §23.2). A state that has not changed
    // is never restated, so a genuine duplicate is always a mistake — and
    // because a transition is DERIVED from an adjacent pair, a reader
    // "tidying duplicates" could otherwise silently delete a fact.
    //
    // THE CHECK IS OPERAND-SCOPED (item 35, ruled 2026-08-17).
    // It used to compare each occurrence with the previous one IN DECLARATION
    // ORDER and never asked whether the two are reachable together, so an
    // `alt` whose `granted` operand ends `state c "INIT"` and whose `refused`
    // operand ends `state c "INIT"` was refused — while AT MOST ONE OF THOSE
    // TWO EVER HAPPENS, so neither can restate the other. The diagnostic was
    // right about the sequence and wrong about the figure, and
    // `examples/sequence/dhcp-lease.fd` carried the fact it could not draw in
    // a `description=` because of it.
    //
    // The scope is the CONTAINER (UML 2.5.1 §17.12.13: a StateInvariant is an
    // InteractionFragment, and an InteractionOperand contains the fragments
    // that occur when its branch is taken). So an occurrence is compared with
    // the most recent occurrence in a scope that ENCLOSES OR IS its own —
    // itself, its fragment, the document — and never with one in a SIBLING
    // operand, which is on a path it is exclusive with. Two consequences are
    // deliberate and are the answer to the "what is the lifeline in after the
    // fragment" question the item asked: an occurrence in an operand still
    // restates one written outside it (the outer state is on every path into
    // the branch), and an occurrence AFTER a fragment is compared with the
    // last one outside it, because which branch ran is exactly what the
    // figure does not say. Outside operands nothing changes: the linear
    // sequence is compared as before.
    // 0.6 (owner decision 2026-11-13, option A): a fragment BOUNDARY
    // resets the comparison. The scope rule above compared an occurrence AFTER
    // a fragment with the last one written outside it, and that refused a
    // document that is right: `state c "IDLE"`, an `alt` whose operand writes
    // `state c "WAIT"`, then `state c "IDLE"` again is a real transition back,
    // because which branch ran is exactly what the figure does not say. The
    // rule is now one sentence: an occurrence is compared only with the
    // lifeline's previous `state` when both sit in the SAME container and no
    // fragment or operand opens between them. Entering a fragment and leaving
    // one both reset it, so a restatement across a boundary (an outer `IDLE`,
    // then `IDLE` inside an operand) is no longer reported. A pair written in
    // one container with nothing between them, and a pair inside one operand,
    // are the linear check they always were.
    const boundaryLines=doc.fragments.map(f=>f.line).concat(doc.operands.map(o=>o.line));
    const lastState=Object.create(null);
    for(const st of doc.states.slice().sort((a,b)=>a.line-b.line)){
      // A state whose `in=` names nothing (reported above) has no scope, so it
      // is compared with nothing — and a later state of the lifeline is not
      // compared with anything before it either. One fault, one error.
      if(st['in']&&!fragIds.has(st['in'])&&!opIds.has(st['in'])){ lastState[st.ref]=null; continue; }
      const prev=lastState[st.ref]||null;
      const same=prev&&(prev.scope===(st['in']||''))&&!boundaryLines.some(l=>l>prev.line&&l<st.line);
      if(same&&prev.name===st.name)
        errs.push('Line '+st.line+': lifeline "'+st.ref+'" is already in state "'+st.name+
          '" — a state that has not changed is never restated, and a transition is derived from the adjacent pair, so a restatement would assert a transition that did not happen (sequence.md, "state here is NOT statechart\'s state")'+
          (doc.operands.length?'. Occurrences in DIFFERENT operands of one fragment are exclusive and do not restate each other; this pair is not that':''));
      lastState[st.ref]={name:st.name,line:st.line,scope:st['in']||''};
    }
    const SM=seqModel(doc);
    // A containment CYCLE is checked before anything that walks the chain, or
    // the walk terminates on a guard and every downstream answer is arbitrary.
    for(const id of SM.cycles)
      errs.push('Line '+SM.cont[id].el.line+': '+SM.cont[id].kind+' "'+id+
        '" is inside itself — in= containment is a tree, and a cycle denotes nothing at all');
    if(!SM.cycles.length){
      // THE ONE-LEVEL NESTING CAP (`SEQUENCE-CONTAINMENT-SCOPE`). A fragment may sit inside an
      // operand of ONE enclosing fragment and no deeper. The cap is taken on
      // the v0.1 `group` precedent — "one level is the whole of v0.1's
      // containment" (core §2.2, and the diagnostic `group does not take
      // in=`) — and it is a SCOPE decision, not a principle: a second level
      // lands on measured need, the same evidence any other cell needs.
      for(const f of doc.fragments){
        const anc=SM.chain(f['in']).filter(id=>SM.cont[id].kind==='fragment');
        if(anc.length>1)
          errs.push('Line '+f.line+': fragment "'+f.id+'" nests '+anc.length+
            ' levels deep (inside "'+anc[0]+'", inside "'+anc[anc.length-1]+'") — fragment nesting is capped at ONE level in v1: a fragment may sit in an operand of one enclosing fragment and no deeper. This is the v0.1 `group` precedent, where one level is the whole of the language\'s containment, and it is a scope decision rather than a principle — a second level lands on measured need (sequence.md, "Nesting is capped at ONE level"). Write the inner interaction as a sibling fragment, or state it in description=');
      }
      // CONTIGUITY (draft §28.1). A fragment's or operand's members must be a
      // CONTIGUOUS run in declaration order, and the reason is the MODEL and
      // not the drawing: an operand denotes the ORDERED RUN of the
      // occurrences it contains, so an occurrence that is not in it cannot
      // happen between two that are. Non-contiguous membership denotes
      // nothing (UML 2.5.1 §17.6).
      // One offending row is reported ONCE, against the DEEPEST container it
      // splits. A row inside an operand's span is inside that operand's
      // fragment too, so an un-deduplicated pass reports the same line twice
      // and the outer report's advice is wrong: writing `in=<fragment>` would
      // repair the fragment and leave the operand split. The deepest
      // container is the one whose `in=` actually fixes the document.
      const split=new Map();                      // row slot -> container id
      for(const id in SM.cont){
        const e=SM.extent[id];
        const kind=SM.cont[id].kind, aKind=(kind==='operand'?'an ':'a ')+kind;
        if(!e){
          errs.push('Line '+SM.cont[id].el.line+': '+kind+' "'+id+
            '" has no members — '+aKind+"'s extent is the span of the lines carrying in="+id+
            ', and a container with no extent asserts nothing');
          continue; }
        const own=new Set(SM.owned[id]);
        for(let s=e.lo;s<=e.hi;s++){
          if(own.has(s)) continue;
          const prev=split.get(s);
          if(prev===undefined || SM.chain(id).length>SM.chain(prev).length) split.set(s,id);
          break;
        }
      }
      for(const [s,id] of [...split.entries()].sort((a,b)=>a[0]-b[0])){
        const r=SM.rows[s], e=SM.extent[id];
        errs.push('Line '+r.line+': this '+r.kind+' line splits '+SM.cont[id].kind+' "'+id+
          '" (lines '+(SM.rows[e.lo].line+lineBase)+'–'+(SM.rows[e.hi].line+lineBase)+') — members must be CONTIGUOUS in declaration order. An operand denotes the ordered run of the occurrences it contains, so an occurrence that is not in it cannot happen between two that are (UML 2.5.1 §17.6; sequence.md, "in= — five acceptors"). Write in='+id+' on it, or move it outside the run');
      }
    }
  }
  for(const r of doc.ranks) for(const id of r.ids)
    if(!nodeIds.has(id)&&groupIds.has(id)) errs.push('Line '+r.line+': "'+id+'" in rank is a group, and rank takes nodes — rank its member nodes');
    else if(!nodeIds.has(id)) errs.push('Line '+r.line+': unknown node "'+id+'" in rank'+didYouMean(id,nodeIds));
  // `MARKER-TARGET-KINDS`: `in=` on `threshold`/`band` also resolves a REGION id —
  // a `bitfield`, `table` or `timing` block. This is a WIDENING of the value
  // domain, not a third sense of `in=` and not a new spelling: the relation is
  // sense 2 verbatim, *the element this one is drawn across*, and what changes
  // is only which declared ids the resolver will bind.
  //
  // It is UNGATED, and that is argued rather than assumed. A region-targeted
  // threshold did not merely mean something else before this release — it did
  // not PARSE. `threshold "Max" in=q offset=50%` over a `table q` answered
  // `unknown target "q" for threshold`, the same error a nonexistent id gets,
  // because this set was hard-coded to nodes and groups while `table <id>`
  // makes the id mandatory and `chart <table-id>` already consumes it from
  // another directive. So no `figdown 0.1` or `figdown 0.2` document changes
  // meaning and none becomes invalid; the only documents affected are ones
  // that produced no figure at all. Core §13.0.1's hazard — "a figure that
  // looks right and means something else" — needs two readings to choose
  // between, and here the alternative reading was an error message. That is
  // exactly why `note=` IS gated a few hundred lines up and this is not: the
  // key had a prior meaning, this had none. Nothing is added to the option
  // registry, so a reader of `figdown 0.2` consulting core §10 finds the same
  // 45 rows either way.
  //
  // The two WRED figures this unblocks are the whole of the measured demand
  // (core §9 `ANNOTATION-LOCATOR-SPLIT`). The locator COORDINATE grammar — `in=q(3)`, addressing a
  // row inside the region — is designed and deliberately NOT built: it has no
  // shipping consumer, and RULE 4.7 argues against spending a grammar before
  // one exists.
  const regionTarget=id=>blockIds.has(id);
  for(const gl of doc.thresholds)
    if(!groupIds.has(gl.target)&&!nodeIds.has(gl.target)&&!regionTarget(gl.target))
      errs.push('Line '+gl.line+': unknown target "'+gl.target+'" for threshold');
  for(const f of doc.bands)
    if(!groupIds.has(f.target)&&!nodeIds.has(f.target)&&!regionTarget(f.target))
      errs.push('Line '+f.line+': unknown target "'+f.target+'" for band');
  // `MEMBER-LIST-DUPLICATION`: a bundle member repeated in ONE member list is a
  // line error — the identity-model-proposal's probe 5, a live defect
  // independent of edge identity. `bundle t1 "T" a--b,a--b` used to parse
  // silently into a two-member bundle over one link. The duplicate test is
  // on the RESOLVED edge (the same *Edge* object each pair member resolves
  // to), not on the spelling, so `a--b,b--a` is caught too — two spellings
  // of an undirected pair that resolve to one edge are one member named
  // twice, not two. Stating the rule this way, rather than as "the same
  // string written twice", is deliberate: it is the form that survives the
  // future id-form member (§4.1 of the proposal) without a rewrite, because
  // an id and a pair spelling can resolve to the same edge too. `seen` is
  // per BUNDLE — each trunk's member list is checked against itself, not
  // against any other bundle's.
  //
  // `CONNECTOR-IDENTITY-KEY`: the loop walks the AUTHORED member list, so a member is
  // resolved by the form it was written in and the diagnostic names what the
  // author wrote. The duplicate test does not change and did not need to: it
  // was already bound to the resolved *Edge* object, which is exactly why an id
  // member and a pair member naming ONE connector are caught by it without a
  // second rule — the whole reason `MEMBER-LIST-DUPLICATION` was written that way.
  for(const t of doc.trunks){
    const seen=new Set();
    for(const m of (t.members||t.pairs.map(p=>({a:p[0],b:p[1]})))){
      // The written spelling, for every message this loop can produce.
      const spelled=m.id!==undefined?m.id:m.a+'--'+m.b;
      let hit=null;
      if(m.id!==undefined){
        // The id form. It resolves against the connectors of THIS SECTION and
        // nothing else: ids are unique per section (core §1) and a
        // cross-section reference is a line error by design, so an id from a
        // neighbouring section arrives here as an id this section never
        // declared — which is what the second message says, in the words that
        // are true for it.
        const named=doc.edges.filter(e=>e.id===m.id);
        // What the id DOES name, when it does not name a connector. The kind is
        // in the message because it is the whole of the author's next move: a
        // node id in a member list is a `bundle b "B" a--b` written short, and
        // a class id there is a different mistake entirely.
        const kind=nodeIds.has(m.id)&&!edgeIds.has(m.id)?'a node':
                   groupIds.has(m.id)?'a group':
                   boundaryIds.has(m.id)?'an external endpoint':
                   blockIds.has(m.id)?'a region':
                   classIds.has(m.id)?'a class':
                   bundleIds.has(m.id)?'a bundle':null;
        if(named.length===1) hit=named[0];
        else if(kind){
          errs.push('Line '+t.line+': bundle member "'+m.id+'" is '+kind+', not a connector — a bundle collects LINKS, so write the pair A--B or give the connector you mean an id= and name that');
          continue;
        } else {
          errs.push('Line '+t.line+': bundle member "'+m.id+'" is not a declared connector in this section (ids are unique per section, and a bare member names a connector by its id=)');
          continue;
        }
        // The ring reads endpoint pairs, so a resolved id member contributes
        // the pair its connector runs between. Nothing about the drawing is
        // authored here (`DOMAIN-CONVENTION-DIRECTIVES`) — which links the ring encloses is.
        t.pairs.push([hit.a,hit.b]);
      } else {
        const a=m.a, b=m.b;
        if((!nodeIds.has(a)&&!boundaryIds.has(a))||(!nodeIds.has(b)&&!boundaryIds.has(b))){
          const gq=[a,b].find(x=>!nodeIds.has(x)&&!boundaryIds.has(x)&&groupIds.has(x));
          errs.push('Line '+t.line+': '+(gq!==undefined?'"'+gq+'" in "'+a+'--'+b+'" is a group, and a bundle member is a link between two nodes — name the member link by its node ends or by its id=':'unknown endpoint in "'+a+'--'+b+'"')); continue; }
        const matches=doc.edges.filter(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a));
        if(matches.length===0){
          errs.push('Line '+t.line+': no edge between "'+a+'" and "'+b+'" for bundle member'); continue; }
        if(matches.length>1){
          // `CONNECTOR-IDENTITY-KEY` REPLACES probe 6's message. The old one cited `v0.1` in a 0.4
          // engine, stated a SCOPE EXCLUSION where the truth is "say which one
          // you mean", and named no remedy. Parallel links are the defining
          // case of a LAG, so a bundle that cannot name one member of three is
          // a construct whose definition and whose grammar disagree; now there
          // is a way out and the message is the place the author meets it.
          errs.push('Line '+t.line+': "'+a+'--'+b+'" matches '+matches.length+
            ' edges — the pair form addresses a connector only where ONE runs between the two nodes. Give the connector you mean an id= and write that id as the member (figdown 0.5)');
          continue; }
        hit=matches[0];
      }
      if(seen.has(hit))
        errs.push('Line '+t.line+': duplicate bundle member "'+spelled+'" — each member is stated once');
      else
        seen.add(hit);
    }
  }
  // `ELEMENT-GEOMETRY-DIRECTIVE`: `pin` has a SPLIT DOMAIN, and both halves are checked
  // here because both need the finished id sets.
  //   at=              nodes, groups and external endpoints;
  //   width=/height=   nodes ONLY — a group sizes to its members (D2 reached
  //                    the same conclusion independently), and an external
  //                    endpoint or a typed block derives its geometry from
  //                    its content, so an extent there is a claim the
  //                    renderer cannot honour. Silently ignoring it was the
  //                    0.1 defect; each now names its own subject.
  for(const id in doc.pins){
    const p=doc.pins[id];
    if(p.w!==null||p.h!==null){
      if(groupIds.has(id)){
        errs.push('Line '+p.line+': pin width=/height= do not apply to group "'+id+'" — groups size to their members'); continue; }
      if(boundaryIds.has(id)){
        errs.push('Line '+p.line+': pin width=/height= do not apply to external endpoint "'+id+'" — its geometry derives from its content'); continue; }
      const blk=doc.blocks.find(b=>b.id===id);
      if(blk){
        errs.push('Line '+p.line+': pin width=/height= do not apply to the '+blk.type+' block "'+id+'" — its geometry derives from its content'); continue; }
    }
    if(!nodeIds.has(id)&&!groupIds.has(id)&&!boundaryIds.has(id))
      errs.push('Line '+p.line+': pin of unknown id "'+id+'"');
  }
  { // 0.1 (§8.4), the class-mediated half. Rejecting `fill=` on the
    // `edge` LINE is not enough on its own: before this release the edge
    // renderer read `e.stroke||e.fill`, so a class carrying only `fill=`
    // painted edges through the fill channel, and `fill=` would have gone on
    // meaning "an edge's colour" by the back door.
    //
    // A class is a bundle of channel defaults for HETEROGENEOUS members, so
    // the rule is per channel, not per class: `fill` applies to members that
    // HAVE an interior and is inapplicable to those that do not. One class
    // can therefore still carry one meaning for both — `class hot "…"
    // fill=#fee2e2 stroke=#dc2626` paints the box of a node member and the
    // line of an edge member, with no key meaning two things and no second
    // legend entry for one meaning (`CATEGORICAL-MEANING-MAPPING`).
    //
    // What is forbidden is the case that would be SILENT: a class that sets
    // `fill=` and no `stroke=`, used by an edge. Ignoring it would drop the
    // edge's colour with nothing to warn on; honouring it would make `fill`
    // mean "stroke" for that member. So it is a line error that names the
    // key to add. `edge` was the only interior-less construct taking `class=`
    // until the `sequence` genre added three more (`message`, `fragment`,
    // `operand`), which is what 0.4 below is about.
    //
    // 0.1 (`CLASS-PAINT-REQUIREMENT`) added a SECOND half — a class that paints NEITHER
    // channel, joined by an edge, was a line error too — and 0.4 (`CLASS-CHANNEL-REACH`)
    // RETIRES that half. It is not deleted quietly: `CLASS-PAINT-REQUIREMENT`'s own release fixed
    // the harm it named. The stated defect was that such a class "shows
    // nothing in the legend", and the same release made the derived legend
    // draw the meaning with NO swatch (see the legend strip in `render`), so
    // the meaning does reach the reader. What survived was only "the member
    // takes its default paint" — which is exactly what 14 shipped `field`
    // members already get, legally, from meaning-only classes in
    // examples/gre.fd, quic.fd, srh.fd and showcase/tcp-header.fd. A rule that
    // cannot generalise past one collection was not a rule about channels. A
    // class that claims a meaning and declares no paint is therefore legal on
    // EVERY member (`CLASS-CHANNEL-REACH`, MIGRATIONS 0.4), which is also the form the
    // `sequence` genre is built on: `class` there carries what `group` (`SEQUENCE-PARTICIPANT-GROUPING`)
    // and `lost=` (`UNDELIVERED-MESSAGE-MARKING`) were refused in favour of, so a meaning with no paint
    // is that genre's designed idiom, not an oversight.
    //
    // `INTERIOR-LESS-ELEMENT-PAINT`'s half stands and now reaches EVERY collection that accepts
    // `class=` (`CLASS-CHANNEL-REACH`). Until 0.4 the loop below ran over `doc.edges`
    // alone, so `class k "K" fill=#eee` plus `message c -> s "m" class=k` was
    // accepted, painted nothing, and put the class in the legend — a message
    // has its own collection because it has a position in time (`SEQUENCE-ORDER-MODEL`), and
    // the check never looked there.
    //
    // THE CHANNEL SETS ARE DERIVED FROM WHAT EACH RENDERER READS, not from
    // what the directive tables accept — a key the drawing never consults is
    // not a channel the member HAS. Read off the `chan()` call sites in
    // `renderSequence` and the `rsAll`/`dashOf` sites in `render`:
    //   node, group, lifeline, state  fill, stroke, style   (box/pill: all three)
    //   edge, message                 stroke, style         (no interior)
    //   fragment, operand             stroke, style         (frame/rule; a
    //                                 fragment's interior would hide its own
    //                                 members, so it has no `fill=` to set)
    //   (0.7: `weight` joins every row whose outline or line is
    //   drawn with a stroke width — the first eight; a field, cell or signal
    //   is drawn on the block's own grid, so its rule weight is not its own)
    //   field, cell                   fill, stroke          (`style=` left both
    //                                 directives at `STYLE-KEY-SCOPE` and no `dashOf` reads
    //                                 `f.style`/`mk.style`)
    // A member with all three channels can never fail this test; the rows are
    // listed anyway, because the table is the rule and a missing row would
    // read as "not considered".
    //
    // TWO CASES FIRE, and both are declared paint that cannot arrive:
    //  (a) `fill=` with no `stroke=` on a class an INTERIOR-LESS member joins.
    //      Not caught by (b), because `fill=` plus `style=` would pass it: on
    //      a line `fill=` and `stroke=` NAME THE SAME CHANNEL (the same reason
    //      `fill=` on an `edge` LINE is refused), so an author who wrote
    //      `fill=` meant the line's colour and `style=` does not answer that.
    //  (b) a class whose channels are ALL channels the member lacks — the
    //      general shape, which reaches `style=`-only on a `field` or a `cell`.
    //      Guarded on the class declaring at least one channel, so a
    //      meaning-only class falls through it (`CLASS-CHANNEL-REACH`).
    // Both are per class, per channel — `INTERIOR-LESS-ELEMENT-PAINT`'s shape, for `INTERIOR-LESS-ELEMENT-PAINT`'s reason. A class
    // that also declares a channel the member HAS is fine and must stay fine:
    // `class hot "…" fill=#fee2e2 stroke=#dc2626` paints a node's box and an
    // edge's line from one meaning, and `class=hot,deprecated` splits one
    // meaning across two declarations (conformance case 308).
    const CLASS_CHANNELS={
      node:     {has:['fill','stroke','style','weight'], a:'a node'},
      group:    {has:['fill','stroke','style','weight'], a:'a group'},
      lifeline: {has:['fill','stroke','style','weight'], a:'a lifeline'},
      state:    {has:['fill','stroke','style','weight'], a:'a state'},
      edge:     {has:['stroke','style','weight'],        a:'an edge'},
      message:  {has:['stroke','style','weight'],        a:'a message'},
      fragment: {has:['stroke','style','weight'],        a:'a fragment'},
      operand:  {has:['stroke','style','weight'],        a:'an operand'},
      field:    {has:['fill','stroke'],         a:'a field'},
      cell:     {has:['fill','stroke'],         a:'a cell'},
      signal:   {has:['fill','stroke'],         a:'a signal'},
    };
    const clsChan=(x,kind)=>{
      const K=CLASS_CHANNELS[kind];
      const claimed={};             // channel -> class id that already set it on THIS element (`CLASS-CHANNEL-COLLISION`)
      for(const cid of (x.cls===undefined||x.cls===null?[]:(Array.isArray(x.cls)?x.cls:[x.cls]))){
        const c=doc.classes.find(y=>y.id===cid);
        if(!c) continue;                                   // unknown id: its own error
        const decl=['fill','stroke','style','weight'].filter(k=>c[k]!==undefined);
        if(!decl.length) continue;                         // meaning only — legal (`CLASS-CHANNEL-REACH`)
        if(!K.has.includes('fill')&&c.fill!==undefined&&c.stroke===undefined){
          errs.push('Line '+x.line+': class "'+cid+'" sets fill= but no stroke=, and '+K.a+' has no interior — add stroke= to the class (it paints '+K.a.replace(/^an? /,'the ')+'; fill= keeps painting members that have an interior) (MIGRATIONS 0.1)');
          continue; }
        if(!decl.some(k=>K.has.includes(k))){
          errs.push('Line '+x.line+': class "'+cid+'" declares only '+decl.map(k=>k+'=').join(' and ')+', and '+K.a+' has no such channel — add '+K.has.map(k=>k+'=').join(' or ')+' to the class (they paint '+K.a.replace(/^an? /,'the ')+'; the key it declares keeps painting members that have that channel) (MIGRATIONS 0.4)');
          continue; }
        // `CLASS-CHANNEL-COLLISION`: two CARRIED CLASSES binding the SAME paint
        // channel on one element is a line error — §8's own rule ("a repeated
        // option key on ONE line is a line error, never last-wins") one level
        // up, closing the hole a class boundary opened in it. The check is
        // per element, per channel the member actually has (K.has): the
        // first carried class to set a channel CLAIMS it, and a later class
        // repeating a claimed channel is refused by name. Element-direct
        // `fill=`/`stroke=`/`style=` is untouched — it already overrides
        // every class (rigidity, `LAYOUT-STABILITY`) and is not a second class SOURCE.
        // `class=hot,deprecated` in conformance case 308 is the shape this
        // must keep legal: each channel comes from exactly one class.
        for(const k of K.has){
          if(c[k]===undefined) continue;
          if(claimed[k]!==undefined){
            // a channel the document's version lacks is no way out (weight=, figdown 0.7)
            const other=K.has.filter(o=>o!==k&&!belowOptVersion(o,doc.version)).map(o=>o+'=').join('/');
            errs.push('Line '+x.line+': classes "'+claimed[k]+'" and "'+cid+'" both set '+k+'= on this element — one channel, one class: move one class\'s paint to a different channel ('+other+'), or carry only one of them');
          } else {
            claimed[k]=cid;
          }
        }
      }
    };
    for(const x of doc.nodes) clsChan(x,'node');
    for(const x of doc.groups) clsChan(x,'group');
    for(const x of doc.edges) clsChan(x,'edge');
    for(const x of (doc.messages||[])) clsChan(x,'message');
    for(const x of (doc.lifelines||[])) clsChan(x,'lifeline');
    for(const x of (doc.states||[])) clsChan(x,'state');
    for(const x of (doc.fragments||[])) clsChan(x,'fragment');
    for(const x of (doc.operands||[])) clsChan(x,'operand');
    for(const b of doc.blocks){
      if(b.fields) for(const f of b.fields) clsChan(f,'field');
      if(b.marks)  for(const mk of b.marks) clsChan(mk,'cell');
      if(b.signals) for(const sg of b.signals) clsChan(sg,'signal');
    }
  }
  { // class references must resolve (closed grammar)
    const chk=(cls,line)=>{
      if(cls===undefined||cls===null) return;
      const ids=Array.isArray(cls)?cls:[cls];
      for(const id of ids) if(!classIds.has(id))
        errs.push('Line '+line+': unknown class "'+id+'"'+didYouMean(id,classIds));
    };
    for(const x of doc.nodes) chk(x.cls,x.line);
    for(const x of doc.groups) chk(x.cls,x.line);
    for(const x of doc.edges) chk(x.cls,x.line);
    for(const b of doc.blocks){
      if(b.fields) for(const f of b.fields) chk(f.cls,f.line);
      if(b.marks)  for(const mk of b.marks) chk(mk.cls,mk.line);
      if(b.signals) for(const sg of b.signals) chk(sg.cls,sg.line);
      chk(b.cls,b.line);
    }
  }
  for(const b of doc.blocks){
    if(b.type==='table'&&!b.heads.length) errs.push('Line '+b.line+': table has no header row');
    if(b.type==='table'&&b.heads.length&&!b.sep) errs.push('Line '+b.line+': table has no |---| delimiter row');
    if(b.type==='bitfield'&&!b.childErr&&!b.fields.some(f=>!f.wrap)) errs.push('Line '+b.line+': bitfield has no fields');
    if(b.type==='timing'&&!b.childErr&&!b.signals.length) errs.push('Line '+b.line+': timing has no signals');
    // `TYPED-BLOCK-SILENT-FALLBACK`: gap cycle must be an integer in [0, max lane length]; duplicates
    // already rejected at parse. Range needs all signals, so it runs here.
    if(b.type==='timing'&&b.gaps&&b.gaps.length){
      const maxLen=b.signals.reduce((m,s)=>Math.max(m,s.lane.length),0);
      for(const g of b.gaps){
        if(g.t>maxLen)
          errs.push('Line '+g.line+': gap cycle '+g.t+' is past the end of the timing lane (length '+maxLen+')');
      }
    }
    // `TYPED-BLOCK-SILENT-FALLBACK`: table merges must form rectangles. An L-shape (^^ next to ||
    // in a way the model cannot describe) is a line error. Prior art
    // (markdown-it-multimd-table) rejects the same class of input.
    if(b.type==='table'&&(b.heads.length||b.rows.length)){
      const grid=b.heads.map(hr=>hr.map(c=>({m:c.m,line:b.line})))
        .concat(b.rows.map(r=>r.cells.map(c=>({m:c.m,line:r.line}))));
      const covered=grid.map(row=>row.map(()=>false));
      let mergeErr=null;
      for(let r=0;r<grid.length&&!mergeErr;r++){
        for(let c=0;c<grid[r].length&&!mergeErr;c++){
          if(grid[r][c].m) continue;
          let cs=1; while(c+cs<grid[r].length&&grid[r][c+cs].m==='left') cs++;
          let rs=1; while(r+rs<grid.length&&grid[r+rs][c].m==='up') rs++;
          for(let i=0;i<rs&&!mergeErr;i++){
            for(let j=0;j<cs&&!mergeErr;j++){
              if(i===0&&j===0){ covered[r][c]=true; continue; }
              const cell=grid[r+i][c+j];
              if(!cell.m){
                mergeErr={line:cell.line,msg:'merge region is not rectangular (L-shaped or overlapping spans)'};
              } else {
                if(i===0&&cell.m!=='left')
                  mergeErr={line:cell.line,msg:'merge region is not rectangular (L-shaped or overlapping spans)'};
                else if(j===0&&cell.m!=='up')
                  mergeErr={line:cell.line,msg:'merge region is not rectangular (L-shaped or overlapping spans)'};
                else covered[r+i][c+j]=true;
              }
            }
          }
        }
      }
      if(!mergeErr){
        for(let r=0;r<grid.length&&!mergeErr;r++){
          for(let c=0;c<grid[r].length&&!mergeErr;c++){
            if(grid[r][c].m&&!covered[r][c])
              mergeErr={line:grid[r][c].line,msg:'merge marker does not attach to a rectangular span'};
          }
        }
      }
      if(mergeErr) errs.push('Line '+mergeErr.line+': '+mergeErr.msg);
    }
    if(b.type==='chart'){
      const t=doc.blocks.find(x=>x.type==='table'&&x.id===b.tid);
      if(!t) errs.push('Line '+b.line+': chart references unknown table "'+b.tid+'"');
      else{
        for(const r of t.rows) for(let c=1;c<r.cells.length;c++)
          if(!r.cells[c].m && !/^-?\d+(?:\.\d+)?$/.test(r.cells[c].v))
            { errs.push('Line '+b.line+': chart data must be numeric (row value "'+r.cells[c].v+'")'); break; }
          else if(!r.cells[c].m && !isFinite(parseFloat(r.cells[c].v)))
            { errs.push('Line '+b.line+': '+NOT_FINITE(r.cells[c].v)); break; }
      }
    }
    if(b.type==='table'&&b.width&&b.width.vals.length!==b.cols.length)
      errs.push('Line '+b.width.line+': width has '+b.width.vals.length+' values, expected '+b.cols.length);
    if(b.type==='table'&&b.marks) for(const mk of b.marks){
      const H=b.heads.length;
      const inRange = mk.hdr ? (mk.r>=1&&mk.r<=H) : (mk.r>=1&&mk.r<=b.rows.length);
      if(!inRange||mk.c<1||mk.c>b.cols.length){
        errs.push('Line '+mk.line+': cell '+(mk.hdr?'h':'')+mk.r+','+mk.c+' out of range'); continue;
      }
      // merged-away targets must be rejected: annotations target the anchor
      const cells = mk.hdr ? b.heads[mk.r-1] : b.rows[mk.r-1].cells;
      if(cells[mk.c-1].m)
        errs.push('Line '+mk.line+': cell '+(mk.hdr?'h':'')+mk.r+','+mk.c+' is merged away — annotate the anchor cell');
    }
    if(b.type==='table'&&b.rowmarks) for(const mk of b.rowmarks){
      if(mk.r<1||mk.r>b.rows.length)
        errs.push('Line '+mk.line+': row '+mk.r+' out of range');
    }
    // `ROW-HIGHLIGHT-CELL-FILL-COLLISION`, the SECOND half of the collision: the two marks
    // written on two lines. `cell 1 highlight` + `cell (1,2) fill=#ffffff`
    // both parsed, and the per-cell fill won at paint time, so the model
    // asserted "row 1 is highlighted" while the drawing tinted only part of
    // the row — presentation deleting the visual carrier of meaning, which is
    // exactly the `field … style=solid` shape `STYLE-KEY-SCOPE` removed `style=` for. Only
    // a mark that RESOLVES to a fill collides: `stroke=`/`style=` paint a
    // different channel and stay legal on a highlighted row.
    if(b.type==='table'&&b.marks&&b.rowmarks&&b.rowmarks.length) for(const mk of b.marks){
      if(mk.hdr||!b.rowmarks.some(r=>r.r===mk.r)) continue;
      // A mark that is itself out of range (reported above) paints nothing, so
      // it collides with nothing: no second error for the same fault.
      if(mk.r<1||mk.r>b.rows.length||mk.c<1||mk.c>b.cols.length) continue;
      const fills=mk.fill!==undefined
        || (mk.cls||[]).some(id=>{const c=doc.classes.find(x=>x.id===id); return c&&c.fill!==undefined;});
      if(fills) errs.push('Line '+mk.line+': '+rowMarkText(doc.version,CELL_HL_ROW_CONFLICT(mk.r,mk.c)));
    }
  }
  // §5 `plane=` resolves against the declared planes wherever it is written —
  // the rule nodes/groups/edges have always had, now applied uniformly.
  // Declaration order does not matter (the check runs after the whole pass).
  for(const x of (doc.boundaries||[]).concat(doc.trunks||[], doc.thresholds||[],
                                             doc.bands||[], doc.classes||[]))
    if(x.plane && !planeIds.has(x.plane)) errs.push('Line '+x.line+': unknown plane "'+x.plane+'"');
  // §1: the header is REQUIRED. Every other line answers the
  // missing header the moment it is met, so the gap was a text with no
  // significant line at all: empty, blank or comments only, which drew an
  // empty figure with 0 errors. That includes a CR-only file that opens with
  // a comment, which is one comment line (§1: a bare CR ends no line).
  if(firstContent) errs.push('Line 1: missing header — '+HEADER_FIRST+' (comment and blank lines may precede it)');
  return {doc,errs};
}

// Stack several single-section render results into ONE svg (multi-section `MULTI-FIGURE-DOCUMENTS`).
// Each section is an independent figure; no shared ids or cross edges.
// Marker/pattern ids are prefixed so defs do not collide.
function stackSectionSvgs(results){
  // Every section carries PAD of empty margin on each side, so the gap
  // between two sections' viewBoxes is PART_GAP-2*PAD (negative: the two margins
  // overlap) and the sections end up PART_GAP apart, ink to ink, like two parts of
  // one section. Fractional translates are fine: nothing here reads `pad`.
  const GAP=CANVAS.PART_GAP-2*CANVAS.PAD;
  let y=0, maxW=0;
  const chunks=[];
  for(let i=0;i<results.length;i++){
    const svg=results[i].svg;
    const vb=/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(svg);
    const W=vb?+vb[1]:400, H=vb?+vb[2]:200;
    maxW=Math.max(maxW,W);
    let inner=svg.replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'')
      .replace(/^<rect width="[0-9.]+" height="[0-9.]+" fill="#fff"\/>/,'');   // one ground for the stack, written below
    const pfx='s'+i+'_';
    // A reference is rewritten only where it IS one: the value of a
    // presentation attribute that takes a url(). The old
    // global replace rewrote author text too — a label "see url(#x) here"
    // in a two-section document drew "see url(#s0_x) here".
    inner=inner.replace(/\bid="([^"]+)"/g,'id="'+pfx+'$1"')
               .replace(/\b(fill|stroke|filter|clip-path|mask|marker-start|marker-mid|marker-end)="url\(#([^)"]+)\)"/g,
                        '$1="url(#'+pfx+'$2)"');
    chunks.push('<g transform="translate(0,'+y+')">'+inner+'</g>');
    y+=H+(i+1<results.length?GAP:0);
  }
  if(!chunks.length) y=1;
  return normaliseNumbers('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+Math.ceil(maxW)+' '+Math.ceil(y)+'" width="'+Math.ceil(maxW)+'" height="'+Math.ceil(y)+'" font-family="'+FONT_STACK+'">'
    +'<rect width="'+Math.ceil(maxW)+'" height="'+Math.ceil(y)+'" fill="#fff"/>'
    +chunks.join('')+'</svg>');
}

// ---- the accessibility profile's emission (spec/figdown-a11y.md) ----------
// `ACCESSIBILITY-PROFILE`/`ACCESSIBLE-DESCRIPTION-SOURCES`/`ACCESSIBLE-TEXT-EMISSION` (decisions/registry.md).
// The publication profile wants three things in a published artifact: a role,
// a NON-VISUAL name, and a description whose review state a machine can read.
// None of it is emitted by default and none of it is a language construct —
// the `with-a11y` RENDER OPTION (core §7, `ACCESSIBLE-TEXT-EMISSION` route 1) is the only way in,
// exactly as `with-title` (`TITLE-RENDER-DEFAULT`) is the only way to draw the title as ink.
//
// WHY THIS SITS OUTSIDE `render` AND NOT INSIDE IT. Two reasons, and the
// second is the load-bearing one:
//   1. Core §7/`RENDERING-DETERMINISM` make an artifact a pure function of (source, recorded
//      options) and promise byte-identical output for one engine version.
//      Code that never runs cannot move a byte, and `render` is left exactly
//      as it was so that every existing artifact and golden is untouched.
//   2. `ACCESSIBILITY-PROFILE` rules ONE artifact, ONE root, ONE name — the FIRST section's
//      `title`. A multi-section artifact's root is built by
//      `stackSectionSvgs` from N per-section renders, so a `<title>` emitted
//      inside `render` would land inside a `<g>` (naming the group, per `DESCRIPTION-KEY-SPELLING`
//      and SVG 1.1 §5.4) and there would be N of them. The name belongs to
//      the finished root, which only the artifact layer holds.
// So the artifact layer (tools/build-svg.js, dist/figdown.js's `artifact()`)
// calls `a11yApply(svg, docs[0])` on the finished root and records
// `with-a11y` in `data-render-options`.
const A11Y_ROLE = 'graphics-document';

// `ACCESSIBILITY-PROFILE` item 3: the accessible name is the document's `title` string,
// UNMODIFIED — not truncated, not prefixed, never invented. `title` is
// optional in the grammar and stays optional (`ACCESSIBILITY-PROFILE` is explicit that the
// untitled figure still parses and still renders): a document with no
// `title` line gets NO root `<title>`, and whether such a figure may be
// PUBLISHED is the profile's question and the verifier's, never the
// engine's. The test is ABSENCE, not truthiness (`EMPTY-LABEL-STATE`): `title ""` is a
// written empty name and is emitted as one.
function a11yTitleOf(doc){
  return (doc && doc.title!==null && doc.title!==undefined) ? String(doc.title) : null;
}

// ---- the derived description (`ACCESSIBLE-DESCRIPTION-SOURCES` item 7) --------------------------------
// A `derived` description is a deterministic projection of the MODEL into
// prose — "exactly as good as the model, and no better" — and `ACCESSIBLE-DESCRIPTION-SOURCES`'s
// operative half is the NEGATIVE rule: it MUST NOT state what the model does
// not assert. No causality, no "this shows how X works", no count the model
// cannot produce. Every sentence below is an inventory statement over a
// collection the model actually carries.
//
// COVERED GENRES ARE EXACTLY THE THREE `ACCESSIBLE-DESCRIPTION-SOURCES` RULED CONTENT RULES FOR:
// `topology`, `bitfield`, `sequence`. Every other genre the engine supports
// (`block`, `flowchart`, `statechart`, `table`, `timing`, and the
// experimental `chart` region) gets NO derived description — the state stays
// `absent` — because inventing content rules for them here would be design,
// not implementation. That boundary is stated, not silent: spec/figdown-a11y.md
// §4.4 records which genres are covered, which are not, and why.
const A11Y_DERIVED_GENRES = ['topology','bitfield','sequence'];
function a11yQ(s){ return '"'+String(s)+'"'; }
function a11yCount(n,word){ return n+' '+word+(n===1?'':'s'); }
// id, plus the label the model carries WHEN it carries one. The renderer's
// id-for-absent-label fallback (`OMITTED-LABEL-RECORDING`) is a DISPLAY rule and deliberately does
// not run here: the model records absence, and a derived description that
// silently promoted an id to a name would assert a name nobody wrote.
function a11yNamed(x){
  return (x.label===null||x.label===undefined) ? String(x.id) : String(x.id)+' '+a11yQ(x.label);
}
function a11yDeriveTopology(doc){
  const s=[];
  s.push('Topology figure'+(a11yTitleOf(doc)!==null?' '+a11yQ(doc.title):'')+'.');
  s.push(a11yCount(doc.nodes.length,'node')+', '+a11yCount(doc.edges.length,'connector')
        +', '+a11yCount(doc.groups.length,'group')+'.');
  s.push('Flow direction: '+String(doc.flow)+'.');
  if(doc.nodes.length) s.push('Nodes: '+doc.nodes.map(a11yNamed).join(', ')+'.');
  for(const g of doc.groups){
    const mem=doc.nodes.filter(n=>n.group===g.id).map(n=>String(n.id));
    s.push('Group '+a11yNamed(g)+(mem.length?' contains: '+mem.join(', ')+'.':' has no declared members.'));
  }
  // A class's MEANING is `label` on the engine object (the canonical
  // projection renames it `meaning`). `ACCESSIBLE-DESCRIPTION-SOURCES` says "each declared class and its
  // stated meaning (which the legend already prints)", so the legend's own
  // filter is inherited rather than re-invented: `class x ""` is an attribute
  // grouping that states no meaning, it prints no legend entry, and it makes
  // no sentence here either.
  for(const c of (doc.classes||[])) if(c.label!=='')
    s.push('Class '+String(c.id)+' means '+a11yQ(c.label)+'.');
  return s.join(' ');
}
function a11yDeriveBitfield(doc){
  const s=[];
  s.push('Bitfield figure'+(a11yTitleOf(doc)!==null?' '+a11yQ(doc.title):'')+'.');
  const blocks=(doc.blocks||[]).filter(b=>b.type==='bitfield');
  if(!blocks.length) return null;
  for(const b of blocks){
    s.push('Bitfield '+a11yNamed(b)+': word '+a11yCount(b.word,'bit')
          +', numbering '+String(b.numbering)+'.');
    // `wrap` entries are ROW BREAKS (projected as `break`), a division of the
    // drawing and not a field; `ACCESSIBLE-DESCRIPTION-SOURCES`'s rule is "fields in order with widths".
    // A field's width is `w` on the engine object: a bit count, or the string
    // `*` for the remainder of the row.
    const fields=(b.fields||[]).filter(f=>!f.wrap);
    if(!fields.length){ s.push('No fields declared.'); continue; }
    s.push('Fields in order: '+fields.map(f=>
      a11yQ(f.name)+' '+(String(f.w)==='*'?'width *':a11yCount(f.w,'bit'))).join(', ')+'.');
  }
  return s.join(' ');
}
function a11yDeriveSequence(doc){
  const s=[];
  s.push('Sequence figure'+(a11yTitleOf(doc)!==null?' '+a11yQ(doc.title):'')+'.');
  const lls=doc.lifelines||[], msgs=doc.messages||[], frags=doc.fragments||[];
  s.push('Lifelines in declaration order: '+(lls.length?lls.map(a11yNamed).join(', '):'none')+'.');
  // The time axis is declaration order and it is TOTAL (`SEQUENCE-GENRE-VOCABULARY`, draft §31),
  // so "in their stated total order" is `line` ascending — the model's own
  // ordering key, not a re-reading of the picture.
  const ordered=msgs.slice().sort((p,q)=>p.line-q.line);
  s.push('Messages in stated order: '+(ordered.length?ordered.map((m,i)=>
    (i+1)+'. '+String(m.a)+' '+String(m.op)+' '+String(m.b)
    +(m.label===null||m.label===undefined?'':' '+a11yQ(m.label))).join('; '):'none')+'.');
  if(frags.length) s.push('Fragments: '+frags.map(f=>
    a11yNamed(f)+' (type '+String(f.type)+')').join(', ')+'.');
  return s.join(' ');
}
function a11yDerivedDesc(doc){
  if(!doc||A11Y_DERIVED_GENRES.indexOf(doc.genre)<0) return null;
  if(doc.genre==='topology') return a11yDeriveTopology(doc);
  if(doc.genre==='bitfield') return a11yDeriveBitfield(doc);
  if(doc.genre==='sequence') return a11yDeriveSequence(doc);
  return null;   // state `absent` — an uncovered genre, spec/figdown-a11y.md §4.4
}

// Apply the profile to a FINISHED root `<svg>`: the role on the root, the
// non-visual `<title>` as its FIRST child (SVG 1.1 §5.4 / `DESCRIPTION-KEY-SPELLING` — a `<title>`
// names its parent and belongs first), then the `<desc>` carrying the derived
// description with its state in a `data-*` attribute (`ACCESSIBLE-DESCRIPTION-SOURCES` item 6, way 1; the
// manifest carries the evidence, way 3). Idempotent: a root that already
// declares a role is returned unchanged.
function a11yApply(svg, doc){
  const s=String(svg);
  const m=/^<svg\b[^>]*>/.exec(s);
  if(!m) return s;
  if(/\brole="/.test(m[0])) return s;
  const parts=[];
  const t=a11yTitleOf(doc);
  if(t!==null) parts.push('<title>'+esc(t)+'</title>');
  const d=a11yDerivedDesc(doc);
  if(d!==null&&d!=='') parts.push('<desc data-desc-state="derived">'+esc(d)+'</desc>');
  return m[0].replace(/>$/,' role="'+A11Y_ROLE+'">')+parts.join('')+s.slice(m[0].length);
}

// The `data-render-options` value for a render (core §7). ONE spelling, in
// ONE place, so the artifact layers cannot drift: options in declaration
// order, space-separated — the SVG/HTML idiom for a token list. A default
// render writes no attribute at all, which is why the empty string is
// returned rather than an empty attribute.
function renderOptionsAttr(opts){
  const names=[];
  if(opts&&opts.title===true) names.push('with-title');
  if(opts&&opts.a11y===true) names.push('with-a11y');
  return names.length?' data-render-options="'+names.join(' ')+'"':'';
}

// `SEMICOLON-STATUS`: `;` is RESERVED for a future statement separator, and
// RULE 1.3 says a reserved mark MUST NOT be given any other meaning. Until
// this release it was an ordinary character: `node a ;` parsed and `;`
// became the node's LABEL. It is now a line error wherever it is part of the
// GRAMMAR — that is, everywhere except the FOUR verbatim regions (this
// function handles three of them; the pipe row is the caller's, see below).
// The count read "three" until 0.1, listing four:
//   - inside a quoted string  ("…;…"),
//   - inside a comment        (already stripped before this runs),
//   - inside an edge label    (edge a -[packet arrives; TMR != 0]-> b),
//   - inside a GFM pipe row   (raw table content; checked by the caller).
// The bracket exemption is NOT optional: `[ ]` is the language's verbatim
// text region, and three downstream figures write a `;` inside an edge label
// as ordinary prose. Returns the index of the offending `;`, or -1.
function findReservedSemi(s){
  let inq=false, depth=0;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(inq){
      if(c==='\\'&&i+1<s.length){ i++; continue; }
      if(c==='"') inq=false;
      continue;
    }
    if(c==='"'){ inq=true; continue; }
    if(c==='['){ depth++; continue; }
    if(c===']'){ if(depth) depth--; continue; }
    if(c===';'&&!depth) return i;
  }
  return -1;
}
const RESERVED_SEMI='";" is reserved for a future statement separator and has no meaning in v0.1 — write one directive per line; a literal ";" belongs inside a quoted string, an [edge label] or a comment (MIGRATIONS 0.1)';

function findComment(s){
  // '#' starts a comment only at line start or after whitespace,
  // so hex colors like fill=#0d9488 survive.
  // 0.1: the in-string state honours the SAME escapes the tokenizer
  // does (\n \" \\). Without this, `title "a \" b # c"` toggled `inq` on the
  // escaped quote, read the `#` as a comment introducer, cut the line there
  // and reported `unterminated string` for a perfectly legal input line.
  //
  // `VERBATIM-REGION-SCOPE`: `[ ]` IS A VERBATIM REGION FOR `#` TOO. SYNTAX-STYLE
  // §1 names four verbatim regions — a quoted string, an `[edge label]`, a
  // comment and a GFM pipe row — and `;` was honoured in all four from
  // 0.1 (`SEMICOLON-STATUS`, findReservedSemi below carries the same `depth`
  // counter). `#` was honoured in three: comment stripping ran before edge
  // dispatch and knew nothing about brackets, so `edge a -[hop #1]-> b` was
  // cut at the `#` and reported `unterminated [label]`. §1's own
  // justification for giving `[ ]` a row is this exact bug class, met and
  // fixed once for `;`; the lesson was simply not carried to the other mark,
  // and `#1`/`#2` is the natural spelling for hop and sequence numbers in
  // the protocol figures this language targets.
  //
  // The counter is safe to run on EVERY line, not just `edge` lines: it can
  // only affect a `#` that appears AFTER an unclosed `[`, and this function
  // returns at the first `#` outside brackets — so a `[` inside a comment is
  // always reached too late to matter, and `[` occurs nowhere else in the
  // grammar outside a quoted string. A stray unbalanced `[` before a `#` on
  // a non-edge line therefore swallows the comment marker and the line fails
  // as the malformed line it is, rather than half-parsing.
  let inq=false, depth=0;
  for(let i=0;i<s.length;i++){
    if(inq&&s[i]==='\\'&&i+1<s.length){ i++; continue; }
    if(s[i]==='"') inq=!inq;
    else if(inq) continue;
    else if(s[i]==='[') depth++;
    else if(s[i]===']'){ if(depth) depth--; }
    else if(s[i]==='#'&&!depth&&(i===0||/\s/.test(s[i-1]))) return i;
  }
  return -1;
}

// ============================================================
// 2. LAYOUT + RENDER (deterministic; no randomness, no Date)
// ============================================================
// STYLE TOKENS. One frozen table of every default
// ink, size, width, dash and radius the renderers draw; names say the ROLE, never
// the value. Named AUTHOR colours (the language's colour table), `labelInk`'s
// INK_LIGHT and the diagnostics are not style and stay where they are. Defined
// before the first top-level statement that reads it (FONT, NOTE_*, CHART_PALETTE).
const deepFreeze = o => { for (const v of Object.values(o))
                            if (v && typeof v === 'object') deepFreeze(v);
                          return Object.freeze(o); };
const TK = deepFreeze({
  // type scale (px)
  fsTitle:15, fsNode:13, fsCell:12, fsCaption:11, fsLabel:11, fsGuard:10,
  fsSmall:10, fsPort:9, fsRuler:9,
  // ink
  text:'#1d1d1b', textMuted:'#6f6e69', edge:'#555', nodeStroke:'#6b6a66',
  groupStroke:'#d6d4cc', grid:'#c9c7bf', halo:'#fff', hatch:'#bbb',
  bandInk:'#334155', bandStroke:'#8a8880', thresholdStroke:'#ef4444',
  bundleStroke:'#64748b', bitGrid:'#555',
  // bit ruler ticks (px): one per bit, longer at a byte boundary
  bitTick:3, bitTickByte:5,
  // table rules: the vertical rules are lighter than the horizontal ones, and the
  // rule under the last header tier is a 2 px stroke in a darker grey
  gridV:'#dddbd3', gridHead:'#8a8880', swGridHead:2,
  // fills
  nodeFill:'#fff', blockFill:'#fff', groupFill:'#f6f5ef', headerFill:'#eeede6',
  rowHi:'#fef3c7',
  // strokes (px)
  swNode:1.25, swGroup:1, swEdge:1.3, swLeader:1, swHalo:3, swHaloStruck:1, swHatch:2,
  swThreshold:2, swThresholdFull:4, swHit:12, swBundle:1.6,
  // opacities
  opBandRegion:0.35, opBandNode:0.9, opLeader:0.6, opVeil:0.7,
  // dashes
  dashDashed:'6 4', dashDotted:'2 4', dashThreshold:'7 4', dashBundleLeader:'3 3',
  dashNoteLeader:'4 3', dashPresent:'5 3', dashElision:'2 3',
  // radii
  // corner radii: 0 (box, table), 4 (lifeline head), 8 (group, route fillet, a
  // `rounded` node taller than one line), half the height (a state pill) and, kept
  // from before, 14 for a one-line `rounded` node (up to rLineMaxH tall): half the
  // height there makes a stadium that crowds the port names and squares on its
  // ends. A cylinder's cap is an ellipse of height min(cylCap, cylCapFrac h).
  rRounded:8, rRoundedLine:14, rLineMaxH:40, rGroup:8, fillet:8, cylCap:8, cylCapFrac:0.18,
  // legend: swatch box 16 x 11 at 3 px below the row top, 21 px from one box sample to the next;
  // a line sample is 24 px long, 29 px from one sample to the next
  legendBoxW:16, legendBoxH:11, legendBoxY:3, legendAdvance:21, legendLineW:24, legendLineAdvance:29, legendTextDy:12.5,
  legendStroke:'#555', legendFill:'#fff',
  // note
  note:{ fill:'#fdfaf0', stroke:'#c9c4b2', ink:'#5c584c', leader:'#9c968a',
         sw:1, foldOpacity:0.35 },
  // sequence
  seq:{ headFill:'#eef2ff', headStroke:'#4f46e5', lifeline:'#94a3b8', rule:'#94a3b8',
        msg:'#334155', frame:'#64748b', tabFill:'#f8fafc', tabInk:'#334155',
        guard:'#475569', pillFill:'#fff7ed', pillStroke:'#c2410c', pillText:'#7c2d12',
        swMsg:1.6, swHead:1, swPill:1, swFrame:1, swLifeline:1, swTab:1,
        dashLifeline:'4 4', dashRule:'5 4', rHead:4 },
  // timing
  timing:{ wave:'#1d4ed8', dataFill:'#eef6ff', dataStroke:'#7aa7d9', unknown:'#999',
           gap:'#999', swWave:1.6, swGap:1.3,
           grid:'#d6d4cc', swGrid:1, dashGrid:'1 3', gapSlot:10, gapTick:4, gapTickH:8 },
  // 3-D bar chart floor and z ruler
  chart3d:{ floorFill:'#f6f5ef', floorStroke:'#d6d4cc', axis:'#8a8880' },
  // rotating tones for paired labels, and the chart series palette
  tone:['#3f5b8c','#7a5638','#55611f','#206a72'],
  chart:['#3b82f6','#22c55e','#f59e0b','#ef4444','#a855f7','#14b8a6','#eab308','#64748b'],
});
const HALO_ATTR=' paint-order="stroke" stroke="'+TK.halo+'" stroke-width="'+TK.swHalo+'"';
const FONT=TK.fsNode, PADX=16, NH=36, GAPX=56, GAPY=44;

// ---- measured text (`TEXT-ADVANCE-MEASUREMENT`, amended) -------------------------------------------
// Every width the engine decides — a node, a label box, a legend entry, a table
// column, the canvas — starts from "how wide is this string, at this size and
// weight". The answer is a sum of per-glyph advances from a built-in table, in
// 1/1000 em, for the metric class the output font stack names (Helvetica,
// Arial, Liberation Sans, Nimbus Sans, Arimo: one set of advance widths by
// design). The table was read straight out of Liberation Sans 2.1.5 Regular
// (sha256 4659bc0c…) and Bold (3973aa50…); its 95 Basic Latin advances equal the
// published Helvetica and Helvetica-Bold metrics. Integer sums, one rounding, no
// kerning, no canvas, no font file at run time: the same string gives the same
// number on every platform.
//
// Codepoints the table does not carry fall back by class (`TEXT-ADVANCE-MEASUREMENT`'s classes kept):
// zero-width, then emoji 1.245 em, then East Asian wide 1.000 em (UAX #11), then
// the arrows/symbols range U+2190..U+2BFF at 1.000 em, then 0.600 em (0.640
// bold) for any other letter. Half-width katakana (0.500 em) stays in the
// default class, over-measured, the safe direction. EAW Ambiguous characters
// are narrow unless the table has them.
const GW_REGULAR=[
[32,[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584]],
[160,[278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500]],
[256,[667,556,667,556,667,556,722,500,722,500,722,500,722,500,722,615,722,556,667,556,667,556,667,556,667,556,667,556,778,556,778,556,778,556,778,556,722,556,722,556,278,278,278,278,278,278,278,222,278,278,735,444,500,222,667,500,500,556,222,556,222,556,292,556,334,556,222,722,556,722,556,722,556,604,723,556,778,556,778,556,778,556,1000,944,722,333,722,333,722,333,667,500,667,500,667,500,667,500,611,278,611,375,611,278,722,556,722,556,722,556,722,556,722,556,722,556,944,722,667,500,667,611,500,611,500,611,500,222]],
[884,[333,333]],
[890,[333,500,500,500,278]],
[900,[333,333,667,278,784,838,384]],
[908,[774]],
[910,[855,752,222,667,667,551,668,667,611,722,778,278,667,668,833,722,650,778,722,667]],
[931,[618,611,667,798,667,835,748,278,667,578,446,556,222,547,578,575,500,557,446,441,556,556,222,500,500,576,500,448,556,690,569,482,617,395,547,648,525,713,781,222,547,556,547,781]],
[976,[575,547,772,958,772,560,781,601,778,556,722,500,611,404,625,529,756,577,891,833,674,556,674,500,667,667,609,596,737,554,464,410,601,573,500,222,778,442,442,667,556,722,833,688,569,722,722,722]],
[1024,[667,667,865,542,719,667,278,278,500,1057,1010,854,583,719,635,719,667,656,667,542,677,667,923,604,719,719,583,656,833,722,778,719,667,722,611,635,760,667,740,667,917,938,792,885,656,719,1010,722,556,573,531,365,583,556,669,458,559,559,438,583,688,552,556,542,556,500,458,500,823,500,573,521,802,823,625,719,521,510,750,542,556,556,556,365,510,500,222,278,222,906,813,556,438,559,500,552]],
[8192,[500,1000,500,1000,333,250,167,556,278,200,83,0,0,0,0,0,333]],
[8210,[556,556,1000,1000,413,552,222,222,222,222,333,333,333,333,556,556,350]],
[8230,[1000]],
[8234,[0,0,0,0,0,200,1000]],
[8242,[188,354,354]],
[8249,[333,333]],
[8252,[500]],
[8254,[333]],
[8260,[167]],
[8286,[278]],
[8298,[0,0,0,0,0,0]],
[8308,[430,415,412,362,422,428]],
[8319,[365,415,337,388,407,408,403,403,344,415,396]],
[8336,[372,372,377,328,372]],
[8352,[556,722,722,556,556,833,722,1094,1164,944,849,513,556,667,611,1000,521,667,778,667,556,722]],
[8383,[740]],
[8453,[885]],
[8467,[323]],
[8470,[1073,737]],
[8482,[1000]],
[8486,[768]],
[8494,[600]],
[8525,[943,490]],
[8531,[834,834]],
[8539,[834,834,834,834]],
[8580,[500]],
[8592,[1000,500,1000,500,1000,500]],
[8616,[500]],
[8660,[1000]],
[8706,[494]],
[8710,[612]],
[8719,[823]],
[8721,[713,584]],
[8725,[167]],
[8729,[278,549]],
[8734,[713,979]],
[8745,[719]],
[8747,[274]],
[8776,[549]],
[8800,[549,583,1000]],
[8804,[549,549]],
[8962,[604]],
[8976,[584]],
[8992,[604,604]],
[9472,[708]],
[9474,[625]],
[9484,[708]],
[9488,[708]],
[9492,[708]],
[9496,[708]],
[9500,[708]],
[9508,[708]],
[9516,[708]],
[9524,[708]],
[9532,[708]],
[9552,[708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708]],
[9600,[708]],
[9604,[708]],
[9608,[708]],
[9612,[708]],
[9616,[708,708,708,729]],
[9632,[604,604]],
[9642,[354,354,1000]],
[9650,[990]],
[9658,[990]],
[9660,[990]],
[9668,[990]],
[9674,[494,604,594]],
[9679,[604,604,604,604,604,604,604,604,604,604,604]],
[9702,[354]],
];
const GW_BOLD=[
[32,[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]],
[160,[278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556]],
[256,[722,556,722,556,722,556,722,556,722,556,722,556,722,556,722,719,722,611,667,556,667,556,667,556,667,556,667,556,778,611,778,611,778,611,778,611,722,611,722,611,278,278,278,278,278,278,278,278,278,278,785,556,556,278,722,556,556,611,278,611,278,611,385,611,479,611,278,722,611,722,611,722,611,708,723,611,778,611,778,611,778,611,1000,944,722,389,722,389,722,389,667,556,667,556,667,556,667,556,611,333,611,479,611,333,722,611,722,611,722,611,722,611,722,611,722,611,944,778,667,556,667,611,500,611,500,611,500,278]],
[884,[333,333]],
[890,[333,556,556,556,333]],
[900,[333,465,722,333,853,906,474]],
[908,[825]],
[910,[927,838,278,722,722,601,719,667,611,722,778,278,722,667,833,722,644,778,722,667]],
[931,[600,611,667,821,667,809,802,278,667,615,451,611,278,582,615,610,556,606,475,460,611,541,278,558,556,612,556,445,611,766,619,520,684,446,582,715,576,753,845,278,582,611,582,845]],
[976,[610,582,770,1001,770,750,845,676,778,611,722,556,611,452,751,529,804,610,992,889,703,611,703,605,667,667,643,604,735,578,507,439,676,618,556,278,778,479,479,667,611,722,833,740,619,722,722,722]],
[1024,[667,669,885,567,711,667,278,276,556,1094,1063,875,610,719,622,719,722,719,722,567,712,667,904,626,719,719,610,702,833,722,778,719,667,722,611,622,854,667,730,703,1005,1019,870,979,719,711,1031,719,556,618,615,417,635,556,709,497,615,615,500,635,740,604,611,604,611,556,490,556,875,556,615,581,833,844,729,854,615,552,854,583,556,556,611,417,552,556,278,281,278,969,906,611,500,615,556,604]],
[8192,[500,1000,500,1000,333,250,167,556,278,200,83,0,0,0,0,0,333]],
[8210,[556,556,1000,1000,498,552,278,278,278,278,500,500,500,500,556,556,350]],
[8230,[1000]],
[8234,[0,0,0,0,0,200,1000]],
[8242,[240,479,479]],
[8249,[333,333]],
[8252,[604]],
[8254,[333]],
[8260,[167]],
[8286,[333]],
[8298,[0,0,0,0,0,0]],
[8308,[495,470,460,413,473,475]],
[8319,[396,451,414,444,462,477,458,454,400,468,450]],
[8336,[377,376,410,366,376]],
[8352,[556,722,722,556,556,889,722,1094,1225,944,884,513,556,722,611,1086,556,667,778,722,667,722]],
[8383,[815]],
[8453,[885]],
[8467,[489]],
[8470,[1115,737]],
[8482,[1000]],
[8486,[768]],
[8494,[600]],
[8525,[1000,500]],
[8531,[834,834]],
[8539,[834,834,834,834]],
[8580,[556]],
[8592,[1000,500,1000,500,1000,500]],
[8616,[500]],
[8660,[1000]],
[8706,[494]],
[8710,[612]],
[8719,[823]],
[8721,[713,584]],
[8725,[167]],
[8729,[278,549]],
[8734,[713,979]],
[8745,[722]],
[8747,[274]],
[8776,[549]],
[8800,[549,583,1000]],
[8804,[549,549]],
[8962,[604]],
[8976,[584]],
[8992,[604,604]],
[9472,[708]],
[9474,[625]],
[9484,[708]],
[9488,[708]],
[9492,[708]],
[9496,[708]],
[9500,[708]],
[9508,[708]],
[9516,[708]],
[9524,[708]],
[9532,[708]],
[9552,[708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708,708]],
[9600,[708]],
[9604,[708]],
[9608,[708]],
[9612,[708]],
[9616,[708,708,708,729]],
[9632,[604,604]],
[9642,[354,354,1000]],
[9650,[990]],
[9658,[990]],
[9660,[990]],
[9668,[990]],
[9674,[494,604,594]],
[9679,[604,604,604,604,604,604,604,604,604,604,604]],
[9702,[354]],
];

const CW_ZERO=[[0x0300,0x036F],[0x0483,0x0489],[0x0591,0x05BD],[0x0610,0x061A],
  [0x064B,0x065F],[0x0670,0x0670],[0x06D6,0x06DC],[0x0711,0x0711],[0x0730,0x074A],
  [0x07A6,0x07B0],[0x0816,0x0819],[0x093C,0x093C],[0x0951,0x0954],[0x0E31,0x0E31],
  [0x0E34,0x0E3A],[0x0E47,0x0E4E],[0x1AB0,0x1AFF],[0x1DC0,0x1DFF],[0x200B,0x200F],
  [0x2060,0x2064],[0x20D0,0x20F0],[0xFE00,0xFE0F],[0xFE20,0xFE2F],[0xFEFF,0xFEFF]];
const CW_EMOJI=[[0x1F004,0x1F0CF],[0x1F18E,0x1F19A],[0x1F300,0x1F5FF],
  [0x1F600,0x1F64F],[0x1F680,0x1F6FF],[0x1F7E0,0x1F7EB],[0x1F900,0x1F9FF],
  [0x1FA70,0x1FAFF]];
const CW_WIDE=[[0x1100,0x115F],[0x2E80,0x303E],[0x3041,0x33FF],[0x3400,0x4DBF],
  [0x4E00,0x9FFF],[0xA000,0xA4CF],[0xA960,0xA97F],[0xAC00,0xD7A3],[0xF900,0xFAFF],
  [0xFE10,0xFE19],[0xFE30,0xFE6F],[0xFF01,0xFF60],[0xFFE0,0xFFE6],
  [0x17000,0x18AFF],[0x1B000,0x1B2FF],[0x20000,0x3FFFD]];
const GW_TABLES=(()=>{
  const ex=runs=>{ const m=new Map(); for(const [c,a] of runs) for(let i=0;i<a.length;i++) m.set(c+i,a[i]); return m; };
  return {r:ex(GW_REGULAR), b:ex(GW_BOLD)};
})();
// the container margin over the estimate: the measured tail of the two
// metric-compatible families is +1.6 % at p95
const TEXT_SAFETY=1.02;
// the output font: every family named here has the same advance widths, which
// is what lets one table measure the whole stack
const FONT_STACK='Helvetica,Arial,Liberation Sans,Nimbus Sans,Arimo,sans-serif';
// ranges are sorted and disjoint, so the scan stops at the first range that
// starts above the codepoint
function cwIn(cp,rs){
  for(let i=0;i<rs.length;i++){ if(cp<rs[i][0]) return false; if(cp<=rs[i][1]) return true; }
  return false;
}
// advance of one codepoint in 1/1000 em
function glyphW(cp,bold){
  if(cp>=0x0300 && cwIn(cp,CW_ZERO)) return 0;
  const g=(bold?GW_TABLES.b:GW_TABLES.r).get(cp);
  if(g!==undefined) return g;
  if(cp>=0x0300){
    if(cwIn(cp,CW_EMOJI)) return 1245;
    if(cwIn(cp,CW_WIDE)) return 1000;
    if(cp>=0x2190 && cp<=0x2BFF) return 1000;
  }
  return bold?640:600;
}
// integer sum over the codepoints of ONE line. Iterate CODEPOINTS, not UTF-16
// units: an astral character is one advance, not two. A ZWJ emoji sequence
// still counts each codepoint, so it is over-measured — the safe direction.
function textUnits(s,bold){
  s=String(s); let w=0;
  for(let i=0;i<s.length;i++){
    const cp=s.codePointAt(i);
    if(cp>0xFFFF) i++;
    w+=glyphW(cp,bold);
  }
  return w;
}
// px, one line, at the size and weight the text is DRAWN at
function textW(s,fs,bold){ return Math.round(textUnits(s,bold)*fs/10)/100; }
function maxOf(a){ let m=-Infinity; for(const v of a) m=Math.max(m,v); return m; }
function minOf(a){ let m=Infinity; for(const v of a) m=Math.min(m,v); return m; }
// px, widest line of a '\n'-separated string: the best estimate, for COLLISION boxes
function textWMax(s,fs,bold){ return maxOf(String(s).split('\n').map(l=>textW(l,fs,bold))); }
// px, the width to use when a CONTAINER (a box, a column, a pill, a canvas
// extent) is sized from a string. Never applied twice, never to a collision box.
function fitW(s,fs,bold){ return Math.round(textWMax(s,fs,bold)*TEXT_SAFETY*100)/100; }

// ── fitting text into a box ───────────────────────────────────────────────
// lineH: the distance between two baselines of a multi-line text at size `fs`,
// a whole number of pixels. Every site that SIZES a multi-line block and every
// site that DRAWS one reads it, so a box and its text cannot disagree by a
// fraction of a pixel per line. A block of k lines is (k-1)*lineH(fs)+1.1*fs tall.
function lineH(fs){ return Math.round(fs*1.3); }
// oneLine: a text written at a site that holds one line. A line break becomes a
// space, for the width and for the drawing alike; two words are never glued.
function oneLine(s){ return String(s).replace(/ *\n */g,' '); }
// TEXT_BASE: a single line's baseline sits TEXT_BASE em below its centre
// (half the capital height of the pinned metric class: 0.34-0.36).
const TEXT_BASE=0.35;
// the ladder a 13 px site steps down when its text does not fit: whole sizes only
const FIT_STEPS=[13,12,11,10,9,8];
// a bit-field caption: its own site size (11) down to the recorded floor of 7
const BIT_STEPS=[11,10,9,8,7];
// ... and the air left and right of it, both sides together. A name in a box one bit
// wide that must shrink may take BIT_PAD_TIGHT where that buys it a larger size.
// Measured: a one-bit cell of a 32-bit word is 23 px and `CWR` at 8 px is 19.1 px,
// so a side keeps 1.9 px, of which the border covers 0.5 and a class ring 1.5.
const BIT_PAD=6, BIT_PAD_TIGHT=3.8;
// OVER: text the engine drew at its smallest size and that still does not fit
// its box. Never truncated, never given an ellipsis; recorded here, per render
// call, and returned as `over` (the lint reads it). Keyed, because a scene can
// be laid out more than once.
let OVER=null;
function noteOver(kind,id,text,need,room){
  if(!OVER) return;
  const k=kind+'|'+id+'|'+text;
  OVER.set(k,{kind:kind,id:id,text:String(text),need:Math.round(need*100)/100,room:Math.round(room*100)/100});
}
// fitLadder: the first size of `steps` (largest first) at which `fits(fs)` holds;
// the last size, flagged `over`, when none does.
function fitLadder(steps,fits){
  for(const fs of steps) if(fits(fs)) return {fs:fs,over:false};
  return {fs:steps[steps.length-1],over:true};
}

// §5 style= → SVG dash pattern. `def` is the construct's conventional
// default (the bundle ring and the threshold line are dashed by convention);
// an explicit style= always wins.
// ── the note box (`DRAWN-ANNOTATION-FORM`) ───────────────────────────────────────
// The drawn annotation's whole appearance lives in these three functions,
// because `DOMAIN-CONVENTION-DIRECTIVES` gives the engine the drawing convention outright: `note=` takes
// no `at=`, no `side=`, no colour and no size, so there is exactly one look and
// it is decided here rather than by an author.
//
// The look is the UML note symbol — a rectangle with a folded top-right corner
// — which is the notation of the metaclass the SPELLING is borrowed from
// (UML 2.5.1's `Comment`; RULE 4.1 takes the standard's word, and taking its
// glyph with it is what lets a reader recognise the box as an aside without a
// legend entry). It is deliberately unlike a `node`: no rounded corners, a
// paler wash, smaller type, and a corner no node shape has.
// NOTE_MAXW is the note's CORRIDOR: the widest line of note text the box will
// hold, in pixels, measured in the type the note is actually SET in.
//
// It replaces `NOTE_MAXCH=30`, a CHARACTER count, and the character count was
// wrong twice over (item 56a). It was width-blind — thirty `i`s and thirty
// `W`s are not one measure — and, worse, the box built around it was sized by
// `tw()`, which measures at the NODE font (13 px) and adds the NODE padding.
// A note is set at 10 px. So a note wrapped at thirty characters was fitted
// into a box a third wider than the text it wrapped for: `annotated-datapath`
// broke "Only valid while the port is up." across two lines and then drew it
// in a 250 px box with 70 px of empty paper on the right. A line that fits
// its corridor now stays on one line, and the box is the text's own width.
//
// 230 px is chosen to KEEP the box the old rule produced (230 + padding +
// fold = 251 px, the width every wide note in the corpus already draws at)
// and make the wrap actually mean it. Measured over the whole corpus: the two
// short notes lose 60 px of empty box each, "Only valid while the port is up."
// goes from two lines to one, and the figure-level note from three to two.
const NOTE_FS=TK.fsSmall, NOTE_PAD=6, NOTE_FOLD=9, NOTE_MAXW=230;
// A note's width is measured with `textW` at NOTE_FS, a bold run with the bold
// table, so the wrap and the box cannot disagree about how wide a line is.
const NOTE_FILL=TK.note.fill, NOTE_STROKE=TK.note.stroke, NOTE_INK=TK.note.ink;
// The leader is deliberately DARKER than the box outline. Drawn in the box's
// own stroke it was legible in the SVG and invisible on the page at 1x — a
// leader nobody can see is a leader that is not there, and the note then reads
// as annotating whatever it happens to sit above. Checked by eye, not by a
// contrast number: the box is a surface and may recede, the leader is a
// statement of attachment and may not.
const NOTE_LEADER=TK.note.leader;
// Deterministic greedy word wrap. Author newlines are honoured and never
// merged; a run longer than the wrap width is broken only between words, so a
// long identifier keeps its shape and simply widens the box.
// A wrapped line is a list of RUNS — {t: text, b: bold} — because a note may
// open with its target's label in bold (item 56b) and the prefix can wrap into
// the body like any other words. A note with no prefix is one regular run per
// line, which is what every note was before.
function noteRunW(r){ return textW(r.t,NOTE_FS,!!r.b); }
function noteLineW(runs){ return runs.reduce((a,r)=>a+noteRunW(r),0); }
// Deterministic greedy word wrap, measured in PIXELS against NOTE_MAXW.
// Author newlines are honoured and never merged; a single word wider than the
// corridor is never broken, so a long identifier keeps its shape and simply
// widens the box.
function noteWrap(text,prefix){
  const words=[];
  if(prefix) for(const w of String(prefix).split(/ +/).filter(w=>w.length)) words.push({t:w,b:true,br:false});
  const paras=String(text).split('\n');
  paras.forEach((para,pi)=>{
    const ws=para.split(/ +/).filter(w=>w.length);
    if(!ws.length){ words.push({t:'',b:false,br:pi>0}); return; }
    ws.forEach((w,wi)=>words.push({t:w,b:false,br:pi>0&&wi===0}));
  });
  const SPW=textW(' ',NOTE_FS,false);
  const out=[]; let cur=[], curW=0;
  const push=()=>{ out.push(cur.length?cur:[{t:'',b:false}]); cur=[]; curW=0; };
  for(const w of words){
    const ww=textW(w.t,NOTE_FS,!!w.b);
    if(w.br&&cur.length) push();
    const sp=cur.length?SPW:0;
    if(cur.length&&curW+sp+ww>NOTE_MAXW){ push(); }
    const gap=cur.length?' ':'';
    const last=cur[cur.length-1];
    if(last&&last.b===w.b) last.t+=gap+w.t;
    else cur.push({t:gap+w.t,b:w.b});
    curW+=(gap?SPW:0)+ww;
  }
  push();
  return out;
}
function noteBox(text,prefix){
  const lines=noteWrap(text,prefix);
  const lh=NOTE_FS*1.35;
  const w=Math.max(28, maxOf(lines.map(noteLineW))+NOTE_PAD*2+NOTE_FOLD);
  const h=lines.length*lh+NOTE_PAD*2-lh*0.15;
  return {w:Math.round(w*100)/100, h:Math.round(h*100)/100, lines, lh};
}
// The folded-corner outline, plus the small triangle that reads as the back of
// the fold. One path each, so the shape is one primitive and the output is
// byte-stable.
function noteSvg(x,y,box,carrier){
  const F=NOTE_FOLD, w=box.w, h=box.h;
  const d='M'+x+' '+y+' H'+(x+w-F)+' L'+(x+w)+' '+(y+F)+' V'+(y+h)+' H'+x+' Z';
  const fold='M'+(x+w-F)+' '+y+' V'+(y+F)+' H'+(x+w)+' Z';
  // `data-note-on` names the KIND; `data-note-for` names the TARGET (item 40b).
  // Without the second attribute a machine reader holding only the drawing
  // cannot recover WHICH element a note is about — it can see that a note is
  // about "a group" and no more — so the association the source states was
  // lost on the way to the page even when the placement was perfect. The pair
  // (kind, ref) is unambiguous: `ref` is the element's identity in this very
  // drawing — a `data-node` id, a `data-group` id, or whatever `data-edge`
  // keys a connector by, which from `CONNECTOR-IDENTITY-KEY` is the connector's
  // AUTHORED id where it has one and its source line where it does not.
  // `title` is the one kind with no ref and needs none: it names the FIGURE,
  // and there is exactly one. The attribute changes no pixel.
  const ref=carrier&&carrier.ref!==undefined&&carrier.ref!==null?' data-note-for="'+esc(String(carrier.ref))+'"':'';
  const out=['<g class="fd-note"'+(carrier&&carrier.kind?' data-note-on="'+carrier.kind+'"':'')+ref+'>',
    '<path d="'+d+'" fill="'+NOTE_FILL+'" stroke="'+NOTE_STROKE+'" stroke-width="'+TK.note.sw+'"/>',
    '<path d="'+fold+'" fill="'+NOTE_STROKE+'" fill-opacity="'+TK.note.foldOpacity+'" stroke="'+NOTE_STROKE+'" stroke-width="'+TK.note.sw+'"/>'];
  const first=y+NOTE_PAD+NOTE_FS*0.85;
  // A line is a list of RUNS (item 56b): the target-label prefix is bold, the
  // note's own words are regular. One `<text>` per line either way, so a note
  // with no prefix emits exactly what it always did but for the tspan wrapper
  // — and a single regular run is written bare, so those notes are unchanged
  // byte for byte.
  box.lines.forEach((ln,i)=>{
    const yy=Math.round((first+i*box.lh)*100)/100;
    const runs=Array.isArray(ln)?ln:[{t:ln,b:false}];
    let body;
    if(runs.length===1&&!runs[0].b) body=esc(runs[0].t);
    else {
      // EVERY RUN CARRIES ITS OWN `x`. A bare `<tspan>` is supposed to
      // continue where the last one stopped, and browsers do that — but a
      // note is an ARTIFACT that outlives this engine and gets rasterised by
      // whatever the reader has. Two library rasterisers restart each tspan
      // at the parent's `x`, which draws the prefix and the sentence on top
      // of each other. The advance is already measured (the wrap measured it
      // to decide this line), so it is written down rather than inferred.
      let off=0; const parts=[];
      for(const r of runs){
        const lead=/^ /.test(r.t)?1:0, t=lead?r.t.slice(1):r.t;
        off+=lead*textW(' ',NOTE_FS,false);
        parts.push('<tspan x="'+Math.round((x+NOTE_PAD+off)*100)/100+'" y="'+yy+'"'+
                   (r.b?' font-weight="600"':'')+'>'+esc(t)+'</tspan>');
        off+=textW(t,NOTE_FS,!!r.b);
      }
      body=parts.join('');
    }
    out.push('<text x="'+(x+NOTE_PAD)+'" y="'+yy+
             '" font-size="'+NOTE_FS+'" text-anchor="start" fill="'+NOTE_INK+'">'+body+'</text>');
  });
  out.push('</g>');
  return out.join('');
}
// The leader is drawn ONLY when adjacency failed, and it is drawn AFTER the
// box is placed, so it is correct by construction: it runs from the box edge
// facing the carrier to the carrier's nearest point, and cannot be stale.
function noteLeaderPts(best,box,rect){
  const bx=best.x, by=best.y, bw=box.w, bh=box.h;
  const cx=rect.x+rect.w/2, cy=rect.y+rect.h/2;
  let x1,y1;
  if(best.side==='right')      { x1=bx;        y1=by+bh/2; }
  else if(best.side==='left')  { x1=bx+bw;     y1=by+bh/2; }
  else if(best.side==='below') { x1=bx+bw/2;   y1=by; }
  else                         { x1=bx+bw/2;   y1=by+bh; }
  // land on the carrier's border, not its centre, so the line stops at the
  // thing it points at
  const x2=Math.max(rect.x, Math.min(rect.x+rect.w, x1));
  const y2=Math.max(rect.y, Math.min(rect.y+rect.h, y1));
  return [[x1,y1],[rect.w||rect.h?x2:cx, rect.w||rect.h?y2:cy]];
}
// A LEADER IS INK AND A LATER NOTE MUST YIELD TO IT (item 40). The pass hands
// the drawn segment back so the notes placed after this one are charged for
// crossing it — a leader covered by the next note's box is a leader that is
// not there, which is the same defect the LEADER's own colour was fixed for.
function noteLeader(best,box,rect){
  const [p,q]=noteLeaderPts(best,box,rect);
  return '<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+
         '" stroke="'+NOTE_LEADER+'" stroke-width="'+TK.swLeader+'" stroke-dasharray="'+TK.dashNoteLeader+'"/>';
}
// A band's optional edge stroke. `renderScene` has had this as a local since
// 0.1; `MARKER-TARGET-KINDS` needs the same rule for a REGION-scope band, which is drawn
// outside the scene, so the one expression moves to module scope rather than
// being written twice with a chance to drift.
const bandEdgeOf=f=>(f.stroke||f.style)?' stroke="'+(f.stroke||TK.bandStroke)+'"'+dashOf(f.style,''):'';
function dashOf(style,def){
  const p = style==='dashed'?TK.dashDashed : style==='dotted'?TK.dashDotted : style==='solid'?'' : def;
  return p?' stroke-dasharray="'+p+'"':'';
}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
// One number normaliser. Applied to the assembled SVG
// string in exactly two places: the end of render() and stackSectionSvgs(). It rewrites
// numbers ONLY inside tags and ONLY in the listed attributes, so author text (always
// through esc(), hence no '<') and the embedded source (added after render()) are never
// touched. Idempotent: a number with at most two (three) decimals does not match.
const GEO_ATTRS=new Set(['x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','dx','dy',
  'width','height','d','points','transform','viewBox','font-size',
  'stroke-width','stroke-dasharray','stroke-dashoffset','data-port-sq']);
// positions the editor reads back into pins keep three decimals, the precision pins are written with
const POS_ATTRS=new Set(['data-x','data-y','data-gx','data-gy','data-gtop','data-gbot']);
const NUM_LONG=n=>new RegExp('-?\\d*\\.\\d{'+(n+1)+',}(?:[eE][-+]?\\d+)?|-?\\d+(?:\\.\\d+)?[eE][-+]?\\d+','g');
const NUM_LONG2=NUM_LONG(2), NUM_LONG3=NUM_LONG(3);
function numFmt(k){return tok=>{let v=Math.round(parseFloat(tok)*k)/k; if(Object.is(v,-0)) v=0; return String(v);};}
const numFmt2=numFmt(100), numFmt3=numFmt(1000);
function normaliseNumbers(svg){
  return svg.replace(/<[a-zA-Z][^<>]*>/g,tag=>
    tag.replace(/([\w:-]+)="([^"]*)"/g,(m,name,val)=>
      GEO_ATTRS.has(name)?name+'="'+val.replace(NUM_LONG2,numFmt2)+'"':
      POS_ATTRS.has(name)?name+'="'+val.replace(NUM_LONG3,numFmt3)+'"':m));
}
function tw(s){
  return Math.max(30,fitW(s,FONT,false)+2*PADX);
}
// 0.6: wrap ONE line of text to `maxPx` pixels at size `fs` and weight
// `bold`, the same measure `fitW` sizes a column in, so a column sized to its
// own text never wraps. Breaks at a space; a word wider than the line, and a
// run of wide (CJK) characters, break at the character, because those have no
// space to break at. A character is always placed on a line however narrow
// `maxPx` is, so this cannot loop. Line breaking rules for punctuation
// (kinsoku) are NOT applied.
function wrapToPx(line,maxPx,fs,bold){
  const out=[]; let cur='', curW=0, lastSp=-1;
  for(const ch of Array.from(String(line))){
    const w=glyphW(ch.codePointAt(0),bold)*fs/1000;
    if(ch===' ' && cur==='') continue;
    if(curW+w>maxPx && cur!==''){
      if(ch===' '){ out.push(cur); cur=''; curW=0; lastSp=-1; continue; }
      if(lastSp>=0){ out.push(cur.slice(0,lastSp)); cur=cur.slice(lastSp+1); curW=textW(cur,fs,bold); }
      else { out.push(cur); cur=''; curW=0; }
      lastSp=-1;
    }
    if(ch===' ') lastSp=cur.length;
    cur+=ch; curW+=w;
  }
  out.push(cur);
  return out.join('\n');
}
// ---- shape geometry (one source of truth for size and for clipping) ----
// A node owns a bounding box (n.x,n.y,n.w,n.h), but only the rectangle
// shapes fill it. shapeAxes() reports the shape as it is actually DRAWN:
// half-extents (a,b) about the box centre and the exponent p of the curve
// through them,
//     (|dx|/a)^p + (|dy|/b)^p = 1        p=1 rhombus, 2 ellipse, Inf rectangle
// Every shape is drawn INSIDE its box, so the box is recoverable from the
// axes with no overhang term. (`cloud` was the one exception — it drew an
// ellipse 10/8 px outside the box, and carried an (ox,oy) overhang through
// this helper, outSide() and fitOutline(); it was retired.)
// Node sizing (how large must the box be for the label to sit inside the
// outline) and borderPoint() (where does a ray from the centre leave the
// outline) both read this, so the two can never disagree about where a shape
// ends. Keep it in step with the shape drawing in renderScene.
function shapeAxes(n){
  const s=n.shape;
  if(s==='diamond') return {a:n.w/2,   b:n.h/2,   p:1};
  if(s==='circle')  return {a:n.w/2,   b:n.w/2,   p:2};  // rx=ry=w/2
  if(s==='ellipse') return {a:n.w/2,   b:n.h/2,   p:2};
  return              {a:n.w/2,   b:n.h/2,   p:Infinity};  // box, rounded, cylinder
}
// outlineNorm: <1 inside the outline, =1 on it, >1 outside. Homogeneous in
// (dx,dy) — scaling the offset scales the norm — which is what lets the same
// number serve as "how far out is this point" and "by how much must the shape
// grow to swallow it".
function outlineNorm(g,dx,dy){
  const u=Math.abs(dx)/(g.a||1e-9), v=Math.abs(dy)/(g.b||1e-9);
  return g.p===1?u+v:(g.p===2?Math.hypot(u,v):Math.max(u,v));
}
// cornerR: the radius a node's outline is drawn with at its corners —
// the `rounded` rx (TK.rRoundedLine for a one-line node, TK.rRounded for a taller
// one, never over h/2 or w/2); every other shape has no corner zone (ellipse,
// circle and diamond are smooth or pointed, box and cylinder are square).
function cornerR(n){
  if(n.shape!=='rounded') return 0;
  return Math.min(n.h<=TK.rLineMaxH?TK.rRoundedLine:TK.rRounded,n.h/2,n.w/2);
}
// cylCap: the height of a cylinder's cap ellipse (its vertical semi-axis); the
// horizontal one is w/2. The outline is the box with both end caps curved: the
// top arc bulges up from y + cap, the bottom arc down from y + h - cap, and the
// sides are straight between them.
function cylCap(n){ return Math.min(TK.cylCap,TK.cylCapFrac*n.h); }
// cylinderNorm: the outlineNorm of a cylinder. ax, ay are |x-cx|, |y-cy|; a, b the
// half extents; k the cap height. 1 on the drawn outline, below 1 inside, above 1
// outside: the straight sides between the caps, the cap ellipse beyond them.
function cylinderNorm(a,b,k,ax,ay){
  return ay<=b-k?ax/a:Math.hypot(ax/a,(ay-(b-k))/k);
}
// bodyDy: how far a node's label centre sits below the box centre (a cylinder's
// label is centred on the body under the cap)
function bodyDy(n){ return n.shape==='cylinder'?cylCap(n)/2:0; }
// roundedNorm: the outlineNorm of a rounded rectangle. 1 on the drawn outline,
// below 1 inside, above 1 outside. ax, ay are |x-cx|, |y-cy|; a, b the half
// extents; r the corner radius.
function roundedNorm(a,b,r,ax,ay){
  if(ax<=a-r||ay<=b-r) return Math.max(ax/a,ay/b);
  return 1+(Math.hypot(ax-(a-r),ay-(b-r))-r)/Math.min(a,b);
}
// attach: the point where the line x=u (sides 't','b') or y=u (sides
// 'l','r') meets the DRAWN outline on that side. u is clamped to the box. A box
// answers with the box edge, so no all-box route moves; a rounded node follows
// its corner arc; an ellipse, circle or diamond follows its own outline instead
// of stopping on the box; a cylinder follows its cap ellipse on the top and
// bottom and its straight side between the caps on the left and right.
function attach(n,side,u){
  const g=shapeAxes(n), cx=n.x+n.w/2, cy=n.y+n.h/2, vert=side==='l'||side==='r';
  const lat=vert?g.b:g.a, dep=vert?g.a:g.b, c=vert?cy:cx;
  const cap=n.shape==='cylinder'?cylCap(n):0;
  const uu=Math.min(Math.max(u,c-lat+(vert?cap:0)),c+lat-(vert?cap:0)), d=Math.abs(uu-c);   // clamped to the box (a cylinder's side: between the caps)
  let inset=0;
  if(cap>0){ if(!vert) inset=cap*(1-Math.sqrt(Math.max(0,1-(d/lat)*(d/lat)))); }
  else if(n.shape==='rounded'){
    const r=cornerR(n);
    if(d>lat-r) inset=r-Math.sqrt(Math.max(0,r*r-(d-(lat-r))*(d-(lat-r))));
  } else if(g.p===2) inset=dep*(1-Math.sqrt(Math.max(0,1-(d/lat)*(d/lat))));
  else if(g.p===1)   inset=dep*(d/lat);
  return side==='t'?[uu,cy-dep+inset] : side==='b'?[uu,cy+dep-inset]
       : side==='l'?[cx-dep+inset,uu] : [cx+dep-inset,uu];
}
// outSide: the coordinate an orthogonal run has to reach to touch the DRAWN
// outline on one side ('l','r','t','b') at the lateral coordinate u — the y of
// attach() for 't'/'b', its x for 'l'/'r'. Without u it is the box edge.
function outSide(n,k,u){
  if(u===undefined) return k==='l'?n.x : k==='r'?n.x+n.w : k==='t'?n.y : n.y+n.h;
  const q=attach(n,k,u);
  return k==='l'||k==='r'?q[0]:q[1];
}
// sideSpan: the lateral interval [lo,hi] of a side that may carry an
// attachment. Box: the side minus max(8, 15 %) at each end; rounded: minus
// max(r+4, 8); ellipse, circle, diamond: the middle 60 %. An empty interval
// collapses to the midpoint.
function sideSpan(n,side){
  const vert=side==='l'||side==='r', L=vert?n.h:n.w, lo0=vert?n.y:n.x, mid=lo0+L/2;
  let m;
  if(n.shape==='rounded') m=Math.max(cornerR(n)+4,8);
  else if(n.shape==='ellipse'||n.shape==='circle'||n.shape==='diamond') m=0.2*L;
  else m=Math.max(8,0.15*L);
  const lo=lo0+m, hi=lo0+L-m;
  return lo>hi?[mid,mid]:[lo,hi];
}
// cardinal: the natural attachment point of a side — a box's side
// midpoint, a diamond's vertex, an ellipse's axis point.
function cardinal(n,side){
  const vert=side==='l'||side==='r';
  return attach(n,side,vert?n.y+n.h/2:n.x+n.w/2);
}
// lineHits: the parameters t at which the line P + t·d lies on the
// drawn outline of n (unsorted, possibly empty). Box and diamond: the line
// against each side's segment; ellipse and circle: a quadratic; rounded: the
// four straight sides plus the four corner arcs (so a hit in a corner zone is
// the hit on the arc, not on the bounding box); cylinder: the two straight sides
// between the caps plus the outer half of each cap ellipse.
function lineHits(n,P,d){
  const g=shapeAxes(n), cx=n.x+n.w/2, cy=n.y+n.h/2, out=[], E=1e-9;
  if(g.p===2){
    const px=(P[0]-cx)/g.a, py=(P[1]-cy)/g.b, dx=d[0]/g.a, dy=d[1]/g.b;
    const A=dx*dx+dy*dy, B=2*(px*dx+py*dy), C=px*px+py*py-1, D=B*B-4*A*C;
    if(A<E||D<0) return out;
    const q=Math.sqrt(D); out.push((-B-q)/(2*A),(-B+q)/(2*A));
    return out;
  }
  const seg=(x0,y0,x1,y1)=>{
    const ex=x1-x0, ey=y1-y0, den=d[0]*ey-d[1]*ex;
    if(Math.abs(den)<E||(ex===0&&ey===0)) return;
    const t=((x0-P[0])*ey-(y0-P[1])*ex)/den, s=((x0-P[0])*d[1]-(y0-P[1])*d[0])/den;
    if(s>=-E&&s<=1+E) out.push(t);
  };
  if(g.p===1){
    seg(cx,cy-g.b,cx+g.a,cy); seg(cx+g.a,cy,cx,cy+g.b);
    seg(cx,cy+g.b,cx-g.a,cy); seg(cx-g.a,cy,cx,cy-g.b);
    return out;
  }
  if(n.shape==='cylinder'){
    const k=cylCap(n), a=g.a, b=g.b;
    seg(cx+a,cy-(b-k),cx+a,cy+(b-k)); seg(cx-a,cy+(b-k),cx-a,cy-(b-k));
    for(const sy of [-1,1]){
      const qy=cy+sy*(b-k), px=(P[0]-cx)/a, py=(P[1]-qy)/k, dx=d[0]/a, dy=d[1]/k;
      const A=dx*dx+dy*dy, B=2*(px*dx+py*dy), C=px*px+py*py-1, D=B*B-4*A*C;
      if(A<E||D<0) continue;
      const q=Math.sqrt(D);
      for(const t of [(-B-q)/(2*A),(-B+q)/(2*A)]) if((P[1]+t*d[1]-qy)*sy>=-E) out.push(t);
    }
    return out;
  }
  const r=cornerR(n), a=g.a, b=g.b;
  seg(cx-(a-r),cy-b,cx+(a-r),cy-b); seg(cx+a,cy-(b-r),cx+a,cy+(b-r));
  seg(cx+(a-r),cy+b,cx-(a-r),cy+b); seg(cx-a,cy+(b-r),cx-a,cy-(b-r));
  if(r>0) for(const sx of [-1,1]) for(const sy of [-1,1]){
    const qx=cx+sx*(a-r), qy=cy+sy*(b-r), fx=P[0]-qx, fy=P[1]-qy;
    const A=d[0]*d[0]+d[1]*d[1], B=2*(fx*d[0]+fy*d[1]), C=fx*fx+fy*fy-r*r, D=B*B-4*A*C;
    if(A<E||D<0) continue;
    const q=Math.sqrt(D);
    for(const t of [(-B-q)/(2*A),(-B+q)/(2*A)]){
      const hx=P[0]+t*d[0]-qx, hy=P[1]+t*d[1]-qy;
      if(hx*sx>=-E&&hy*sy>=-E) out.push(t);
    }
  }
  return out;
}
// simplifyPts: Douglas–Peucker simplification in place. The waypoint chain
// emits an entry+exit port per crossed rank; home-anchoring keeps those ports
// in a narrow corridor, so what remains is a nearly-straight run carrying tens
// of cosmetic ±few-px jogs. DP collapses that corridor to the handful of
// genuine bends a dummy-vertex chain should have, keeping every retained point
// exactly where it was (endpoints are always kept). Presentation-only.
function simplifyPts(pts,eps){
  eps=eps||3;
  if(pts.length<3) return pts;
  const keep=new Array(pts.length).fill(false);
  keep[0]=keep[pts.length-1]=true;
  const stack=[[0,pts.length-1]];
  while(stack.length){
    const [lo,hi]=stack.pop();
    if(hi<=lo+1) continue;
    const a=pts[lo], b=pts[hi];
    const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy);
    let far=-1, fd=eps;
    for(let i=lo+1;i<hi;i++){
      const p=pts[i];
      const d=L<1e-9?Math.hypot(p[0]-a[0],p[1]-a[1])
                    :Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/L;
      if(d>fd){ fd=d; far=i; }
    }
    if(far>=0){ keep[far]=true; stack.push([lo,far],[far,hi]); }
  }
  let w=0;
  for(let i=0;i<pts.length;i++) if(keep[i]) pts[w++]=pts[i];
  pts.length=w;
  return pts;
}
// Arrowheads. A head is longer than it is wide and grows with the weight `w`
// of the line it ends: length 5.5 + 2.3 w, half-width 2.1 + 0.9 w (a 1.3 px line:
// 8.5 x 6.5 px). The shaft stops inside the head, SHAFT_IN of the head's length
// short of the tip, so its square end never shows at the point.
const SHAFT_IN=0.55;
function headDims(w){ return { len:5.5+2.3*w, half:2.1+0.9*w }; }
// When a line is shorter than its heads need (k heads, drawn length L) both
// dimensions shrink together, down to a floor.
function headScale(L,k,w){
  if(!k) return 1;
  const len=headDims(w).len;
  return L<k*len+6 ? Math.max(0.55,(L-6)/(k*len)) : 1;
}
// the three corners of a head, tip first; `from` gives the direction
function headPts(tip,from,w,scale){
  const d=headDims(w), s=scale||1, len=d.len*s, hw=d.half*s;
  const dx=tip[0]-from[0], dy=tip[1]-from[1], L=Math.hypot(dx,dy)||1;
  const ux=dx/L, uy=dy/L, bx=tip[0]-ux*len, by=tip[1]-uy*len;
  return [tip,[bx-uy*hw,by+ux*hw],[bx+uy*hw,by-ux*hw]];
}
// The drawn stroke of a line whose ends carry heads: a copy of `pts` with the
// end of each headed leg pulled back along the leg to SHAFT_IN of the head.
// Everything else (labels, segments, the canvas) keeps reading `pts`. Returns
// the stroke and the head lengths for `roundPath`, which measures the straight
// run behind a head on the stroke, so each is reduced by what was cut.
function shaftOf(pts,wantsStart,wantsEnd,w,scale){
  const s=scale||headScale(pathLen(pts),(wantsStart?1:0)+(wantsEnd?1:0),w);
  const hl=headDims(w).len*s, n=pts.length;
  const out=pts.map(p=>p.slice()), hd={headStart:0,headEnd:0};
  const pull=(i,j,key)=>{
    const dx=pts[j][0]-pts[i][0], dy=pts[j][1]-pts[i][1], L=Math.hypot(dx,dy);
    if(L<1e-6) return;
    const c=Math.min(SHAFT_IN*hl,0.45*L);
    out[i]=[pts[i][0]+dx/L*c, pts[i][1]+dy/L*c];
    hd[key]=hl-c;
  };
  if(wantsStart) pull(0,1,'headStart');
  if(wantsEnd) pull(n-1,n-2,'headEnd');
  return {stroke:out,hd,scale:s};
}
function pathLen(pp){ let s=0; for(let i=0;i+1<pp.length;i++) s+=Math.hypot(pp[i+1][0]-pp[i][0],pp[i+1][1]-pp[i][1]); return s; }
// roundPath: build an SVG path `d` for a polyline whose INTERIOR bends are
// softened into circular-arc fillets — the standard technical-diagram look.
// The point list is NOT modified: only the drawn path curves. At each interior
// vertex the two adjacent segments are shortened by r and rejoined with a
// quadratic (Q corner …), which for equal trims traces a circular arc tangent
// to both legs — one primitive used everywhere, so the output is deterministic.
// r = min(10, 40% of the shorter adjacent segment) keeps short jogs from
// over-rounding or inverting. Near-collinear bends (turn < ~10°, i.e. interior
// angle > ~170°) keep a hard corner. First/last points are never filleted, so
// arrowhead geometry and endpoint contact are untouched.
// The optional second argument {headStart,headEnd} gives the length of the head
// still to be covered beyond the end of the points (0 = no head) at either end.
// The radius at the corner next to a leg that ends in a head is also limited to
// (that leg's length − that length − 2), floor 0, so the head lies on a straight
// run. Calls without it produce the same bytes as before.
const FILLET_R=TK.fillet;
// the distance between two parallel lines of one node pair (or one group pair):
// two heads side by side (about 7 px wide each) and a clear gap between them
const PAIR_PITCH=12;
function roundPath(pts,hd){
  const hS=(hd&&hd.headStart)||0, hE=(hd&&hd.headEnd)||0;
  if(pts.length<3) return 'M'+pts.map(p=>p.join(' ')).join(' L');
  const f=n=>{ const s=(+n).toFixed(3); return s.replace(/\.?0+$/,''); };
  let d='M'+f(pts[0][0])+' '+f(pts[0][1]);
  for(let i=1;i+1<pts.length;i++){
    const a=pts[i-1], c=pts[i], b=pts[i+1];
    const v1x=a[0]-c[0], v1y=a[1]-c[1], L1=Math.hypot(v1x,v1y);
    const v2x=b[0]-c[0], v2y=b[1]-c[1], L2=Math.hypot(v2x,v2y);
    if(L1<1e-6||L2<1e-6){ d+=' L'+f(c[0])+' '+f(c[1]); continue; }
    // turn angle: cos of the angle between the two legs at c. Near-collinear
    // (legs nearly opposite → dot≈ -1 → angle between legs ≈180°, tiny turn)
    // keeps a hard corner.
    const dot=(v1x*v2x+v1y*v2y)/(L1*L2);
    if(dot<-0.985){ d+=' L'+f(c[0])+' '+f(c[1]); continue; } // turn < ~10°
    let r=Math.min(FILLET_R, 0.4*Math.min(L1,L2));
    if(hS&&i===1) r=Math.min(r, Math.max(0,L1-hS-2));
    if(hE&&i+2===pts.length) r=Math.min(r, Math.max(0,L2-hE-2));
    if(r<0.5){ d+=' L'+f(c[0])+' '+f(c[1]); continue; }
    const p1x=c[0]+v1x/L1*r, p1y=c[1]+v1y/L1*r; // trim point toward a
    const p2x=c[0]+v2x/L2*r, p2y=c[1]+v2y/L2*r; // trim point toward b
    d+=' L'+f(p1x)+' '+f(p1y)+' Q'+f(c[0])+' '+f(c[1])+' '+f(p2x)+' '+f(p2y);
  }
  const e=pts[pts.length-1];
  d+=' L'+f(e[0])+' '+f(e[1]);
  return d;
}
// inscribedHalfW: the half-width the outline still offers at height |dy|=v —
// the room a label line really has (a rectangle offers its full half-width).
function inscribedHalfW(g,v){
  const t=Math.min(1,Math.abs(v)/(g.b||1e-9));
  return g.p===1?g.a*(1-t):(g.p===2?g.a*Math.sqrt(1-t*t):g.a);
}
// labelBox: the label's own text box (glyph extents) plus a small clearance
// so glyphs never graze the stroke — this is what must end up INSIDE.
// (line pitch lineH(FONT) as in textEl; 1.2*FONT covers one line's ink box)
const LBLPADX=6, LBLPADY=4;
function labelBox(label){
  const ls=String(label).split('\n');
  return [fitW(ls.join('\n'),FONT,false)+2*LBLPADX,
          (ls.length-1)*lineH(FONT)+1.2*FONT+2*LBLPADY];
}
// fitOutline: grow the box by the smallest factor that pulls an iw x ih box,
// centred on the node, inside the outline. The norm at the text box's corner
// IS that factor (homogeneity), so one evaluation answers both "does it fit"
// and "by how much". Rectangles are their own outline and tw()/NH already pad
// the text, so k<=1 there and the box never moves.
function fitOutline(n,box){
  const g=shapeAxes(n), k=outlineNorm(g,box[0]/2,box[1]/2);
  if(k<=1) return;
  n.w=Math.max(n.w,2*k*g.a);
  n.h=Math.max(n.h,2*k*g.b);
  if(n.shape==='circle') n.w=n.h=Math.max(n.w,n.h);   // rx=ry=w/2: box stays square
}
// nodeRoom: the width a node's outline offers a block of `k` lines at size `fs`,
// less 8 px of clearance a side — measured at the block's own half-height, so a
// smaller size is offered more width.
function nodeRoom(n,k,fs){
  return 2*inscribedHalfW(shapeAxes(n),k*lineH(fs)/2)-16;
}
// fitNode: the lines, the size and the verdict a node's label is drawn with,
// computed once the box is final and read by the draw pass and by `nodeInk`
// alike, so the two cannot disagree. An auto-sized node keeps the full size (its
// box grew to hold the text); a node with an explicit extent steps down FIT_STEPS
// to the first whole size that fits and is flagged `over` when none does.
function fitNode(n){
  const key=n.w+','+n.h+','+n.shape+','+(n.rigid?1:0)+','+n.label;
  if(n.text&&n.textKey===key) return n.text;
  const lines=String(n.label).split('\n');
  let r={lines:lines,fs:FONT,over:false};
  if(n.rigid && String(n.label)!==''){
    const f=fitLadder(FIT_STEPS,fs=>maxOf(lines.map(l=>fitW(l,fs,false)))<=nodeRoom(n,lines.length,fs));
    r={lines:lines,fs:f.fs,over:f.over};
    if(f.over) noteOver('node',n.id,n.label,maxOf(lines.map(l=>fitW(l,f.fs,false))),nodeRoom(n,lines.length,f.fs));
  }
  n.text=r; n.textKey=key;
  return r;
}
// The ink box of a text as textEl draws it: from the cap line of the first
// baseline to the descender line of the last, as wide as the widest line.
const INK_CAP=0.72, INK_DESC=0.212;
function inkBoxOf(x,y,fs,anchor,content){
  const n=String(content).split('\n').length, w=textWMax(content,fs,false);
  const x0=anchor==='middle'?x-w/2:(anchor==='end'?x-w:x);
  const b0=y-(n-1)*lineH(fs)/2;
  return {x:x0,y:b0-INK_CAP*fs,w:w,h:(n-1)*lineH(fs)+(INK_CAP+INK_DESC)*fs};
}
// multi-line <text>: "\n" in labels becomes centered tspans.
// `veil` (a colour, or undefined): the text is struck by a line it could not
// leave. It is then written on a translucent ground of that colour, so the line
// still shows through, and its outline shrinks to TK.swHaloStruck.
// `ground` (a colour, or undefined for the page's white): the colour of what the
// text stands on; the outline twin is painted in it, so on a tinted node, band or
// group the outline cannot be seen as a white glow.
// Neither may cost the text its legibility: an ink that keeps its own line's colour
// (a dark edge on a dark group) can be unreadable on what it stands on. `paperFor`
// gives the ground back while the ink has `INK_CONTRAST` on it, WCAG 2.1's minimum
// for text of this size, else the page's white. White must earn its glow: it is
// taken only when the ink gains `INK_GAIN` times the contrast by it, so a pale ink
// keeps a dark ground and nothing changes on a tint that is nearly white itself.
// Where white cannot help either (a pale ink on a mid-tone ground) the OUTLINE takes
// the ground's own shade: the ground mixed half and half with the text ink, on the
// same terms (`INK_GAIN`), and never on a ground that is itself nearly white. The veil
// never takes the shade: over a line it would be a dark plate.
const INK_CONTRAST=4.5, INK_GAIN=1.25;
// a paint as #rrggbb, or null when it has no value of its own
const hexOfFill=c=>{
  if(!c||c==='transparent') return null;
  let h=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c)?c:CSS_COLOR_HEX[c];
  if(!h) return null;
  h=h.toLowerCase();
  if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
  return h;
};
const mixHex=(a,b,t)=>'#'+[1,3,5].map(i=>{
  const v=Math.round(t*parseInt(a.slice(i,i+2),16)+(1-t)*parseInt(b.slice(i,i+2),16));
  return (v<16?'0':'')+v.toString(16);
}).join('');
function paperFor(ink,ground,outline){
  if(!ground) return ground;
  const c=contrastRatio(ink,ground), w=contrastRatio(ink,TK.halo);
  if(c===null||w===null||c>=INK_CONTRAST) return ground;
  if(w>=c*INK_GAIN) return TK.halo;
  if(!outline||contrastRatio(ground,TK.halo)<INK_GAIN) return ground;
  const shade=mixHex(TK.text,hexOfFill(ground),0.5);
  return contrastRatio(ink,shade)>=c*INK_GAIN?shade:ground;
}
// A group's title is muted while the muted ink has `TITLE_CONTRAST` on the group's
// fill, WCAG 2.1's minimum for large text and graphics; on a mid-tone fill it is the
// text ink, and on a dark one the light ink. 4.5 would darken the titles of the
// common pale tints, which read well.
const TITLE_CONTRAST=3;
function titleInk(fill){
  const k=labelInk(fill,TK.textMuted), c=k===TK.textMuted?contrastRatio(k,fill):null;
  return c!==null&&c<TITLE_CONTRAST?TK.text:k;
}
function textEl(x,y,fs,anchor,fill,content,extraAttrs,veil,ground){
  veil=paperFor(fill,veil); ground=paperFor(fill,ground,true);
  // halo text = two layers (an under-stroke in the ground's colour + plain top
  // copy) so the halo survives SVG renderers without paint-order support
  if(extraAttrs && extraAttrs.indexOf('paint-order')>=0){
    const rest=extraAttrs.replace(HALO_ATTR,'');
    let pad='';
    if(veil){
      const b=inkBoxOf(x,y,fs,anchor,content), r3=v=>Math.round(v*1000)/1000;
      pad='<rect x="'+r3(b.x-2)+'" y="'+r3(b.y-1)+'" width="'+r3(b.w+4)+'" height="'+r3(b.h+2)+'" rx="2" fill="'+veil+'" opacity="'+TK.opVeil+'"/>';
    }
    const gc=ground||TK.halo;
    return pad+textEl(x,y,fs,anchor,gc,content,rest+' stroke="'+gc+'" stroke-width="'+(veil?TK.swHaloStruck:TK.swHalo)+'" stroke-linejoin="round"')
         + textEl(x,y,fs,anchor,fill,content,rest);
  }
  const lines=String(content).split('\n');
  const attrs='font-size="'+fs+'" text-anchor="'+anchor+'" fill="'+fill+'"'+(extraAttrs||'');
  if(lines.length===1)
    return '<text x="'+x+'" y="'+y+'" '+attrs+'>'+esc(content)+'</text>';
  const lh=lineH(fs), y0=y-(lines.length-1)*lh/2;
  return '<text x="'+x+'" y="'+y0+'" '+attrs+'>'+
    lines.map((l,i)=>'<tspan x="'+x+'" dy="'+(i?lh:0)+'">'+esc(l)+'</tspan>').join('')+'</text>';
}

// ---- occupancy registry -------------------
// ONE list of everything the renderer draws, filled where each mark is emitted.
// It RECORDS and nothing reads it for drawing: the label placer, the
// router and the canvas still use their own lists. Consumers today are
// tools/ink-check.js and the conformance suite.
//   add(kind, shape, owner)   shape: {x,y,w,h} (a box; a stroked box is registered
//                             grown by half its stroke and keeps the ungrown box as
//                             `raw`) or {pts:[[x,y],..], sw} (a polyline).
//                             A null shape is "nothing drawn" and is ignored.
//   boxes(kinds)              items as boxes {x,y,w,h,kind,owner,raw,...}; no kinds = all
//   extent()                  {x0,y0,x1,y1} over every item, or null when empty
function makeOcc(){
  const asBox=it=>{
    if(it.pts){
      let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
      for(const p of it.pts){ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); }
      const h=(it.sw||0)/2;
      return Object.assign({},it,{x:x0-h,y:y0-h,w:x1-x0+2*h,h:y1-y0+2*h,raw:{x:x0,y:y0,w:x1-x0,h:y1-y0}});
    }
    return Object.assign({},it,{raw:it.raw||{x:it.x,y:it.y,w:it.w,h:it.h}});
  };
  return {
    items:[],
    add(kind,shape,owner){
      if(!shape) return;
      this.items.push(Object.assign({kind:kind,owner:owner===undefined?null:owner},shape));
    },
    boxes(kinds){
      const out=[];
      for(const it of this.items) if(!kinds||kinds.indexOf(it.kind)>=0) out.push(asBox(it));
      return out;
    },
    extent(){
      const bs=this.boxes(); if(!bs.length) return null;
      let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
      for(const b of bs){ x0=Math.min(x0,b.x); y0=Math.min(y0,b.y); x1=Math.max(x1,b.x+b.w); y1=Math.max(y1,b.y+b.h); }
      return {x0:x0,y0:y0,x1:x1,y1:y1};
    }
  };
}
// A stroked box: grown by half the stroke, the ungrown box kept as `raw`.
function occStroked(x,y,w,h,sw){
  const g=sw/2;
  return {x:x-g,y:y-g,w:w+sw,h:h+sw,raw:{x:x,y:y,w:w,h:h}};
}
// A text box by the vertical-rhythm formula: top = first baseline - 0.85 fs, height =
// (n-1) lineH + 1.1 fs (lineH = round(1.3 fs), as textEl sets it), width = the widest
// line, measured at `fs` (`textWMax`), unless `wpx` is given.
// `x`,`y` and `anchor` are the textEl arguments. An empty text draws nothing: null.
function occText(x,y,fs,anchor,content,wpx){
  if(String(content)==='') return null;
  const nL=String(content).split('\n').length;
  const w=wpx!==undefined?wpx:textWMax(content,fs,false);
  const x0=anchor==='middle'?x-w/2:(anchor==='end'?x-w:x);
  return {x:x0,y:y-(nL-1)*lineH(fs)/2-0.85*fs,w:w,h:(nL-1)*lineH(fs)+1.1*fs};
}
// A typed block's reported ink box as a registry shape.
function occBlock(e,id){ return {x:e.x0,y:e.y0,w:e.x1-e.x0,h:e.y1-e.y0,id:id}; }

// Canvas and composition: one margin on all four
// sides of the ink, and fixed distances between parts, measured ink to ink.
const CANVAS=Object.freeze({PAD:16, PART_GAP:28, TITLE_GAP:14, LEGEND_GAP:16, NOTE_GAP:12});
// The legend's layout numbers: columns are COL_GAP apart, a row is ROW_H, entries of the one-per-row list are
// ENTRY_GAP below a wrapped one, and the legend wraps at the drawing's width, at least MIN_TEXT_W.
const LEG=Object.freeze({COL_GAP:24, ROW_H:20, ENTRY_GAP:4, MAX_COLS:4, MIN_TEXT_W:420});
// Break a legend entry at spaces only: words are added to the line while it fits
// `maxPx`, a line always takes at least one word, and a word wider than the line is
// left whole (the legend then grows past the width; text is never cut).
function wrapWords(text,maxPx,fs,bold){
  const words=String(text).split(' ').filter(w=>w.length);
  if(!words.length) return [String(text)];
  const out=[]; let cur=words[0];
  for(let i=1;i<words.length;i++){
    if(fitW(cur+' '+words[i],fs,bold)<=maxPx) cur+=' '+words[i];
    else { out.push(cur); cur=words[i]; }
  }
  out.push(cur); return out;
}
function render(doc,ropts){
  // presentation options (renderer tier, not language): {title:true}
  // draws the title. Default is NOT drawn (`DEFAULT-VALUE-SELECTION`: embedded figures almost
  // always sit under a caption in the host document; the title text
  // stays semantic in the source either way).
  const RO=ropts||{};
  OVER=new Map();   // the texts this render draws at their smallest size and that still overflow
  // `OMITTED-LABEL-RECORDING` display fallback: the semantic model records an omitted label as
  // absent (null); the RENDERER — never the model — substitutes the id, so a
  // label-less `node a` still draws "a". This is the whole of the difference
  // between the model and the figure, and it lives here, in one place.
  // The element is COPIED rather than patched: a caller that parses, renders
  // and then reads its own `doc` must still see the absence it was given.
  // `EMPTY-LABEL-STATE`: the test is ABSENCE, not truthiness. An explicitly empty label
  // (`node a ""`) is an authorial act — the figure draws no text at all. The
  // id is an internal handle, never authored display text, so substituting it
  // would put words into a figure whose source has none.
  // Every element is COPIED here, labelled or not: the class cascade below writes
  // fill/stroke/style onto what it holds, and the caller's model must not change.
  const cp=(x)=>Object.assign({},x);
  const lbl=(x)=>(x.label===null||x.label===undefined)?Object.assign({},x,{label:x.id}):cp(x);
  doc=Object.assign({},doc,{
    nodes : doc.nodes.map(lbl),
    groups: doc.groups.map(lbl),
    trunks: (doc.trunks||[]).map(lbl),
    blocks: doc.blocks.map(b=>{
      const c=b.type==='chart'?cp(b):lbl(b);
      if(c.fields) c.fields=c.fields.map(cp);
      if(c.marks)  c.marks=c.marks.map(cp);
      return c;
    }),
    edges : doc.edges.map(cp),
  });
  // resolve class defaults (explicit element attributes win — rigidity, `LAYOUT-STABILITY`).
  // class= is multi-valued: ids apply left-to-right, later wins per channel
  // (same cascade as CSS multi-class). Single-id documents are unchanged.
  const C=Object.create(null); for(const c of doc.classes||[]) C[c.id]=c;
  const classIdsOf=(x)=>{
    if(x.cls===undefined||x.cls===null) return [];
    return Array.isArray(x.cls)?x.cls:[x.cls];
  };
  const rs=(x,k)=>{
    if(x[k]!==undefined) return;
    for(const id of classIdsOf(x)){
      if(C[id] && C[id][k]!==undefined) x[k]=C[id][k];
    }
  };
  // `PAINT-ORDER-CONSTRUCT`: a class carries the FOUR §5 attributes that survive.
  // The fifth was `plane`, and its cascade helper (`rsl`) is gone with the
  // key — a class can no longer set a paint order because the language has
  // no paint order to set. Everything is on the implicit `base` plane.
  // Legacy `plane=` (see `legacyPlane`): a class's plane is the default of the
  // members that did not write their own. Classes carry one only under an old
  // header, so for every other document this is a no-op.
  const rsl=(x)=>{
    if(!(x.plane===undefined||x.plane===null||x.plane==='base')) return;
    for(const id of classIdsOf(x)){
      if(C[id] && C[id].plane!==undefined) x.plane=C[id].plane;
    }
  };
  const rsAll=(x)=>{ rs(x,'fill'); rs(x,'stroke'); rs(x,'style'); rs(x,'weight'); rsl(x); };
  for(const n of doc.nodes){ rsAll(n); if(n.style===undefined) n.style='solid'; }
  for(const g of doc.groups){ rsAll(g); }
  // 0.1 (§8.4): an edge has no interior, so it takes every class
  // channel EXCEPT `fill` — which the parser has already guaranteed is
  // accompanied by a `stroke` on any class an edge joins.
  for(const e of doc.edges){ rs(e,'stroke'); rs(e,'style'); rs(e,'weight'); rsl(e); if(e.style===undefined) e.style='solid'; }
  for(const b of doc.blocks){
    rsAll(b);
    if(b.fields) for(const f of b.fields) rsAll(f);
    if(b.marks)  for(const mk of b.marks) rsAll(mk);
    if(b.signals) for(const sg of b.signals){ rs(sg,'fill'); rs(sg,'stroke'); }
  }
  // GEOMETRY-TIME DIAGNOSTICS. `parse` cannot see a coordinate, so a defect
  // that is only visible in the DRAWING (a group band enclosing a non-member
  // the author pinned there) has no channel to report through today. The scene
  // hands its diagnostics back here and `render` returns them beside the SVG;
  // a caller that writes an artifact must treat a non-empty list exactly as it
  // treats a parse error, because the alternative is writing a picture that
  // states something the source does not.
  let sceneErrs=[], sceneWarns=[];
  const parts=[]; let maxW=0;   // maxW: the width the legend wraps at; the canvas comes from the ink
  // Marks render() lays out itself are queued here and replayed into the
  // scene's registry once it is known (the registry only records).
  const post=[]; let sceneOcc=null;
  // Vertical rhythm by INK boxes. `prevB` is the ink bottom of the part laid
  // out last (null before the first), `nextGap` the distance the next one asks for.
  let prevB=null, nextGap=0;
  // The ink bottom of everything laid out so far: the scene's registry, the queued
  // marks (title, blocks, region bands and thresholds), whatever is latest.
  const curBottom=()=>{
    const o=makeOcc();
    if(sceneOcc) for(const it of sceneOcc.items) o.items.push(it);
    for(const p of post) o.add(p[0],p[1],p[2]);
    const e=o.extent(); return e?e.y1:prevB;
  };
  // Lay a part out so that its ink top is CANVAS gap below the previous part's ink
  // bottom (rounded up to a whole pixel, so the typed blocks' grids stay on integers).
  // `fn(y0)` draws the part with its layout top at y0 and returns {ext|occ|y,...}.
  const topOf=r=>{ const e=r.occ?r.occ.extent():r.ext; return e?e.y0:null; };
  const bottomOf=r=>{ const e=r.occ?r.occ.extent():r.ext; return e?e.y1:r.y; };
  const placePart=fn=>{
    if(prevB===null) return fn(0);
    const probe=fn(0), t=topOf(probe);
    return fn(Math.ceil(Math.ceil(prevB)+nextGap-(t===null?20:t)));
  };
  if(doc.title && RO.title===true){ const tl=String(doc.title).split('\n');   // one <tspan> per line, the first at y=16
    parts.push('<text x="0" y="16" font-size="'+TK.fsTitle+'" font-weight="600">'
      +(tl.length===1?esc(doc.title):tl.map((l,i)=>'<tspan x="0" dy="'+(i?lineH(TK.fsTitle):0)+'">'+esc(l)+'</tspan>').join(''))+'</text>');
    maxW=Math.max(maxW, fitW(doc.title,TK.fsTitle,true));  // canvas must fit the title
    const tb=occText(0,16,TK.fsTitle,'start',doc.title,textWMax(doc.title,TK.fsTitle,true));
    if(tb) tb.y=16-0.85*TK.fsTitle;   // y=16 is the first line's baseline, not the block's centre
    post.push(['title',tb,null]);
    if(tb){ prevB=tb.y+tb.h; nextGap=CANVAS.TITLE_GAP; } }
  let sceneMeta=null;
  // THE LADDER. A sequence figure has NO SCENE: both of its axes
  // are declaration-ordered, so there is nothing for the scene layout to
  // place, and its elements live in their own five collections rather than in
  // `nodes`/`edges` — which is why the scene branch could never have drawn
  // one. The branch is an `else if` and not a second pass because the two
  // renderers are alternatives, never neighbours: `lifeline` and `node` cannot
  // both appear in one document (one genre, one node spelling).
  //
  // Everything AFTER this point is shared and unchanged — the region stack,
  // the derived `class` legend, the figure-level note, the canvas padding and
  // the title. A `class` on a `message` earns its legend entry from the same
  // code that derives a topology figure's.
  if(doc.genre==='sequence'&&(doc.lifelines||[]).length){
    const s=placePart(y0=>renderSequence(doc,y0)); parts.push(s.svg); maxW=Math.max(maxW,s.w);
    if(s.ext){ post.push(['block',occBlock(s.ext,null),null]); prevB=s.ext.y1; } else prevB=s.y;
    nextGap=CANVAS.PART_GAP;
  }
  else if(doc.nodes.length||doc.edges.length||(doc.boundaries||[]).length){
    const s=placePart(y0=>renderScene(doc,y0)); parts.push(s.svg); maxW=Math.max(maxW,s.w);
    sceneMeta=s.meta; sceneOcc=s.occ;
    prevB=bottomOf(s); nextGap=CANVAS.PART_GAP;
    if(s.errs&&s.errs.length) sceneErrs=sceneErrs.concat(s.errs);
    if(s.warns&&s.warns.length) sceneWarns=sceneWarns.concat(s.warns);
  }
  // `MARKER-TARGET-KINDS`: a region-scope `threshold`/`band` is drawn HERE and not
  // in `renderScene`, because a region is not in the scene. Typed blocks stack
  // in document order OUTSIDE the scene (core §2, the `plane=` carve-out says
  // so in as many words), so at the moment `renderScene` emits its own
  // thresholds the region has no geometry yet and sits at a `y` the scene never
  // sees. The mark therefore travels with its target: each block reports its
  // box, and the marks that name it are painted over that box in the same
  // coordinate shape (`x0`/`x1`/`yA`/`yB`) the scene uses for a group.
  const regionBox=Object.create(null);
  for(const b of doc.blocks){
    const s=placePart(y0=>b.type==='bitfield'?renderBitfield(b,y0)
                        :b.type==='table'?renderTable(b,y0)
                        :b.type==='chart'?renderChart(b,y0,doc):renderTiming(b,y0));
    parts.push(s.svg);
    if(s.box) regionBox[b.id]=s.box;
    if(s.ext) post.push(['block',occBlock(s.ext,b.id),null]);
    prevB=bottomOf(s); nextGap=CANVAS.PART_GAP;
    maxW=Math.max(maxW,s.w);
  }
  {
    const rsvg=[];
    for(const f of (doc.bands||[])){
      const B=regionBox[f.target]; if(!B) continue;
      const w=B.x1-B.x0, h=B.yB-B.yA;
      let bx,by,bw,bh;
      if(f.dir==='up')        { bx=B.x0; by=B.yB-h*f.to/100; bw=w; bh=h*(f.to-f.from)/100; }
      else if(f.dir==='down') { bx=B.x0; by=B.yA+h*f.from/100; bw=w; bh=h*(f.to-f.from)/100; }
      else if(f.dir==='right'){ bx=B.x0+w*f.from/100; by=B.yA; bw=w*(f.to-f.from)/100; bh=h; }
      else                    { bx=B.x1-w*f.to/100; by=B.yA; bw=w*(f.to-f.from)/100; bh=h; }
      rsvg.push('<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="'+f.fill+'" opacity="'+TK.opBandRegion+'"'+bandEdgeOf(f)+'/>');
      rsvg.push(textEl(bx+bw/2, by+bh/2+4, TK.fsLabel, 'middle', labelInk(f.fill,TK.bandInk), f.label,
                       HALO_ATTR));
      post.push(['band',occStroked(bx,by,bw,bh,(f.stroke||f.style)?1:0),null]);
      post.push(['bandCaption',occText(bx+bw/2,by+bh/2+4,TK.fsLabel,'middle',f.label),null]);
    }
    for(const gl of (doc.thresholds||[])){
      const B=regionBox[gl.target]; if(!B) continue;
      const ly=B.yB-(B.yB-B.yA)*gl.pct/100;
      const col=gl.stroke||TK.thresholdStroke;
      rsvg.push('<line x1="'+B.x0+'" y1="'+ly+'" x2="'+B.x1+'" y2="'+ly+'" stroke="'+col+
                '" stroke-width="'+(gl.pct>=100?TK.swThresholdFull:TK.swThreshold)+'"'+dashOf(gl.style,TK.dashThreshold)+'/>');
      rsvg.push(textEl(B.x1+8, ly+4, TK.fsLabel, 'start', col, gl.label,HALO_ATTR));
      post.push(['threshold',{pts:[[B.x0,ly],[B.x1,ly]],sw:(gl.pct>=100?TK.swThresholdFull:TK.swThreshold)},null]);
      post.push(['threshold',occText(B.x1+8,ly+4,TK.fsLabel,'start',gl.label),null]);
      maxW=Math.max(maxW, B.x1+8+textWMax(gl.label,TK.fsLabel,false));
    }
    // A band is a translucent wash UNDER the grid ink; a threshold is a mark
    // OVER it. The region has already been pushed, so both go after it and the
    // band leans on opacity rather than paint order for the "under" reading —
    // the same compromise `renderChart` makes, and the reason the opacity here
    // is lower than the scene's 0.9.
    if(rsvg.length) parts.push(rsvg.join(''));
  }
  // 0.1 (`CLASS-EMPTY-MEANING`): a class whose meaning is the EMPTY string claims no
  // meaning, so it has nothing to explain and draws NO legend entry — it is
  // pure attribute grouping. The filter runs before the `.length` test so a
  // document whose classes are all meaning-less adds no blank strip and no
  // vertical space. (Rejected alternative: a `legend=hide` option, which
  // would have let an author claim a meaning and then hide it — the reader
  // gets the category from the model while the human sees an unexplained
  // colour. See `CLASS-EMPTY-MEANING`.)
  const legendCls=(doc.classes||[]).filter(c=>c.label!=='');
  if(legendCls.length){
    // derived legend strip (`CATEGORICAL-MEANING-MAPPING`): declaration order, swatch + meaning
    // The legend is laid out twice — once at 0 to learn where its ink starts,
    // once at the whole-pixel top that puts that ink LEGEND_GAP under the last part.
    // The legend is a key, laid out in columns, and never sets the canvas width:
    // it wraps to the widest drawing part (at least MIN_TEXT_W), fixed here before
    // the legend exists. maxW holds the drawing parts and the title at this point.
    const rowH=LEG.ROW_H, avail=Math.max(maxW,LEG.MIN_TEXT_W);
    const layLegend=LY=>{
    const es=[]; const ents=[];
    const legBoxes=[];   // the legend's ink = the union of its swatches and texts
    // 0.1 (`CLASS-PAINT-REQUIREMENT`): the swatch shows the class's DECLARED paint, and a
    // class that declares none gets no swatch. Before this release the swatch
    // was drawn unconditionally from `fill`/`stroke` alone, so a class whose
    // only channel was the (now retired, `COLOUR-KEY-STATUS`) label colour rendered an empty
    // box — its meaning invisible in the legend the language derives FOR that
    // meaning — and a class with no paint at all rendered a box
    // indistinguishable from `fill=white stroke=#555`, which it never wrote.
    // Retiring `color=` removes the first case; omitting the swatch removes
    // the second. Every channel a class can still declare (`fill`, `stroke`,
    // `style`, and `weight`) is drawn, so "declared but not
    // shown" is now unreachable.
    // 0.5 (`LEGEND-SWATCH-SHAPE`): the swatch depicts THE CHANNEL THE CLASS ACTUALLY
    // PAINTS. `CLASS-PAINT-REQUIREMENT` ruled WHETHER a swatch is drawn and never WHAT SHAPE it
    // takes, so every painting class got a `<rect>` — and a class that
    // declares only `stroke=` and is carried only by CONNECTORS then appeared
    // as a white box with a coloured outline while the drawing showed a
    // coloured LINE. The legend's visual vocabulary did not match the
    // figure's, and with `style=dashed` the dash landed on a rectangle's
    // perimeter instead of along a run. Measured on 2026-08-26: 36 of this
    // repository's 76 legend-bearing class-uses are connector-only (33 of them
    // stroke-without-fill) and 10 figures are entirely connector-only; in the
    // production corpus behind the field reports, 160 of 1350 legend-bearing
    // class-uses are connector-only and 159 of those are stroke-without-fill.
    //
    // WHICH KINDS ARE CONNECTORS is read off the model, not guessed and not
    // stored: the four connector spellings (`edge` `flowline` `transition`
    // `message`, core §10) are exactly `doc.edges` and `doc.messages` in the
    // model — every other collection that carries `class=` is a box, a frame
    // or a cell, i.e. something with an area. This adds no model field, no
    // option key and no spelling; it is a byte-moving RENDER change.
    const clsUse=Object.create(null);
    { const use=(x,conn)=>{
        const ids=(x.cls===undefined||x.cls===null)?[]:(Array.isArray(x.cls)?x.cls:[x.cls]);
        for(const id of ids){ const u=clsUse[id]||(clsUse[id]={conn:false,box:false});
          if(conn) u.conn=true; else u.box=true; } };
      for(const x of doc.nodes) use(x,false);
      for(const x of doc.groups) use(x,false);
      for(const x of doc.edges) use(x,true);
      for(const x of (doc.messages||[])) use(x,true);
      for(const x of (doc.lifelines||[])) use(x,false);
      for(const x of (doc.states||[])) use(x,false);
      for(const x of (doc.fragments||[])) use(x,false);
      for(const x of (doc.operands||[])) use(x,false);
      for(const b of doc.blocks){ use(b,false);
        if(b.fields) for(const f of b.fields) use(f,false);
        if(b.marks)  for(const mk of b.marks) use(mk,false);
        if(b.signals) for(const sg of b.signals) use(sg,true); } }
    for(const c of legendCls){
      const paints=c.fill!==undefined||c.stroke!==undefined||c.style!==undefined||c.weight!==undefined;
      // The samples this class earns, in the ruled order: LINE then BOX.
      //  · carried only by connectors → a line sample (`LEGEND-SWATCH-SHAPE` clause 1)
      //  · carried only by boxes      → the `<rect>` `CLASS-PAINT-REQUIREMENT` already drew (2)
      //  · carried by both            → both samples, side by side (3): the
      //    legend exists to explain, and the extra width is cheaper than
      //    making a reader guess which half of the figure an entry is about.
      //  · declares `fill=`           → a box sample WHATEVER it is carried
      //    by (4), because a fill needs an area to be visible. A box on a
      //    connector-only class is then the class declaring a channel its
      //    elements cannot show — `CLASS-CHANNEL-COLLISION`'s territory, reported there, not
      //    re-ruled here (and `gate:legend`'s unreachable-channel check
      //    already refuses that shape in this repository's corpus).
      //  · declares no paint          → no sample at all (5, `CLASS-PAINT-REQUIREMENT` unchanged).
      //  · declared but never carried → the shape comes from the DECLARED
      //    channels alone: `fill` → box, stroke-only → line. Nothing else is
      //    known about it, and its own paint is the only evidence there is.
      const u=clsUse[c.id];
      const samples=[];
      if(paints){
        if(u ? u.conn : c.fill===undefined) samples.push('line');
        if(u ? (u.box||c.fill!==undefined) : c.fill!==undefined) samples.push('box');
      }
      ents.push({c:c,samples:samples,lines:String(c.label).split('\n'),sw:samples.reduce((a,s)=>a+(s==='line'?TK.legendLineAdvance:TK.legendAdvance),0),tw:fitW(c.label,TK.fsLabel,false)});
    }
    // Entries are placed in declaration order, in one of two modes. A grid of the most
    // columns (two to four) that fit the width: row by row, each column's samples and
    // labels aligned. Where not even two columns fit, one entry per row, the label
    // wrapped at spaces to the width left of the samples, continuation lines under
    // the first word. One column never needs wrapping unless an entry is long, so a
    // legend of short entries is the same in both modes.
    // A label's own line breaks are kept in both modes.
    const place=[];   // {e, x (sample), lx (label), y, lines}
    const rowsH=n=>rowH+(n-1)*lineH(TK.fsLabel)+(n>1?LEG.ENTRY_GAP:0);   // a row of `n` text lines; one line keeps the row pitch
    let grid=null;
    for(let k=Math.min(LEG.MAX_COLS,ents.length);k>=2&&!grid;k--){
      const sampW=[], textW_=[], colX=[]; let x=0;
      for(let i=0;i<ents.length;i++){ const col=i%k;
        sampW[col]=Math.max(sampW[col]||0,ents[i].sw); textW_[col]=Math.max(textW_[col]||0,ents[i].tw); }
      for(let col=0;col<k;col++){ colX[col]=x; x+=sampW[col]+textW_[col]+LEG.COL_GAP; }
      if(x-LEG.COL_GAP<=avail) grid={k:k,sampW:sampW,colX:colX};
    }
    if(grid){
      let gy=0, tall=1;
      ents.forEach((e,i)=>{ const col=i%grid.k;
        place.push({e:e,x:grid.colX[col],lx:grid.colX[col]+grid.sampW[col],y:gy,lines:e.lines});
        tall=Math.max(tall,e.lines.length);
        if(col===grid.k-1){ gy+=rowsH(tall); tall=1; } });
    } else {
      const sampW=Math.max(...ents.map(e=>e.sw)), wrapW=avail-sampW;
      let y=0;
      for(const e of ents){
        const lines=[].concat(...e.lines.map(l=>wrapWords(l,wrapW,TK.fsLabel,false)));
        place.push({e:e,x:0,lx:sampW,y:y,lines:lines});
        y+=rowsH(lines.length);
      }
    }
    // A line sample is the line the reader sees: the stroke width and the dash of the
    // genre's own connector. Only one kind of connector can carry a class in a
    // section, so the genre decides. A waveform is drawn at one width, without a
    // dash, whatever its class declares.
    const wave=doc.genre==='timing';
    const lineW=c=>wave?TK.timing.swWave:weightW(c.weight,doc.genre==='sequence'?TK.seq.swMsg:TK.swEdge);
    for(const pl of place){
      const c=pl.e.c, samples=pl.e.samples, ly=LY+pl.y;
      const dash=c.style==='dashed'?' stroke-dasharray="'+TK.dashDashed+'"':(c.style==='dotted'?' stroke-dasharray="'+TK.dashDotted+'"':'');
      let sx=pl.x;
      for(const s of samples){
        // A box takes a 21 px advance and a line (24 px long) a 29 px one, so a
        // mixed entry is two swatches and not a wider one. The line is drawn at the rect's own
        // vertical centre (3 + 11/2) and at the width of the section's own connector
        // (`lineW`), so the sample is the same ink the figure lays down, at the same weight.
        // A weighted class draws its sample at that weight:
        // the legend shows every channel the class declares.
        if(s==='line'){ const lsw=lineW(c), lyc=ly+TK.legendBoxY+TK.legendBoxH/2;
                        legBoxes.push({x:sx,y:lyc-lsw/2,w:TK.legendLineW,h:lsw}); }
        else legBoxes.push(occStroked(sx,ly+TK.legendBoxY,TK.legendBoxW,TK.legendBoxH,weightW(c.weight,TK.swNode)));
        if(s==='line') es.push('<line x1="'+sx+'" y1="'+(ly+TK.legendBoxY+TK.legendBoxH/2)+'" x2="'+(sx+TK.legendLineW)+'" y2="'+(ly+TK.legendBoxY+TK.legendBoxH/2)+'" stroke="'+(c.stroke||TK.legendStroke)+'" stroke-width="'+lineW(c)+'"'+(wave?'':dash)+'/>');
        else es.push('<rect x="'+sx+'" y="'+(ly+TK.legendBoxY)+'" width="'+TK.legendBoxW+'" height="'+TK.legendBoxH+'" fill="'+(c.fill||TK.legendFill)+'" stroke="'+(c.stroke||TK.legendStroke)+'"'+dash+weightAttr(c.weight)+'/>');
        sx+=s==='line'?TK.legendLineAdvance:TK.legendAdvance;
      }
      const tx0=pl.lx, ty0=ly+TK.legendTextDy;
      if(pl.lines.length===1)
        es.push('<text x="'+tx0+'" y="'+ty0+'" font-size="'+TK.fsLabel+'" fill="'+TK.text+'">'+esc(pl.lines[0])+'</text>');
      else
        es.push('<text x="'+tx0+'" y="'+ty0+'" font-size="'+TK.fsLabel+'" fill="'+TK.text+'">'+
          pl.lines.map((l,i)=>'<tspan x="'+tx0+'" dy="'+(i?lineH(TK.fsLabel):0)+'">'+esc(l)+'</tspan>').join('')+'</text>');
      { const lt=occText(tx0,ty0,TK.fsLabel,'start',pl.lines.join('\n'));
        if(lt){ lt.y=ty0-0.85*TK.fsLabel; legBoxes.push(lt); } }
    }
    return {es:es,legBoxes:legBoxes};
    };
    const L0=layLegend(0);
    const lt0=L0.legBoxes.length?Math.min(...L0.legBoxes.map(b=>b.y)):0;
    const L1=prevB===null?L0:layLegend(Math.ceil(curBottom()+CANVAS.LEGEND_GAP-lt0));
    const es=L1.es, legBoxes=L1.legBoxes;
    if(legBoxes.length){
      const lx0=Math.min(...legBoxes.map(b=>b.x)), ly0=Math.min(...legBoxes.map(b=>b.y));
      const lx1=Math.max(...legBoxes.map(b=>b.x+b.w)), ly1=Math.max(...legBoxes.map(b=>b.y+b.h));
      post.push(['legend',{x:lx0,y:ly0,w:lx1-lx0,h:ly1-ly0},null]);
    }
    parts.push(es.join(''));
    prevB=curBottom(); nextGap=CANVAS.NOTE_GAP;
  }
  // `DRAWN-ANNOTATION-FORM`: the FIGURE-level note — `title "…" note="…"`. It carries
  // the 14% of measured annotations that name no single element ("Total: 8k
  // tunnel indexes", a four-signal legend, a TODO about the whole figure), and
  // it is the acceptor that removes the last argument for a standalone `note`
  // keyword: the figure HAS a declaration line, so attachment-by-position
  // reaches it too.
  //
  // It has no geometry to sit beside, so it takes no candidates and NEVER takes
  // a leader — a leader must point at something, and "the figure" is not a
  // thing on the canvas. It is placed with the caption, at the bottom, after
  // the scene, the regions and the derived legend. That is a placement rule and
  // not an author's choice (`DOMAIN-CONVENTION-DIRECTIVES`), and it is deterministic by construction:
  // there is exactly one figure-level note and exactly one place for it.
  //
  // The title itself is NOT drawn by default (`DEFAULT-VALUE-SELECTION` — an embedded figure sits
  // under a host caption), and the note does not follow it: the note is the
  // thing that draws. An author who wants the sentence in the picture writes
  // it here whether or not the renderer is showing the title.
  if(doc.note!==null&&doc.note!==undefined){
    const nb=noteBox(doc.note);
    // the note's ink is its stroked box: whole-pixel top with NOTE_GAP of air above it
    const ny=prevB===null?0:Math.ceil(curBottom()+CANVAS.NOTE_GAP+TK.note.sw/2);
    parts.push(noteSvg(0,ny,nb,{kind:'title'}));
    post.push(['noteBlock',occStroked(0,ny,nb.w,nb.h,TK.note.sw),null]);
    maxW=Math.max(maxW,nb.w);
  }
  const occ=sceneOcc||makeOcc();
  for(const p of post) occ.add(p[0],p[1],p[2]);
  // The canvas is the union of every part's ink box with PAD around it.
  // ox/oy are whole numbers so the half pixel offset survives; a figure with a pin
  // keeps the origin in its content box (the band left of/above a pin is the author's).
  const {PAD}=CANVAS;
  const ce=occ.extent()||{x0:0,y0:0,x1:0,y1:0};
  const pinned=[].concat(doc.nodes,doc.groups).some(n=>doc.pins[n.id]!==undefined&&doc.pins[n.id].fx!==null);
  const cx0=pinned?Math.min(0,ce.x0):ce.x0, cy0=pinned?Math.min(0,ce.y0):ce.y0;
  const ox=-Math.floor(cx0), oy=-Math.floor(cy0);
  const W=Math.ceil(ce.x1)+ox+2*PAD, H=Math.ceil(ce.y1)+oy+2*PAD;
  const tx=PAD+ox+0.5, ty=PAD+oy+0.5;   // + 0.5: a 1 px hairline on n + 0.5 fills one device pixel
  const body=parts.join('');
  // The hatch pattern is a definition; it is emitted when a mark refers to it.
  const defs=body.indexOf('url(#hatch)')>=0
    ? '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
      +'<line x1="0" y1="0" x2="0" y2="6" stroke="'+TK.hatch+'" stroke-width="'+TK.swHatch+'"/></pattern></defs>'
    : '';
  return {svg:normaliseNumbers('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" font-family="'+FONT_STACK+'">'
    +'<rect width="'+W+'" height="'+H+'" fill="#fff"/>'   // the opaque ground, the bottom-most drawn element
    +defs
    +'<g transform="translate('+tx+','+ty+')">'+body+'</g></svg>'), w:W, h:H,
    sceneMeta:sceneMeta, pad:{x:tx,y:ty}, errs:sceneErrs, warns:sceneWarns, over:Array.from(OVER.values()), occ:occ};
}

// ---- scene ----
function renderScene(doc,y0,extra){
  const nodes=doc.nodes.map(n=>({...n}));
  // The occupancy registry. Filled where each mark is emitted; read by no
  // drawing decision. A scene redrawn by the label-margin shift (below) starts a
  // fresh one, so the registry always describes the drawing that is returned.
  const occ=makeOcc();
  const occEdge=(e,pp)=>occ.add('edge',{pts:pp.map(q=>[q[0],q[1]]),sw:weightW(e.weight,TK.swEdge)},null);
  // THE LABEL MARGIN. The canvas grows right and down only, and
  // the label pass runs last, so an edge label or bundle caption placed above
  // the section or left of x=2 was clipped (a five-line label under `flow
  // right` lost 41% of its box). Such a scene is drawn ONCE more with the
  // whole scene shifted by the overshoot — the corridor margin's own
  // uniform-shift mechanism (`lShift`/`tShift`, reported through
  // `meta.left`/`meta.top`), so relative geometry and pins are preserved.
  let lblMinX=Infinity, lblMinY=Infinity;
  const lblSeen=(x,y)=>{ lblMinX=Math.min(lblMinX,x); lblMinY=Math.min(lblMinY,y); };
  // Band padding around a group's members — the ONE place it is written. The
  // contiguity pass and the drawn rect must agree to the pixel: a pass that
  // separates against a slightly different rectangle from the one painted is a
  // pass that reports clean on a picture that is not.
  const BAND={l:14,r:14,t:26,b:12};
  // A geometry-time diagnostic carries a SOURCE line like every other error in
  // this engine, and in a multi-section document the line the author reads is
  // the FULL-FILE one. `parse` re-bases its own messages; a render error is
  // built here, after that pass, so the doc carries the offset itself (0 for a
  // single-section document, where the two numberings coincide).
  const srcLine=n=>(n===null||n===undefined)?null:n+(doc.lineOffset||0);
  // §2.4 plane z = paint order, applied by every pass that stacks annotations
  // (edges, bundle rings, threshold lines, zone bands). The sort is stable, so
  // same-plane items keep document order — "a later line paints on top".
  const zOf=l=>{const L=doc.planes.find(x=>x.id===l);return L?L.z:0;};
  const zsort=a=>[...(a||[])].sort((p,q)=>zOf(p.plane)-zOf(q.plane));
  // a zone band draws an outline when stroke= and/or style= is written
  const bandEdge=f=>(f.stroke||f.style)?' stroke="'+(f.stroke||TK.bandStroke)+'"'+dashOf(f.style,''):'';
  // boundary anchors (`EXTERNAL-EDGE-ENDPOINTS`): external I/O endpoints join the layout as
  // small invisible ~12x12 extents so externals land at natural margins;
  // they are never drawn as shapes (the edge ends open at the anchor).
  for(const b of doc.boundaries||[])
    nodes.push({id:b.id,label:b.label!==null&&b.label!==undefined?b.label:'',boundary:true,plane:b.plane||'base',group:null,
                line:b.line});
  const byId=Object.create(null); nodes.forEach(n=>byId[n.id]=n);
  // sizes
  for(const n of nodes){
    if(n.boundary){ n.w=n.h=12; continue; }
    const nLines=String(n.label).split('\n').length;
    n.w=tw(n.label); n.h=NH+(nLines-1)*lineH(FONT);
    // A diamond's own minimum comes FIRST and the author's extent after it: an
    // explicit width or height is the author's word (`LAYOUT-STABILITY`) and no shape rule adds
    // to it. A circle has one extent, so its rule stays last: the diameter is
    // the larger of the two, which keeps the drawn circle inside its box.
    if(n.shape==='diamond'){ n.w=Math.max(n.w+20,70); n.h=Math.max(n.h,48); }
    // `ELEMENT-GEOMETRY-DIRECTIVE`: the declared extent now rides on the `pin` entry.
    // A pin that declares only `at=` leaves w/h null and the node auto-sizes,
    // exactly as an id with no `size` line did before the merge.
    const s=doc.pins[n.id]; if(s&&(s.w!==null||s.h!==null)){ if(s.w)n.w=s.w; if(s.h)n.h=s.h; n.rigid=true; }
    if(n.shape==='circle'){ n.w=n.h=Math.max(n.w,n.h); }
    // The box is what the layout reserves; the OUTLINE is what the reader
    // sees, and for every shape but the rectangles the two differ — a box
    // sized as if it were a rectangle lets the label cross the drawn outline
    // (a rhombus offers only its inscribed rectangle, ~half the box in each
    // direction). Grow the box until the label's text box is inside the
    // outline. An explicit extent is the author's word: a rigid node keeps
    // its box and the label shrinks to the inscribed width instead (`UNDECLARED-ATTRIBUTE-BEHAVIOUR`).
    // 0.6: a node the author gave an explicit WIDTH (`pin a width=90`)
    // wraps a label wider than it, in the same unit and the same rule as a
    // table column: spaces first, then per character. The room is
    // the width the outline offers at the label's own height, less 8 px a side
    // (the same budget the shrink-to-fit below uses). An explicit HEIGHT is
    // kept; without one the node grows to hold the lines. A node with no
    // explicit width, or a label that already fits, is untouched.
    // The room is `nodeRoom`: the width the outline offers at the block's OWN
    // half-height (k lines of lineH), less 8 px a side; a line wraps where the
    // measure that tests it (`fitW`) says it no longer fits.
    if(s&&s.w&&String(n.label).trim()!==''){
      const orig=String(n.label).split('\n');
      const h0=n.h;
      let lines=orig.length, lab=orig.join('\n'), ok=true;
      if(maxOf(orig.map(l=>fitW(l,FONT,false)))>nodeRoom(n,lines,FONT))
      for(let k=0;k<4;k++){
        const avail=nodeRoom(n,lines,FONT)/TEXT_SAFETY;
        const next=orig.map(l=>wrapToPx(l,Math.max(1,avail),FONT,false)).join('\n');
        const cnt=next.split('\n').length;
        lab=next;
        if(!s.h) n.h=Math.max(n.h,NH+(cnt-1)*lineH(FONT));
        if(cnt===lines) break;
        lines=cnt;
      }
      // Keep the wrap only where it reads. An explicit height that the lines
      // would overflow, and a shaped node (its inscribed width is narrow) whose
      // wrap would cut a word, both keep the older shrink-to-fit.
      if(s.h && lines>orig.length && lines*lineH(FONT)>n.h) ok=false;
      if(ok && n.shape && n.shape!=='box' && n.shape!=='rounded'){
        const words=new Set(orig.join(' ').split(/\s+/));
        if(lab.split(/\s+/).some(w=>w&&!words.has(w))) ok=false;
      }
      if(ok) n.label=lab; else n.h=h0;
    }
    if(!n.rigid) fitOutline(n,labelBox(n.label));
  }
  // ranks: DFS from document-order sources classifies back-edges; a
  // longest-path layering runs on the remaining DAG so sources sit at
  // layer 0. `rank a b c` merges its nodes into ONE vertex for the
  // layering (same layer) without dragging unrelated branches along.
  // "Pinned" means POSITIONED. Since `ELEMENT-GEOMETRY-DIRECTIVE` a `pin` entry may carry an extent
  // and no `at=`, and such an element still takes its auto-layout slot — so
  // the test is on the point, not on the entry's existence.
  const pinned=id=>doc.pins[id]!==undefined&&doc.pins[id].fx!==null;
  nodes.forEach((n,i)=>n.di=i);            // document order (sort tiebreak)
  const rep=Object.create(null); nodes.forEach(n=>rep[n.id]=n.id);   // rank-group union-find
  const find=u=>{ while(rep[u]!==u) u=rep[u]=rep[rep[u]]; return u; };
  for(const r of doc.ranks){
    const ids=r.ids.filter(id=>byId[id]);
    for(let i=1;i<ids.length;i++){ const a=find(ids[0]),b=find(ids[i]); if(a!==b) rep[b]=a; }
  }
  const adj=Object.create(null); nodes.forEach(n=>{ adj[find(n.id)]=adj[find(n.id)]||[]; });
  const isBack=new Set();                  // edges that close a cycle
  // GROUP ENDPOINTS IN THE LAYERING (figdown 0.7). An edge that names a group
  // is ONE relation and is drawn as one line, but the layering has no vertex
  // for a band, so for RANKING ONLY it stands as "before every member": one
  // ordering pair per member, each classified on its own (a pair that would
  // close a cycle is dropped, the others still order). The pairs exist nowhere
  // else: no chain, no bus, no lane is built from them, and nothing draws them.
  const gMem=Object.create(null);
  for(const n of nodes) if(n.group) (gMem[n.group]||(gMem[n.group]=[])).push(n.id);
  const gEdges=doc.edges.filter(e=>(!byId[e.a]&&gMem[e.a])||(!byId[e.b]&&gMem[e.b]));
  const gPairs=[];
  for(const e of gEdges){
    const as=byId[e.a]?[e.a]:(gMem[e.a]||[]), bs=byId[e.b]?[e.b]:(gMem[e.b]||[]);
    for(const a of as) for(const b of bs) if(a!==b) gPairs.push({a,b,of:e});
  }
  let gi=0;
  for(const e of doc.edges){
    // undirected/bidirectional edges still order ranks by document direction
    if(!byId[e.a]||!byId[e.b]){
      // document order holds for the pairs too: they join where their edge is
      for(;gi<gPairs.length&&gPairs[gi].of===e;gi++){
        const q=gPairs[gi], u=find(q.a), v=find(q.b);
        if(u!==v) adj[u].push({v,e:q});
      }
      continue;
    }
    if(e.a===e.b){ isBack.add(e); continue; }        // self-loop
    const u=find(e.a), v=find(e.b);
    if(u!==v) adj[u].push({v,e});
  }
  const state=Object.create(null);
  // Iterative depth-first search, same visit order as the recursive form: a
  // 6000-node chain used to overflow the call stack and throw instead of
  // drawing or reporting a `Line N:` error.
  const classify=root=>{
    const st=[[root,0]]; state[root]=1;
    while(st.length){
      const f=st[st.length-1], a=adj[f[0]];
      if(f[1]<a.length){
        const {v,e}=a[f[1]++];
        if(state[v]===1) isBack.add(e);    // gray hit = back-edge
        else if(!state[v]){ state[v]=1; st.push([v,0]); }
      } else { state[f[0]]=2; st.pop(); }
    }
  };
  for(const n of nodes){ const u=find(n.id); if(!state[u]) classify(u); }
  const radj=Object.create(null); nodes.forEach(n=>{ radj[find(n.id)]=radj[find(n.id)]||[]; });
  for(const e of doc.edges){
    if(!byId[e.a]||!byId[e.b]||isBack.has(e)) continue;
    const u=find(e.a), v=find(e.b); if(u!==v) radj[v].push(u);
  }
  for(const q of gPairs){
    if(isBack.has(q)) continue;
    const u=find(q.a), v=find(q.b); if(u!==v) radj[v].push(u);
  }
  const rk=Object.create(null);
  const rankOf=root=>{
    if(rk[root]!==undefined) return rk[root];
    rk[root]=0;                            // DAG: placeholder is never read
    const st=[[root,0,0]];                 // [node, next predecessor, best rank]
    while(st.length){
      const f=st[st.length-1], ps=radj[f[0]];
      if(f[1]<ps.length){
        const p=ps[f[1]++];
        if(rk[p]===undefined){ rk[p]=0; st.push([p,0,0]); }
        else f[2]=Math.max(f[2], rk[p]+1);
      } else {
        rk[f[0]]=f[2]; st.pop();
        if(st.length){ const g=st[st.length-1]; g[2]=Math.max(g[2], f[2]+1); }
      }
    }
    return rk[root];
  };
  nodes.forEach(n=>n.rank=rankOf(find(n.id)));
  // SPINE CHAIN (item 27, ordering phase). A figure whose reading order is a
  // chain must draw that chain in ONE lane; the incumbent barycenter sweep
  // cannot, because a chain node and its branch sibling share one desired
  // position and the sibling — declared first — takes the slot, so the chain
  // steps aside once per rank and a logical column renders as a staircase
  // (spine.fd: +165 px per rank, 2208 px wide for a 200 px column).
  //
  // The chain is found HERE, before any coordinate exists, and it is the
  // longest rank-consecutive path of real nodes. Deterministic throughout:
  // longest-path DP taken in decreasing rank, every tie broken by document
  // order, so one document has exactly one chain.
  const chainNext=new Map(), chainPrev=new Map();
  const CHAIN_MIN=4;             // nodes; below this a figure has no spine to
  {                              // hold and the incumbent sweep is left alone
    const sc=new Map();
    for(const e of doc.edges){
      const A=byId[e.a],B=byId[e.b];
      if(!A||!B||isBack.has(e)||e.a===e.b) continue;
      if(e.op!=='->') continue;               // a chain is a READING order, and
                                              // only a directed edge states one
      if(B.rank!==A.rank+1) continue;         // a chain is rank-consecutive
      if(pinned(e.a)||pinned(e.b)) continue;  // a pin is the author's word
      if(!sc.has(A)) sc.set(A,[]); sc.get(A).push(B);
    }
    const len=new Map(), nxt=new Map();
    for(const n of [...nodes].sort((p,q)=>q.rank-p.rank||p.di-q.di)){
      let best=null,bl=0;
      for(const s of sc.get(n)||[]){
        const l=len.get(s)||1;
        if(l>bl||(l===bl&&best&&s.di<best.di)){ bl=l; best=s; }
      }
      len.set(n,bl+1); if(best) nxt.set(n,best);
    }
    let head=null;
    for(const n of nodes) if(!head||len.get(n)>len.get(head)) head=n;   // ties: doc order
    if(head&&len.get(head)>=CHAIN_MIN)
      for(let n=head,m=nxt.get(n);m;n=m,m=nxt.get(n)){ chainNext.set(n,m); chainPrev.set(m,n); }
  }
  // positions: children spread around their parents' lane (barycenter
  // sweeps down/up/down). Edges that span multiple layers get invisible
  // waypoint slots so they no longer cut through intermediate nodes.
  // ALL nodes participate in auto layout (pinned ones hold their slot so
  // that pinning X never reflows Y); pins override coordinates afterwards.
  const horiz=(doc.flow==='right'||doc.flow==='left');
  // 0.6: A SCENE WITH NO EDGES IS A LIST, NOT A GRAPH, AND IS DRAWN AS A
  // GRID. With nothing to rank by, every node lands in rank 0 and the figure is
  // one lane: 40 nodes drew 114 x 3196 px. Here the nodes are dealt into
  // ceil(sqrt(N)) columns in document order, row by row. Only a figure that
  // gives the engine nothing to respect is touched: no edge, no group, no
  // `rank` line, no pin, no boundary, no bundle, and at least GRID_MIN nodes
  // (below that one lane is already a short, readable list).
  const GRID_MIN=5;
  if(nodes.length>=GRID_MIN && !doc.edges.length && !doc.groups.length && !doc.ranks.length
     && !Object.keys(doc.pins).length && !(doc.boundaries||[]).length && !(doc.trunks||[]).length
     && nodes.every(n=>!n.group)){
    const C=Math.ceil(Math.sqrt(nodes.length));
    nodes.forEach((n,i)=>{ n.rank=horiz?i%C:Math.floor(i/C); });
  }
  // an edge label at the label size: `lblPx` is the room a container reserves for
  // it (with the margin); `lblBox` is the label's own ink, for collision tests
  const lblPx=s=>fitW(s,TK.fsLabel,false);
  const lblBox=s=>textWMax(s,TK.fsLabel,false);
  const lay=[...nodes];                    // layout participants
  const chains=new Map();                  // edge -> [A, ...waypoints, B]
  // Bus eligibility, TOPOLOGICAL half (item 26 stage 1). Three or more forward
  // `->` edges arriving at one target with one label, one stroke and one dash,
  // and no endpoint labels. It is computed here, before the geometry, because
  // the plans in between (reciprocal pairs, lanes) leave a bus member alone.
  // (Until this release a pinned end also refused the edge, and the figure
  // decided all-or-none; see the note at `busDeny` below.)
  //
  // Placement is deliberately NOT touched. A member still reserves its
  // waypoint column, which is the cost item 27 records; suppressing those
  // columns was implemented and measured (spine.fd 2208 -> 1318 px and a
  // visibly better drawing) and is NOT landed here, because the suppression
  // has to be decided before coordinates exist while adoption can only be
  // decided after, and a figure that suppresses and then declines draws
  // straight through its own boxes (bfd-session: score 30 -> 35 with a new
  // `thru`). That belongs with item 27's ordering change, priced.
  // THE ADMISSIBILITY KEY, WRITTEN OUT (item 60). Members share a trunk only
  // if they share the target, the label, the stroke, the dash AND THE CLASS
  // SET. The first four were always tested; the class was implied by them,
  // because the class cascade has already resolved `stroke=` and `style=` onto
  // the edge by the time this runs — but "implied" is not "stated", and two
  // classes that happen to paint alike are still two meanings. So the key says
  // it. Same class (or all unclassed with identical labels) → admissible;
  // MIXED CLASSES → refused, which is item 46's refusal and the reason
  // `bfd-session`'s three returns into DOWN (advance/fail/admin, three
  // different sentences) stay three lanes while its three `admin disable`
  // transitions become one trunk. Narrowing only: no group admitted before is
  // admitted less.
  const clsKey=x=>{
    const ids=(x.cls===undefined||x.cls===null)?[]:(Array.isArray(x.cls)?x.cls:[x.cls]);
    return ids.slice().sort().join(',');
  };
  // A PIN IS NOT A VETO, AND A GROUP THAT FAILS DECLINES ALONE (the
  // merge-bus step of the 09-02 intake). A pin places a BOX; it says nothing
  // about where a line may run, so an edge with a pinned end is admitted like
  // any other.
  //
  // A group that fails its tests further down is DENIED AND THE SCENE IS LAID
  // OUT AGAIN WITHOUT IT (`extra.busDeny`), and the rule for that pass is one
  // sentence: A DENIED GROUP IS DRAWN EXACTLY AS IT WAS BEFORE THIS CHANGE.
  // `busHold` is the group set as it was then (members with no pinned end,
  // three or more): the chain hold still yields to its sources, and its
  // members still stay out of the pair and lane plans (`busOut`), denied or
  // not. A member that only this change admitted (a pinned end) goes back to
  // those plans when its group is denied, which is where it was drawn before.
  // And a group that mixes both is tried WHOLE first; when the whole is denied
  // its members with no pinned end stand as a group of their own (key
  // `…\tfree`), which is the group this figure had before, so a trunk drawn
  // then is not lost because a pinned member joined and failed.
  // ONE group is denied per pass (further down), so every group still standing
  // is tested again against the lines the denied one really draws.
  //
  // Handing a denied group's members to the lane plan instead was built and
  // read (2026-12-19, owner): three forward inputs of a pinned figure left
  // their sources BACKWARDS, lapped the figure and entered the target from
  // above. Crossings fell 6 -> 0 and the drawing read as feedback. Refused.
  const busDeny=(extra&&extra.busDeny)||null;
  const busGroups=[], busHold=[], busOut=new Set();
  {
    const g=new Map();
    for(const e of doc.edges){
      const A=byId[e.a], B=byId[e.b];
      if(!A||!B||e.a===e.b||isBack.has(e)) continue;
      if(e.op!=='->'||e.tail||e.head) continue;
      if(B.rank<=A.rank) continue;
      const k=e.b+' '+(e.mid||'')+' '+(e.stroke||'')+' '+(e.style||'')+' '+clsKey(e);
      if(!g.has(k)) g.set(k,[]); g.get(k).push(e);
    }
    for(const [k,m] of g){
      const free=m.filter(e=>!pinned(e.a)&&!pinned(e.b));
      if(free.length>=3){ busHold.push(free); for(const e of free) busOut.add(e); }
      const denied=x=>!!busDeny&&busDeny.has(x);
      let cand=null;
      if(m.length>=3&&!denied(k)){ cand=m; cand.key=k; }
      else if(free.length>=3&&free.length<m.length&&!denied(k+'\tfree')){ cand=free; cand.key=k+'\tfree'; }
      if(cand){ busGroups.push(cand); for(const e of cand) busOut.add(e); }
    }
  }
  // ── RETURN MERGE BUS (item 46, and item 26's >=3 rule reaching the RETURNS) ──
  // The forward bus (above) collapses three or more arrows arriving at one
  // target into one trunk. The same statement is made just as often by RETURN
  // edges — N states falling back to one — and the forward construct cannot
  // reach them, because a return is drawn by the side-channel plan and not by
  // the straight router (item 26 recorded `patterns/state-b`'s four `reset`
  // edges as exactly this decline). `state-b` draws four CONCENTRIC RINGS, each
  // labelled "reset", 818 px wide for a 500 px figure: four copies of one
  // sentence.
  //
  // A return bus is the ring stack COLLAPSED ONTO ITS INNERMOST RING — not a
  // new geometry. Every member drops from its own source to the shared rail,
  // the rail and the trunk and the entry point are the innermost member's, one
  // arrowhead lands on the target and one label rides the shared run. The
  // members' own drops stay distinct and carry the junction dots, so the reader
  // still counts the lines. Because the collapsed route is a route the
  // innermost member already drew, no member can gain a crossing the figure did
  // not already have — which is why this construct needs no adoption test where
  // the forward rail (a NEW line across the figure) does.
  //
  // The admission rule is the forward bus's as it was before this release (a
  // pinned end still refuses the edge here: see below), because the reasons are
  // the same: ONE label (a trunk draws one, so members that say different things
  // may not share it), ONE stroke and ONE dash (the trunk is stroked once per
  // member; three colours on one line is three claims about one stroke, and in a
  // classed figure those colours carry the legend's meaning), no endpoint
  // labels, distinct sources. Measured over the corpus, exactly one group
  // qualifies and two are refused for stated reasons — see the DONE note on 46.
  const retBusGroups=[];
  {
    const g=new Map();
    for(const e of doc.edges){
      const A=byId[e.a], B=byId[e.b];
      if(!A||!B||e.a===e.b||!isBack.has(e)) continue;
      if(e.op!=='->'||e.tail||e.head) continue;
      if(pinned(e.a)||pinned(e.b)) continue;     // the channel plan skips those
      const k=e.b+' '+(e.mid||'')+' '+(e.stroke||'')+' '+(e.style||'')+' '+clsKey(e);
      if(!g.has(k)) g.set(k,[]); g.get(k).push(e);
    }
    for(const [,m] of g)
      if(m.length>=3&&new Set(m.map(e=>e.a)).size===m.length) retBusGroups.push(m);
  }
  for(const e of doc.edges){
    const A=byId[e.a], B=byId[e.b];
    if(!A||!B||isBack.has(e)) continue;
    if(B.rank-A.rank<=1 || pinned(e.a) || pinned(e.b)) continue;
    const chain=[A];
    const span=B.rank-A.rank;
    for(let r=A.rank+1;r<B.rank;r++){
      // homeA/homeB/frac anchor this waypoint's cross position between its
      // OWN endpoints (dummy-vertex chain), so the barycenter sweep orders it
      // within the lane without letting the run drift to the figure margin.
      const v={virtual:true,rank:r,w:1,h:1,mn:e.mid?lblPx(e.mid):0,di:lay.length,
               homeA:A,homeB:B,frac:(r-A.rank)/span};
      lay.push(v); chain.push(v);
    }
    chain.push(B); chains.set(e,chain);
  }
  const preds=new Map(), succs=new Map(); // over layout segments
  const link=(p,c)=>{ if(!preds.has(c)) preds.set(c,[]); preds.get(c).push(p);
                      if(!succs.has(p)) succs.set(p,[]); succs.get(p).push(c); };
  for(const e of doc.edges){
    const A=byId[e.a], B=byId[e.b];
    if(!A||!B||isBack.has(e)||A.rank===B.rank) continue;
    const ch=chains.get(e)||[A,B];
    for(let i=1;i<ch.length;i++) link(ch[i-1],ch[i]);
  }
  const midW=Object.create(null);        // widest mid label on a one-layer edge, per node
  for(const e of doc.edges){
    if(!e.mid) continue;
    const A=byId[e.a], B=byId[e.b];
    if(!A||!B||isBack.has(e)||Math.abs(A.rank-B.rank)!==1) continue;
    midW[e.a]=Math.max(midW[e.a]||0,lblPx(e.mid));
    midW[e.b]=Math.max(midW[e.b]||0,lblPx(e.mid));
  }
  const cs=n=>horiz?n.h:n.w;               // cross-axis size
  const gapOf=(a,b)=>{  // spacing between adjacent lane members
    if(a.group&&a.group===b.group){
      const g=doc.groups.find(x=>x.id===a.group);
      if(g&&g.gap!==undefined) return g.gap;   // explicit group gap is exact
    }
    let base=horiz?GAPY:GAPX;
    if(a.virtual||b.virtual) base=Math.min(base,30);
    if(!horiz){           // beside-labels on vertical edges need width
      const la=a.virtual?a.mn:(midW[a.id]||0);
      const lb=b.virtual?b.mn:(midW[b.id]||0);   // the later neighbour's label too, against its own size
      if(la) base=Math.max(base,la+23-cs(a)/2);
      if(lb) base=Math.max(base,lb+23-cs(b)/2);
    }
    return base;
  };
  const ranksArr=[];
  for(const n of lay){ (ranksArr[n.rank]=ranksArr[n.rank]||[]).push(n); }
  const laneSize=[], mainGap=[];
  ranksArr.forEach((lane,i)=>{
    if(!lane) return;
    laneSize[i]=Math.max(...lane.map(n=>horiz?n.w:n.h));
    mainGap[i]=horiz?GAPX:GAPY;
  });
  if(horiz) for(const e of doc.edges){     // labels ride ON horizontal edges:
    if(!e.mid||isBack.has(e)) continue;    // layer pitch grows to fit them
    const A=byId[e.a], B=byId[e.b]; if(!A||!B) continue;
    const r0=Math.min(A.rank,B.rank), r1=Math.max(A.rank,B.rank);
    if(r0===r1) continue;
    const need=(lblPx(e.mid)+24)/(r1-r0);
    for(let i=r0;i<r1;i++) mainGap[i]=Math.max(mainGap[i],need);
  }
  // A line that ends on a band is SHORTER than the rank pitch by the band's
  // padding, so two connected bands on adjacent ranks would be left an
  // arrowhead apart. The pitch between the facing ranks grows by the padding
  // of each band end, and (flow right/left) by the label as above.
  for(const e of gEdges){
    const ra=(byId[e.a]?[e.a]:gMem[e.a]).map(k=>byId[k].rank), rb=(byId[e.b]?[e.b]:gMem[e.b]).map(k=>byId[k].rank);
    let lo=ra, hi=rb, loG=!byId[e.a], hiG=!byId[e.b];
    if(Math.min(...ra)>Math.max(...rb)){ lo=rb; hi=ra; loG=!byId[e.b]; hiG=!byId[e.a]; }
    const r0=Math.max(...lo), r1=Math.min(...hi); if(r1<=r0) continue;
    const fwd=doc.flow==='right'||doc.flow==='down';
    const pad=horiz?(loG?BAND.r:0)+(hiG?BAND.l:0)
                   :(loG?(fwd?BAND.b:BAND.t):0)+(hiG?(fwd?BAND.t:BAND.b):0);
    const need=((horiz?Math.max(GAPX,e.mid?lblPx(e.mid)+24:0):GAPY)+pad)/(r1-r0);
    for(let i=r0;i<r1;i++) if(mainGap[i]!==undefined) mainGap[i]=Math.max(mainGap[i],need);
  }
  const center=n=>n.cross+cs(n)/2;
  // GROUP CONTIGUITY, ORDERING HALF. A group's band is the bounding box of its
  // members, so a non-member that the lane order happens to place BETWEEN two
  // of them is drawn inside the band — the picture then states a membership the
  // source never declared. The geometry pass further down can always evict the
  // intruder, but eviction leaves the members where they were and the band
  // keeps a hole where the intruder used to be; ordering them adjacent HERE,
  // before any coordinate exists, costs nothing and packs the group properly.
  //
  // Sorting by a key that is CONSTANT ACROSS A GROUP is what makes members
  // contiguous — equal keys land together — and the key is the group's MEAN
  // desired position, so the cluster still sits where the incoming order put
  // it. The sort is stable, so members keep the order they arrived in and a
  // lane with nothing interleaved is not reordered at all.
  //
  // A group with a PINNED member is left alone: the pin is the author's
  // coordinate, this pass cannot move it, and clustering the rest around a slot
  // the pin will overwrite only displaces free nodes for nothing. That figure
  // is the AUTHOR's half of the ruling and is reported, not redrawn.
  const clusterGroups=arr=>{                 // arr of {n, d}; reordered in place
    if(!arr.some(x=>x.n.group)) return arr;
    const mean=new Map();
    for(const x of arr){ const g=x.n.group; if(!g) continue;
      if(!mean.has(g)) mean.set(g,{s:0,k:0,pin:false});
      const t=mean.get(g); t.s+=x.d; t.k++; if(pinned(x.n.id)) t.pin=true; }
    if(![...mean.values()].some(t=>!t.pin&&t.k>1)) return arr;
    const live=g=>g&&mean.has(g)&&!mean.get(g).pin;
    const key=x=>live(x.n.group)?mean.get(x.n.group).s/mean.get(x.n.group).k:x.d;
    const tag=x=>live(x.n.group)?x.n.group:'';
    arr.sort((p,q)=>key(p)-key(q)||(tag(p)<tag(q)?-1:tag(p)>tag(q)?1:0));
    return arr;
  };
  ranksArr.forEach(lane=>{ if(!lane) return; let c=0;    // seed: doc order
    // The seed is the ONLY ordering a single-rank figure ever gets: `sweep`
    // walks rank boundaries, so a scene with no edges never reaches `place`.
    // The six-line reproduction (`group g` + three nodes, the middle one not a
    // member) is exactly that figure, which is why the clustering runs here too
    // and not only in the sweep.
    const ord=clusterGroups(lane.map((n,k)=>({n,d:k}))).map(x=>x.n);
    lane.length=0; ord.forEach(n=>lane.push(n));
    lane.forEach((n,k)=>{ n.cross=c; c+=cs(n)+(k<lane.length-1?gapOf(n,lane[k+1]):0); }); });
  // WHERE THE HOLD YIELDS, WHICH IS MOST OF THE RULE. Holding a chain node on
  // its chain neighbour puts every OTHER neighbour of that node on one side of
  // it, and where the figure diverges or converges that is the wrong drawing:
  // item 27's Brandes-Köpf rejection measured this exact mechanism from the
  // other end — aligning on ONE neighbour where the barycentre uses the AVERAGE
  // made 11 of 19 figures worse, and "the average is what a human draws". So
  // the hold is dropped wherever it would displace a spread the reader reads.
  //
  // `realDeg` is degree as the READER sees it at one rank boundary: real
  // neighbours, plus the waypoints of long edges whose far end is OFF the
  // chain. A long edge that leaves the chain and rejoins it later is not a
  // spread — counting it would drop the hold on exactly the columns this pass
  // exists to create (bfd-session's ADMINDOWN is entered by UP and by two
  // waypoints of edges that left DOWN and INIT) — while a long edge arriving
  // from elsewhere is one, and its target belongs at the average (that is
  // packet-ingress's `Forward`, entered by `IPv4 checksum OK?` beside it and by
  // two waypoints from the IPv6 and ARP branches).
  const onChain=n=>chainNext.has(n)||chainPrev.has(n);
  const realDeg=(m,side)=>{
    let k=0;
    for(const s of (side===1?succs:preds).get(m)||[]){
      if(!s.virtual){ k++; continue; }
      const o=side===1?s.homeB:s.homeA;
      if(o&&!onChain(o)) k++;
    }
    return k;
  };
  const realFan=(n,dir)=>{
    const m=(dir===1?chainPrev:chainNext).get(n); return m?realDeg(m,dir):0;
  };
  // PROSPECTIVE BUSES, AND WHY THE HOLD YIELDS TO THEM RATHER THAN SERVING
  // THEM. Item 26 records the trap this pass had to answer: a bus member's
  // waypoint column can be suppressed only BEFORE coordinates exist, while the
  // bus is adopted only AFTER, so a figure that suppresses and then declines
  // routes through its own boxes (bfd-session 30 -> 35 with a new `thru`).
  // Nothing here suppresses anything. It takes the one direction of that
  // decision which is safe under a decline: it WITHHOLDS the hold from the
  // source of a bus group that is topologically eligible (`busHold`: members
  // with no pinned end, the set as it was before this release), and withholding is
  // the incumbent behaviour — a figure that declines is drawn exactly as it is
  // drawn today, with nothing to undo. Holding them is the unsafe direction:
  // it stacks the sources of one convergence into a single column, and a bus
  // leg dropping from the earliest then pierces the latest — patterns/
  // flowchart-a loses the trunk it gained that way, measured.
  //
  // ...and only for a group that could ever BE a rail. A bus drops every source
  // onto one cross-axis rail, so a group whose sources sit on top of each other
  // along the FLOW axis — one source an ancestor of another — is unadoptable
  // whatever ordering does, and withholding there would cost the column and buy
  // nothing (bfd-session's three `admin disable` edges leave DOWN, INIT and UP,
  // and DOWN reaches both of the others).
  const busSrc=new Set();
  {
    const fwd=new Map();
    for(const e of doc.edges){
      if(!byId[e.a]||!byId[e.b]||isBack.has(e)||e.a===e.b) continue;
      if(!fwd.has(e.a)) fwd.set(e.a,[]); fwd.get(e.a).push(e.b);
    }
    const reaches=(u,v)=>{                       // forward-DAG reachability
      const seen=new Set([u]), st=[u];
      while(st.length){ const x=st.pop();
        for(const y of fwd.get(x)||[]){ if(y===v) return true;
          if(!seen.has(y)){ seen.add(y); st.push(y); } } }
      return false;
    };
    for(const m of busHold){
      const s=m.map(e=>e.a);
      let stacked=false;
      for(const a of s) for(const b of s) if(a!==b&&reaches(a,b)) stacked=true;
      if(!stacked) for(const a of s) busSrc.add(a);
    }
  }
  // A chain node is HELD — it follows its chain neighbour rather than the
  // average of all of them — unless it is a bus source (above), unless the
  // neighbour it would follow spreads three or more ways into this rank, or
  // unless the node itself is where three or more come together (block-a's
  // Collector, lifted off the middle lane by BK, is the recorded instance of
  // the latter).
  const held=(n,dir)=>onChain(n)
                      &&!(n.id&&busSrc.has(n.id))
                      &&realFan(n,dir)<3&&realDeg(n,-dir)<3;
  // A whole LANE keeps its barycentre recentring if anything in it converges,
  // even where the chain node itself does not: recentring on the chain node
  // moves every other member of that lane, and a convergence is read from the
  // spread of its inputs.
  const laneConverges=(lane,dir)=>lane.some(n=>!n.virtual&&realDeg(n,-dir)>=3);
  const place=(lane,des,dir)=>{   // order by desired center, resolve overlaps,
    const arr=lane.map(n=>({n,d:des.get(n)}));           // recenter the lane
    arr.sort((p,q)=>p.d-q.d||p.n.di-q.n.di);
    let cEnd=-Infinity;
    arr.forEach((x,i)=>{
      x.n.cross=Math.max(x.d-cs(x.n)/2, cEnd);
      cEnd=x.n.cross+cs(x.n)+(i<arr.length-1?gapOf(x.n,arr[i+1].n):0);
    });
    // Recentre. Normally on the lane's MEAN error, which shares the packing
    // displacement out over every member — and that is exactly what walks a
    // chain sideways, since the chain node is one member among many. When the
    // lane carries the chain (at most one node per rank, by construction) the
    // lane is recentred on THAT node instead: it lands on its desired position
    // exactly, its siblings keep the order and spacing the sort gave them, and
    // the chain is straight by construction rather than by iteration.
    // Two more lanes keep the mean. A lane holding a PINNED node, because the
    // pin's coordinate is the author's word and does not move with the lane, so
    // sliding the lane against it can only put free nodes on a fixed one
    // (reference/block's `Drop?` diamond landed on the pinned `Rule set` that
    // way, `novlp 1`). And the chain's LAST lane in the sweep direction, where
    // there is no next step to keep aligned, so the hold buys no straightness
    // and only redistributes that lane's other members (annotated-datapath
    // redrew for no gain until this clause was added).
    const anc=(lane.some(n=>!n.virtual&&pinned(n.id))||laneConverges(lane,dir))
              ?null:arr.find(x=>held(x.n,dir)&&(dir===1?chainNext:chainPrev).has(x.n));
    const err=anc?center(anc.n)-anc.d
                 :arr.reduce((s,x)=>s+center(x.n)-x.d,0)/arr.length;
    arr.forEach(x=>{ x.n.cross-=err; });
    lane.length=0; arr.forEach(x=>lane.push(x.n));
  };
  const SLACK=300;   // how far a multi-rank waypoint may stray past its own
                     // endpoints' cross-axis band before the sweep clamps it
                     // (item 17); the knee of the excursion↔crossings trade.
  const sweep=dir=>{          // 1 = align to parents, -1 = align to children
    const idx=[]; ranksArr.forEach((l,i)=>l&&idx.push(i));
    const order=dir===1?idx.slice(1):idx.slice(0,-1).reverse();
    for(const i of order){
      const lane=ranksArr[i], des=new Map();
      for(const n of lane){
        const ref=(dir===1?preds:succs).get(n);
        let d=ref&&ref.length ? ref.reduce((s,m)=>s+center(m),0)/ref.length : center(n);
        // A chain node follows its CHAIN neighbour alone, not the average of
        // its neighbours: a branch that leaves the chain and rejoins it later
        // otherwise drags the chain off its own lane, which is the drift this
        // pass exists to remove. Its other neighbours still order themselves
        // around it in the sweep below.
        const cn=(dir===1?chainPrev:chainNext).get(n);
        if(cn&&held(n,dir)) d=center(cn);
        // Waypoint excursion bound (item 17): a multi-rank forward edge's dummy
        // vertices may follow the barycenter freely WITHIN the cross-axis band
        // their own endpoints span — that is where the ordering that separates
        // parallel long edges from each other happens — but they may not stray
        // past that band by more than SLACK. Without this a long run in a
        // crowded region drifts, layer by layer, out to the figure margin (the
        // 900px staircase this item measured). Clamping the DESIRED position
        // (not the final one) leaves place()'s overlap resolution and node
        // spacing intact, so a clamped waypoint is not shoved onto a node; and
        // because the clamp is monotonic it does not reorder waypoints, so it
        // does not manufacture crossings among edges that did not cross before.
        // A centre-line PULL was tried instead and rejected: it makes edges
        // sharing a funnel target converge early and adds real crossings.
        if(n.virtual&&n.homeA&&n.homeB){
          const cA=center(n.homeA), cB=center(n.homeB);
          const lo=Math.min(cA,cB)-SLACK, hi=Math.max(cA,cB)+SLACK;
          d=Math.max(lo,Math.min(hi,d));
        }
        des.set(n,d);
      }
      place(lane,des,dir);
    }
  };
  sweep(1); sweep(-1); sweep(1);
  let minC=Infinity; lay.forEach(n=>{ minC=Math.min(minC,n.cross); });
  if(!isFinite(minC)) minC=0;
  let main=0, lastGap=0;
  ranksArr.forEach((lane,i)=>{
    if(!lane) return;
    lane.forEach(n=>{
      // waypoints span the full layer so chain bends happen in the gaps
      if(n.virtual){ if(horiz) n.w=laneSize[i]; else n.h=laneSize[i]; }
      if(horiz){ n.x=main; n.y=y0+20+n.cross-minC; }
      else     { n.y=y0+20+main; n.x=n.cross-minC; }
    });
    main+=laneSize[i]+mainGap[i]; lastGap=mainGap[i];
  });
  if(doc.flow==='left'||doc.flow==='up'){
    // M = main − the last non-empty rank's trailing gap: a mirrored figure has no leading margin the forward one lacks.
    // A figure with a node or group placed by `pin` keeps the full extent: the shift would move the
    // auto-placed nodes against the pinned ones and could add or remove a pin-geometry diagnostic
    // that the same document gave before.
    const anyPin=Object.keys(doc.pins).some(k=>doc.pins[k].fx!==null);
    const M=anyPin?main:main-lastGap; for(const n of lay){
      if(horiz) n.x=M-n.x-n.w; else n.y=y0+20+(M-(n.y-y0-20))-n.h; }
  }
  // Two-level coordinates (`PIN-COORDINATE-SCOPE`): a pinned GROUP anchors its local origin in
  // canvas px; a pinned MEMBER of it is group-local (relative to that origin);
  // ungrouped pins are canvas px. Moving a group = editing one pin line.
  //
  // A member of an UNPINNED group has NO anchored origin to be relative to, so
  // its pin is canvas px exactly like an ungrouped node's. This is `LAYOUT-STABILITY` rigidity:
  // the pin is the author's word and MUST land where written, whether or not
  // the node is a group member. The prior code derived an unpinned group's
  // origin from its members' AUTO-LAYOUT extent and then added the member pin
  // to it, so the pin was neither honoured (it read canvas 400 as origin+400)
  // nor stable (the origin moved whenever an unrelated edit reshaped the auto
  // layout — a pinned member drifted 160.9px under a synthetic added edge,
  // violating `RENDERING-DETERMINISM` stability; task #47). The pin now wins and the group BOX grows
  // to CONTAIN the member wherever it lands (box is measured from final member
  // positions below), rather than the member being repositioned to fit the box.
  const gOrigin=Object.create(null);
  // Pass 1: a pinned group anchors its origin in canvas px (`ELEMENT-GEOMETRY-DIRECTIVE`: only a pin
  // carrying `at=` anchors one). An unpinned group gets no origin here, so its
  // members fall to the canvas-px branch below.
  for(const g of doc.groups){
    const p=doc.pins[g.id];
    if(p&&p.fx!==null) gOrigin[g.id]={x:p.fx, y:y0+20+p.fy};
  }
  // Pass 2: place pinned nodes. A member of a PINNED group is group-local; an
  // ungrouped node OR a member of an UNPINNED group is canvas px.
  for(const n of nodes){ const p=doc.pins[n.id]; if(!p||p.fx===null) continue;
    const o=n.group?gOrigin[n.group]:null;
    if(o){ n.x=o.x+p.fx; n.y=o.y+p.fy; }
    else { n.x=p.fx; n.y=y0+20+p.fy; }
  }
  // ── CORRIDOR BUDGETING (item 44) ─────────────────────────────────────────
  // A SEAM IS ASKED WHAT LIVES IN IT. Until this pass, every gap in a scene —
  // between two ranks, between two neighbours in one rank — was derived from
  // NODE GEOMETRY ALONE: `GAPX`/`GAPY` plus, for horizontal flow only, the
  // width of a mid label that rides on the edge. Nothing else in the drawing
  // was ever asked for its area. But a gap is where a figure keeps most of its
  // non-node ink: endpoint labels, bundle lassos and their captions, and the
  // padded band a group draws around its members (whose TOP strip, `BAND.t`,
  // exists precisely to hold the group's name). The reference topology figure
  // is what that blindness costs — measured on the 0.4 artifact, the
  // spine→leaf corridor was 4 px of clearance asked to house three lassos
  // (2 x ry 26 each), eight endpoint labels, two bundle captions and the
  // `Leaf` band's whole label strip; the l1—l2 gap was 56 px asked to house a
  // 92 px-wide lasso, which therefore ate both node boxes.
  //
  // THE MODEL. For each seam the demand is derived FIRST, from ink alone —
  // no coordinate is read to compute it:
  //     need = max( bandGap , max(lasso, endpointLabels) + nameStrip )
  // `bandGap` is what the two sides' group BANDS need of each other: the
  // padding each projects into the seam plus `SEP_BAND` of white, so two bands
  // read as two (nothing when one group spans the seam — its band covers the
  // seam anyway). `lasso` is the breadth a bundle ring needs to cross the seam
  // without reaching a node box, from the ring's own MINIMUM radii.
  // `endpointLabels` is the tail/head labels an edge through the seam must
  // stack. `nameStrip` is the ONE part of a band that is ink rather than
  // backdrop — the strip carrying the group's NAME.
  //
  // WHY MAX AND NOT SUM. A band is a BACKDROP: every figure in this corpus
  // draws edges across one, and a lasso crossing a band's fill is ordinary
  // layering, not a collision. So the band requirement and the free-ink
  // requirement are two claims on the same span and the binding one is the
  // larger — only the band's NAME is ink the free ink must clear, and that is
  // the term which adds. Summing them was built and measured first: it put the
  // reference figure's corridor at 108 px, which then DETACHED the endpoint
  // labels from their ports (they are anchored at a FRACTION of edge length —
  // item 42 — so they drift as the seam deepens) and cost four new F5
  // label-association defects on a figure that had none. A seam wide enough to
  // break the ink it was widened for is the wrong answer; item 42's fixed-
  // distance anchoring is what would lift that ceiling.
  //
  // IT IS APPLIED TO THE REALISED SEAM, NOT TO `mainGap`. A pre-coordinate
  // widening cannot see a PIN: pins are absolute canvas coordinates, applied
  // above, and the reference figure's spine pin spends 40 px of its own rank's
  // gap — a `mainGap` bumped to 108 would have produced a 68 px corridor and
  // reported success. So the demand is measured against the geometry that
  // exists, here, after the pins have had their say.
  //
  // THREE THINGS IT DOES NOT DO, ON PURPOSE. It never moves a PINNED node
  // (the group-band precedent: the coordinate is the author's word). It never
  // NARROWS a seam — an adequate seam is left bit-for-bit alone, which is why
  // 31 of the corpus's 34 scene figures are byte-identical across this change.
  // And it changes no ROUTE and no SHAPE: edge paths, lasso radii and label
  // anchors are all computed downstream from these coordinates and are
  // untouched — they simply get room. The lasso that is still drawn as a
  // near-circle regardless of its members' direction is item 43; the endpoint
  // label still anchored by fraction rather than distance is item 42; the note
  // and element-label association frontiers are items 40 and 45. This pass
  // buys those fixes the space they need and deliberately leaves them open.
  //
  // WHERE IT DECLINES. If two ranks OVERLAP on the main axis — the author
  // pinned them into each other, or into a different order than the ranking —
  // there is no seam to budget and the pass says nothing. 39 of the corpus's
  // 204 seams are that shape, all of them in substantially pinned scenes.
  {
    const SEP_BAND=6,      // white left between two distinct group bands
          LASSO_CLEAR=6,   // a bundle ring's clearance from a node box
          RY_MIN=26, RX_MIN=46,   // the ring's own floor radii (see doc.trunks)
          EPL_H=13, EPL_PAD=4;    // an endpoint label's line box and its gutter
    const mLo=n=>horiz?n.x:n.y,  mSz=n=>horiz?n.w:n.h;
    const cLo=n=>horiz?n.y:n.x,  cSz=n=>horiz?n.h:n.w;
    const mvM=(n,d)=>{ if(horiz) n.x+=d; else n.y+=d; };
    const mvC=(n,d)=>{ if(horiz) n.y+=d; else n.x+=d; };
    const ranked=nodes.filter(n=>!n.boundary&&n.rank!==undefined);
    const byRank=new Map();
    for(const n of ranked){ if(!byRank.has(n.rank)) byRank.set(n.rank,[]); byRank.get(n.rank).push(n); }
    // Ranks are ordered by where they ACTUALLY sit, not by their index: `flow
    // up`/`flow left` mirror the main axis after placement, so rank order and
    // coordinate order are opposite there, and a seam is a fact about the
    // drawing.
    const rMid=r=>{ const a=byRank.get(r); return a.reduce((s,n)=>s+mLo(n)+mSz(n)/2,0)/a.length; };
    const rks=[...byRank.keys()].sort((a,b)=>rMid(a)-rMid(b));
    // A group's rank span, so a band that runs THROUGH a seam asks for nothing.
    const gSpan=Object.create(null);
    for(const g of doc.groups){
      const m=ranked.filter(n=>n.group===g.id); if(!m.length) continue;
      gSpan[g.id]={lo:Math.min(...m.map(n=>n.rank)), hi:Math.max(...m.map(n=>n.rank))};
    }
    const lblW=s=>(s===null||s===undefined||s==='')?0:lblPx(s);
    // ── main axis: rank against rank ──────────────────────────────────────
    for(let k=0;k+1<rks.length;k++){
      const i=rks[k], j=rks[k+1];
      const hiI=Math.max(...byRank.get(i).map(n=>mLo(n)+mSz(n)));
      const loJ=Math.min(...byRank.get(j).map(n=>mLo(n)));
      const actual=loJ-hiI;
      if(actual<0) continue;                 // ranks interleave: not a seam
      let bA=0,bB=0;
      for(const id in gSpan){ const s=gSpan[id];
        if(s.lo<=i&&s.hi>=j) continue;       // the band spans the seam itself
        if(s.hi===i) bA=Math.max(bA,horiz?BAND.r:BAND.b);
        if(s.lo===j) bB=Math.max(bB,horiz?BAND.l:BAND.t);
      }
      const bandGap=bA+bB+((bA&&bB)?SEP_BAND:0);
      // The one piece of band padding that is INK rather than backdrop: under
      // vertical flow the lower group's `BAND.t` strip is where its NAME is
      // written, and a lasso or a label drawn through it lands on that name.
      // Under horizontal flow the name strip is on the cross axis, so a
      // main-axis seam does not contain it and the guard is nothing.
      const guard=horiz?0:bB;
      const spans=(a,b)=>{ const A=byId[a],B=byId[b];
        return A&&B&&A.rank!==undefined&&B.rank!==undefined
               &&Math.min(A.rank,B.rank)<=i&&Math.max(A.rank,B.rank)>=j; };
      // A ONE-MEMBER bundle draws no ring (item 53), so it asks the seam for
      // no ring breadth. Its caption is placed by the collision-aware label
      // pass, which can use any white the figure already has.
      let lasso=0;
      for(const t of doc.trunks||[]) if(t.pairs.length>1) for(const [a,b] of t.pairs) if(spans(a,b))
        lasso=Math.max(lasso, 2*(horiz?RX_MIN:RY_MIN)+2*LASSO_CLEAR,
                              horiz?lblW(t.label)+2*LASSO_CLEAR:0);
      let epl=0;
      for(const e of doc.edges){ if(!spans(e.a,e.b)) continue;
        const c=(e.tail?1:0)+(e.head?1:0); if(!c) continue;
        epl=Math.max(epl, c*EPL_H+(c+1)*EPL_PAD); }
      // 0.5: PARALLEL labelled links between one pair of nodes
      // fan side by side across this seam, and under vertical flow their
      // labels can only be told apart by stacking down it. So the seam holds
      // every label line of the pair plus a gutter between them. One or two
      // single-line labels fit the default seam and ask for nothing new (the
      // default placement handles those); three or more were drawn on top of each other.
      let par=0;
      if(!horiz){ const per=Object.create(null);
        for(const e of doc.edges){ if(!e.mid||!spans(e.a,e.b)) continue;
          const k=e.a<e.b?e.a+'\u0000'+e.b:e.b+'\u0000'+e.a;
          const o=per[k]||(per[k]={l:0,n:0}); o.l+=String(e.mid).split('\n').length; o.n++; }
        for(const k in per){ const o=per[k]; if(o.n>1) par=Math.max(par, o.l*EPL_H+(o.n+1)*EPL_PAD); } }
      const d=Math.max(bandGap, Math.max(lasso,epl,par)+guard)-actual;
      if(d<=0) continue;
      // Everything at or beyond the far lip travels; a pinned node holds its
      // ground. The movers are selected by POSITION, not by rank membership:
      // boundary anchors and long-edge waypoints have ranks of their own that
      // may hold no drawn node at all, and selecting by rank left the
      // reference figure's `WAN` anchor behind while the leaf rank it hangs
      // off moved 86 px away — the external's label then landed on the leaf
      // group's name. `actual >= 0` guarantees no near-side node is past the
      // lip, so this cannot pick up the rank the seam is measured from.
      for(const n of lay) if(mLo(n)>=loJ-0.001&&!(n.id&&pinned(n.id))) mvM(n,d);
    }
    // ── cross axis: neighbour against neighbour inside one rank ───────────
    for(const r of rks){
      const lane=byRank.get(r).slice().sort((a,b)=>cLo(a)-cLo(b));
      for(let q=0;q+1<lane.length;q++){
        const A=lane[q], B=lane[q+1];
        const actual=cLo(B)-(cLo(A)+cSz(A));
        if(actual<0) continue;
        let bandGap=0, guard=0;
        if(A.group!==B.group){
          const pa=A.group?(horiz?BAND.b:BAND.r):0, pb=B.group?(horiz?BAND.t:BAND.l):0;
          bandGap=pa+pb+((pa&&pb)?SEP_BAND:0);
          guard=horiz?pb:0;      // the name strip, on the cross axis this time
        }
        let lasso=0;
        for(const t of doc.trunks||[]) if(t.pairs.length>1) for(const [a,b] of t.pairs)
          if((a===A.id&&b===B.id)||(a===B.id&&b===A.id))
            lasso=Math.max(lasso, 2*(horiz?RY_MIN:RX_MIN)+2*LASSO_CLEAR,
                                  horiz?0:lblW(t.label)+2*LASSO_CLEAR);
        // 0.5: a LABELLED edge between the two neighbours is
        // drawn across this very gap, and its label is centred on it. Under
        // vertical flow the label runs ALONG the gap, so the gap must hold its
        // width; under horizontal flow it sits beside a vertical stroke and
        // the gap must hold its lines. Without this a long label was written
        // over both boxes (a 56 px gap under a 185 px label).
        let elbl=0, hl=0, hn=0;
        for(const e of doc.edges) if(e.mid&&((e.a===A.id&&e.b===B.id)||(e.a===B.id&&e.b===A.id))){
          if(horiz){ hl+=String(e.mid).split('\n').length; hn++; }
          elbl=Math.max(elbl, horiz?String(e.mid).split('\n').length*EPL_H+2*EPL_PAD
                                   :lblW(e.mid)+2*LASSO_CLEAR); }
        // 0.5: under horizontal flow THREE or more labelled links
        // between the pair take slots along this run (see parSlot), so the
        // gap holds every label line of them. One or two sit on either side
        // of their strokes and keep the one-label gap.
        if(hn>=3) elbl=Math.max(elbl, hl*EPL_H+(hn+1)*EPL_PAD);
        const d=Math.max(bandGap, lasso?lasso+guard:0, elbl)-actual;
        if(d<=0) continue;
        const from=cLo(B);
        for(const n of lay) if(n.rank===r&&cLo(n)>=from&&!(n.id&&pinned(n.id))) mvC(n,d);
      }
    }
  }
  // ── THE RING GEOMETRY IS DEFINED HERE BECAUSE TWO PASSES NEED IT ───────
  // (item 69.) `ringOf` used to sit with the ring DRAWING, a
  // thousand lines below, because the ring is derived from final coordinates
  // and nothing before the draw had a use for it. The lasso-containment rule
  // gives it a second caller ABOVE: the separation pass immediately below has
  // to know where each bundle's lasso will fall so it can keep a non-member
  // out of it, exactly as it already keeps one out of a group band. The
  // definition moved; not one character of the derivation changed, and the
  // ring is still COMPUTED (`rings`, below the label pass) at the geometry it
  // is drawn from, so what the separation pass sees is a PROJECTION and what
  // the truth check sees is the ring itself.
  // ── A BUNDLE RING IS ORIENTED BY ITS MEMBERS (item 43) ───────────────────
  // Until now the ring was derived from the member links' MIDPOINTS and
  // nothing else: `rx = max(46, x-spread + 38)`, `ry = max(26, y-spread + 22)`.
  // Two facts about that formula are the defect. It is DIRECTION-BLIND — the
  // axes are the canvas's, never the links' — and its floors are large enough
  // that a bundle of two short legs draws a near-circle whatever the legs do.
  // Measured on `patterns/topology-b`: rx 46 / ry 42.7, aspect
  // 1.07, sitting on two legs that fan VERTICALLY, with the caption lying
  // across the waist and on top of the `p3` endpoint label.
  //
  // The drawing convention for a link bundle is a loop THROUGH which the
  // links run: narrow along the links, long across them. So the ring is now
  // derived from the members' own frame.
  //
  //  1. DIRECTION. The mean UNDIRECTED direction of the members, by the
  //     doubled-angle circular mean — doubling is what makes `a--b` and
  //     `b--a` the same direction, so a bundle does not change shape when an
  //     author writes a member the other way round (conformance 394).
  //  2. THE BAND. The ring sits at the MIDPOINT OF THE MEMBERS' SHARED RUN
  //     along that direction — the stretch of the corridor every member is
  //     actually in. That is the placement rule because it is the only band
  //     at which "the spread of the members" is a fact about all of them: a
  //     fanning set (the reference topology's ECMP pair, which leaves two
  //     different spines and arrives at one leaf) has a different spread at
  //     every station, and the shared run is the interval over which the
  //     question is even well posed. Members with no shared run at all fall
  //     back to the mean of their midpoints, which is the old centre.
  //  3. THE AXES. MINOR along the mean direction, sized to clear the strokes;
  //     MAJOR across it, the members' spread at the band plus padding. A ring
  //     needs a long axis to read as a ring, and it takes it from the spread
  //     when the members fan (`rA >= rL`) and from its own RUN when they do
  //     not — a single-member bundle (`reference/topology`'s multi-home link)
  //     has zero spread, and the shape that hugs one link is an ellipse lying
  //     ALONG it, never a circle straddling it.
  //  4. NO NODE CONTACT. The ring is shrunk along its minor axis until it
  //     clears every node box, and if it cannot it reverts to the pre-0.4
  //     geometry rather than inventing a shape (no corpus figure does).
  //
  // The caption is NOT placed here — it is registered with the label pass
  // below, so it can see the endpoint labels and the edges it has to avoid.
  const rnd3=v=>Math.round(v*1000)/1000;   // ring coordinates, printed short
  const RING_ALONG=15,      // semi-minor: the ring's body along the links
        RING_ACROSS=20,     // clearance beyond the outermost member
        RING_LONG=34,       // the long axis a ring needs to read as a ring
        RING_FAN=2,         // below this spread the members are one line
        RING_FLOOR=7,       // how thin the minor axis may be squeezed
        RING_SOLO=4;        // a ONE-member bundle: the caption's stand-off
  // ── A ONE-MEMBER BUNDLE IS ITS CAPTION (item 53) ─────────────────────────
  // `bundle mh "multi-home" l1--l2` is legal and means something real (a
  // one-link LAG, an Ethernet Segment with a single member), so the
  // declaration is not an error and is not dropped. But a ring exists to
  // UNITE lines, and around ONE line it unites nothing: it is ink that adds
  // no fact, and on the reference topology it also bought the seam a 104 px
  // corridor demand (2*RX_MIN + clearance) for a shape nobody had to see.
  //
  // So a single-member bundle DRAWS NO ELLIPSE. What it draws is its
  // CAPTION, bundle-styled (the trunk's own stroke, the ring caption's type)
  // and placed BY THE LINK — which is exactly the statement the construct
  // makes: this link is the bundle, and here is its name. The frame below is
  // therefore kept as a PLACEMENT frame and not as a drawing: the caption
  // pass already sites a caption around a ring's rim, so a ring squeezed to
  // `RING_SOLO` across gives the same pass a candidate family hugging the
  // link. Nothing else in the pass changes.
  //
  // AN EMPTY CAPTION ON A ONE-MEMBER BUNDLE THEREFORE DRAWS NOTHING AT ALL.
  // That is a real consequence and it is not hidden: the reference figure
  // keeps `bundle unlabelled "" s2--l2` — it is the form demonstrator for
  // the empty label — and states in a comment that this form is now
  // MODEL-ONLY. The model still carries the trunk, `read` still reports it,
  // and the drawing says nothing because there is nothing a ring around one
  // unnamed line could say.
  // Does the ring's disc meet an axis-aligned rect? Both are mapped into the
  // frame where the ring is the unit circle; the rect becomes a convex quad,
  // and the test is "is the quad within 1 of the origin".
  const ringHitsRect=(R,RL,RA,b)=>{
    const q=[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]].map(p=>{
      const dx=p[0]-R.cx, dy=p[1]-R.cy;
      return [(R.ux*dx+R.uy*dy)/RL, (R.vx*dx+R.vy*dy)/RA];
    });
    let inside=false;
    for(let i=0,j=3;i<4;j=i++)
      if((q[i][1]>0)!==(q[j][1]>0) &&
         0 < (q[j][0]-q[i][0])*(0-q[i][1])/(q[j][1]-q[i][1])+q[i][0]) inside=!inside;
    if(inside) return true;
    for(let i=0,j=3;i<4;j=i++){
      const vx=q[j][0]-q[i][0], vy=q[j][1]-q[i][1], L2=vx*vx+vy*vy;
      const t=L2?Math.max(0,Math.min(1,-(q[i][0]*vx+q[i][1]*vy)/L2)):0;
      if(Math.hypot(q[i][0]+t*vx, q[i][1]+t*vy)<1) return true;
    }
    return false;
  };
  const ringOf=t=>{
    const segs=[];
    for(const [a,b] of t.pairs){
      const A=byId[a], B=byId[b]; if(!A||!B) continue;
      const p=borderPoint(A,B.x+B.w/2,B.y+B.h/2), q=borderPoint(B,A.x+A.w/2,A.y+A.h/2);
      if(Math.hypot(q[0]-p[0],q[1]-p[1])>1e-9) segs.push([p,q]);
    }
    if(!segs.length) return null;
    // (1) mean undirected direction
    let c2=0,s2=0;
    for(const [p,q] of segs){
      const L=Math.hypot(q[0]-p[0],q[1]-p[1]);
      const c=(q[0]-p[0])/L, s=(q[1]-p[1])/L;
      c2+=c*c-s*s; s2+=2*c*s;
    }
    const th=Math.hypot(c2,s2)<1e-9
      ? Math.atan2(segs[0][1][1]-segs[0][0][1], segs[0][1][0]-segs[0][0][0])
      : 0.5*Math.atan2(s2,c2);
    const ux=Math.cos(th), uy=Math.sin(th), vx=-uy, vy=ux;
    // (2) the band: the midpoint of the shared run
    const iv=segs.map(([p,q])=>{
      const a=ux*p[0]+uy*p[1], b=ux*q[0]+uy*q[1];
      return a<=b?[a,b,p,q]:[b,a,q,p];
    });
    const lo=Math.max(...iv.map(z=>z[0])), hi=Math.min(...iv.map(z=>z[1]));
    const s=lo<hi ? (lo+hi)/2 : iv.reduce((x,z)=>x+(z[0]+z[1])/2,0)/iv.length;
    const P=iv.map(z=>{
      const f=Math.min(1,Math.max(0,(s-z[0])/((z[1]-z[0])||1)));
      return [z[2][0]+(z[3][0]-z[2][0])*f, z[2][1]+(z[3][1]-z[2][1])*f];
    });
    const cx=P.reduce((a,p)=>a+p[0],0)/P.length, cy=P.reduce((a,p)=>a+p[1],0)/P.length;
    const spread=Math.max(...P.map(p=>Math.abs(vx*(p[0]-cx)+vy*(p[1]-cy))));
    const runHalf=Math.min(...iv.map(z=>Math.min(s-z[0],z[1]-s)));
    // (3) axes. Two shapes, and which one is drawn is decided by whether the
    // members FAN at all. A set that fans is CROSSED by the ring: thin along
    // the links, long enough across them to take the whole spread with room
    // to spare, so each member passes through a part of the rim where the
    // ring is still visibly open. A set that does not fan — one link, or
    // members lying on top of each other — has no spread to take, and the
    // shape that says "this link is the bundle" is an ellipse lying ALONG it.
    let rA, rL;
    if(spread<RING_FAN){ rL=Math.max(RING_ALONG,Math.min(RING_LONG,Math.max(0,runHalf))); rA=RING_ACROSS; }
    else { rL=RING_ALONG; rA=Math.max(spread+RING_ACROSS,RING_LONG); }
    const R={cx,cy,ux,uy,vx,vy,th};
    // (0) ONE MEMBER (item 53): no ellipse is drawn, so this is a caption
    // frame and not a shape. It is squeezed across to `RING_SOLO` so the
    // caption pass's rim stations sit beside the link rather than a ring's
    // radius away from it, and the node-clearance step below is skipped —
    // there is no ink to keep out of a box.
    if(segs.length===1){
      R.solo=true; R.rL=rL; R.rA=RING_SOLO;
      R.hw=Math.hypot(rL*ux, RING_SOLO*vx); R.hh=Math.hypot(rL*uy, RING_SOLO*vy);
      return R;
    }
    // (4) out of every node box
    const boxes=nodes.filter(n=>!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}));
    if(boxes.some(b=>ringHitsRect(R,rL,rA,b))){
      let ok=false;
      for(let k=1;k<=24&&!ok;k++){
        const RL=rL-(rL-RING_FLOOR)*k/24;
        if(!boxes.some(b=>ringHitsRect(R,RL,rA,b))){ rL=RL; ok=true; }
      }
      // No orientation of this ring clears the drawing. Rather than publish a
      // ring lying over a node, revert to the pre-0.4 derivation, which is at
      // least the shape every earlier artifact recorded. No corpus figure
      // takes this branch; it exists so that a hostile geometry degrades to
      // the old defect instead of a new one.
      if(!ok){
        const M=segs.map(([p,q])=>[(p[0]+q[0])/2,(p[1]+q[1])/2]);
        const mx=M.reduce((a,m)=>a+m[0],0)/M.length, my=M.reduce((a,m)=>a+m[1],0)/M.length;
        const lx=Math.max(46,Math.max(...M.map(m=>Math.abs(m[0]-mx)))+38);
        const ly=Math.max(26,Math.max(...M.map(m=>Math.abs(m[1]-my)))+22);
        return {cx:mx, cy:my, ux:1, uy:0, vx:0, vy:1, th:0, legacy:true,
                rL:lx, rA:ly, hw:lx, hh:ly};
      }
    }
    R.rL=rL; R.rA=rA;
    // the axis-aligned box the caption is placed beside and the canvas grows to
    R.hw=Math.hypot(rL*ux, rA*vx); R.hh=Math.hypot(rL*uy, rA*vy);
    return R;
  };

  // ── GROUP BAND CONTIGUITY ────────────────────────────────────────────────
  // A group's band is the BOUNDING BOX of its members (see gBox below), and
  // until this pass nothing checked that the box contained only members. A
  // non-member the layout happened to place between two members was therefore
  // drawn INSIDE the band, with no error and no warning: six legal lines
  // (`group g`, three nodes of which the middle one is not `in=g`, `layout`)
  // produced a picture that says the middle node is in the group. That is the
  // worst failure class this project has — a legal document that reads
  // confidently and wrongly — and it contradicts this genre's own rule that
  // membership is DECLARED and never inferred from rendered geometry.
  //
  // WHOEVER CHOSE THE POSITION BEARS THE RESPONSIBILITY. That single principle
  // splits the fix in two:
  //
  //   the ENGINE chose it — auto-layout had freedom, so the engine MUST place
  //     the members contiguously, and it is fixed here, silently, at no cost
  //     to the author — WITHIN a rank. Members on different ranks with a
  //     non-member between them can still be unseparable; that residue is
  //     refused below with a `rank` line as the fix until
  //     group-aware rank assignment lands (engine-backlog item 32).
  //   the AUTHOR chose it — a `pin` fixed the intruder (or fixed the members
  //     whose extent IS the band) and the engine has no freedom left. It then
  //     reports, naming the pin line, and the artifact is not written. The
  //     engine never overrides the author's coordinate, and never draws a
  //     statement the source did not make.
  //
  // It runs HERE — after pins are applied and before the group origins are
  // taken — because the defect exists in the final geometry and nowhere else.
  // The source looks fine; that is the whole point of the defect.
  const gErrs=[], gWarns=[];
  {
    const SEP=16;         // clearance left between a band and what is pushed out
    const MAXPASS=60;     // resolution is monotone (always outward); this bounds
                          // pathological alternation rather than expected work
    const real=nodes.filter(n=>!n.boundary);
    const memOf=id=>real.filter(n=>n.group===id);
    const cLo=n=>horiz?n.y:n.x, cSz=n=>horiz?n.h:n.w;
    const mv=(n,d)=>{ if(horiz) n.y+=d; else n.x+=d; };
    const groups=doc.groups.filter(g=>memOf(g.id).length);
    const minCross=()=>lay.length?Math.min(...lay.map(cLo)):0;
    const cross0=minCross();      // the envelope the layout had before this pass
    const bandOf=g=>{
      const m=memOf(g.id);
      const B={x0:Math.min(...m.map(n=>n.x))-BAND.l, x1:Math.max(...m.map(n=>n.x+n.w))+BAND.r,
               yA:Math.min(...m.map(n=>n.y))-BAND.t, yB:Math.max(...m.map(n=>n.y+n.h))+BAND.b};
      B.lo=horiz?B.yA:B.x0; B.hi=horiz?B.yB:B.x1;
      return B;
    };
    const inBand=(n,B)=>n.x<B.x1&&n.x+n.w>B.x0&&n.y<B.yB&&n.y+n.h>B.yA;
    const pinLine=id=>doc.pins[id]?doc.pins[id].line:null;
    // The MOVER is a whole group or a single free node — never half a group,
    // because moving one member of a group reshapes THAT group's band and the
    // next pass would only find the same class of defect one group along.
    const unitOf=n=>n.group?memOf(n.group):[n];
    const canMove=u=>u.every(n=>!pinned(n.id))
                  && !(u[0].group&&doc.pins[u[0].group]&&doc.pins[u[0].group].fx!==null);
    const said=new Set();
    // ── THE SAME REGION RULE FOR A BUNDLE'S LASSO (item 69) ────
    // A band and a lasso are the same statement drawn two ways: each is a
    // shape DERIVED from a declared membership, so whatever the shape contains
    // reads as a member. This pass already keeps a non-member out of a band;
    // the lasso is added to the same convergence rather than given a pass of
    // its own, because the two constraints interact — a node pushed out of a
    // lasso can land in a band, and one pushed out of a band can land in a
    // lasso — and only a shared loop can settle both.
    //
    // CONTAINMENT IS THE WHOLE BOX, NOT ITS CENTRE, which is the band's own
    // discipline (`inBand` tests the box's extent against the band's, never a
    // point). The two differ in STRICTNESS, and the difference is forced by
    // the shapes: a band is FILLED, so a box that merely overlaps it is
    // already sitting on painted group territory; a lasso is a RING with no
    // interior (§8.4), and `ringOf` step (4) has already shrunk it clear of
    // every node box, so a box can only be wholly inside or wholly outside.
    // Full containment is therefore not a weaker rule here, it is the only
    // reachable one — and it is the same rule the complete-cover check uses
    // one construct over (`inside`).
    //
    // A ONE-MEMBER BUNDLE DRAWS NO ELLIPSE (item 53) and therefore makes no
    // containment claim: there is no shape, so there is nothing to be inside,
    // and `lassoOf` returns null for it. Its caption is a label like any other.
    // PORT SQUARES need no separate test: a square straddles the border of the
    // node it belongs to, so a node clear of the ring carries its fittings out
    // with it. EDGES are not tested at all — a lasso exists to be crossed by
    // lines, and every member link runs through it by construction.
    const trunks=(doc.trunks||[]).filter(t=>t.pairs&&t.pairs.length);
    const lMem=t=>{ const s=new Set(); for(const [a,b] of t.pairs){ s.add(a); s.add(b); } return s; };
    const lassoOf=t=>{ const R=ringOf(t); return (R&&!R.solo)?R:null; };
    const inLasso=(n,R)=>{
      for(const p of [[n.x,n.y],[n.x+n.w,n.y],[n.x,n.y+n.h],[n.x+n.w,n.y+n.h]]){
        const dx=p[0]-R.cx, dy=p[1]-R.cy;
        if(Math.hypot((R.ux*dx+R.uy*dy)/R.rL,(R.vx*dx+R.vy*dy)/R.rA)>1) return false;
      }
      return true;
    };
    const lKey=(t,n)=>'bundle '+t.id+' '+n.id;
    const collect=()=>{
      const out=[];
      for(const g of groups){
        const B=bandOf(g);
        for(const n of real){
          if(n.group===g.id||said.has(g.id+' '+n.id)) continue;
          if(inBand(n,B)) out.push({g,n});
        }
      }
      for(const t of trunks){
        const R=lassoOf(t); if(!R) continue;
        const mem=lMem(t);
        for(const n of real){
          if(mem.has(n.id)||said.has(lKey(t,n))) continue;
          if(inLasso(n,R)) out.push({t,n,mem});
        }
      }
      return out;
    };
    // The MOVE, shared by both regions. `unit` travels; `obst` is the cross-axis
    // interval it must end up clear of; `keep` is everything that must NOT be
    // dragged along with it.
    const push=(unit,obst,keep)=>{
      const uLo=Math.min(...unit.map(cLo)), uHi=Math.max(...unit.map(n=>cLo(n)+cSz(n)));
      const dNeg=(obst.lo-SEP)-uHi, dPos=(obst.hi+SEP)-uLo;
      // NEARER SIDE, BUT NEVER OFF THE CANVAS. The obvious rule — move
      // whichever way is shorter — sends the unit past the layout's own
      // starting edge often enough to matter (`reference/topology` put L1 at
      // x=-90 and the viewBox clipped it away). Growing the canvas the other
      // way is not available either: the only uniform-shift machinery this
      // renderer has moves PINNED nodes with everything else, and a pinned
      // node that drifts because an unrelated node was added is the `RENDERING-DETERMINISM`
      // stability violation this engine has already paid for once. So the
      // constraint is applied HERE, to the choice: the negative direction is
      // taken only when the unit still lands inside the envelope the layout
      // had before this pass ran. Nothing outside the mover ever moves.
      const ranks=new Set(unit.map(n=>n.rank));
      // Everything the mover would be pushed ONTO travels with it: same rank,
      // same side, clear of the obstacle. Relative order and spacing inside a
      // lane are preserved, so the fix cannot manufacture an overlap.
      // A node that BELONGS to a group never travels this way — a group moves
      // whole or not at all, and dragging half of one along would reshape its
      // band, which is the same defect one group further on.
      const carried=d=>lay.filter(m=>!keep.has(m)&&ranks.has(m.rank)&&(m.virtual||!m.group)
        &&(d<0 ? (cLo(m)+cSz(m)<=uHi&&cLo(m)+cSz(m)<=obst.lo) : (cLo(m)>=uLo&&cLo(m)>=obst.hi)));
      // THE ENVELOPE TEST COVERS WHAT IS CARRIED, NOT ONLY THE MOVER (`GROUP-SEPARATION-PLACEMENT`,
      // 0.5). Testing the mover alone let a node it carried land past
      // the starting edge, where the viewBox clipped it out of the figure with
      // no error — a drawing that says a node is not there. Virtual (edge)
      // points are not tested: they are not drawn, and no measured case needed
      // them.
      const dNegOK=Math.min(uLo,...carried(dNeg).filter(m=>!m.virtual).map(cLo))+dNeg>=cross0;
      // AND NOTHING THAT MOVES LANDS ON A NODE THAT STAYS (`GROUP-SEPARATION-PLACEMENT`). A drawn node
      // lying between the mover and the obstacle's edge is not carried —
      // carrying it was measured and moves too many figures that were already
      // right — and a group member is never carried; so a direction in which
      // the mover or anything it carries would overlap a same-rank drawn node
      // that does not move is refused in favour of the other, when the other
      // is clear and allowed. When neither is clear the nearer side is kept,
      // as before: declining the move instead was measured and refuses about
      // 1.5% of figures this pass used to draw correctly.
      const lands=d=>{ const mov=unit.concat(carried(d)).filter(m=>!m.virtual), ms=new Set(mov);
        return mov.some(a=>lay.some(m=>!m.virtual&&!ms.has(m)&&m.rank===a.rank
          &&cLo(m)<cLo(a)+cSz(a)+d&&cLo(m)+cSz(m)>cLo(a)+d)); };
      const pref=(Math.abs(dNeg)<=Math.abs(dPos)&&dNegOK)?dNeg:dPos, alt=pref===dNeg?dPos:dNeg;
      let d=(lands(pref)&&!lands(alt)&&(alt===dPos||dNegOK))?alt:pref;
      // A POSITIVE PUSH THAT LANDS GOES FURTHER. The
      // positive side has no edge — the canvas grows that way — so a mover
      // that would land on a node that stays is pushed on past it instead of
      // being left on top of it. Two intruders of one band were the measured
      // case: the first landed on the second, the second then carried the
      // first, and the figure was refused as "completely over" (flow
      // down/up) or drawn overlapping (right/left).
      if(d>0) for(let k=0;k<lay.length&&lands(d);k++){
        const mov=unit.concat(carried(d)).filter(m=>!m.virtual), ms=new Set(mov);
        let nd=d;
        for(const a of mov) for(const m of lay)
          if(!m.virtual&&!ms.has(m)&&m.rank===a.rank&&cLo(m)<cLo(a)+cSz(a)+d&&cLo(m)+cSz(m)>cLo(a)+d)
            nd=Math.max(nd,cLo(m)+cSz(m)+SEP-cLo(a));
        if(nd===d) break;
        d=nd;
      }
      for(const m of carried(d)) mv(m,d);
      for(const n of unit) mv(n,d);
    };
    let left=[];
    // EVERY conflict gets attention on every pass, and the band is recomputed
    // immediately before each resolution. Taking only the first conflict each
    // pass was tried and is wrong: one pair that alternates starves every other
    // pair for the whole iteration budget, and the run then reports as
    // "unresolvable" figures the pass had never once looked at.
    for(let pass=0;pass<MAXPASS;pass++){
      left=collect();
      if(!left.length) break;
      for(const c of left){
        if(c.t){
          // A LASSO CONFLICT. Only the intruder ever yields. The band's second
          // option — move the GROUP instead — has no honest analogue here: a
          // bundle's members are links between devices that other links also
          // touch, so "move the members" relocates half the figure and reshapes
          // the very ring it is trying to fix. When the intruder cannot move,
          // an author coordinate is what fixed it, and the rule below (at the
          // final geometry) says so rather than the engine overriding a pin.
          const R=lassoOf(c.t);
          if(!R||!inLasso(c.n,R)) continue;   // an earlier resolution cleared it
          const unit=unitOf(c.n);
          if(!canMove(unit)){ said.add(lKey(c.t,c.n)); continue; }
          // Clear of the ring's AXIS-ALIGNED extent, not of the ellipse: a box
          // outside the bounding box is outside the ring for certain, whatever
          // the ring's rotation, and the pass stays monotone (always outward).
          const obst=horiz?{lo:R.cy-R.hh, hi:R.cy+R.hh}:{lo:R.cx-R.hw, hi:R.cx+R.hw};
          // AND IT MOVES NOTHING BUT THE INTRUDER. The band's push takes what
          // it would land on along with it; a lasso's cannot, and the reason is
          // the shape. A band's extent stops at its members' boxes, so a mover
          // pushed clear of it lands in free space. A lasso's extent, when the
          // ring falls back to the pre-0.4 derivation — which is what a bundle
          // whose links pass THROUGH intermediate devices always does, since
          // the ring cannot clear their boxes — spans the whole fan, so "clear
          // of the ring" is exactly where the outermost members already are.
          // Dragging them along was measured: it walks the top member off the
          // canvas (y=-26 on the three-tap stress figure) and the ring grows
          // with them, so the intruder is enclosed again on the next pass. So
          // the move is taken ONLY into room that is already free, and when
          // there is none the pass declines and the rule below refuses the
          // figure. A separation that has to damage the drawing to succeed is
          // not a separation; not drawn beats drawn wrongly, here as well.
          const uLo=Math.min(...unit.map(cLo)), uHi=Math.max(...unit.map(n=>cLo(n)+cSz(n)));
          const ranks=new Set(unit.map(n=>n.rank)), inUnit=new Set(unit);
          const others=lay.filter(m=>!inUnit.has(m)&&ranks.has(m.rank));
          const roomFor=d=>uLo+d>=cross0 &&
            others.every(m=>{ const mLo=cLo(m), mHi=mLo+cSz(m);
                              return mHi<=uLo+d-SEP||mLo>=uHi+d+SEP; });
          const go=[(obst.lo-SEP)-uHi,(obst.hi+SEP)-uLo]
                     .filter(roomFor).sort((p,q)=>Math.abs(p)-Math.abs(q));
          if(!go.length){ said.add(lKey(c.t,c.n)); continue; }
          for(const n of unit) mv(n,go[0]);
          continue;
        }
        const B=bandOf(c.g);
        if(!inBand(c.n,B)) continue;          // an earlier resolution cleared it
        const gMem=memOf(c.g.id);
        // Who yields: the intruder if the engine placed it, otherwise the group
        // if the engine placed THAT, otherwise nobody and the author is told.
        let unit=unitOf(c.n), obst=B;
        if(!canMove(unit)){
          if(canMove(gMem)){ unit=gMem;
            obst={lo:cLo(c.n), hi:cLo(c.n)+cSz(c.n)}; }
          else {
            // No freedom anywhere: report, name the line that took it away, and
            // stop considering this pair so the loop still terminates.
            const who=pinned(c.n.id)?c.n.id
                     :(c.n.group&&doc.pins[c.n.group]&&doc.pins[c.n.group].fx!==null?c.n.group
                     :(gMem.find(m=>pinned(m.id))||{id:c.g.id}).id);
            const ln=srcLine(pinLine(who));
            gErrs.push('Line '+(ln!==null?ln:srcLine(c.g.line))+': pin puts "'+c.n.id
              +'" inside the band of group "'+c.g.id+'" — a band is the bounding box of the '
              +'group\'s members, so this draws "'+c.n.id+'" as one of them. Move the pin clear '
              +'of the group\'s extent, or say what the drawing says with in='+c.g.id+'.');
            said.add(c.g.id+' '+c.n.id); continue;
          }
        }
        push(unit,obst,new Set(unit.concat(unit===gMem?[]:gMem)));
      }
    }
    left=collect();
    // The invariant is CHECKED, not assumed: anything the pass could not place
    // is named. A figure that reaches this line with a hit is a defect in this
    // pass, and saying so beats drawing the false statement quietly.
    for(const c of left){
      // A LASSO residue is NOT reported here. This pass sees a PROJECTION of
      // the ring, taken before the boundary anchors are seated and before the
      // uniform canvas shifts; the ring the reader sees is the one computed at
      // the final geometry, and that is where its truth is judged (item 69,
      // below the label pass). Reporting twice from two geometries is how a
      // figure gets refused for a ring that was never drawn.
      if(c.t) continue;
      if(said.has(c.g.id+' '+c.n.id)) continue;
      // 0.5: auto-layout keeps a group's members together only
      // WITHIN a rank, so members on different ranks can still enclose a
      // non-member between them (engine-backlog item 32). Until that lands
      // the refusal names the one-line fix that was measured to clear it
      // (24/24 random refusals): hold the members in one rank. It is offered
      // only when the members do span ranks and none is pinned.
      const gm=memOf(c.g.id);
      const rankFix=gm.length>1&&!gm.some(m=>pinned(m.id))&&new Set(gm.map(m=>m.rank)).size>1
        ? ', or hold the group\'s members in one rank: rank '+gm.map(m=>m.id).join(',') : '';
      gErrs.push('Line '+srcLine(c.g.line)+': group "'+c.g.id+'" would enclose non-member "'
        +c.n.id+'" and the layout pass could not separate them; the figure is not drawn rather '
        +'than drawn wrongly. Give "'+c.n.id+'" a pin outside the group, add it with in='
        +c.g.id+rankFix+'.');
    }
  }
  // Pass 3: an unpinned group has no anchor of its own; its display origin
  // (drag anchor / data-gx,gy) is the top-left of its members' FINAL positions,
  // so it reflects any pinned members and matches the group box drawn below.
  for(const g of doc.groups){
    if(gOrigin[g.id]) continue;
    const mem=nodes.filter(n=>n.group===g.id);
    if(mem.length) gOrigin[g.id]={x:Math.min(...mem.map(n=>n.x)),
                                  y:Math.min(...mem.map(n=>n.y))};
  }
  // ── A NODE THAT COVERS ANOTHER COMPLETELY IS A FALSE DRAWING (item 47b) ──
  // The group-band precedent, one construct over. There the rule is: whoever
  // chose the position bears responsibility, and an author pin that forces a
  // drawing to state something the source does not is a GEOMETRY-TIME error,
  // not a lint number. `examples/rpf-check.fd` is the case that asked the
  // question: `pin drop at=(-30,0)` aged against a moving layout until
  // `Drop (RPF fail)` sat entirely ON `Accept and forward` — PIN ROT — and the
  // covered node was not merely crowded but INVISIBLE, which is the line
  // between "ugly is not an error" and "wrong is". PARTIAL overlap stays on
  // the `novlp` axis and is never an error: two boxes that clip each other are
  // ugly and both readable, and drawing tools let them.
  //
  // THE MEASUREMENT NARROWED THE RULE, AND THE NARROWING IS THE FINDING.
  // Over the corpus (59 figures, 231 nodes, 1640 ordered node pairs) full
  // containment occurs 28 times and every one of them is `examples/rainbow.fd`
  // — seven concentric pinned ellipses around a pinned core, the figure whose
  // entire subject is that DOCUMENT ORDER IS PAINT ORDER (`PAINT-ORDER-CONSTRUCT`). So the
  // premise a blanket rule would rest on ("if the cover is intentional the
  // figure cannot state it — there is no z-order construct") is FALSE in this
  // language: line order is that construct, and this corpus ships its
  // reference figure. What distinguishes rainbow from rpf-check is not the
  // geometry, which is identical, but WHO CHOSE IT: rainbow's covered node is
  // pinned by the author on its own line, while rpf-check's was placed by the
  // engine and drifted underneath. So the error fires when the cover is not
  // wholly the author's: at least one of the two boxes is at a coordinate the
  // author never wrote. Both pinned = an author statement in the one paint
  // order the language has, and it is drawn.
  {
    const real=nodes.filter(n=>!n.boundary&&n.w>0&&n.h>0);
    const inside=(a,b)=>a.x>=b.x-0.01&&a.y>=b.y-0.01
                     &&a.x+a.w<=b.x+b.w+0.01&&a.y+a.h<=b.y+b.h+0.01;
    const covered=new Set();
    for(const a of real) for(const b of real){
      if(a===b||!inside(a,b)||covered.has(a.id+' '+b.id)) continue;
      if(pinned(a.id)&&pinned(b.id)) continue;      // both coordinates are the author's
      covered.add(a.id+' '+b.id);
      const who=pinned(b.id)?b.id:(pinned(a.id)?a.id:null);
      const ln=who!==null?srcLine(doc.pins[who].line):srcLine(a.line);
      const other=who===a.id?b.id:a.id;           // the node the author did NOT pin
      gErrs.push('Line '+ln+': '+(who!==null?'pin puts':'the layout puts')+' "'+b.id+'" completely over "'
        +a.id+'" — a node drawn entirely inside another is invisible, so the figure states that "'
        +a.id+'" is not there. '+(who!==null
          ? 'Move the pin off "'+other+'", or pin "'+other+'" too if the cover is deliberate — '
            +'document order is paint order (`PAINT-ORDER-CONSTRUCT`), so two author-placed boxes may overlap however '
            +'the author says.'
          : 'Pin one of them clear of the other.')
        +' Partial overlap is not this error; only a complete cover is.');
    }
  }
  // 0.6: OVERLAP WARNING. Two node boxes whose interiors intersect are
  // reported on the `warns` channel — beside `errs`, never in it: the figure is
  // still drawn, because two author-placed boxes may overlap however the author
  // says (`PAINT-ORDER-CONSTRUCT`, `examples/rainbow.fd`) and the engine does not move a pin. The
  // warning tells the author, or the agent that built the figure without
  // looking at it, that the picture has boxes on top of each other. Any
  // positive-area intersection counts; a box that merely touches does not. A
  // complete cover is already an error above and is not repeated here.
  {
    const real=nodes.filter(n=>!n.boundary&&n.w>0&&n.h>0);
    const inside=(a,b)=>a.x>=b.x-0.01&&a.y>=b.y-0.01
                     &&a.x+a.w<=b.x+b.w+0.01&&a.y+a.h<=b.y+b.h+0.01;
    for(let i=0;i<real.length;i++) for(let j=i+1;j<real.length;j++){
      const a=real[i], b=real[j];
      const ow=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
      const oh=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
      if(ow<=0.01||oh<=0.01) continue;
      if(inside(a,b)||inside(b,a)) continue;
      const who=pinned(b.id)?b.id:(pinned(a.id)?a.id:null);
      const ln=who!==null?srcLine(doc.pins[who].line):srcLine(a.line);
      gWarns.push('Line '+ln+': "'+a.id+'" and "'+b.id+'" overlap by '+Math.round(ow)+' x '+Math.round(oh)
        +' px — their boxes are drawn on top of each other. '+(who!==null
          ? 'Move a pin apart, or leave it if the overlap is deliberate (document order is paint order).'
          : 'Pin one of them clear of the other.'));
    }
  }
  // Boundary adjacency in pinned scenes (presentation-only): auto-layout ranks
  // a degree-1 boundary relative to the free lanes, so in a scene where the
  // real content is pinned to a compact box the boundary can drift to a far
  // rank and blow the canvas out. When a boundary's connected node is pinned
  // (or the scene is substantially pinned), place the boundary just outside
  // that node's border in the flow direction — upstream for `boundary -> node`,
  // downstream for `node -> boundary` — aligned on the node's cross-axis, at a
  // small fixed gap. Explicitly pinned boundaries keep
  // their author-given placement. Strip every `pin` and the AST is unchanged.
  {
    const real=nodes.filter(n=>!n.boundary);
    const pinnedReal=real.filter(n=>pinned(n.id)).length;
    const scenePinned=real.length>0 && pinnedReal>=Math.ceil(real.length/2);
    const BGAP=30;   // border-to-anchor gap (spec range 24–40)
    for(const b of nodes){
      if(!b.boundary||pinned(b.id)) continue;
      // sole incident edge (degree-1); skip self-refs
      let node=null, downstream=true;
      for(const e of doc.edges){
        if(e.a===b.id&&byId[e.b]&&byId[e.b]!==b){ node=byId[e.b]; downstream=false; break; } // boundary -> node
        if(e.b===b.id&&byId[e.a]&&byId[e.a]!==b){ node=byId[e.a]; downstream=true;  break; } // node -> boundary
      }
      if(!node) continue;
      if(!(pinned(node.id)||scenePinned)) continue;   // unpinned scenes keep auto-layout
      // outward side in flow direction: downstream = end of flow, upstream = start
      const fwd=(doc.flow==='right'||doc.flow==='down');
      const outward=downstream===fwd ? 1 : -1;        // +1 = max side, -1 = min side
      if(horiz){
        b.y=node.y+node.h/2-b.h/2;                    // align on node's horizontal axis
        b.x=outward>0 ? node.x+node.w+BGAP : node.x-BGAP-b.w;
      }else{
        b.x=node.x+node.w/2-b.w/2;                    // align on node's vertical axis
        b.y=outward>0 ? node.y+node.h+BGAP : node.y-BGAP-b.h;
      }
    }
  }
  // Boundary labels sit beyond the open end, away from the figure (`EXTERNAL-EDGE-ENDPOINTS`).
  // bDir = outward direction of an anchor: away from its first incident
  // edge's other endpoint (document order; [0,1] = below when unwired).
  const bDir=n=>{
    for(const e of doc.edges){
      const o=e.a===n.id?byId[e.b]:(e.b===n.id?byId[e.a]:null);
      if(!o||o===n) continue;
      return [n.x+n.w/2-(o.x+o.w/2), n.y+n.h/2-(o.y+o.h/2)];
    }
    return [0,1];
  };
  // A left-pointing label (an inbound external under flow right) would
  // stick out past the canvas' left edge: shift the whole scene right so
  // it stays on canvas. The shift is uniform (relative geometry, incl.
  // pins, is preserved — same pattern as the ring-channel y-shift below)
  // and meta.left reports it so drag→pin round-trips stay stable.
  let bShift=0;
  for(const n of nodes){
    if(!n.boundary||!n.label) continue;
    const [bdx,bdy]=bDir(n), cx=n.x+n.w/2;
    const ext=Math.abs(bdx)>=Math.abs(bdy) ? (bdx<0 ? cx-10-textWMax(n.label,TK.fsSmall,false) : 0)
                                           : cx-textWMax(n.label,TK.fsSmall,false)/2;
    bShift=Math.max(bShift,-ext);
  }
  if(bShift){ for(const n of lay) n.x+=bShift;
              for(const k in gOrigin) gOrigin[k].x+=bShift; }
  // back-edge channel plan: slots used to be handed out in paint order, so
  // a far source could take the innermost slot and its long run crossed
  // every other return. Sort channel-bound back-edges so the source NEAREST
  // the channel gets the INNERMOST slot (vertical flow, right channel:
  // larger cx = nearer; horizontal flow, bottom channel: larger cy = nearer;
  // ties: document order). Where the pattern allows it (vertical flow,
  // clear space below the source, clear sky above the target) the loop is
  // drawn as a full concentric ring — drop row, channel, return row and hub
  // entry nested in the same order, entering the hub's top edge on the
  // channel side — so fan-in hubs (N states -> IDLE reset) have no crossings.
  // ── A RECIPROCAL PAIR RUNS ANTIPARALLEL-ADJACENT (item 58) ───────────────
  // `A -> B` and `B -> A` between one node pair are ONE EXCHANGE: request
  // beside reply, and reading it means reading them together. The engine
  // already had the drawing — `apOff` below fans a same-pair straight group
  // onto opposite sides of its own centre line, and the label pass puts each
  // label on the OUTER flank of its own stroke — but it could not reach the
  // common case, because the second direction of any pair CLOSES A CYCLE and
  // is therefore a back edge, which the channel plan takes and routes the
  // long way round the figure. `showcase/arp-resolution` is the case: the ARP
  // reply left Host B, ran down under the whole figure and climbed back into
  // Host A, 236 px of detour to say the thing the request says in 100.
  //
  // So a reciprocal partner is EXEMPTED FROM THE CHANNEL PLAN and drawn
  // straight, which puts both members into `apOff` and gives the pair its
  // two adjacent lines. Note what is NOT touched: `isBack` itself. That set
  // ranks the figure — it is what breaks the cycle so the layers can be
  // computed at all — and a rank DAG with the cycle put back has no layering.
  // This is a ROUTING exemption and nothing else, so it is a second set that
  // the three routing decisions consult and the ranking never sees.
  //
  // THE PAIR MUST BE EXACTLY A PAIR: one edge each way, neither a self-loop,
  // and the forward member drawn straight itself (a multi-rank forward edge
  // rides a waypoint chain, and a chain has no single centre line to fan a
  // partner about). Anything else is a different figure and keeps the routing
  // it had.
  const recip=new Set();
  {
    const dir=new Map();
    for(const e of doc.edges){
      if(!byId[e.a]||!byId[e.b]||e.a===e.b) continue;
      const k=e.a+'\t'+e.b;
      if(!dir.has(k)) dir.set(k,[]); dir.get(k).push(e);
    }
    // A MERGE BUS OUTRANKS A PAIR. `state_a -> idle` is BOTH the return
    // half of a reciprocal pair AND one of four returns that item 46 merges
    // into one trunk, and only one of the two drawings can be on the page.
    // The bus wins, on its own argument: it says something about FOUR edges
    // ("all of these fall back to one place") that the pairwise reading
    // cannot say, and `patterns/state-b` measured 397 ink/edge as four
    // concentric rings against 101 as four straight lines — but the four
    // straight lines are four separate statements where the figure makes
    // one. Taking the pair here would also have silently deleted item 54's
    // acceptance figure.
    const inBus=new Set();
    for(const e of busOut) inBus.add(e);
    for(const m of retBusGroups) for(const e of m) inBus.add(e);
    // EACH LABEL MUST FIT BESIDE ITS OWN LINE. This is not a nicety bolted
    // on: it is the second half of the direction ("labels on outer flanks,
    // each label unambiguously beside its own line"), and a label longer
    // than the line it names cannot satisfy it — it overhangs both ends and
    // lands on whatever is past them. Measured: `statechart/bfd-session`'s
    // `INIT -> DOWN` carries a 200 px two-line label on an 80 px run, and
    // forcing the pair there cost the figure 3 new label collisions, 3
    // coincident lines and a label emitted off the canvas. 1.25 is the
    // allowance — a quarter of the run may overhang, which is what a label
    // centred on a short link needs and what a label that has nothing to do
    // with the link exceeds.
    const RECIP_FIT=1.25;
    const fits=(e,len)=>!e.mid||lblBox(e.mid)<=len*RECIP_FIT;
    for(const [k,fwd] of dir){
      const [a,b]=k.split('\t');
      const rev=dir.get(b+'\t'+a);
      if(!rev||fwd.length!==1||rev.length!==1) continue;
      if(chains.get(fwd[0])||chains.get(rev[0])) continue;
      if(inBus.has(fwd[0])||inBus.has(rev[0])) continue;
      const A=byId[a], B=byId[b];
      const p=borderPoint(A,B.x+B.w/2,B.y+B.h/2), q=borderPoint(B,A.x+A.w/2,A.y+A.h/2);
      const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
      if(!fits(fwd[0],len)||!fits(rev[0],len)) continue;
      recip.add(fwd[0]); recip.add(rev[0]);
    }
  }
  // A back edge the routing treats as straight, for item 58's reason.
  const chBack=e=>isBack.has(e)&&!recip.has(e);
  const chPlan=new Map(); let chTop=0, chShift=0;
  {
    const chList=doc.edges.filter(e=>byId[e.a]&&byId[e.b]&&chBack(e)&&!pinned(e.a)&&!pinned(e.b));
    const near=e=>{ const A=byId[e.a]; return horiz?A.y+A.h/2:A.x+A.w/2; };
    const order=chList.map((e,i)=>({e,i}));
    order.sort((p,q)=>near(q.e)-near(p.e)||p.i-q.i);
    let cum=0;
    order.forEach(({e},ring)=>{
      const A=byId[e.a], B=byId[e.b], sx=A.x+A.w/2;
      const ringOK=!horiz&&A!==B
        &&!nodes.some(n=>n!==A&&!n.boundary&&n.x<sx&&n.x+n.w>sx&&n.y+n.h>A.y+A.h)
        &&!nodes.some(n=>n!==B&&!n.boundary&&n.x<B.x+B.w&&n.x+n.w>B.x&&n.y<B.y);
      chPlan.set(e,{ring,slot:cum,ringOK});
      cum+=(!horiz&&e.mid)?Math.max(22,lblPx(e.mid)+14):22;
    });
    // rings are all-or-nothing per target: a hub whose loops are part ring,
    // part legacy would reintroduce crossings between the two styles
    const byT=Object.create(null);
    order.forEach(({e})=>{ (byT[e.b]=byT[e.b]||[]).push(e); });
    for(const t in byT)
      if(!byT[t].every(e=>chPlan.get(e).ringOK))
        byT[t].forEach(e=>{ chPlan.get(e).ringOK=false; });
    // hub entries fan across the target's top edge, innermost ring nearest
    // the channel, so concentric rings never cross on their way in
    for(const t in byT){
      const g=byT[t].filter(e=>chPlan.get(e).ringOK);
      const B=byId[t], m=g.length;
      g.forEach((e,k)=>{ chPlan.get(e).ex=B.x+B.w*(m-k)/(m+1); });
    }
    // RETURN LANES — the other axis. A back edge got a lane in ONE axis and
    // not the other: each route was handed its own COLUMN out in the channel
    // and then every route into one target came home along that target's
    // CENTRE line, so N returns drew as one line. bfd-session put three of
    // them (452 px, 263 px, 263 px of shared ink) on y=46, and the figure
    // showed one horizontal stroke with three arrowheads stacked on it.
    // The entry now fans across the target's border exactly as a ring hub
    // entry fans across its top, and the ORDER is what keeps the returns from
    // crossing one another: an outer return has to pass every inner column on
    // its way in, so it must arrive BEYOND where those columns stop —
    // innermost ring takes the lane furthest from the channel's turn-in side,
    // outermost the nearest. The fraction is stored, not the coordinate,
    // because the three entry forms need it on different edges of the box
    // (right border, bottom border, detour into the bottom). One back edge
    // into a target still lands on the centre line (m=1 -> 1/2), so every
    // figure without a fan-in is byte-unchanged.
    for(const t in byT){
      const g=byT[t].filter(e=>!chPlan.get(e).ringOK&&e.a!==e.b);
      const m=g.length;
      g.forEach((e,k)=>{ chPlan.get(e).ef=(m-k)/(m+1); });
    }
    // RETURN BUS COLLAPSE (item 46). Every member of an admitted group takes
    // the INNERMOST member's ring, slot, entry point and entry fraction, so the
    // rail, the trunk and the arrival are one line instead of N nested ones.
    // Deterministic: the innermost member is the one the sort above already put
    // closest to the channel (lowest ring; ties by document order). The LAST
    // member in document order draws the arrowhead, the junction dots and the
    // single label; every other member draws its path only. The label rides the
    // SHARED run rather than one member's source stub — a stub label would say
    // the word names that one member, and what the bus asserts is that all of
    // them say it.
    //
    // A group whose members disagree about `ringOK` is not collapsed: the two
    // route forms enter the target on different edges of the box, so a part-ring
    // part-channel bus would be two trunks, not one.
    for(const m of retBusGroups){
      if(!m.every(e=>chPlan.has(e))) continue;
      const P0=chPlan.get(m.reduce((a,b)=>chPlan.get(a).ring<=chPlan.get(b).ring?a:b));
      if(!m.every(e=>chPlan.get(e).ringOK===P0.ringOK)) continue;
      // Two roles, and they are not the same member. The LABEL goes to the
      // member whose own leg into the trunk is LONGEST — the forward bus's rule
      // verbatim, and the reason is the same: the longest leg is the one whose
      // longest segment is the shared rail, so the word lands on ink every
      // member draws instead of on the return row above the figure (where the
      // canvas, which grows right and down only, clips it). The ARROWHEAD and
      // the junction dots go to the LAST member in document order, because the
      // dots can only be drawn once every member's own join point exists.
      const T=byId[m[0].b], tc=horiz?T.y+T.h/2:T.x+T.w/2;
      let lead=m[0], bestD=-1;
      for(const e of m){
        const A2=byId[e.a], d=Math.abs((horiz?A2.y+A2.h/2:A2.x+A2.w/2)-tc);
        if(d>bestD+0.5){ bestD=d; lead=e; }
      }
      const last=m[m.length-1];
      for(const e of m){
        const P=chPlan.get(e);
        P.ring=P0.ring; P.slot=P0.slot; P.ex=P0.ex; P.ef=P0.ef;
        P.bus=e.b; P.busLead=(e===lead); P.busTail=(e===last);
      }
    }
    // ring return rows run above the top rank; shift the whole scene down
    // when they would spill into the title band. The shift is uniform
    // (relative geometry, incl. pins, is preserved) and meta.top reports
    // the shifted origin so the editor's drag->pin round-trip stays stable.
    const rings=order.filter(({e})=>chPlan.get(e).ringOK);
    if(rings.length){
      let occT=Infinity;
      for(const n of nodes) occT=Math.min(occT, n.y-(n.group?26:0));
      const maxRing=Math.max(...rings.map(({e})=>chPlan.get(e).ring));
      chShift=Math.max(0, y0+20+maxRing*12-occT);
      if(chShift){ for(const n of lay) n.y+=chShift;
                   for(const k in gOrigin) gOrigin[k].y+=chShift; }
      chTop=occT+chShift;
    }
  }
  // anti-parallel straight edges (A->B and B->A) used to coincide: offset
  // each member of a same-pair straight group along the pair's CANONICAL
  // normal (endpoints sorted by id), so opposite directions land on
  // opposite sides; endpoints and labels shift together.
  const apOff=new Map();
  {
    const straight=e=>byId[e.a]&&byId[e.b]&&!(chBack(e)&&!pinned(e.a)&&!pinned(e.b))&&!chains.get(e);
    const pk=e=>e.a<e.b?e.a+'\t'+e.b:e.b+'\t'+e.a;
    const pairN=Object.create(null), seen=Object.create(null);
    for(const e of doc.edges) if(straight(e)){ const k=pk(e); pairN[k]=(pairN[k]||0)+1; }
    // The fan keeps PAIR_PITCH unless a narrow node cannot hold it: a node whose
    // side is short (a 36 px box with three lines) would take an outer line
    // round its corner onto the next side. The pitch then narrows, one pixel at
    // a time, down to the old 7, until the fan's ends meet no more sides of a
    // node, and stay no nearer its corners, than they do at 7 (a corner distance
    // of CORNER_CLEAR is enough).
    const CORNER_CLEAR=6, pitchOf=Object.create(null);
    const fanPitch=(P,Q,kk)=>{
      const pa=[P.x+P.w/2,P.y+P.h/2], pb=[Q.x+Q.w/2,Q.y+Q.h/2];
      const d=[pb[0]-pa[0],pb[1]-pa[1]], L=Math.hypot(d[0],d[1])||1;
      const measure=pitch=>{
        const sides=[new Set(),new Set()]; let gap=Infinity;
        for(let i=0;i<kk;i++){
          const off=(i-(kk-1)/2)*pitch, S=[pa[0]-d[1]/L*off, pa[1]+d[0]/L*off];
          [[P,lineHits(P,S,d).filter(t=>t>=0),1],[Q,lineHits(Q,S,d).filter(t=>t<=1),0]].forEach(([n,ts,far],k)=>{
            if(!ts.length) return;
            const tt=far?Math.min(...ts):Math.max(...ts), x=S[0]+tt*d[0], y=S[1]+tt*d[1];
            const g=shapeAxes(n);
            if(g.p!==Infinity) return;                        // diamonds and ellipses: no sides, no corners
            const ux=(x-n.x-n.w/2)/(n.w/2), uy=(y-n.y-n.h/2)/(n.h/2);
            sides[k].add(Math.abs(ux)>=Math.abs(uy)?(ux>0?'r':'l'):(uy>0?'b':'t'));
            for(const cx of [n.x,n.x+n.w]) for(const cy of [n.y,n.y+n.h]) gap=Math.min(gap,Math.hypot(x-cx,y-cy));
          });
        }
        return {sides:sides[0].size+sides[1].size, gap};
      };
      const base=measure(7), needGap=Math.min(CORNER_CLEAR,base.gap);
      for(let p=PAIR_PITCH;p>7;p--){ const m=measure(p); if(m.sides<=base.sides&&m.gap>=needGap-1e-9) return p; }
      return 7;
    };
    for(const e of doc.edges){
      if(!straight(e)) continue;
      const k=pk(e), kk=pairN[k]; if(kk<2) continue;
      const idx=seen[k]||0; seen[k]=idx+1;
      const lo=e.a<e.b?e.a:e.b, hi=e.a<e.b?e.b:e.a;
      const P=byId[lo], Q=byId[hi];
      if(pitchOf[k]===undefined) pitchOf[k]=fanPitch(P,Q,kk);
      const off=(idx-(kk-1)/2)*pitchOf[k];
      const dx=(Q.x+Q.w/2)-(P.x+P.w/2), dy=(Q.y+Q.h/2)-(P.y+P.h/2), L=Math.hypot(dx,dy)||1;
      apOff.set(e,[-dy/L*off, dx/L*off]);
    }
  }
  // ── LONG-EDGE CORRIDOR ROUTER — SIDE BY OCCUPANCY, THEN LANES ────────────
  // Items 41 and 46, and the approach-column half of item 26, for the long
  // edges the side-channel plan above does not reach: multi-rank forward edges,
  // and returns whose endpoints are PINNED (the channel plan takes only the
  // unpinned ones, so a hand-placed statechart's returns were routed by the
  // straight router and had no corridor at all).
  //
  // TWO DEFECTS, ONE MECHANISM.
  //   41 — `patterns/flowchart-b` routes BOTH its long edges down the right of a
  //        single-column spine and they cross, while the left margin is empty
  //        for the figure's whole height. The router never asked which side was
  //        free: the diagonal took the geometric straight line and the channel
  //        defaults to one side, so two long edges on one side of one spine are
  //        guaranteed to meet.
  //   46 — `statechart/dhcp-client` sends `REQUESTING -> INIT` and
  //        `BOUND -> INIT` over the top of the figure at near-identical y. They
  //        read as ONE line with two label stacks.
  // Both are the same missing question — WHICH corridor, at WHAT height — so
  // they are answered by one pass: a long edge is offered an orthogonal
  // corridor route on each margin, at a LANE within that corridor, and the
  // figure keeps whichever costs least.
  //
  // THE COST, and it is item 26's, unchanged:
  //     10000*(crossings + pierces) + 1000*corridor conflicts + 40*bends + ink
  // Crossings and pierces dominate because a line through a box or through
  // another line is a misreading; the CONFLICT term is what this pass adds —
  // two routes running parallel within a lane width over more than 40 px are
  // one line to the reader, which is exactly dhcp-client's defect and is
  // invisible to a crossing count. Ink is charged 1/px so a corridor that buys
  // nothing loses to the straight line. **The incumbent stays in the candidate
  // set and is kept unless STRICTLY beaten**, which is what makes this pass
  // monotone rather than a gamble: a figure whose long edges are already clean
  // is byte-identical after it.
  //
  // THE LANE ORDER IS NOT A CHOICE — it is forced, and the rule is the one the
  // ring plan above already states. Sources are ordered by DISTANCE FROM THE
  // TARGET along the flow axis (ties by document order, so one document has one
  // assignment); the NEAREST source takes lane 0, hard against the figure, and
  // the FARTHEST takes the outermost lane. It has to be that way round: a far
  // source on an inner lane has its long run cut by every nearer source's climb
  // out to an outer lane. For the same reason the ARRIVAL fans across the
  // target's border — an outer lane must land BEYOND where every inner lane
  // stops, or it crosses them all on the way in.
  //
  // A GROUP IS (target, side of approach). Sources on opposite sides of one
  // target are two corridors, not one, and laning them together would send a
  // route the long way round the figure to reach a lane it has no reason to be
  // in.
  //
  // THE LEFT MARGIN EXISTS NOW. The canvas grows right and down only, so a
  // corridor on the low side needs the scene shifted — the uniform-shift
  // pattern `bShift`/`chShift` already use, and the thing the self-loop note
  // below records as missing. Relative geometry (pins included) is preserved
  // and `meta.left`/`meta.top` report the shifted origin, so the editor's
  // drag->pin round-trip stays stable.
  const longPlan=new Map();          // edge -> {side, lane, frac}
  let lShift=0, tShift=0;
  if(nodes.length){
    const CORR_GAP=26, LANE_PITCH=18, PAR_MIN=40;
    // group bands, computed exactly as gBox draws them below
    const gbb=[];
    for(const g of doc.groups){
      const mem=nodes.filter(n=>n.group===g.id); if(!mem.length) continue;
      const x0=Math.min(...mem.map(n=>n.x))-BAND.l, x1=Math.max(...mem.map(n=>n.x+n.w))+BAND.r;
      const yA=Math.min(...mem.map(n=>n.y))-BAND.t, yB=Math.max(...mem.map(n=>n.y+n.h))+BAND.b;
      gbb.push({x:x0,y:yA,w:x1-x0,h:yB-yA});
    }
    const cLo=n=>horiz?n.y:n.x, cHi=n=>horiz?n.y+n.h:n.x+n.w;
    const fC =n=>horiz?n.x+n.w/2:n.y+n.h/2;
    const bLo=Math.min(...nodes.map(cLo), ...gbb.map(b=>horiz?b.y:b.x));
    const bHi=Math.max(...nodes.map(cHi), ...gbb.map(b=>horiz?b.y+b.h:b.x+b.w));
    const corrAt=(side,off)=>side<0?bLo-CORR_GAP-off:bHi+CORR_GAP+off;
    // A LANE IS AS WIDE AS WHAT IT CARRIES. A fixed 18 px pitch put
    // dhcp-client's second return straight through the first one's two-line
    // label, which is the ink-blind spacing item 44 removed from ranks arriving
    // again one axis over. The step between two lanes is therefore the inner
    // lane's own LABEL extent — height when the corridor runs along the flow
    // axis, width when it runs across it — floored at the bare pitch.
    const lblExt=e=>Math.max(LANE_PITCH,
      !e.mid?0:(horiz?String(e.mid).split('\n').length*13+10:lblPx(e.mid)+10));
    // Lanes are allocated from a per-side pool, not per convergence: two
    // components that were decided separately (their INCUMBENTS did not share a
    // corridor) still share the corridor once both are adopted, and dhcp-client
    // drew exactly that — `RENEWING -> INIT` and `REBINDING -> INIT` laid on one
    // line along the bottom, `coinc 2`. The pool remembers every adopted run's
    // span, so a later component takes the next free height over the stretch it
    // actually occupies and nothing else.
    const usedLanes=new Map();
    const allocOff=(side,lo,hi,ext,taken)=>{
      const list=(usedLanes.get(side)||[]).concat(taken||[]);
      let off=0;
      for(let guard=0;guard<64;guard++){
        let clash=null;
        for(const u of list)
          if(Math.min(u.hi,hi)-Math.max(u.lo,lo)>PAR_MIN&&Math.abs(u.off-off)<Math.max(u.ext,ext)
             &&(!clash||u.off>clash.off)) clash=u;
        if(!clash) break;
        off=clash.off+Math.max(clash.ext,ext);
      }
      return off;
    };
    // A CORRIDOR ROUTE IS BUILT ORTHOGONALLY OR NOT OFFERED AT ALL.
    // The first cut handed the four-point L to `routeAround` when it hit
    // something, which is the wrong tool here: Dijkstra over a visibility graph
    // returns the SHORTEST clear polyline, not an orthogonal one, and on
    // `patterns/block-b` it returned a five-bend zigzag that doubled back
    // across the figure (0 -> 9 on the lint, 3 crossings and a `thru`). A
    // corridor's whole claim is "this margin is free"; when it is not free for
    // this edge, the honest answer is to withdraw the candidate, not to bend it
    // until it fits.
    //
    // So a leg out of a node is one of exactly two shapes: straight across to
    // the corridor, or — when something stands in that column — out of the
    // node's FLOW side, along to the nearest clear column, and across. That is
    // the escape the side-channel plan above already uses (`blockedV`/
    // `blockedH`), in the same two forms, and it keeps every corridor route
    // axis-aligned end to end. If neither shape is clear, `build` returns null
    // and the figure keeps its incumbent.
    //
    // Because the planned route is clean of every node and every group band by
    // construction, the draw pass runs NO detour on it: plan and drawing are the
    // same polyline, which is what makes the cost above a prediction rather
    // than a guess.
    const P=(f,c)=>horiz?[f,c]:[c,f];
    const fLoN=n=>horiz?n.x:n.y, fHiN=n=>horiz?n.x+n.w:n.y+n.h;
    const cLoN=n=>horiz?n.y:n.x, cHiN=n=>horiz?n.y+n.h:n.x+n.w;
    const oF=o=>horiz?[o.x,o.x+o.w]:[o.y,o.y+o.h];
    const oC=o=>horiz?[o.y,o.y+o.h]:[o.x,o.x+o.w];
    const blockCol=(f,c0,c1,obs)=>obs.some(o=>{
      const [fa,fb]=oF(o), [ca,cb]=oC(o);
      return f>fa-2&&f<fb+2&&Math.min(c1,cb)>Math.max(c0,ca)+0.5;
    });
    const blockRow=(c,f0,f1,obs)=>obs.some(o=>{
      const [fa,fb]=oF(o), [ca,cb]=oC(o);
      return c>ca-2&&c<cb+2&&Math.min(f1,fb)>Math.max(f0,fa)+0.5;
    });
    // the leg from node N (at flow position f) out to the corridor at cross c,
    // ordered node-first; null when neither shape is clear
    const legTo=(N,f,c,obs)=>{
      const cb=c>cHiN(N)?cHiN(N):cLoN(N);
      if(!blockCol(f,Math.min(cb,c),Math.max(cb,c),obs)) return [P(f,cb),P(f,c)];
      const cc=(cLoN(N)+cHiN(N))/2, gs=[];
      for(const o of obs){ const [fa,fb]=oF(o); gs.push(fa-10,fb+10); }
      gs.sort((a,b)=>Math.abs(a-f)-Math.abs(b-f)||b-a);
      for(const g of gs){
        if(blockCol(g,Math.min(cc,c),Math.max(cc,c),obs)) continue;
        if(blockRow(cc,Math.min(f,g),Math.max(f,g),obs)) continue;
        return [P(g>f?fHiN(N):fLoN(N),cc),P(g,cc),P(g,c)];
      }
      return null;
    };
    const build=(e,q)=>{
      const A=byId[e.a], B=byId[e.b], c=corrAt(q.side,q.off);
      const obs=obsFor(A,B);
      const la=legTo(A,fC(A),c,obs);
      const lb=legTo(B,horiz?B.x+B.w*q.frac:B.y+B.h*q.frac,c,obs);
      if(!la||!lb) return null;
      const fa=la[la.length-1][horiz?0:1], fb=lb[lb.length-1][horiz?0:1];
      if(blockRow(c,Math.min(fa,fb),Math.max(fa,fb),obs)) return null;
      const pts=la.concat(lb.slice().reverse());
      // drop a zero-length hop where the two legs meet on one column
      for(let i=1;i<pts.length;i++)
        if(Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])<0.5){ pts.splice(i,1); i--; }
      return pts;
    };
    // TWO OBSTACLE SETS, AND THE DIFFERENCE IS DELIBERATE.
    // `obsFor` — nodes AND foreign group bands — is what a corridor candidate
    // must be CLEAR OF to be offered at all: a corridor drawn through a band it
    // neither starts nor ends inside asserts a membership the document does not.
    // `nodeObs` — nodes only — is what the pierce TERM charges, because that is
    // what the drawing is measured on (`thru` counts node rectangles). Charging
    // the incumbent for a band crossing instead made `patterns/block-b`'s `ptr`
    // edge look two pierces worse than it is measured to be, and the corridor
    // won a comparison the figure then paid for in crossings it did not have
    // (0 -> 9). An edge crossing a foreign band is a real defect and it is
    // backlog items 6 and 19; it is not this pass's to trade measured axes for.
    const obsFor=(A,B)=>{
      const o=nodeObs(A,B);
      const inb=(b,q)=>q[0]>b.x&&q[0]<b.x+b.w&&q[1]>b.y&&q[1]<b.y+b.h;
      const pa=[A.x+A.w/2,A.y+A.h/2], pb=[B.x+B.w/2,B.y+B.h/2];
      for(const b of gbb) if(!inb(b,pa)&&!inb(b,pb)) o.push(b);
      return o;
    };
    const nodeObs=(A,B)=>nodes.filter(n=>n!==A&&n!==B&&!n.boundary)
      .map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}));
    // occupancy the channel plan will use, recomputed from the same inputs so
    // the two cannot drift; the shift below moves both together.
    let occRg=0, occBg=0;
    for(const n of nodes){ occRg=Math.max(occRg,n.x+n.w); occBg=Math.max(occBg,n.y+n.h); }
    for(const b of gbb){ occRg=Math.max(occRg,b.x+b.w); occBg=Math.max(occBg,b.y+b.h); }
    if(!horiz) chains.forEach((chain,e)=>{ if(!e.mid) return;
      const v=chain[1+Math.floor((chain.length-3)/2)];
      occRg=Math.max(occRg, v.x+v.w/2+9+lblPx(e.mid)); });
    // A channel route reconstructed as the draw pass will build it — the plain
    // form of each of the three shapes. The blocked-detour variants are not
    // reconstructed: they differ only in a short escape leg near an endpoint,
    // and this is a comparison of corridors, not of stubs.
    const chGuess=e=>{
      const A=byId[e.a], B=byId[e.b], P=chPlan.get(e);
      if(A===B) return null;
      const su=P.su||0;
      if(horiz){
        const chY=occBg+28+P.slot, sx=A.x+A.w/2+su;
        return [[sx,outSide(A,'b',sx)],[sx,chY],[B.x+B.w*P.ef,chY],[B.x+B.w*P.ef,outSide(B,'b',B.x+B.w*P.ef)]];
      }
      if(P.ringOK){
        const sx=A.x+A.w/2+su, gy=occBg+14+P.ring*12, chX=occRg+28+P.slot, topY=chTop-14-P.ring*12;
        return [[sx,outSide(A,'b',sx)],[sx,gy],[chX,gy],[chX,topY],[P.ex,topY],[P.ex,outSide(B,'t',P.ex)]];
      }
      const chX=occRg+28+P.slot, sy=A.y+A.h/2+su;
      return [[outSide(A,'r',sy),sy],[chX,sy],[chX,B.y+B.h*P.ef],[outSide(B,'r',B.y+B.h*P.ef),B.y+B.h*P.ef]];
    };
    const guess=e=>{
      const A=byId[e.a], B=byId[e.b];
      if(!A||!B||A===B) return null;
      if(longPlan.has(e)) return longPlan.get(e).pts;
      if(chPlan.has(e)) return chGuess(e);
      const ch=chains.get(e), pp=[];
      if(ch) for(const v of ch.slice(1,-1)) pp.push([v.x+v.w/2,v.y+v.h/2]);
      const f=pp.length?pp[0]:[B.x+B.w/2,B.y+B.h/2];
      const l=pp.length?pp[pp.length-1]:[A.x+A.w/2,A.y+A.h/2];
      const st=[borderPoint(A,f[0],f[1]),...pp,borderPoint(B,l[0],l[1])];
      // THE INCUMBENT MUST BE GUESSED AS IT WILL BE DRAWN, DETOURS INCLUDED.
      // Guessing the undetoured line charged the incumbent for pierces the
      // drawing never contains, and the corridor then won a comparison it had
      // not earned: `patterns/block-b`'s `ptr` edge scored the incumbent at two
      // pierces (a chain run measured straight through `Unit B`, which the
      // chain branch detours around) and took a top corridor that cost the
      // figure 3 crossings and a `thru` — 0 -> 9. Every guess now runs the same
      // routeAround pass the draw branches run.
      const obs=obsFor(A,B);
      if(st.length>2){
        for(let i=0;i+1<st.length;i++){
          const d=routeAround(st[i],st[i+1],obs);
          if(!d) continue;
          const ins=d.slice(1,-1); st.splice(i+1,0,...ins); i+=ins.length;
        }
        return st;
      }
      const rr=routeAround(st[0],st[1],obs);
      if(!rr) return st;
      rr[0]=borderPoint(A,rr[1][0],rr[1][1]);
      rr[rr.length-1]=borderPoint(B,rr[rr.length-2][0],rr[rr.length-2][1]);
      return rr;
    };
    const xseg=(a,b,c,d)=>{
      const rx=b[0]-a[0], ry=b[1]-a[1], sx=d[0]-c[0], sy=d[1]-c[1];
      const den=rx*sy-ry*sx; if(Math.abs(den)<1e-9) return false;
      const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/den, u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/den;
      return t>1e-6&&t<1-1e-6&&u>1e-6&&u<1-1e-6;
    };
    const crossN=(r,o)=>{ let n=0;
      for(let i=0;i+1<r.length;i++) for(let j=0;j+1<o.length;j++)
        if(xseg(r[i],r[i+1],o[j],o[j+1])) n++;
      return n; };
    const pierceN=(r,A,B)=>{ const obs=nodeObs(A,B); let n=0;
      for(let i=0;i+1<r.length;i++) if(segHitsObs(r[i],r[i+1],obs)) n++;
      return n; };
    const runsOf=r=>{ const out=[];
      for(let i=0;i+1<r.length;i++){
        const p=r[i], q=r[i+1], dx=q[0]-p[0], dy=q[1]-p[1];
        if(Math.abs(dx)<0.5&&Math.abs(dy)>=PAR_MIN) out.push({v:1,c:p[0],lo:Math.min(p[1],q[1]),hi:Math.max(p[1],q[1])});
        else if(Math.abs(dy)<0.5&&Math.abs(dx)>=PAR_MIN) out.push({v:0,c:p[1],lo:Math.min(p[0],q[0]),hi:Math.max(p[0],q[0])});
      }
      return out; };
    const conflictN=(r,o)=>{ let n=0;
      for(const a of runsOf(r)) for(const b of runsOf(o))
        if(a.v===b.v&&Math.abs(a.c-b.c)<LANE_PITCH-1&&Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>PAR_MIN) n++;
      return n; };
    const inkOf=r=>{ let s=0;
      for(let i=0;i+1<r.length;i++){
        const dx=r[i+1][0]-r[i][0], dy=r[i+1][1]-r[i][1], L=Math.hypot(dx,dy);
        s+=(Math.abs(dx)<0.5||Math.abs(dy)<0.5)?L:L*1.7;
      }
      return s; };
    const costOf=(r,e,peers)=>{
      if(!r) return Infinity;
      const A=byId[e.a], B=byId[e.b];
      let cr=0, cf=0;
      // Two edges of ONE node pair are never a conflict: the guessed routes
      // are centre lines, and the pair's fan-out offset (applied at drawing)
      // is what separates them. Counting them sent a straight anti-parallel
      // pair between two aligned nodes to a margin corridor (hub report,
      // 2026-12-14: `pair-in-line-3`), while a 2 px misalignment kept it
      // straight.
      for(const q of peers){ if(q.e===e||!q.r) continue; cr+=crossN(r,q.r);
        if(!((q.e.a===e.a&&q.e.b===e.b)||(q.e.a===e.b&&q.e.b===e.a))) cf+=conflictN(r,q.r); }
      return 10000*(cr+pierceN(r,A,B))+1000*cf+40*Math.max(0,r.length-2)+inkOf(r);
    };
    const inBus=new Set();
    for(const e of busOut) inBus.add(e);
    for(const m of retBusGroups) for(const e of m) inBus.add(e);
    const longE=doc.edges.filter(e=>{
      const A=byId[e.a], B=byId[e.b];
      return A&&B&&e.a!==e.b&&!inBus.has(e)&&!chPlan.has(e)
        &&(isBack.has(e)||Math.abs(B.rank-A.rank)>1);
    });
    const grp=new Map();
    for(const e of longE){
      const A=byId[e.a], B=byId[e.b];
      const k=e.b+'|'+(fC(A)>=fC(B)?'+':'-');
      if(!grp.has(k)) grp.set(k,[]); grp.get(k).push(e);
    }
    // THE UNIT OF DECISION IS THE CONFLICT COMPONENT, not the whole convergence.
    // Measured on dhcp-client: laning ALL FIVE returns to INIT costs 8 crossings
    // and 9 conflicts against the incumbent's 3 and 2 — the five sources sit in
    // three different rows, so four of them have to climb PAST the figure to
    // reach one corridor and cross everything on the way. What is actually
    // defective there is the PAIR whose runs already share a corridor
    // (`REQUESTING -> INIT` and `BOUND -> INIT`, one line to the reader). So a
    // group is split into connected components under "your incumbent route runs
    // parallel to mine inside one lane width", and each component is decided on
    // its own. A component of one is still decided — that is item 41's
    // single-edge side choice, and flowchart-b is a component of one.
    const comps=[];
    for(const [,mem] of grp){
      const inc0=new Map(); for(const e of mem) inc0.set(e,guess(e));
      const par=mem.map((_,i)=>i);
      const find=i=>par[i]===i?i:(par[i]=find(par[i]));
      for(let i=0;i<mem.length;i++) for(let j=i+1;j<mem.length;j++)
        if(conflictN(inc0.get(mem[i]),inc0.get(mem[j]))) par[find(j)]=find(i);
      const byRoot=new Map();
      mem.forEach((e,i)=>{ const r=find(i); if(!byRoot.has(r)) byRoot.set(r,[]); byRoot.get(r).push(e); });
      for(const [,c] of byRoot) comps.push(c);
    }
    for(const mem of comps){
      const T=byId[mem[0].b], tf=fC(T);
      const ord=mem.map((e,i)=>({e,i}))
        .sort((p,q)=>Math.abs(fC(byId[p.e.a])-tf)-Math.abs(fC(byId[q.e.a])-tf)||p.i-q.i)
        .map(o=>o.e);
      const nM=ord.length, up=fC(byId[ord[0].a])>=tf;
      // arrival fractions: lane 0 lands nearest the sources, the outermost
      // lane beyond every inner lane's turn-in
      const fracs=ord.map((e,k)=>nM===1?0.5:(up?(nM-k)/(nM+1):(k+1)/(nM+1)));
      const peerE=doc.edges.filter(x=>byId[x.a]&&byId[x.b]&&x.a!==x.b&&mem.indexOf(x)<0);
      const peers=peerE.map(x=>({e:x,r:guess(x)}));
      const inc=ord.map(e=>({e,r:guess(e)}));
      const base=inc.reduce((s,q)=>s+costOf(q.r,q.e,peers.concat(inc)),0);
      let best=null, bestC=base, bestSide=0;
      for(const side of [-1,1]){
        const taken=[], cand=[];
        for(let k=0;k<ord.length;k++){
          const e=ord[k], A=byId[e.a], B=byId[e.b], frac=fracs[k];
          const a=fC(A), b=horiz?B.x+B.w*frac:B.y+B.h*frac;
          const lo=Math.min(a,b), hi=Math.max(a,b), ext=lblExt(e);
          const off=allocOff(side,lo,hi,ext,taken);
          taken.push({off,lo,hi,ext});
          const q={side,off,frac};
          cand.push({e,q,r:build(e,q),u:{off,lo,hi,ext}});
        }
        if(cand.some(z=>!z.r)) continue;    // a corridor that is not free here
        const c=cand.reduce((s,z)=>s+costOf(z.r,z.e,peers.concat(cand)),0);
        if(c<bestC-1e-6){ bestC=c; best=cand; bestSide=side; }
      }
      if(best){
        if(!usedLanes.has(bestSide)) usedLanes.set(bestSide,[]);
        for(const z of best){ z.q.pts=z.r; longPlan.set(z.e,z.q); usedLanes.get(bestSide).push(z.u); }
      }
    }
    // ── CORRIDOR ENDS ON ONE SIDE TAKE SLOTS ──────
    // The plan above spreads the arrivals of ONE component (`fracs`), and a
    // component is decided alone. Two components that end on the same side of
    // the same node therefore both took its middle: two returns of different
    // colours ended in one arrowhead, and two tails left a box as one line
    // that forked in the margin. The reader could not count the lines.
    //
    // So, once every component is adopted: the corridor ends on one side of one
    // node are looked at together, and when two of them are closer than
    // END_NEAR they ALL take the corridor slots (computed here, there is no
    // shared function yet) — k points at PORT_PITCH_ORTHO centred on the side's
    // cardinal point, inside `sideSpan`, each put on the drawn outline by
    // `attach`.
    //
    // The order is the one that crosses nothing. A leg runs from the node out
    // to its lane and the lane runs on along the side, one way or the other
    // (`dir`). Among the legs whose lane runs toward the low end, the nearer
    // lane takes the lower slot (the farther lane's leg then passes beyond the
    // nearer lane's turn); toward the high end it is the reverse; and every
    // low-running leg sits below every high-running one.
    //
    // What it does not do, each measured or reasoned:
    //   · it never makes a side tighter. A side whose closest pair would not
    //     gain is left alone (a rounded box 60 px high already carried four
    //     arrivals 12 px apart; slots inside its span would have been 7 px);
    //   · it moves a leg only where the plan's own tests still hold for it
    //     (`blockCol`, `blockRow`), and a group in which one leg fails is left
    //     whole, as drawn before;
    //   · an escape leg (out of the node's flow side) is not handled: two of
    //     them share their first run as well as their end, and that needs a
    //     second coordinate. Counted, not fixed;
    //   · it moves corridor ends only, and it is not allowed to pay for the
    //     move with another line: every other edge is taken as `guess` draws
    //     it, and a group is left whole when its moved routes would cross
    //     more of those lines than before, or when a moved end would sit
    //     nearer than END_NEAR to another line's end on that side and nearer
    //     than it sat before (second reader, 2026-12-19: without this test
    //     2 of 464 changed generated figures gained a crossing and 4 put an
    //     end beside a straight line's). A straight line that ends on the
    //     same side is the straight-line geometry's to move, with these ends as fixed ones.
    // The routes this pass moves were scored where the plan put them; the move
    // is a lateral shift of one leg, tested as above, and is not scored again.
    { const PORT_PITCH_ORTHO=14, END_NEAR=10, LEG_ROOM=6;
      const fl=p=>horiz?p[0]:p[1], cr=p=>horiz?p[1]:p[0];
      const sides=new Map();
      for(const [e,q] of longPlan){ const r=q.pts; if(!r||r.length<3) continue;
        for(const w of [0,1]){
          const i0=w?r.length-1:0, i1=w?r.length-2:1, i2=w?r.length-3:2;
          const p0=r[i0], p1=r[i1], p2=r[i2], N=byId[w?e.b:e.a];
          if(Math.abs(fl(p1)-fl(p0))>0.5) continue;            // an escape leg
          const side=horiz?(cr(p1)>cr(p0)?'b':'t'):(cr(p1)>cr(p0)?'r':'l');
          const k=N.id+' '+side;
          if(!sides.has(k)) sides.set(k,{N,side,ends:[]});
          sides.get(k).ends.push({e,q,i0,i1,i2,u:fl(p0),far:Math.abs(cr(p1)-cr(p0)),
            dir:Math.sign(fl(p2)-fl(p1)),
            ok:Math.abs(cr(p2)-cr(p1))<0.5&&Math.abs(fl(p2)-fl(p1))>0.5});
        } }
      const before=new Map();
      let others=null;                 // every edge as `guess` draws it, built once
      const sideAt=(N,p)=>{ const dx=(p[0]-(N.x+N.w/2))/(N.w/2||1), dy=(p[1]-(N.y+N.h/2))/(N.h/2||1);
        return Math.abs(dx)>=Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'b':'t'); };
      for(const [,g] of sides){ const E=g.ends, k=E.length; if(k<2) continue;
        const su=E.map(x=>x.u).sort((a,b)=>a-b);
        let gmin=Infinity; for(let i=1;i<k;i++) gmin=Math.min(gmin,su[i]-su[i-1]);
        if(gmin>=END_NEAR-1e-6||E.some(x=>!x.ok)) continue;
        const [lo,hi]=sideSpan(g.N,g.side);
        const c=(g.side==='l'||g.side==='r')?g.N.y+g.N.h/2:g.N.x+g.N.w/2;
        const pitch=Math.min(PORT_PITCH_ORTHO,(hi-lo)/(k-1));
        if(pitch<LEG_ROOM||pitch<=gmin+0.5) continue;          // no room, or no gain
        const ord=E.filter(x=>x.dir<0).sort((a,b)=>a.far-b.far)
          .concat(E.filter(x=>x.dir>0).sort((a,b)=>b.far-a.far));
        const moves=[]; let fail=false;
        ord.forEach((x,i)=>{ const u=c+(i-(k-1)/2)*pitch, r=x.q.pts;
          const p0=r[x.i0], p1=r[x.i1], p2=r[x.i2], obs=obsFor(byId[x.e.a],byId[x.e.b]);
          if(Math.sign(fl(p2)-u)!==x.dir) fail=true;
          if(blockCol(u,Math.min(cr(p0),cr(p1)),Math.max(cr(p0),cr(p1)),obs)) fail=true;
          if(blockRow(cr(p1),Math.min(u,fl(p2)),Math.max(u,fl(p2)),obs)) fail=true;
          moves.push({x,u}); });
        if(fail) continue;
        // the other lines: crossings must not rise, and no end may be crowded
        if(!others) others=doc.edges.map(x=>({x,r:byId[x.a]&&byId[x.b]&&x.a!==x.b?guess(x):null})).filter(o=>o.r);
        const mine=new Set(E.map(x=>x.e)), peers=others.filter(o=>!mine.has(o.x));
        const vert=g.side==='l'||g.side==='r', near=[];
        for(const o of peers) for(const w of [0,1]){
          if((w?o.x.b:o.x.a)!==g.N.id) continue;
          const pe=w?o.r[o.r.length-1]:o.r[0];
          if(sideAt(g.N,pe)===g.side) near.push(vert?pe[1]:pe[0]);
        }
        const gapTo=us=>{ let m=Infinity; for(const u of us) for(const v of near) m=Math.min(m,Math.abs(u-v)); return m; };
        const moved=new Map();
        for(const {x,u} of moves){ const r=(moved.get(x.q)||x.q.pts).map(z=>z.slice());
          r[x.i0]=attach(g.N,g.side,u); r[x.i1]=P(u,cr(r[x.i1])); moved.set(x.q,r); }
        const routesOld=[...moved.keys()].map(q=>q.pts), routesNew=[...moved.values()];
        const crossAll=rs=>{ let n=0;
          for(const r of rs) for(const o of peers) n+=crossN(r,o.r);
          for(let i=0;i<rs.length;i++) for(let j=i+1;j<rs.length;j++) n+=crossN(rs[i],rs[j]);
          return n; };
        if(crossAll(routesNew)>crossAll(routesOld)) continue;
        const gNew=gapTo(moves.map(m=>m.u)), gOld=gapTo(E.map(x=>x.u));
        if(gNew<END_NEAR-1e-6&&gNew<gOld-1e-6) continue;
        for(const [q,r] of moved){
          if(!before.has(q)) before.set(q,q.pts.map(z=>z.slice()));
          q.pts.length=0; for(const z of r) q.pts.push(z); }
      }
      // an edge moved at both ends: no segment may have turned round
      for(const [q,o] of before){ const r=q.pts; let bad=false;
        for(let i=0;i+1<r.length;i++)
          if(Math.sign(Math.round(r[i+1][0]-r[i][0]))!==Math.sign(Math.round(o[i+1][0]-o[i][0]))
           ||Math.sign(Math.round(r[i+1][1]-r[i][1]))!==Math.sign(Math.round(o[i+1][1]-o[i][1]))) bad=true;
        if(bad) q.pts=o; }
    }
    // ── CHANNEL ENDS ON ONE SIDE TAKE SLOTS ──────
    // The channel plan hands every return its own lane out in the margin, and
    // each lane has its own turn, but the two ends of a route were left on the
    // side's middle: two returns that leave one box (or a return that leaves
    // the box another return enters) started at one point and ran together
    // for the length of the stub before they forked. The reader could not tell
    // which of the two lines was which.
    //
    // So, once the corridor routes are adopted: the ends of plain channel
    // routes on one side of one node are looked at together, and when two are
    // closer than END_NEAR they ALL take slots (k points PORT_PITCH_ORTHO apart,
    // centred on the side's cardinal point, inside `sideSpan`). A tail moves by
    // `su` from the cardinal point; a head by its entry fraction `ef`.
    //
    // The order is not a choice made by rule but by count: the arrangements of
    // at most four ends are tried and the one whose routes cross fewest lines
    // wins, ties to the least total move. What it does not do, each reasoned:
    //   · it never makes a side tighter (a pitch no wider than the closest
    //     pair now is left alone);
    //   · it moves only plain routes: a return drawn with an escape leg (a
    //     sibling stands in its way), a ring's entry (already fanned), a
    //     return-bus member and any end of a node that carries a self-loop are
    //     left where the plan put them, and a group with one such end is left
    //     whole;
    //   · it is not allowed to pay with another line, as the corridor rule: the
    //     other edges are taken as `guess` draws them, a group is left whole
    //     when its routes would cross more lines than before, or when a moved
    //     end would sit nearer than END_NEAR to another line's end on that side
    //     and nearer than it sat before;
    //   · a pitch of 14 px leaves no room for a label between two lines, so an
    //     end that carries a text (the route's label rides its first stretch)
    //     takes an outer slot only, and a group that cannot place them so is
    //     left whole.
    { const PORT_PITCH_ORTHO=14, END_NEAR=10, LEG_ROOM=6, MAXK=4;
      const selfN=new Set(); for(const x of doc.edges) if(x.a===x.b) selfN.add(x.a);
      let minX=Infinity; for(const n of nodes) if(!n.boundary) minX=Math.min(minX,n.x); for(const b of gbb) minX=Math.min(minX,b.x);
      const blockedV=(y1,y2,xx,skip)=>nodes.some(n=>n!==skip&&!n.boundary&&n.x<xx&&n.x+n.w>xx&&n.y+n.h>y1&&n.y<y2);
      const blockedH=(x1,x2,yy,skip)=>nodes.some(n=>n!==skip&&!n.boundary&&n.y<yy&&n.y+n.h>yy&&n.x+n.w>x1&&n.x<x2);
      const sideAt=(N,p)=>{ const dx=(p[0]-(N.x+N.w/2))/(N.w/2||1), dy=(p[1]-(N.y+N.h/2))/(N.h/2||1);
        return Math.abs(dx)>=Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'b':'t'); };
      const sides=new Map();
      const put=(N,side,x)=>{ x.lab=x.tail?!!(x.e.mid||x.e.tail):!!x.e.head; x.lw=Math.max(0,...[x.e.mid,x.tail?x.e.tail:x.e.head].filter(Boolean).map(lblBox)); const k=N.id+' '+side; if(!sides.has(k)) sides.set(k,{N,side,ends:[]}); sides.get(k).ends.push(x); };
      for(const [e,P] of chPlan){
        const A=byId[e.a], B=byId[e.b];
        if(A===B||P.bus) continue;
        const sA=selfN.has(A.id), sB=selfN.has(B.id);
        if(horiz){
          const chY=occBg+28+P.slot;
          put(A,'b',{e,P,tail:true,u:A.x+A.w/2+(P.su||0),c:A.x+A.w/2,
            ok:u=>!sA&&!blockedV(A.y+A.h,chY,u,A)});
          put(B,'b',{e,P,tail:false,u:B.x+B.w*P.ef,c:B.x+B.w/2,
            ok:u=>!sB&&!blockedV(B.y+B.h,chY,u,B)});
        } else if(P.ringOK){
          put(A,'b',{e,P,tail:true,u:A.x+A.w/2+(P.su||0),c:A.x+A.w/2,
            ok:u=>!sA&&!nodes.some(n=>n!==A&&!n.boundary&&n.x<u&&n.x+n.w>u&&n.y+n.h>A.y+A.h)});
        } else {
          const chX=occRg+28+P.slot;
          put(A,'r',{e,P,tail:true,u:A.y+A.h/2+(P.su||0),c:A.y+A.h/2,
            ok:u=>!sA&&!blockedH(A.x+A.w,chX,u,A)});
          put(B,'r',{e,P,tail:false,u:B.y+B.h*P.ef,c:B.y+B.h/2,
            ok:u=>!sB&&!blockedH(B.x+B.w,chX,u,B)});
        }
      }
      let others=null;

      for(const [,g] of sides){ const E=g.ends, k=E.length; if(k<2||k>MAXK) continue;
        const su=E.map(x=>x.u).sort((a,b)=>a-b);
        let gmin=Infinity; for(let i=1;i<k;i++) gmin=Math.min(gmin,su[i]-su[i-1]);
        if(gmin>=END_NEAR-1e-6) continue;
        const vert=g.side==='l'||g.side==='r';
        const lo0=vert?g.N.y:g.N.x, L=vert?g.N.h:g.N.w;
        const [lo,hi]=sideSpan(g.N,g.side);
        const c=lo0+L/2;
        const pitch=Math.min(PORT_PITCH_ORTHO,(hi-lo)/(k-1));
        if(pitch<LEG_ROOM||pitch<gmin+2) continue;                    // no room, or no gain worth a move
        const us=E.map((x,i)=>c+(i-(k-1)/2)*pitch);
        if(E.some(x=>!x.ok(x.u))||E.some(x=>us.some(u=>!x.ok(u)))) continue;
        if(!others) others=doc.edges.map(x=>({x,r:byId[x.a]&&byId[x.b]&&x.a!==x.b?guess(x):null})).filter(o=>o.r);
        const mine=new Set(E.map(x=>x.e)), peers=others.filter(o=>!mine.has(o.x));
        const near=[];
        for(const o of peers) for(const w of [0,1]){
          if((w?o.x.b:o.x.a)!==g.N.id) continue;
          const pe=w?o.r[o.r.length-1]:o.r[0];
          if(sideAt(g.N,pe)===g.side) near.push(vert?pe[1]:pe[0]);
        }
        const gapTo=uu=>{ let m=Infinity; for(const u of uu) for(const v of near) m=Math.min(m,Math.abs(u-v)); return m; };
        const apply=(x,u)=>{ if(x.tail) x.P.su=u-x.c; else x.P.ef=(u-lo0)/L; };
        const cur=E.map(x=>({tail:x.tail,su:x.P.su,ef:x.P.ef}));
        const restore=()=>E.forEach((x,i)=>{ x.P.su=cur[i].su; x.P.ef=cur[i].ef; });
        const crossAll=()=>{ const rs=[...mine].map(chGuess); let n=0;
          for(const r of rs) for(const o of peers) n+=crossN(r,o.r);
          for(let i=0;i<rs.length;i++) for(let j=i+1;j<rs.length;j++) n+=crossN(rs[i],rs[j]);
          return n; };
        const nOld=crossAll();
        // every arrangement of the k ends over the k slots
        const idx=E.map((_,i)=>i); let best=null;
        const perms=a=>a.length<2?[a]:a.flatMap((v,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[v,...p]));
        for(const pm of perms(idx)){
          if(pm.some((ei,si)=>si>0&&si<k-1&&E[ei].lab)) continue;      // a label needs open space beside its line
          // ...and on the low side of a vertical stub that space is bounded by the scene's left edge
          if(!vert&&pm.some((ei,si)=>si===0&&E[ei].lab&&us[0]-(E[ei].lw+8)<minX+2)) continue;
          pm.forEach((ei,si)=>apply(E[ei],us[si]));
          const n=crossAll(), mv=pm.reduce((s,ei,si)=>s+Math.abs(us[si]-E[ei].u),0);
          if(!best||n<best.n-1e-9||(n===best.n&&mv<best.mv-1e-9)) best={n,mv,pm};
        }
        restore();
        if(!best||best.n>nOld) continue;
        const gNew=gapTo(us), gOld=gapTo(E.map(x=>x.u));
        if(gNew<END_NEAR-1e-6&&gNew<gOld-1e-6) continue;
        best.pm.forEach((ei,si)=>apply(E[ei],us[si]));
      }
    }
    // the low-side margin the adopted corridors need, taken as a uniform shift
    let minC=Infinity;
    for(const [,q] of longPlan) if(q.side<0) minC=Math.min(minC,corrAt(q.side,q.off));
    if(minC!==Infinity){
      if(horiz) tShift=Math.max(0,(y0+26)-minC);
      else      lShift=Math.max(0,6-minC);
    }
    if(extra&&extra.x!==undefined){ lShift+=extra.x; tShift+=extra.y; }
    if(lShift||tShift){
      for(const n of lay){ n.x+=lShift; n.y+=tShift; }
      for(const k in gOrigin){ gOrigin[k].x+=lShift; gOrigin[k].y+=tShift; }
      for(const [,q] of longPlan) q.pts=q.pts.map(z=>[z[0]+lShift,z[1]+tShift]);
      chTop+=tShift;
    }
  }
  // THE SOURCE STUB a long edge's label rides: the first stretch of the route as
  // it LEAVES the source, capped so the box lands beside the box the line comes
  // out of rather than halfway down the corridor. The cap scales with the LABEL
  // (a stub shorter than the label puts the box back on top of the source
  // whatever parameter is chosen), and it is shared by the channel routes and
  // the corridor routes because both have the same problem: a long run whose
  // far end is nowhere near either endpoint.
  const srcStubOf=(pp,wpx)=>{
    const a=pp[0], b=pp[1], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const k=Math.min(1,Math.max(64,wpx+24)/L);
    return [a,[a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k]];
  };
  // THE DRAWN ROUTE IS THE PLANNED ROUTE, to the pixel. An earlier cut rebuilt
  // the polyline at draw time from the final coordinates, and the rebuild was a
  // SIMPLER builder than the planner's — it had no escape leg — so a corridor
  // whose arrival the planner had routed around a node was redrawn straight
  // through it (`dhcp-client` gained a `thru` that way). The plan carries its
  // own points, translated once with the scene shift, and nothing recomputes
  // them: whatever the cost function scored is exactly what the reader sees.
  const longRoute=e=>{ const q=longPlan.get(e); return q?q.pts.map(z=>z.slice()):null; };
  // THE SCENE'S EXTENT COMES FROM THE REGISTRY. The 32 scattered
  // `W=max(W,...)` statements that grew this pair as marks were drawn are gone; the pair
  // is set once, at the return, from occ.extent(). The literal declaration stays:
  // tools/boundary-check.js finds renderScene by it.
  let W=0,Hh=0;
  // groups
  // The strip above a group's members holds one line, so a line break in its name is
  // a space. The NAME box as the engine measures it — the one formula, shared by the
  // routing obstacle list (`nameObs`) and the registry (`groupName`).
  const groupNameBox=(g,B)=>({x:B.x0+10, y:B.yA+16-TK.fsCaption*0.85, w:textW(oneLine(g.label),TK.fsCaption,false), h:TK.fsCaption*1.1});
  const gsvg=[]; const gBox=Object.create(null);
  for(const g of doc.groups){
    const mem=nodes.filter(n=>n.group===g.id);
    if(!mem.length) continue;
    const o=gOrigin[g.id];
    const x0=Math.min(...mem.map(n=>n.x))-BAND.l, x1=Math.max(...mem.map(n=>n.x+n.w))+BAND.r;
    const yA=Math.min(...mem.map(n=>n.y))-BAND.t, yB=Math.max(...mem.map(n=>n.y+n.h))+BAND.b;
    gBox[g.id]={x0,x1,yA,yB};
    const gdash=g.style==='dashed'?' stroke-dasharray="'+TK.dashDashed+'"':(g.style==='dotted'?' stroke-dasharray="'+TK.dashDotted+'"':'');
    gsvg.push('<g data-group="'+g.id+'" data-gx="'+o.x+'" data-gy="'+o.y+'" style="cursor:move">'
      +'<rect x="'+x0+'" y="'+yA+'" width="'+(x1-x0)+'" height="'+(yB-yA)+'" rx="'+TK.rGroup+'" fill="'+(g.fill||TK.groupFill)+'" stroke="'+(g.stroke||TK.groupStroke)+'"'+gdash+weightAttr(g.weight,TK.swGroup)+'/>'
      +'<text x="'+(x0+10)+'" y="'+(yA+16)+'" font-size="'+TK.fsCaption+'" fill="'+titleInk(g.fill||TK.groupFill)+'">'+esc(oneLine(g.label))+'</text></g>');
    occ.add('group',Object.assign({id:g.id},occStroked(x0,yA,x1-x0,yB-yA,weightW(g.weight,TK.swGroup))),null);
    if(g.label) occ.add('groupName',Object.assign({id:g.id},groupNameBox(g,gBox[g.id])),null);
  }
  // A group that is an edge's endpoint (figdown 0.7) is drawn to as its BAND.
  // The proxy is a rectangle for the edge loop only; it is in no node list, so
  // no pass that walks nodes ever sees it.
  const gProx=Object.create(null);
  for(const e of gEdges) for(const k of [e.a,e.b]){
    const b=gBox[k]; if(!b||byId[k]||gProx[k]) continue;
    gProx[k]={id:k,band:true,x:b.x0,y:b.yA,w:b.x1-b.x0,h:b.yB-b.yA};
  }
  // Where a line meets a band: the point of the band's border NEAREST the
  // other end, so the line never enters the band it ends on — which is also
  // what keeps it off the group's name, drawn inside the top edge. Kept off
  // the rounded corners.
  const BAND_CR=12;
  const bandPoint=(n,tx,ty)=>{
    const x0=n.x,x1=n.x+n.w,yA=n.y,yB=n.y+n.h;
    const cl=(v,lo,hi)=>lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,v));
    const dx=tx<x0?x0-tx:(tx>x1?tx-x1:0), dy=ty<yA?yA-ty:(ty>yB?ty-yB:0);
    let side;
    if(dx===0&&dy===0){                      // target inside: nearest edge
      const d=[ty-yA,yB-ty,tx-x0,x1-tx], m=Math.min(...d);
      side=['t','b','l','r'][d.indexOf(m)];
    } else side=dy>=dx?(ty<yA?'t':'b'):(tx<x0?'l':'r');
    if(side==='l'||side==='r') return [side==='l'?x0:x1, cl(ty,yA+BAND_CR,yB-BAND_CR)];
    return [cl(tx,x0+BAND_CR,x1-BAND_CR), side==='t'?yA:yB];
  };
  const endOf=id=>byId[id]||gProx[id];
  const anchor=(n,tx,ty)=>n.band?bandPoint(n,tx,ty):borderPoint(n,tx,ty);
  // Two or more group edges on one pair fan out, as node pairs do.
  for(const e of gEdges){
    const pk=x=>x.a<x.b?x.a+'\t'+x.b:x.b+'\t'+x.a, k=pk(e);
    const same=gEdges.filter(x=>pk(x)===k&&endOf(x.a)&&endOf(x.b)); if(same.length<2) continue;
    const P=endOf(e.a<e.b?e.a:e.b), Q=endOf(e.a<e.b?e.b:e.a); if(!P||!Q) continue;
    const dx=(Q.x+Q.w/2)-(P.x+P.w/2), dy=(Q.y+Q.h/2)-(P.y+P.h/2);
    // along the pair's dominant axis the fan is across it, so the lines stay
    // parallel and each still ends square on a band edge
    const off=(same.indexOf(e)-(same.length-1)/2)*PAIR_PITCH;
    apOff.set(e,Math.abs(dx)>=Math.abs(dy)?[0,off]:[off,0]);
  }
  // zone bands on groups: above the group background, below the nodes.
  // dir picks the measuring axis and its 0% edge: up=bottom, down=top,
  // right=left edge, left=right edge.
  const bandRect=(f,x0,yA,x1,yB)=>{
    const w=x1-x0, h=yB-yA;
    if(f.dir==='up')    return [x0, yB-h*f.to/100, w, h*(f.to-f.from)/100];
    if(f.dir==='down')  return [x0, yA+h*f.from/100, w, h*(f.to-f.from)/100];
    if(f.dir==='right') return [x0+w*f.from/100, yA, w*(f.to-f.from)/100, h];
    return [x1-w*f.to/100, yA, w*(f.to-f.from)/100, h];   // left
  };
  for(const f of zsort(doc.bands)){
    const B=gBox[f.target]; if(!B) continue;
    const [bx,by,bw,bh]=bandRect(f,B.x0,B.yA,B.x1,B.yB);
    // A band that meets the group's edge must not show square
    // corners outside the group's rounded corner. Clipping is not in the Safe
    // SVG profile, so the corners ON that edge are rounded with the group's own
    // radius, at most the band thickness; a band that touches no edge stays a plain <rect>.
    const th=(f.dir==='up'||f.dir==='down')?bh:bw, rr=Math.min(TK.rGroup,th,bw/2,bh/2);
    const dn=f.dir==='down', up=f.dir==='up', rt=f.dir==='right', lf=f.dir==='left';
    // which edges of the group the band meets
    const eT=dn?f.from===0:(up&&f.to===100), eB=dn?f.to===100:(up&&f.from===0);
    const eL=rt?f.from===0:(lf&&f.to===100), eR=rt?f.to===100:(lf&&f.from===0);
    const cTL=(eT||eL)?rr:0, cTR=(eT||eR)?rr:0, cBR=(eB||eR)?rr:0, cBL=(eB||eL)?rr:0;
    if(cTL||cTR||cBR||cBL){
      const x2=bx+bw, y2=by+bh, A=(r,dx,dy)=>r?'a'+r+' '+r+' 0 0 1 '+dx+' '+dy:'';
      gsvg.push('<path d="M'+(bx+cTL)+' '+by+'H'+(x2-cTR)+A(cTR,cTR,cTR)+'V'+(y2-cBR)+A(cBR,-cBR,cBR)
        +'H'+(bx+cBL)+A(cBL,-cBL,-cBL)+'V'+(by+cTL)+A(cTL,cTL,-cTL)+'Z" fill="'+f.fill+'" opacity="'+TK.opBandNode+'"'+bandEdge(f)+'/>');
    } else
    gsvg.push('<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="'+f.fill+'" opacity="'+TK.opBandNode+'"'+bandEdge(f)+'/>');
    occ.add('band',occStroked(bx,by,bw,bh,(f.stroke||f.style)?1:0),null);
  }
  // ── ELEMENT LABELS ARE INK, AND A ROUTE MUST GO ROUND THEM (item 45a) ─────
  // §14.4's frontier, on the drawing side. `showcase/arp-resolution` ran the
  // GREEN unicast shaft straight through `rest of the LAN (hosts C, D, ...)`,
  // and the misreading it invites — that the unicast reaches the rest of the
  // LAN — is the exact claim the figure exists to deny. The router's obstacle
  // set was node boxes and group rects: geometry that is DRAWN AS A SHAPE. An
  // external is never drawn as a shape (`EXTERNAL-EDGE-ENDPOINTS`) and a band NAME is not a shape at
  // all, so both were invisible to routing while being fully visible on the
  // page.
  //
  // The mechanism is the SMALLEST one consistent with the router that exists:
  // these two label boxes join the obstacle list `routeAround` already takes,
  // so a shaft detours around them exactly as it detours around a node. The
  // alternative — making the LABEL yield — was rejected: an external's label
  // has one meaningful place (beyond the open end, away from the figure, `EXTERNAL-EDGE-ENDPOINTS`)
  // and a band's name has one place (the strip it names), so a yielding label
  // has nowhere to go, and moving it would break the very adjacency that makes
  // it readable. A node's own label needs nothing here: it lives inside the
  // node box, which is already an obstacle.
  //
  // An external's label is NOT an obstacle to its OWN edge — that edge must
  // reach the anchor the label names. A GROUP's name is the same rule one
  // construct over, and 0.4 shipped only half of it (`GROUP-BOUNDARY-OBSTACLE`): a group's
  // name strip runs the full width of the band's TOP, so it lies across every
  // approach an outside node has to a member inside. Made an obstacle to all
  // comers, it turned every boundary-crossing edge into a detour that left the
  // corridor, ran down the band's outer edge and entered the member from the
  // side — the drawing then said the line arrives at the CONTAINER when the
  // source says it arrives at the MEMBER. `EDGE-BEND-RETENTION` had already ruled the group
  // BOX is an obstacle only to an edge that "neither starts nor ends inside";
  // the name is part of the same band and takes the same exemption. A foreign
  // shaft — neither endpoint in the group — is still detoured, which is the
  // whole of what 0.4 was right about.
  const extLbl=n=>{
    const cx=n.x+n.w/2, cy=n.y+n.h/2, [bdx,bdy]=bDir(n);
    const bw=textWMax(n.label,TK.fsSmall,false), bl=String(n.label).split('\n').length, bh=13*bl;
    let ox,oy;
    if(Math.abs(bdx)>=Math.abs(bdy)){ ox=bdx>=0?cx+10:cx-10-bw; oy=cy+3.5-13*bl/2-1.5; }
    else { ox=cx-bw/2; oy=(bdy>=0?cy+17:cy-10)-13*bl/2-1.5; }
    return {x:ox,y:oy,w:bw,h:bh};
  };
  const extObs=[];
  for(const n of nodes) if(n.boundary&&n.label) extObs.push(Object.assign(extLbl(n),{id:n.id}));
  const nameObs=[];
  for(const k in gBox){ const g=doc.groups.find(z=>z.id===k);
    if(!g||!g.label) continue;
    const B=gBox[k];
    nameObs.push(Object.assign(groupNameBox(g,B),{id:k}));
  }
  // Which group an endpoint id belongs to, for the name-strip exemption below.
  const grpOfId=new Map();
  for(const n of nodes) if(n.group) grpOfId.set(n.id,n.group);
  // The obstacle list a given edge must respect: every band name except the
  // ones this edge terminates AT or INSIDE, plus every external label except
  // the ones this edge itself terminates at.
  // A label's ink is its glyphs plus the clearance that keeps a line from
  // READING as struck through it. 4 px on every side — the same number the
  // legibility floor uses for a label's association margin — so a shaft that
  // grazes a name at 3 px is detoured rather than tolerated.
  const LBL_PAD=4;
  const padded=o=>({x:o.x-LBL_PAD,y:o.y-LBL_PAD,w:o.w+2*LBL_PAD,h:o.h+2*LBL_PAD});
  const ownsName=(o,e)=>o.id===e.a||o.id===e.b||
                        o.id===grpOfId.get(e.a)||o.id===grpOfId.get(e.b);
  const lblObs=e=>extObs.filter(o=>o.id!==e.a&&o.id!==e.b).map(padded)
                        .concat(nameObs.filter(o=>!ownsName(o,e)).map(padded));
  const rings=new Map();
  for(const t of doc.trunks||[]){ const R=ringOf(t); if(R) rings.set(t,R); }
  // ── A LASSO THAT ENCLOSES A NON-MEMBER IS A FALSE DRAWING (item 69) ──────
  // The group-band rule, one construct over, and the reason it is owed is a
  // measurement: a three-link aggregation drawn from the UNH-IOL LACP test
  // suite (Test Setup 2, fig 06 of that validation exercise) put a lasso at
  // cx 592 cy 455, rx 231 ry 162 around six member links — and fully inside
  // it, at normalised radius 0.70, sat two test stations that are not in the
  // aggregation at all. The figure told the reader they were. The engine said
  // nothing and `layout-lint` scored it 0, while the IDENTICAL claim written
  // as a `group` band was refused four times by the pass above. Backlog 43 and
  // 53 were about lasso SHAPE; this is lasso TRUTH.
  //
  // WHOEVER CHOSE THE POSITION BEARS THE RESPONSIBILITY — the band's principle,
  // inherited whole, and its boundary inherited with it. The complete-cover
  // check (backlog 47b) fires only when at least one of the two
  // boxes is at a coordinate the author never wrote; this rule is that same
  // question asked the other way round. Where NO author coordinate is involved
  // the engine had the freedom and MUST use it, so the separation pass above
  // has already moved the intruder out and nothing reaches here. What reaches
  // here is a figure whose geometry an author fixed: the intruder is pinned,
  // or a member endpoint is, or the separation pass ran out of room. Then the
  // engine reports and the artifact is not written, because it will not draw a
  // membership the source did not declare.
  //
  // The test is at the FINAL geometry — the same ring, from the same `ringOf`,
  // that is drawn a thousand lines below — because the ring the reader reads is
  // the only one whose truth is at stake.
  {
    const real=nodes.filter(n=>!n.boundary&&n.w>0&&n.h>0);
    for(const t of doc.trunks||[]){
      const R=rings.get(t);
      if(!R||R.solo) continue;               // one member draws no ellipse (item 53)
      const mem=new Set(); for(const [a,b] of t.pairs){ mem.add(a); mem.add(b); }
      const memPinned=[...mem].some(id=>pinned(id));
      for(const n of real){
        if(mem.has(n.id)) continue;
        let inside=true;
        for(const p of [[n.x,n.y],[n.x+n.w,n.y],[n.x,n.y+n.h],[n.x+n.w,n.y+n.h]]){
          const dx=p[0]-R.cx, dy=p[1]-R.cy;
          if(Math.hypot((R.ux*dx+R.uy*dy)/R.rL,(R.vx*dx+R.vy*dy)/R.rA)>1){ inside=false; break; }
        }
        if(!inside) continue;
        const ln=srcLine(t.line);
        // Two voices, chosen by who chose the coordinate — the band's own
        // split. A pin is named as a pin so the author knows which line to
        // edit; a figure the engine could not separate says so, and admits it.
        gErrs.push(pinned(n.id)||memPinned
          ? 'Line '+ln+': the lasso for bundle "'+t.id+'" would enclose non-member "'+n.id
            +'" — a lasso is the drawn extent of the bundle\'s members, so this draws "'+n.id
            +'" as one of them. Move the pin clear of the bundle\'s extent, or change what "'
            +t.id+'" collects so the lasso is its members\' own. The figure is not drawn '
            +'rather than drawn wrongly.'
          : 'Line '+ln+': the lasso for bundle "'+t.id+'" would enclose non-member "'+n.id
            +'" and the layout pass could not separate them; the figure is not drawn rather '
            +'than drawn wrongly. Give "'+n.id+'" a pin outside the bundle\'s extent, or add '
            +'its link to "'+t.id+'".');
      }
    }
  }
  // WHOSE EXTENT THE LASSO IS, WRITTEN INTO THE DRAWING (item 69).
  // `data-lasso` follows the `data-port-sq` pattern exactly: ONE
  // attribute name, carried by the INK and by the thing the ink is about, with
  // the same string on both, so a reader — `tools/layout-lint.js` first — reads
  // the association instead of inferring it. The ellipse carries the bundle's
  // id; every node the ellipse was derived from carries the ids of the lassos
  // it is a member of (a node may be in more than one, space-separated). The
  // geometry itself is NOT duplicated into the attribute: `cx/cy/rx/ry` and the
  // `rotate()` are already the drawn truth, and a second copy could disagree
  // with the first. Only bundles that DRAW an ellipse appear — a one-member
  // bundle draws none (item 53) and claims no extent, so it stamps nothing.
  const lassoMem=new Map();
  for(const [t,R] of rings){
    if(R.solo) continue;
    for(const [a,b] of t.pairs) for(const id of [a,b]){
      if(!lassoMem.has(id)) lassoMem.set(id,[]);
      if(!lassoMem.get(id).includes(t.id)) lassoMem.get(id).push(t.id);
    }
  }
  // filled by the label pass below, consumed by the ring drawing further down
  const ringLbl=new Map(), ringLeads=[];
  // edges (sorted by plane z, then doc order)
  const edges=zsort(doc.edges);
  const esvg=[], lblsvg=[];  // labels paint last = closest to the viewer
  // THE PORT SQUARES GET THEIR OWN LAYER (item 57b), between the
  // node bodies and the labels. Over the nodes, because half of each square is
  // meant to be seen INSIDE the box and the whole point of the notation is
  // that the fitting sits ON the boundary; over the edges, because the
  // connector ATTACHES to the square rather than passing through it; under
  // everything in `lblsvg`, because a port name — and an arrowhead, which
  // lives in that layer too — must never be occluded by the fitting it names.
  const sqsvg=[];
  // ── deferred edge-label placement ───────────────────────────────────────
  // An edge label is not written where it is emitted.  Each emission reserves
  // its slot in lblsvg (so the paint order is unchanged) and registers the
  // segment it belongs to; one greedy pass after the edge loop scores several
  // candidate positions per label against the already-placed labels, the node
  // boxes, the arrowheads and the other edges, and writes the winner into the
  // reserved slot.  Requests are consumed in registration order, which is
  // edge order, which is deterministic — same input, same output.
  const lblReq=[], edgeSegs=[];
  const reqLabel=o=>{ o.idx=lblsvg.length; lblsvg.push(''); lblReq.push(o); };
  const noteSegs=(e,pp)=>{ for(let i=0;i+1<pp.length;i++) edgeSegs.push({e,p:pp[i],q:pp[i+1]}); };
  // arrowTri: explicit triangle painted in lblsvg (above nodes) instead of
  // SVG marker-end/marker-start which are occluded by the node fill.
  // tip=[x,y], from=[x,y] is the adjacent shaft point toward the interior
  // (direction: from→tip); w is the drawn width of the line, scale the
  // short-edge shrink from headScale.
  // Which edge is currently drawing, and which `lblsvg` slots its arrowheads
  // took. Item 55 recolours an edge AFTER the label pass has run, and an
  // arrowhead in a different colour from its own shaft is not a discrimination
  // aid, it is a bug. Recorded rather than inferred: the arrowhead carries no
  // id of its own.
  let arrowOwner=null; const arrowIdx=new Map();
  const arrowTri=(tip,from,col,w,scale)=>{
    const hp=headPts(tip,from,w,scale), lx=hp[1][0], ly=hp[1][1], rx=hp[2][0], ry=hp[2][1];
    lblsvg.push('<path d="M'+tip[0]+' '+tip[1]+' L'+lx+' '+ly+' L'+rx+' '+ry+' z" fill="'+col+'" stroke="none"/>');
    occ.add('head',{x:Math.min(tip[0],lx,rx), y:Math.min(tip[1],ly,ry),
                    w:Math.max(tip[0],lx,rx)-Math.min(tip[0],lx,rx),
                    h:Math.max(tip[1],ly,ry)-Math.min(tip[1],ly,ry)},null);
    if(arrowOwner){ let a=arrowIdx.get(arrowOwner);
                    if(!a){ a=[]; arrowIdx.set(arrowOwner,a); }
                    a.push(lblsvg.length-1); }
  };
  // back-edge side channel: beyond the occupied lanes (nodes AND group boxes)
  let occR=0, occB=0;
  for(const n of nodes){ occR=Math.max(occR,n.x+n.w); occB=Math.max(occB,n.y+n.h); }
  for(const k in gBox){ occR=Math.max(occR,gBox[k].x1); occB=Math.max(occB,gBox[k].yB); }
  if(!horiz) chains.forEach((chain,e)=>{      // chain labels stick out right
    if(!e.mid) return;
    const v=chain[1+Math.floor((chain.length-3)/2)];
    occR=Math.max(occR, v.x+v.w/2+9+lblPx(e.mid));
  });
  // ── merge bus (item 26 stage 1) ──────────────────────────────────────────
  // Three or more edges that arrive at the SAME target carrying the SAME
  // (or no) label are one statement — "all of these go there" — and a drawing
  // tool draws it once: each source drops to a shared rail, the rail runs to
  // one trunk, the trunk enters the target with ONE arrowhead and ONE label,
  // and the joins are marked with junction dots. Drawing three lines to one
  // box and repeating one label three times is what this removes.
  //
  // Each member still emits its OWN full path from its source outline to the
  // target outline — shape-check asserts exactly that, and `data-edge` keys
  // each one (its id, or its source line when anonymous; `CONNECTOR-IDENTITY-KEY`) — so the shared
  // trunk is stroked once per member. That
  // coincidence is the convention and not a defect, and the members say so:
  // every bus path carries `data-bus="<target>"`, which is what lets a reader
  // (and layout-lint) tell a deliberate trunk from two edges hidden under each
  // other.
  //
  // ── THE FIGURE-LEVEL STYLE DECISION (item 26's unresolved tension) ────────
  // A bus is axis-aligned by construction, so a figure that takes one has
  // taken an orthogonal convention. Item 26 records the failure mode: keeping
  // the incumbent PER EDGE leaves a figure with diagonal and orthogonal routes
  // mixed, and the mixture itself reads unprofessional (`dhcp-client` was
  // rejected on exactly that). So the decision is taken PER GROUP, never per
  // edge (until this release it was taken once per figure, all-or-none):
  //
  //   1. enumerate every eligible group (the topological test above: three or
  //      more forward `->` edges, one target, one label, one stroke and dash,
  //      no endpoint labels);
  //   2. build and test each one — every leg must clear every node it does not
  //      touch and every group box it does not belong to, the sources must all
  //      lie on one side of the target along the flow axis with room for a
  //      rail, and the bus must not cross more of the figure than the routes
  //      it replaces (item 26's "kept unless strictly beaten", moved from the
  //      edge to the group);
  //   3. A GROUP THAT FAILS DECLINES ALONE, AND WHOLE. It is denied and the
  //      scene is laid out again without it: its members are drawn as they
  //      were before this release, and the groups that stay are tested against
  //      those lines.
  //
  // There is still no per-EDGE escape: a group is a trunk or it is a fan. What
  // changed is the unit. All-or-none per figure let one
  // convergence with no room for a rail take the trunk away from another that
  // has room.
  const busRoute=new Map();
  // Where each RETURN-BUS member's own leg meets the shared trunk, collected as
  // the members draw so the last one can dot the joins (item 46).
  const busJoins=new Map();
  {
    const RAIL_GAP=22, RAIL_CLEAR=12, RAIL_ROOM=30;
    const fLo=n=>horiz?n.x:n.y, fHi=n=>horiz?n.x+n.w:n.y+n.h;
    const cC =n=>horiz?n.y+n.h/2:n.x+n.w/2;
    const P=(f,c)=>horiz?[f,c]:[c,f];          // (flow,cross) -> [x,y]
    const gObs=[];
    for(const k in gBox){ const b=gBox[k]; gObs.push({x:b.x0,y:b.yA,w:b.x1-b.x0,h:b.yB-b.yA}); }
    const obsFor=(s,t)=>{
      const o=nodes.filter(n=>n!==s&&n!==t&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}));
      const inG=(b,q)=>q[0]>b.x&&q[0]<b.x+b.w&&q[1]>b.y&&q[1]<b.y+b.h;
      const ps=[s.x+s.w/2,s.y+s.h/2], pt=[t.x+t.w/2,t.y+t.h/2];
      for(const b of gObs) if(!inG(b,ps)&&!inG(b,pt)) o.push(b);
      return o;
    };
    // The incumbent a bus is measured against, reconstructed exactly as the
    // edge loop would draw it in THIS layout: a multi-rank edge follows its
    // waypoint chain, everything else is the straight border-to-border line.
    // Placement is untouched by the bus, so this is a like-for-like comparison
    // inside one drawing — not a comparison across two layouts, which is the
    // mistake item 27 was rejected for.
    const incumbent=e=>{
      const A=byId[e.a], B=byId[e.b], ch=chains.get(e);
      const pp=[];
      if(ch) for(const v of ch.slice(1,-1)) pp.push([v.x+v.w/2,v.y+v.h/2]);
      const first=pp.length?pp[0]:[B.x+B.w/2,B.y+B.h/2];
      const last =pp.length?pp[pp.length-1]:[A.x+A.w/2,A.y+A.h/2];
      return [borderPoint(A,first[0],first[1]),...pp,borderPoint(B,last[0],last[1])];
    };
    // crossing count of a polyline against the rest of the figure's incumbent
    // geometry — the term item 26's score weights highest, and the only one on
    // which "never worse" is worth promising for a construct whose whole point
    // is to share ink.
    const busMem=new Set(); for(const m of busGroups) for(const e of m) busMem.add(e);
    const others=[];
    for(const e of edges){
      if(!byId[e.a]||!byId[e.b]||e.a===e.b) continue;
      if(busMem.has(e)) continue;
      if(chBack(e)&&!pinned(e.a)&&!pinned(e.b)) continue;       // channel routes: not reconstructible here
      others.push(incumbent(e));
    }
    const xseg=(a,b,c,d)=>{
      const rx=b[0]-a[0], ry=b[1]-a[1], sx=d[0]-c[0], sy=d[1]-c[1];
      const den=rx*sy-ry*sx; if(Math.abs(den)<1e-9) return false;
      const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/den, u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/den;
      return t>1e-6&&t<1-1e-6&&u>1e-6&&u<1-1e-6;
    };
    // ...and a route that pierces a box counts the same as a crossing, because
    // a short crossing-free line that goes straight through a node is not a
    // better drawing than a long one that goes round it.
    const pierceCount=(rts,mem)=>{
      let n=0;
      rts.forEach((r,i)=>{
        const A=byId[mem[i].a], B=byId[mem[i].b];
        const obs=obsFor(A,B);
        for(let k=0;k+1<r.length;k++) if(segHitsObs(r[k],r[k+1],obs)){ n++; break; }
      });
      return n;
    };
    const crossCount=rts=>{
      let n=0;
      const pairs=rts.map(r=>r).concat(others);
      for(let i=0;i<rts.length;i++) for(let j=0;j<pairs.length;j++){
        if(pairs[j]===rts[i]) continue;
        if(j<rts.length&&j<i) continue;              // count each member pair once
        for(let a=0;a+1<rts[i].length;a++) for(let b=0;b+1<pairs[j].length;b++)
          if(xseg(rts[i][a],rts[i][a+1],pairs[j][b],pairs[j][b+1])) n++;
      }
      return n;
    };
    const built=[], declined=[];
    // ── TWO TRUNK FORMS, AND WHY THERE HAD TO BE A SECOND (item 60) ────────
    // FORM 1, THE CROSS RAIL, is the construct as first built: the sources
    // spread across the cross axis, each drops onto a shared rail just short
    // of the target, and the rail carries them in. It assumes the sources are
    // BESIDE one another. When they are not — when the figure is a ladder and
    // the sources sit one above the other in a single column — the "drop"
    // from the far source runs straight down the column and through every
    // source between it and the target, so the form fails its own pierce test
    // and the figure declined. `statechart/bfd-session` is exactly that shape:
    // three purple dashed `admin disable` transitions, DOWN/INIT/UP -> ADMINDOWN,
    // one class and one meaning, drawn as three separate lines in a few pixels
    // of shared column with the one sentence written three times.
    //
    // FORM 2, THE COLUMN TRUNK, is the same statement rotated: each source
    // leaves on its cross-facing border, runs the short way out to a trunk
    // standing clear of the column, and the trunk runs ALONG the flow axis
    // into the target's side. One trunk, one stroke, one arrowhead, junction
    // dots at the interior joins, and item 54's per-leg labels at each origin
    // block edge — the same drawing `patterns/state-b` makes with its four
    // `reset` returns, which is the pattern the review named.
    //
    // Both forms face the same tests, in the same order, and a form that
    // fails any of them is not offered: every leg clears every node and band
    // it does not touch; the form crosses no more of the figure than the
    // routes it replaces. If NO form passes, the group declines (clause 3 of
    // the style rule above).
    // The rail is offered first and ties go to it, so no figure that draws a
    // rail today starts drawing a column instead.
    const TRUNK_GAP=24;
    // WHERE ON THE BORDER A BUS LEG LEAVES, AND WHY IT IS THREE EIGHTHS.
    // Not the centre: every other route in and out of a box is anchored there,
    // so a leg on the centre-line lies along whatever that border already
    // sends the same way — measured on `bfd-session`, the three legs ran
    // exactly down the three red teardown routes, coinc 0 -> 6 and F5 1 -> 8.
    // Not a quarter either, and that is the same lesson one step further in:
    // the side-channel plan spreads its own arrivals at k/(m+1) of a box's
    // extent, so a box with three of them anchors at 1/4, 1/2 and 3/4 and a
    // leg at 1/4 lands ON one — coinc 0 -> 2 (bfd's DOWN, 107 px of shared
    // ink), also measured. 3/8 sits BETWEEN the plan's own stations, and it
    // measures best of everything tried: leg fractions 1/8, 1/5, 1/4, 3/10,
    // 3/8 and 2/5 give score 38, 20, 22, 16, 16, 16 on bfd, with 3/8 the
    // middle of the three that tie. Toward the target, because that is the
    // way the bus is going.
    const BUS_OFF=3/8;
    // EVERY SOURCE MUST HAVE A LEG OF ITS OWN. `u` is where a
    // member joins the trunk. Two SOURCES that join at one point draw their
    // legs on top of each other, and the reader can no longer count the lines
    // a bus merges. With pins admitted it happens: four external inputs
    // stacked beside one pinned box all leave at the same flow position, and
    // the column trunk drew them as one line that lapped the box and entered
    // it from above. Two edges from ONE source are the same line by
    // definition and are not tested (`a -> t` written twice kept its trunk
    // before, and keeps it).
    const LEG_MIN=6;
    const legsApart=cand=>cand.every((c,i)=>cand.every((d,j)=>
      j<=i||c.e.a===d.e.a||Math.abs(c.u-d.u)>=LEG_MIN));
    const crossLo=n=>horiz?n.y:n.x, crossHi=n=>horiz?n.y+n.h:n.x+n.w;
    for(const mem of busGroups){
      const T=byId[mem[0].b], src=mem.map(e=>byId[e.a]);
      let dir=0;
      if(src.every(s=>fLo(T)-fHi(s)>=RAIL_ROOM)) dir=1;
      else if(src.every(s=>fLo(s)-fHi(T)>=RAIL_ROOM)) dir=-1;
      else { declined.push(mem); continue; }       // no room for a rail
      const railF=dir>0
        ? Math.min(fLo(T)-RAIL_CLEAR, Math.max(fLo(T)-RAIL_GAP, Math.max(...src.map(fHi))+RAIL_CLEAR))
        : Math.max(fHi(T)+RAIL_CLEAR, Math.min(fHi(T)+RAIL_GAP, Math.min(...src.map(fLo))-RAIL_CLEAR));
      // The trunk's ENTRY is off the target's centre-line for the same reason
      // its legs are off their sources' (see the leg comment below): on
      // `bfd-session` the entry ran back along the `admin enable` return
      // leaving ADMINDOWN's own border centre, 92 px of shared ink and coinc 4.
      // It enters a quarter of the box's flow extent on the side the bus comes
      // FROM, which is the side a reader traces it back along.
      const tc=cC(T), ftc0=(fLo(T)+fHi(T))/2;
      const forms=[];
      // FORM 1 — the cross rail. `u` is a member's position ALONG the trunk,
      // which is the cross axis here and the flow axis in form 2; everything
      // downstream (dots, lead) is written in `u` so it serves both.
      {
        const cand=[]; let ok=true;
        for(const e of mem){
          const s=byId[e.a], cs=cC(s);
          const j=P(railF,cs), h=P(railF,tc);
          const pts=Math.abs(cs-tc)<0.5
            ? [borderPoint(s,h[0],h[1]), h, borderPoint(T,h[0],h[1])]
            : [borderPoint(s,j[0],j[1]), j, h, borderPoint(T,h[0],h[1])];
          const obs=obsFor(s,T);
          for(let i=0;i+1<pts.length;i++) if(segHitsObs(pts[i],pts[i+1],obs)) ok=false;
          if(!ok) break;
          cand.push({e,u:cs,jp:j,pts});
        }
        if(ok&&legsApart(cand)) forms.push({cand,uT:tc,tp:P(railF,tc)});
      }
      // FORM 2 — the column trunk. The trunk stands one TRUNK_GAP clear of
      // every box the run passes, on whichever side is cleaner; a band it
      // cannot clear is caught by the same pierce test as a node.
      {
        const ftc=ftc0-dir*(fHi(T)-fLo(T))*BUS_OFF;
        const runLo=Math.min(...src.map(fLo).concat([fLo(T)])),
              runHi=Math.max(...src.map(fHi).concat([fHi(T)]));
        const thru=nodes.filter(n=>!n.boundary&&fHi(n)>runLo+0.5&&fLo(n)<runHi-0.5);
        // WHERE THE TRUNK STANDS, AND WHY "CLEAR OF THE BOXES" IS NOT ENOUGH.
        // The first build put the trunk one gap outside the widest BOX in the
        // run, and on `bfd-session` that is x=149 — straight through the
        // waypoint detour the green DOWN -> UP advance edge takes at x=193.
        // The bus crossed 3 where the three separate lines crossed 1, the
        // never-worse test refused it, and the refusal was right: a trunk
        // drawn across the figure's existing routes is not a tidier drawing.
        // So each side offers TWO stations — one just outside the boxes, one
        // outside every route the figure already draws across the same span —
        // and the tight one is offered first so a figure only pays the extra
        // width when the crossings say it must.
        const oX=[];
        for(const o of others) for(let i=0;i+1<o.length;i++){
          const a=o[i], b=o[i+1], af=horiz?a[0]:a[1], bf=horiz?b[0]:b[1];
          if(Math.max(af,bf)<runLo-0.5||Math.min(af,bf)>runHi+0.5) continue;
          oX.push(horiz?a[1]:a[0], horiz?b[1]:b[0]);
        }
        const stations=[];
        if(thru.length){
          const nHi=Math.max(...thru.map(crossHi)), nLo=Math.min(...thru.map(crossLo));
          stations.push(nHi+TRUNK_GAP, nLo-TRUNK_GAP);
          if(oX.length){
            const clearHi=Math.max(nHi,...oX)+TRUNK_GAP, clearLo=Math.min(nLo,...oX)-TRUNK_GAP;
            if(clearHi>nHi+TRUNK_GAP+0.5) stations.splice(1,0,clearHi);
            if(clearLo<nLo-TRUNK_GAP-0.5) stations.push(clearLo);
          }
        }
        for(const trunkC of stations){
          if(trunkC<TRUNK_GAP) continue;          // off the left/top margin
          const cand=[]; let ok=true;
          for(const e of mem){
            // THE LEG DOES NOT LEAVE ON THE CENTRE-LINE. Every other route in
            // and out of a box is anchored on its border centre, so a bus leg
            // that leaves there lies along whatever that box already sends the
            // same way: on `bfd-session` the three legs ran EXACTLY down the
            // three red teardown routes leaving the same borders (coinc 0 -> 6,
            // F5 1 -> 8, both measured). The leg therefore leaves a quarter of
            // the box's flow extent TOWARD the target — the direction it is
            // going anyway — which frees the centre-line for the traffic that
            // has nowhere else to be.
            const s=byId[e.a], fsc=(fLo(s)+fHi(s))/2+dir*(fHi(s)-fLo(s))*BUS_OFF;
            const j=P(fsc,trunkC), h=P(ftc,trunkC);
            // The leg leaves the border AT its own flow position, not at the
            // point a ray from the box centre happens to cross: a bus is
            // axis-aligned by construction (see the style decision above), and
            // `borderPoint` would start the leg on the centre ray and slant it.
            // ...and it meets the DRAWN outline of that side, not the
            // box edge: attach() keeps the leg's own flow position, so the leg
            // stays axis-parallel and only its end moves, onto a rounded
            // corner arc or a curved side.
            const sideOf=(n,hi)=>horiz?(hi?'b':'t'):(hi?'r':'l');
            const ex0=attach(s, sideOf(s,trunkC>cC(s)), fsc);
            const en0=attach(T, sideOf(T,trunkC>cC(T)), ftc);
            const pts=[ex0, j, h, en0];
            const obs=obsFor(s,T);
            for(let i=0;i+1<pts.length;i++) if(segHitsObs(pts[i],pts[i+1],obs)) ok=false;
            if(!ok) break;
            cand.push({e,u:fsc,jp:j,pts});
          }
          if(ok&&legsApart(cand)) forms.push({cand,uT:ftc,tp:P(ftc,trunkC)});
        }
      }
      const ipts=mem.map(incumbent);
      const ic=crossCount(ipts)+pierceCount(ipts,mem);
      let pick=null, pickC=Infinity;
      for(const F of forms){
        const bpts=F.cand.map(c=>c.pts);
        const bc=crossCount(bpts)+pierceCount(bpts,mem);
        if(bc>ic) continue;             // not beaten: keep the incumbents
        if(bc<pickC-0.5){ pickC=bc; pick=F; }
      }
      if(!pick){ declined.push(mem); continue; }
      const cand=pick.cand, uT=pick.uT;
      // junction dots mark the interior joins only: the two ends of the trunk
      // are corners, not junctions, and a dot on a corner is wrong.
      const us=cand.map(c=>c.u).concat([uT]);
      const uLo=Math.min(...us), uHi=Math.max(...us);
      const dots=[];
      for(const c of cand) if(c.u>uLo+0.5&&c.u<uHi-0.5) dots.push(c.jp);
      if(uT>uLo+0.5&&uT<uHi-0.5&&
         !dots.some(d=>Math.hypot(d[0]-pick.tp[0],d[1]-pick.tp[1])<0.5)) dots.push(pick.tp);
      // one arrowhead for the whole bus, and the member whose trunk run is
      // longest leads it; document order breaks the tie.
      let lead=cand[0], best=-1;
      for(const c of cand){ const d=Math.abs(c.u-uT); if(d>best+0.5){ best=d; lead=c; } }
      built.push({T,cand,dots,lead});
    }
    // A group that declined is denied and the scene is laid out again without
    // it (see `busDeny` above). ONE per pass: every group here was tested with
    // the lines of every other candidate group left out, so a second group
    // that failed beside the first may pass once the first is drawn as lines
    // (and a group that passed is tested again). A group with a pinned member
    // goes first, because it is the one this figure did not have before
    // 0.7; document order breaks the tie. The label shift of an earlier
    // pass (`extra.x`) is dropped with it and measured again. At most one more
    // pass per candidate group.
    if(declined.length){
      const out=declined.find(m=>m.some(e=>pinned(e.a)||pinned(e.b)))||declined[0];
      return renderScene(doc,y0,{busDeny:new Set([...(busDeny||[]),out.key])});
    }
    for(const g of built)
      g.cand.forEach((c,i)=>busRoute.set(c.e,{pts:c.pts,bus:g.T.id,lead:c===g.lead,
        headPts:g.cand[g.cand.length-1].pts,
        dots:i===g.cand.length-1?g.dots:null, arrow:i===g.cand.length-1}));
  }
  const sqEnds=new Map();   // square ends already drawn: edge -> {node id: point}
  // ── AXIS SNAP: A NEARLY STRAIGHT LINE BETWEEN OPPOSITE SIDES RUNS TRUE ──
  // A straight line whose two ends sit on opposite sides of their nodes and
  // differ by a few pixels across the run (centre to centre of boxes that are
  // not quite in line) reads as a slip, not as a slant: it is drawn exactly
  // along the axis instead. Both ends take the same lateral coordinate, inside
  // both sides' spans; a diamond, ellipse or circle at one end sets it (the line
  // then meets the vertex or the axis point). The snapped line must pierce
  // nothing, cross no more lines than the one it replaces, and leave no end
  // nearer to another end than before; else the line keeps its ends.
  const SNAP_MAX=6;
  const axisSnap=(e,A,B,p1,p2)=>{
    const dx=p2[0]-p1[0], dy=p2[1]-p1[1];
    const vertical=Math.abs(dy)>=Math.abs(dx);            // t/b sides, lateral = x
    const lat=p=>vertical?p[0]:p[1];
    const sA=vertical?(dy>0?'b':'t'):(dx>0?'r':'l'), sB=vertical?(dy>0?'t':'b'):(dx>0?'l':'r');
    const d=Math.abs(lat(p1)-lat(p2));
    if(!(d>1e-6&&d<=SNAP_MAX)) return null;
    // each end must lie on the side it is taken to be on
    for(const [n,sd,p] of [[A,sA,p1],[B,sB,p2]]){
      const q=attach(n,sd,lat(p));
      if(Math.hypot(q[0]-p[0],q[1]-p[1])>1) return null;
    }
    const sa=sideSpan(A,sA), sb=sideSpan(B,sB);
    const lo=Math.max(sa[0],sb[0]), hi=Math.min(sa[1],sb[1]);
    if(lo>hi) return null;
    const curved=n=>n.shape==='diamond'||n.shape==='ellipse'||n.shape==='circle';
    let c=null;
    if(curved(A)!==curved(B)){
      const N=curved(A)?A:B, k=vertical?N.x+N.w/2:N.y+N.h/2;
      if(k>=lo&&k<=hi) c=k;
    }
    if(c===null) c=Math.min(Math.max((lat(p1)+lat(p2))/2,lo),hi);
    const q1=attach(A,sA,c), q2=attach(B,sB,c);
    if(Math.abs(lat(q1)-lat(q2))>1e-6) return null;
    // a pierce: the same obstacles routeAround would be given
    const obs=nodes.filter(n=>n!==A&&n!==B&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h})).concat(lblObs(e));
    for(const k in gBox){
      const b=gBox[k];
      const inG=(px,py)=>px>b.x0&&px<b.x1&&py>b.yA&&py<b.yB;
      if(!inG(q1[0],q1[1])&&!inG(q2[0],q2[1])) obs.push({x:b.x0,y:b.yA,w:b.x1-b.x0,h:b.yB-b.yA});
    }
    if(segHitsObs(q1,q2,obs)) return null;
    // crossings against every other line: drawn segments where there are some,
    // the planned polyline of a bus member or corridor, else the centre line
    const others=[];
    for(const f of edges){
      if(f===e) continue;
      const done=edgeSegs.filter(g=>g.e===f);
      if(done.length){ for(const g of done) others.push([g.p,g.q]); continue; }
      const pl=(busRoute.get(f)||longPlan.get(f));
      if(pl&&pl.pts){ for(let i=0;i+1<pl.pts.length;i++) others.push([pl.pts[i],pl.pts[i+1]]); continue; }
      const FA=endOf(f.a), FB=endOf(f.b);
      if(!FA||!FB||FA===FB) continue;
      others.push([borderPoint(FA,FB.x+FB.w/2,FB.y+FB.h/2),borderPoint(FB,FA.x+FA.w/2,FA.y+FA.h/2)]);
    }
    const cr=(a,b,c2,d2)=>{
      const o=(P,Q,R)=>(Q[0]-P[0])*(R[1]-P[1])-(Q[1]-P[1])*(R[0]-P[0]);
      return o(a,b,c2)*o(a,b,d2)<0&&o(c2,d2,a)*o(c2,d2,b)<0;
    };
    let before=0, after=0;
    for(const [u,v] of others){ if(cr(p1,p2,u,v)) before++; if(cr(q1,q2,u,v)) after++; }
    if(after>before) return null;
    // ends of drawn lines on these two nodes must not come nearer than they were
    const near=(q,p,n)=>{
      let mo=1e9, mn=1e9;
      for(const g of edgeSegs){
        if(g.e===e) continue;
        for(const r of [g.p,g.q]){
          if(r[0]<n.x-1||r[0]>n.x+n.w+1||r[1]<n.y-1||r[1]>n.y+n.h+1) continue;
          mo=Math.min(mo,Math.hypot(r[0]-p[0],r[1]-p[1])); mn=Math.min(mn,Math.hypot(r[0]-q[0],r[1]-q[1]));
        }
      }
      return mn<mo&&mn<10;
    };
    if(near(q1,p1,A)||near(q2,p2,B)) return null;
    return [q1,q2];
  };
  for(const e of edges){
    arrowOwner=e;
    const A=endOf(e.a), B=endOf(e.b); if(!A||!B) continue;
    // an edge is pure stroke: `stroke=` and `fill=` name the same channel
    // (stroke= wins), `text=` colours the [tail]/[mid]/[head] labels.
    // 0.1 (§8.4): `fill=` on an edge is a line error, so the silent
    // precedence this line encoded no longer has anything to resolve.
    const col=e.stroke||TK.edge;
    // 0.1 (`LABEL-COLOUR-SOURCE`): an edge has no interior, so its labels cannot be
    // derived from a fill — they follow their OWNER, the line. Before this
    // release the mid label did (`e.color||col`) and the [tail]/[head] labels
    // did NOT (`e.color||'#555'`): one construct, two undocumented defaults,
    // so a stroke=#0f766e edge drew a teal mid label and two grey endpoint
    // labels. All three now take the line's colour.
    const lcol=col, ecol=col;
    const dash=e.style==='dashed'?' stroke-dasharray="'+TK.dashDashed+'"':(e.style==='dotted'?' stroke-dasharray="'+TK.dashDotted+'"':'');
    const wantsStart=e.op==='<->'||e.op==='<-', wantsEnd=e.op==='<->'||e.op==='->';
    const EW=weightW(e.weight,TK.swEdge); let SH=null;   // this edge's width; its shaft and head scale
    const halo=HALO_ATTR;
    // ENDPOINT LABELS ANCHOR BY DISTANCE, NOT BY FRACTION (R? 0.4,
    // engine-backlog item 42). A `[tail]`/`[head]` label exists to say WHICH
    // END is called that; a placement at a FRACTION of the run says it only
    // when the run is long. On `patterns/topology-a`'s 70 px edge both `p1`s
    // landed mid-span, 23 px apart at the same y — two identical strings that
    // named neither end. So the request no longer carries a preferred
    // PARAMETER: it carries its OWN endpoint (`p`), the inward direction
    // (`q`), the OTHER end of the whole edge (`other`) and the edge's total
    // run (`tot`). The placement pass turns those into a fixed distance,
    // clamped to half the edge, and refuses any candidate whose box centre is
    // not strictly nearer its own endpoint than the other one.
    const runLen=pp=>{let s=0;for(let i=0;i+1<pp.length;i++)s+=Math.hypot(pp[i+1][0]-pp[i][0],pp[i+1][1]-pp[i][1]);return s;};
    // ── PORT MARKERS ARE THE TOPOLOGY CONVENTION (item 57) ────────────────
    // On a network diagram the interface name is written INSIDE the device
    // box, at the point the link crosses its border. That is not decoration:
    // it is what makes the name unambiguous, because a port belongs to a
    // DEVICE and the box is the device. `patterns/topology-a` is the case —
    // six links, twelve `p*` labels, every one of them floating in the seam
    // between two tiers where the reader has to decide by eye which box each
    // belongs to, and Access Node 1's two are the pair that cannot be
    // decided at all.
    //
    // So in the `topology` genre an endpoint label carries its OWN NODE, and
    // the placement pass below anchors it at the BORDER CROSSING, just inside
    // the box, instead of 16 px out along the shaft. Everything else about
    // the request is unchanged — same kind, same font, same collision
    // scoring, same `other`-end affinity filter — so the batch-2 machinery
    // does the work and only the candidate family is new.
    //
    // The owner is read from the GEOMETRY rather than passed in: `p` is the
    // point on a border and the owner is the box that border belongs to.
    // Every `seg()` call passes the tail end with A's border point and the
    // head end with B's, so this is the same answer with no call site to
    // keep in step.
    const portOwner=p=>{
      if(doc.genre!=='topology'||!A||!B||A.boundary||B.boundary) return null;
      const d=(N)=>Math.hypot(Math.max(N.x-p[0],0,p[0]-(N.x+N.w)),
                              Math.max(N.y-p[1],0,p[1]-(N.y+N.h)));
      return A===B ? A : (d(A)<=d(B)?A:B);
    };
    const seg=(p,q,lbl,fs,other,tot)=>reqLabel({p,q,text:lbl,fs,col:ecol,halo,e,A,B,kind:'end',
                                                other,tot,port:portOwner(p)});
    const bus=busRoute.get(e);
    if(bus){
      const pts=bus.pts;
      // data-bus is written LAST so every reader that keys on the
      // `d=… fill=none stroke=… stroke-width=<edge width>` prefix is unaffected.
      // ONE TRUNK, ONE DASH (item 60). The shared trunk is stroked once per
      // member — that is the convention `data-bus` records — and each member's
      // dash pattern starts at ITS OWN path start, so three members whose legs
      // are different lengths lay three differently-phased dash patterns over
      // the same trunk and the gaps fill in: `bfd-session`'s admin trunk drew
      // SOLID purple under a legend that says the class is dashed, which is
      // the drawing contradicting the key. Every member's path ENDS at the
      // same point (the target's border), so aligning the phase there aligns
      // it along the whole shared run: the offset is whatever brings the
      // pattern to a period boundary at the path's end.
      const per=e.style==='dashed'?10:(e.style==='dotted'?6:0);
      const doff=per?' stroke-dashoffset="'+(((per-(runLen(pts)%per))%per).toFixed(2))+'"':'';
      // One member draws the head of the trunk; every member ends inside it, on the
      // same last corner, or the others would run on to the tip and square it off.
      SH=shaftOf(pts,false,wantsEnd,EW,wantsEnd?headScale(runLen(bus.headPts),1,EW):0);
      esvg.push('<path data-edge="'+edgeRef(e)+'" d="'+roundPath(SH.stroke,SH.hd)+'" fill="none" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash+doff+' data-bus="'+esc(bus.bus)+'"/>');
      occEdge(e,pts);
      noteSegs(e,pts);
      if(bus.dots) for(const d of bus.dots){
        lblsvg.push('<circle cx="'+d[0]+'" cy="'+d[1]+'" r="3" fill="'+col+'" stroke="none"/>');
        occ.add('dot',{x:d[0]-3,y:d[1]-3,w:6,h:6},null);
      }
      // ── A MERGE-BUS LABELS AT EACH MEMBER'S OWN BLOCK EDGE (item 54) ───
      // A merged bus used to carry ONE label, on the shared trunk, because
      // that is what "they all say the same thing" seemed to mean. It reads
      // wrong. The trunk is the part of the drawing that belongs to no
      // member, and a word out there names the RAIL; what a reader wants to
      // know at each exit is what LEAVING THIS BLOCK means, and the place
      // they look for it is the connection point.
      //
      // So the text moves to the LEG and the trunk carries none: every
      // member with a label registers it as an ENDPOINT-kind request on its
      // own first segment, which anchors it 16 px from the source border —
      // the same distance and the same machinery a port label uses. On
      // `patterns/state-b` that is four small `reset` texts at the four
      // exits and one unlabelled trunk.
      //
      // THE REPETITION IS THE POINT, NOT A DEFECT. The admission rule for a
      // bus is that every member says the SAME thing (one label, one stroke,
      // one dash), so per-leg labelling necessarily repeats that one word
      // once per exit. That is the direction: the merge is about the INK of
      // the route, not about suppressing the statement at each origin.
      // the trunk is drawn once by every member; the arrowhead is drawn ONCE
      // for the bus, which is the whole point of merging its ink.
      if(e.mid)
        reqLabel({p:pts[0],q:pts[1],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,
                  kind:'end',other:pts[pts.length-1],tot:runLen(pts)});
      if(bus.arrow&&wantsEnd) arrowTri(pts[pts.length-1],pts[pts.length-2],col,EW,SH.scale);
      continue;
    }
    // A SELF-TRANSITION IS EXEMPT FROM THE PINNED-ENDPOINT EXCLUSION
    // (item 64). The `!pinned` guard belongs to the CHANNEL
    // route below it: a channel back edge is planned in `chPlan`, which is
    // built over auto-layout lanes and has nothing to say about a box the
    // author placed, so a pinned back edge correctly falls through to the
    // straight route. A SELF-loop has no such dependency — its geometry is a
    // function of ONE box and a free side, both of which a pinned box has —
    // and sweeping it into the same exclusion made `pin` silently delete the
    // drawing: `borderPoint(A, A's own centre)` twice is the same point, so
    // the straight route emitted a zero-length `<line>` at the state's centre
    // with the trigger label printed across the state's name. Measured on
    // 0.4 over a pinned three-state triangle and a pinned two-state
    // pair: every self-transition length 0.0. The rule the exemption keeps is
    // one line — a self-transition draws the same way whether its state's
    // coordinate came from a pin or from the layout pass — so the side
    // selection below is REUSED as-is rather than duplicated for pins; a
    // second selection rule would be a second convention, and `DOMAIN-CONVENTION-DIRECTIVES` gives the
    // engine one. (`chBack` is always true here: `isBack` takes every
    // self-edge, and the `recip` pair test skips `e.a===e.b`.)
    if(chBack(e)&&(A===B||(!pinned(e.a)&&!pinned(e.b)))){
      // ── ROUTING-CHANGE ARCHITECTURE NOTE (`SELF-EDGE-DRAWING`/`EDGE-BEND-RETENTION`) ──────────
      // Edge labels are DEFERRED: every label is registered against its
      // FINAL segment geometry (reqLabel/lblReq above) and placed by ONE
      // greedy pass after all edges are drawn; arrowheads are computed from
      // final terminal points (arrowTri). Therefore a routing change made
      // HERE — upstream of reqLabel/noteSegs/arrowTri — gets label and
      // arrowhead re-placement for free. A change spliced into the emitted
      // SVG downstream, or made outside the engine, will strand both.
      // Two prototype rounds re-derived this the hard way (floating
      // arrowheads, orphaned labels): that was external splicing, not an
      // engine gap. Patch routing here; do not "fix" the label machinery.
      if(A===B){
        // Self-transition (`SELF-EDGE-DRAWING`): a small side loop on the node, the
        // convention of every drawing tool — never a lap of the figure
        // through the back-edge channel. Side order r,l,b,t; first side
        // whose loop box overlaps no other node wins (deterministic).
        //
        // THE LOOP AND THE CHANNEL SHARE THIS SIDE, AND THAT IS A KNOWN,
        // MEASURED, UNFIXED DEFECT. A loop hangs off one side of the box on
        // the box's MID line; a channel back edge leaves and enters on the
        // SAME side (right under vertical flow, bottom under horizontal) at
        // rows near that same mid line — so a state that both loops and takes
        // a channel route has a line drawn across a 20 px ornament. It is
        // CROSSING, not shared ink: measured over the whole corpus, no
        // self-loop shares more than 0 px of collinear ink with anything.
        // bfd-session is the only figure where it bites (turnstile's two loops
        // are clean), and there it is 12 crossings over four loops.
        //
        // THE OBVIOUS FIX WAS BUILT AND REJECTED, so it is not re-attempted
        // blind: treat the channel side as occupied and take the next free
        // side. bfd-session's crossings fall 15 -> 4 and every loop comes
        // clean — but DOWN, INIT and UP have only 'l' free (their 'b' and 't'
        // boxes sit on the spine, which loopHit does not test), and the left
        // of a scene is only PADL=18 px wide. Their three trigger labels were
        // placed at x = -102.6, -73.4 and -57.1 and CLIPPED OFF THE CANVAS —
        // three labels lost to buy eleven crossings, which is the wrong trade
        // in the direction label placement has been moving all week.
        // WHAT WOULD REOPEN IT: a left-margin mechanism for the scene (the
        // uniform-shift pattern bShift/chShift already use, applied before the
        // label pass), so a loop and its label can hang off the left at all.
        // Until then the loop stays on the channel side and the crossing is
        // recorded rather than papered over.
        const scy=A.y+A.h/2, scx=A.x+A.w/2;
        const mkLoop=sd=>sd==='r'?[[A.x+A.w,scy-8],[A.x+A.w+20,scy-8],[A.x+A.w+20,scy+8],[A.x+A.w,scy+8]]
          :sd==='l'?[[A.x,scy-8],[A.x-20,scy-8],[A.x-20,scy+8],[A.x,scy+8]]
          :sd==='b'?[[scx-8,A.y+A.h],[scx-8,A.y+A.h+20],[scx+8,A.y+A.h+20],[scx+8,A.y+A.h]]
          :[[scx-8,A.y],[scx-8,A.y-20],[scx+8,A.y-20],[scx+8,A.y]];
        const loopHit=pp=>{
          const x0=Math.min(...pp.map(p=>p[0]))-2, x1=Math.max(...pp.map(p=>p[0]))+2;
          const z0=Math.min(...pp.map(p=>p[1]))-2, z1=Math.max(...pp.map(p=>p[1]))+2;
          return nodes.some(n=>n!==A&&!n.boundary&&n.x<x1&&n.x+n.w>x0&&n.y<z1&&n.y+n.h>z0);
        };
        let sp=null;
        for(const sd of ['r','l','b','t']){ const pp=mkLoop(sd); if(!loopHit(pp)){ sp=pp; break; } }
        if(!sp) sp=mkLoop('r');
        SH=shaftOf(sp,wantsStart,wantsEnd,EW);
        esvg.push('<path data-edge="'+edgeRef(e)+'" d="'+roundPath(SH.stroke,SH.hd)+'" fill="none" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash+'/>');
        occEdge(e,sp);
        noteSegs(e,sp);
        // A self-loop's outer run is 16 px long, so sliding the label ALONG it
        // buys ~15 px and no escape at all from a line crossing it — and a
        // back edge leaves the same node on the same side at the same mid-y,
        // which is how bfd-session drew three self-loop labels with a line
        // through them. Parameters outside [0,1] are offered too: they park the
        // box just above or just below the loop, still hard against it, which
        // is a placement a reader still reads as belonging to the loop.
        if(e.mid) reqLabel({p:sp[1],q:sp[2],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:false,
                            ts:[0.5,0.2,0.8,-0.7,1.7,-1.4,2.4],tw:10});
        if(e.tail) seg(sp[0],sp[1],e.tail,TK.fsSmall,sp[3],runLen(sp));
        if(e.head) seg(sp[3],sp[2],e.head,TK.fsSmall,sp[0],runLen(sp));
        if(wantsStart) arrowTri(sp[0],sp[1],col,EW,SH.scale);
        if(wantsEnd)   arrowTri(sp[sp.length-1],sp[sp.length-2],col,EW,SH.scale);
        continue;
      }
      // back-edge (retry loop): polyline through a side channel beyond the
      // occupied lanes instead of a straight line hidden under the spine,
      // using the nested slot from the channel plan. Ring-eligible loops
      // wrap over the top and enter the hub's top edge; otherwise, when
      // the sideways run to the channel would cut through a sibling node,
      // the route drops into the inter-layer gap first.
      const lane=r=>(ranksArr[r]||[]).filter(n=>!n.virtual);
      const P=chPlan.get(e), ring=P.ring;
      const pts=[];
      // WHERE A BACK-EDGE LABEL GOES. It used to be registered on
      // the CHANNEL run — the long leg out in the side channel, past every node
      // in the figure. That is the furthest point on the route from either
      // endpoint, and every back edge's channel run is in the same channel, so
      // the labels landed in one column with nothing but proximity to say which
      // line each named (bfd-session parked three of them around x=1100 while
      // its four states occupied x 57-200). The label now rides the first
      // stretch of the route AS IT LEAVES THE SOURCE, where the reader can see
      // which box the line comes out of. The stub is capped so the candidate
      // parameters land the box beside the source rather than halfway to the
      // channel; a shorter first leg just uses all of itself. The cap has to
      // scale with the LABEL, not be a constant: at the middle of a stub the
      // box spans the midpoint plus and minus half its width, so a stub
      // shorter than the label puts the box back on top of the source box
      // whatever parameter is chosen (bfd-session's "Detect expired, Echo
      // failed" is 169 px wide and a fixed 64 px stub buried it in INIT).
      const srcStub=srcStubOf;
      if(horiz){             // channel runs below the lanes
        const chY=occB+28+P.slot;             // labels ride ON the channel
        const colR=r=>Math.max(...lane(r).map(n=>n.x+n.w));
        const blockedV=(y1,y2,xx,skip)=>nodes.some(n=>n!==skip&&!n.boundary&&n.x<xx&&n.x+n.w>xx&&n.y+n.h>y1&&n.y<y2);
        const sx=A===B?A.x+A.w*0.3:A.x+A.w/2+(P.su||0), tx=A===B?B.x+B.w*0.7:B.x+B.w*P.ef;
        if(A!==B&&blockedV(A.y+A.h,chY,sx,A)){
          const gx=colR(A.rank)+10+ring*7;
          pts.push([outSide(A,'r',A.y+A.h/2),A.y+A.h/2],[gx,A.y+A.h/2],[gx,chY]);
        } else pts.push([sx,outSide(A,'b',sx)],[sx,chY]);
        if(A!==B&&blockedV(B.y+B.h,chY,tx,B)){
          const gx=colR(B.rank)+10+ring*7;
          pts.push([gx,chY],[gx,B.y+B.h*P.ef],[outSide(B,'r',B.y+B.h*P.ef),B.y+B.h*P.ef]);
        } else pts.push([tx,chY],[tx,outSide(B,'b',tx)]);
        if(e.mid&&!P.bus){
          const ss=srcStub(pts,lblBox(e.mid)), c1=pts.findIndex(p=>p[1]===chY);
          reqLabel({p:ss[0],q:ss[1],alt:[pts[c1],pts[c1+1]],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:false});
        }
      } else if(P.ringOK){   // concentric ring: under, around, over, in
        const sx=A.x+A.w/2+(P.su||0);
        const gy=occB+14+ring*12, chX=occR+28+P.slot, topY=chTop-14-ring*12;
        pts.push([sx,outSide(A,'b',sx)],[sx,gy],[chX,gy],[chX,topY],[P.ex,topY],[P.ex,outSide(B,'t',P.ex)]);
        if(e.mid&&!P.bus){
          const ss=srcStub(pts,lblBox(e.mid)), c1=pts.findIndex(p=>p[0]===chX);
          reqLabel({p:ss[0],q:ss[1],alt:[pts[c1],pts[c1+1]],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:false});
        }
      } else {               // channel runs right of the lanes
        const chX=occR+28+P.slot;
        const laneB=r=>Math.max(...lane(r).map(n=>n.y+n.h));
        const blockedH=(x1,x2,yy,skip)=>nodes.some(n=>n!==skip&&!n.boundary&&n.y<yy&&n.y+n.h>yy&&n.x+n.w>x1&&n.x<x2);
        const sy=A===B?A.y+A.h*0.3:A.y+A.h/2+(P.su||0), ty=A===B?B.y+B.h*0.7:B.y+B.h*P.ef;
        if(A!==B&&blockedH(A.x+A.w,chX,sy,A)){
          const gy=laneB(A.rank)+10+ring*7;
          pts.push([A.x+A.w/2,outSide(A,'b',A.x+A.w/2)],[A.x+A.w/2,gy],[chX,gy]);
        } else pts.push([outSide(A,'r',sy),sy],[chX,sy]);
        if(A!==B&&blockedH(B.x+B.w,chX,ty,B)){
          const gy=laneB(B.rank)+10+ring*7;
          pts.push([chX,gy],[B.x+B.w*P.ef,gy],[B.x+B.w*P.ef,outSide(B,'b',B.x+B.w*P.ef)]);
        } else pts.push([chX,ty],[outSide(B,'r',ty),ty]);
        if(e.mid&&!P.bus){
          const ss=srcStub(pts,lblBox(e.mid)), c1=pts.findIndex(p=>p[0]===chX);
          reqLabel({p:ss[0],q:ss[1],alt:[pts[c1],pts[c1+1]],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:false});
        }
      }
      // A return-bus member's own leg is pts[0]->pts[1] on every form the plan
      // builds above; pts[1] is therefore where it joins the shared trunk. It is
      // recorded HERE, before the detour pass can splice points in front of it.
      if(P.bus&&pts.length>1){
        if(!busJoins.has(P.bus)) busJoins.set(P.bus,[]);
        busJoins.get(P.bus).push(pts[1]);
      }
      // non-incident nodes are obstacles for the channel runs too: a run
      // that would cut through a sibling (e.g. a pinned node parked on the
      // escape lane) detours around it instead of drawing across it. When
      // spanning the following corner point gives a shorter total run than
      // detour + remaining leg (a detour "spike"), the corner is dropped.
      const obsN=nodes.filter(n=>n!==A&&n!==B&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}))
        .concat(lblObs(e));
      const plen=pp=>{let s=0;for(let k=0;k+1<pp.length;k++)s+=Math.hypot(pp[k+1][0]-pp[k][0],pp[k+1][1]-pp[k][1]);return s;};
      // A SHORTCUT THAT BUYS A CROSSING IS NOT A SHORTCUT (item 45a). The
      // spike-prune below trades a planned channel corner for a straight span
      // whenever the span is shorter. It measures LENGTH and nothing else, so
      // on `showcase/arp-resolution` — where the element-label obstacle above
      // is what first pushed the shaft off the label — it happily replaced the
      // orthogonal channel corner with a long diagonal straight across the
      // broadcast arrow. Ink went down, the reader's job got harder. The prune
      // therefore also asks whether the span crosses a line already on the
      // canvas; `edgeSegs` holds exactly those, in draw order.
      const xseg=(a1,a2,b1,b2)=>{
        const d=(p1,p2,p3)=>(p2[0]-p1[0])*(p3[1]-p1[1])-(p2[1]-p1[1])*(p3[0]-p1[0]);
        const d1=d(a1,a2,b1), d2=d(a1,a2,b2), d3=d(b1,b2,a1), d4=d(b1,b2,a2);
        return ((d1>0)!==(d2>0))&&((d3>0)!==(d4>0));
      };
      const spanCuts=pp=>{
        for(let k=0;k+1<pp.length;k++)
          for(const g of edgeSegs) if(g.e!==e&&xseg(pp[k],pp[k+1],g.p,g.q)) return true;
        return false;
      };
      for(let i=0;i+1<pts.length;i++){
        const d=routeAround(pts[i],pts[i+1],obsN);
        if(!d) continue;
        let ins=d.slice(1,-1), drop=0;
        if(i+2<pts.length){
          const span=segHitsObs(pts[i],pts[i+2],obsN)
            ?routeAround(pts[i],pts[i+2],obsN):[pts[i],pts[i+2]];
          if(span&&!spanCuts(span)&&plen(span)<plen(d)+Math.hypot(pts[i+2][0]-pts[i+1][0],pts[i+2][1]-pts[i+1][1])-1e-6){
            ins=span.slice(1,-1); drop=1;
          }
        }
        pts.splice(i+1,drop,...ins);
        i+=ins.length;
      }
      // RETURN BUS (item 46): the collapsed members draw the same trunk, so the
      // path carries `data-bus` for exactly the reason the forward bus does —
      // it is what lets a reader (and `layout-lint`'s coincident term) tell a
      // deliberate shared trunk from two lines hidden under each other. Written
      // LAST, after stroke-width, so no existing reader breaks.
      SH=shaftOf(pts,wantsStart,wantsEnd,EW);
        esvg.push('<path data-edge="'+edgeRef(e)+'" d="'+roundPath(SH.stroke,SH.hd)+'" fill="none" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash
        +(P.bus?' data-bus="'+esc(P.bus)+'"':'')+'/>');
      occEdge(e,pts);
      noteSegs(e,pts);
      if(P.busTail){
        // JUNCTION DOTS. Every member's OWN leg ends where the shared run
        // begins — pts[1] on every route form the channel plan builds (the drop
        // to the rail, the reach out to the trunk) — so the joins are collected
        // as the members draw and the last one dots them. The join FARTHEST
        // from the arrival is the rail's own end: a corner, not a junction, and
        // the forward bus does not dot its corners either.
        const jx=(busJoins.get(P.bus)||[]).slice(), tip=pts[pts.length-1];
        if(jx.length>1){
          let far=0;
          for(let i2=1;i2<jx.length;i2++)
            if(Math.hypot(jx[i2][0]-tip[0],jx[i2][1]-tip[1])>Math.hypot(jx[far][0]-tip[0],jx[far][1]-tip[1])) far=i2;
          jx.splice(far,1);
        }
        for(const d of jx){
          lblsvg.push('<circle cx="'+d[0]+'" cy="'+d[1]+'" r="3" fill="'+col+'" stroke="none"/>');
          occ.add('dot',{x:d[0]-3,y:d[1]-3,w:6,h:6},null);
        }
      }
      // ITEM 54: the label rides the member's OWN leg, at its origin block's
      // edge, and the shared trunk carries none. See the forward bus above
      // for why — the trunk belongs to no member, and the connection point
      // is where a branch's meaning is read.
      if(e.mid&&P.bus)
        reqLabel({p:pts[0],q:pts[1],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,
                  kind:'end',other:pts[pts.length-1],tot:runLen(pts)});
      if(e.tail) seg(pts[0],pts[1],e.tail,TK.fsSmall,pts[pts.length-1],runLen(pts));
      if(e.head) seg(pts[pts.length-1],pts[pts.length-2],e.head,TK.fsSmall,pts[0],runLen(pts));
      if(wantsStart&&(!P.bus||P.busTail)) arrowTri(pts[0],pts[1],col,EW,SH.scale);
      if(wantsEnd&&(!P.bus||P.busTail))   arrowTri(pts[pts.length-1],pts[pts.length-2],col,EW,SH.scale);
      continue;
    }
    // ── corridor route (items 41/46): side chosen by occupancy, lane by
    //    distance from the shared target. Same detour and label discipline as
    //    the channel routes — a corridor is a channel the figure chose.
    const lrPts=longRoute(e);
    if(lrPts){
      SH=shaftOf(lrPts,wantsStart,wantsEnd,EW);
        esvg.push('<path data-edge="'+edgeRef(e)+'" d="'+roundPath(SH.stroke,SH.hd)+'" fill="none" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash+'/>');
      occEdge(e,lrPts);
      noteSegs(e,lrPts);
      if(e.mid){
        // WHICH LEG CARRIES THE LABEL, and it is the OPPOSITE of the channel
        // router's answer. A channel run is the figure's outermost lane, so a
        // label out there says nothing about which line it names and the stub
        // wins. A CORRIDOR was chosen precisely because that margin is free —
        // that is the whole selection rule — so its long run is the clear ink
        // and the stub is the squeezed end, wedged between a source and the
        // figure's edge. Measured on dhcp-client: stub-first put
        // "server refuses / NAK -> drop IP" into the RENEWING/REBINDING corner
        // and took `lblcol` 2 -> 5; run-first leaves it on the open margin. The
        // stub stays as the ALTERNATE, so a corridor whose run is busy can
        // still fall back to it.
        const ss=srcStubOf(lrPts,lblBox(e.mid));
        let bi=0,bl=-1;
        for(let i=0;i+1<lrPts.length;i++){
          const dxx=lrPts[i+1][0]-lrPts[i][0], dyy=lrPts[i+1][1]-lrPts[i][1];
          if(Math.abs(dxx)>0.5&&Math.abs(dyy)>0.5) continue;   // axis-aligned runs only
          const l=Math.hypot(dxx,dyy);
          if(l>bl){ bl=l; bi=i; }
        }
        // ...WITH ONE EXCEPTION, AND IT IS THE FLOWCHART CONVENTION (`FLOWCHART-ROLE-KEYWORDS`).
        // A short branch marker leaving a decision — `yes`, `no` — names that
        // BRANCH, and it reads as the branch's name only next to the decision.
        // The placement pass already knows this (its `branch` test), and it is
        // reachable only from the FIRST segment, so a corridor whose label is a
        // branch marker hands the stub back the primary carrier: flowchart-b's
        // left-margin `no` otherwise sat halfway down the figure, level with the
        // OTHER `no`, naming neither.
        const branch=A.role==='decision'&&String(e.mid).length<=3&&!String(e.mid).includes('\n');
        if(bl<0||branch) reqLabel({p:ss[0],q:ss[1],alt:bl<0?null:[lrPts[bi],lrPts[bi+1]],
          text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:true});
        else reqLabel({p:lrPts[bi],q:lrPts[bi+1],alt:[ss[0],ss[1]],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:false});
      }
      if(e.tail) seg(lrPts[0],lrPts[1],e.tail,TK.fsSmall,lrPts[lrPts.length-1],runLen(lrPts));
      if(e.head) seg(lrPts[lrPts.length-1],lrPts[lrPts.length-2],e.head,TK.fsSmall,lrPts[0],runLen(lrPts));
      if(wantsStart) arrowTri(lrPts[0],lrPts[1],col,EW,SH.scale);
      if(wantsEnd)   arrowTri(lrPts[lrPts.length-1],lrPts[lrPts.length-2],col,EW,SH.scale);
      continue;
    }
    const chain=chains.get(e);
    if(chain){
      // multi-layer edge: polyline through its reserved waypoint lane;
      // each waypoint contributes an entry and an exit port so the run
      // through a layer is parallel to it and diagonals stay in the gaps
      const pts=[];
      let px=A.x+A.w/2, py=A.y+A.h/2;
      for(const v of chain.slice(1,-1)){
        const cx=v.x+v.w/2, cy=v.y+v.h/2;
        let p=horiz?[v.x,cy]:[cx,v.y], q=horiz?[v.x+v.w,cy]:[cx,v.y+v.h];
        if(horiz? px>cx : py>cy){ const t=p; p=q; q=t; }
        pts.push(p,q); px=q[0]; py=q[1];
      }
      const p0=borderPoint(A,pts[0][0],pts[0][1]);
      const p1=borderPoint(B,pts[pts.length-1][0],pts[pts.length-1][1]);
      pts.unshift(p0); pts.push(p1);
      // the middle waypoint's own port run carries the label; capture it now,
      // before collinear simplification renumbers the point list
      let midSeg=null;
      if(e.mid){ const j=Math.floor((chain.length-3)/2); midSeg=[pts[1+2*j],pts[2+2*j]]; }
      // Obstacle avoidance on the chain run: the excursion clamp pulls a long
      // forward run in toward its own endpoints, which can make a connector
      // segment graze a node the edge does not touch. routeAround detours only
      // segments that actually hit an obstacle (it returns null otherwise), so
      // clean chains — every chain before this change — are left byte-for-byte
      // unchanged; only a clamped segment that would pierce a node gets bent
      // around it. This keeps the edge-through-node count from regressing while
      // the clamp does its job. Same obstacle set the straight edges use.
      {
        const obs=nodes.filter(n=>n!==A&&n!==B&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}));
        for(let i=0;i+1<pts.length;i++){
          const d=routeAround(pts[i],pts[i+1],obs);
          if(!d) continue;
          const ins=d.slice(1,-1);
          if(midSeg&&midSeg[0]===pts[i]&&midSeg[1]===pts[i+1]&&ins.length) midSeg=[pts[i],ins[0]];
          pts.splice(i+1,0,...ins); i+=ins.length;
        }
      }
      // Collapse collinear interior points: home-anchored waypoints line up, so
      // the per-rank entry/exit ports leave long straight runs punctuated by
      // redundant vertices. Dropping points that lie on the segment between
      // their neighbours turns a 40-point staircase into the 2–4 bends a
      // dummy-vertex chain should have, without moving the drawn line.
      simplifyPts(pts);
      // Waypoint prune (`EDGE-BEND-RETENTION`): after collinear simplification a
      // chain can still carry a staircase of near-collinear jogs — the drift
      // clamp allows only a few px of sideways movement per rank, so a run
      // that wants to move 35px sideways alternates short diagonals and
      // verticals that Douglas-Peucker cannot collapse (each angle differs).
      // The rule: an interior waypoint SURVIVES only if removing it would
      // make the edge pierce something. Obstacles are the same set the
      // straight-edge router uses below: non-incident nodes, plus group
      // boxes when NEITHER endpoint lies inside (a run through a group
      // interior asserts membership the figure does not declare). Fixed
      // left-to-right scan to fixpoint — deterministic. Endpoints are then
      // re-derived so the edge leaves its node facing the first bend, and
      // each re-derived terminal segment is re-checked: if it would hit an
      // obstacle the old endpoint stays.
      {
        const pobs=nodes.filter(n=>n!==A&&n!==B&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}));
        const ep0=pts[0], ep1=pts[pts.length-1];
        for(const k in gBox){
          const b=gBox[k];
          const inG=(px,py)=>px>b.x0&&px<b.x1&&py>b.yA&&py<b.yB;
          if(!inG(ep0[0],ep0[1])&&!inG(ep1[0],ep1[1]))
            pobs.push({x:b.x0,y:b.yA,w:b.x1-b.x0,h:b.yB-b.yA});
        }
        let ch=true, pruned=false;
        while(ch){ ch=false;
          for(let i=1;i+1<pts.length;i++)
            if(!segHitsObs(pts[i-1],pts[i+1],pobs)){ pts.splice(i,1); ch=true; pruned=true; i--; }
        }
        // untouched chains stay byte-identical: endpoints and the label
        // segment are only re-derived when the prune removed a waypoint
        if(pruned){
        const nb0=borderPoint(A,pts[1][0],pts[1][1]);
        if(!segHitsObs(nb0,pts[1],pobs)) pts[0]=nb0;
        const nb1=borderPoint(B,pts[pts.length-2][0],pts[pts.length-2][1]);
        if(!segHitsObs(nb1,pts[pts.length-2],pobs)) pts[pts.length-1]=nb1;
        // two points left: each end was checked against the OTHER end's old
        // position, not against the other end's new one, so the pair can move
        // together onto a node's corner. The hit test insets each
        // box by 2 px, which lets a line sink 2 px into a corner and read as
        // touching it; the pair is judged against boxes grown by 4 px instead,
        // and keeps the pruned ends when it fails that.
        if(pts.length===2){
          const gr=pobs.map(o=>({x:o.x-4,y:o.y-4,w:o.w+8,h:o.h+8}));
          if(segHitsObs(pts[0],pts[1],gr)){ pts[0]=ep0; pts[1]=ep1; }
        }
        if(midSeg){ let bi=0,bl=-1;
          for(let i=0;i+1<pts.length;i++){
            const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);
            if(l>bl){ bl=l; bi=i; }
          }
          midSeg=[pts[bi],pts[bi+1]];
        }
        }
      }
      SH=shaftOf(pts,wantsStart,wantsEnd,EW);
        esvg.push('<path data-edge="'+edgeRef(e)+'" d="'+roundPath(SH.stroke,SH.hd)+'" fill="none" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash+'/>');
      occEdge(e,pts);
      noteSegs(e,pts);
      if(midSeg) reqLabel({p:midSeg[0],q:midSeg[1],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:false});
      if(e.tail) seg(p0,pts[1],e.tail,TK.fsSmall,p1,runLen(pts));
      if(e.head) seg(p1,pts[pts.length-2],e.head,TK.fsSmall,p0,runLen(pts));
      if(wantsStart) arrowTri(pts[0],pts[1],col,EW,SH.scale);
      if(wantsEnd)   arrowTri(pts[pts.length-1],pts[pts.length-2],col,EW,SH.scale);
      continue;
    }
    // The geometry of a straight line, as a
    // function of the edge alone. It reads `sqEnds` (the square ends of EARLIER
    // edges) and writes this edge's own; it is called here, in loop order, so the
    // order of those reads and writes is exactly what it was. Nothing in it draws.
    const straightGeom=(e,A,B)=>{
      const ax=A.x+A.w/2, ay=A.y+A.h/2, bx=B.x+B.w/2, by=B.y+B.h/2;
      let [x1,yy1]=borderPoint(A,bx,by), [x2,yy2]=borderPoint(B,ax,ay);
      const ap=apOff.get(e);   // anti-parallel fan-out (labels ride along)
      const banded=A.band||B.band;
      let sqAx=null;           // 'v' or 'h' once the line runs square
      let sqSides=null;        // the sides of A and B the square line meets
      // ── A LINE BETWEEN TWO PINNED NODES RUNS SQUARE ACROSS THE GAP ─────────
      // Two rectangles separated along one axis whose extents overlap on the
      // other: when one node's centre, projected across the gap, falls inside
      // the other's facing border, the line runs perpendicular to both borders
      // through that point, in place of centre to centre. A narrow node over a
      // wide bar then drops straight onto it, as layered drawings do; centre to
      // centre made every node but the one in line lean toward the bar's middle
      // (hub report, 2026-12-14: `wide-bar-slant`). The narrower node's centre
      // wins, so the line leaves the node it belongs to from its middle; the
      // point must clear the far border's corners by SQ_IN so the line never
      // lands on a rounded corner. Curved shapes keep centre to centre: a
      // perpendicular there would not meet the outline square.
      // ONLY BETWEEN TWO PINNED NODES: there the author has said that position
      // is the message (core §0 item 7), and no automatically laid-out figure
      // moves. And only when the square line is CLEAN, else centre to centre
      // stays: it must cross no node, group band or group name it would not
      // cross anyway (a first attempt, 2026-12-18, drew square lines through
      // group names), and its ends must keep SQ_GAP from every other line's end
      // on the same node, so two arrowheads never land on one point.
      const sqPin=id=>doc.pins&&doc.pins[id]!==undefined&&doc.pins[id].fx!==null;
      if(!banded&&A!==B&&sqPin(e.a)&&sqPin(e.b)&&shapeAxes(A).p===Infinity&&shapeAxes(B).p===Infinity){
        const SQ_IN=8, SQ_GAP=14;
        // the lateral interval of a node's side that may carry the square line:
        // a rounded node uses sideSpan (its corner arcs are wider than
        // SQ_IN, a stadium end collapses to its midpoint); boxes keep SQ_IN
        const span=(n,side,lo,hi)=>{
          if(n.shape!=='rounded') return [lo+SQ_IN,hi-SQ_IN];
          const s2=sideSpan(n,side); return [s2[0]-1e-6,s2[1]+1e-6];
        };
        const sq=(lo1,hi1,lo2,hi2,c1,c2,sa,sb)=>{
          const w1=hi1-lo1, w2=hi2-lo2;
          const f1=span(B,sb,lo2,hi2), f2=span(A,sa,lo1,hi1);
          const first=w1<=w2?[c1,f1[0],f1[1]]:[c2,f2[0],f2[1]], second=w1<=w2?[c2,f2[0],f2[1]]:[c1,f1[0],f1[1]];
          for(const [c,lo,hi] of [first,second]) if(c>=lo&&c<=hi) return c;
          return null;
        };
        let cand=null;
        if(A.y+A.h<B.y||B.y+B.h<A.y){
          const down=A.y<B.y;
          const x=sq(A.x,A.x+A.w,B.x,B.x+B.w,ax,bx,down?'b':'t',down?'t':'b');
          if(x!==null){ cand=[[x,down?A.y+A.h:A.y],[x,down?B.y:B.y+B.h],'v',down?'b':'t',down?'t':'b']; }
        } else if(A.x+A.w<B.x||B.x+B.w<A.x){
          const right=A.x<B.x;
          const y=sq(A.y,A.y+A.h,B.y,B.y+B.h,ay,by,right?'r':'l',right?'l':'r');
          if(y!==null){ cand=[[right?A.x+A.w:A.x,y],[right?B.x:B.x+B.w,y],'h',right?'r':'l',right?'l':'r']; }
        }
        if(cand&&(Math.abs(cand[0][0]-x1)>0.5||Math.abs(cand[0][1]-yy1)>0.5||Math.abs(cand[1][0]-x2)>0.5||Math.abs(cand[1][1]-yy2)>0.5)){
          const [p,q]=cand;
          // obstacles: every non-incident node, every group band neither end is
          // inside, and EVERY group name (padded), its own group's included
          const sob=nodes.filter(n=>n!==A&&n!==B&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}));
          for(const k in gBox){ const b=gBox[k];
            const inG=(px,py)=>px>b.x0&&px<b.x1&&py>b.yA&&py<b.yB;
            if(!inG(p[0],p[1])&&!inG(q[0],q[1])) sob.push({x:b.x0,y:b.yA,w:b.x1-b.x0,h:b.yB-b.yA}); }
          for(const o of nameObs) sob.push(padded(o));
          for(const o of extObs) if(o.id!==e.a&&o.id!==e.b) sob.push(padded(o));
          let clean=!segHitsObs(p,q,sob);
          // ends: every other straight line on A or B, at its centre-to-centre end
          // a line of the SAME node pair is not a neighbour to keep clear of:
          // both run square and the fan below spreads them across themselves
          if(clean) for(const f of edges){
            if(f===e||!clean) continue;
            if((f.a===e.a&&f.b===e.b)||(f.a===e.b&&f.b===e.a)) continue;
            for(const [nd,pt] of [[A,p],[B,q]]){
              const oid=f.a===nd.id?f.b:(f.b===nd.id?f.a:null);
              if(oid===null) continue;
              const O=endOf(oid); if(!O) continue;
              const fe=(sqEnds.get(f)||{})[nd.id]||borderPoint(nd,O.x+O.w/2,O.y+O.h/2);
              if(Math.hypot(fe[0]-pt[0],fe[1]-pt[1])<SQ_GAP){ clean=false; break; }
            }
          }
          if(clean){ [x1,yy1]=p; [x2,yy2]=q; sqAx=cand[2]; sqSides=[cand[3],cand[4]]; sqEnds.set(e,{[e.a]:p,[e.b]:q}); }
        }
      }
      if(banded){
        // a band end is the border point nearest the other end; the other end
        // then faces that point. A fan offset moves the aim, not the anchor, so
        // both ends stay on their borders.
        const o=ap||[0,0];
        if(A.band&&B.band){
          // two bands aim at the point midway between them, which is the same
          // point whichever way the edge is written, so a pair written in
          // opposite directions fans to opposite sides
          const mx=(ax+bx)/2+o[0], my=(ay+by)/2+o[1];
          [x1,yy1]=bandPoint(A,mx,my); [x2,yy2]=bandPoint(B,x1,yy1); [x1,yy1]=bandPoint(A,x2,yy2);
        }
        // the NODE end moves by the same offset, so a fanned pair stays two
        // parallel lines instead of meeting at the node (release review,
        // 2026-12-18); unfanned lines are unchanged
        else if(A.band){ [x1,yy1]=bandPoint(A,bx+o[0],by+o[1]);
          [x2,yy2]=borderPoint(o[0]||o[1]?Object.assign({},B,{x:B.x+o[0],y:B.y+o[1]}):B,x1,yy1); }
        else { [x2,yy2]=bandPoint(B,ax+o[0],ay+o[1]);
          [x1,yy1]=borderPoint(o[0]||o[1]?Object.assign({},A,{x:A.x+o[0],y:A.y+o[1]}):A,x2,yy2); }
      }
      else if(ap&&sqAx){
        // the fan was computed across the centre-to-centre line; a square line
        // fans across ITSELF, so both ends stay on their borders
        const m=Math.hypot(ap[0],ap[1]), sg=(sqAx==='v'?(ap[0]||ap[1]):(ap[1]||ap[0]))<0?-1:1;
        // each end goes back on its node's outline at the shifted lateral
        // coordinate: a shift into a rounded corner zone lands on the arc
        if(sqAx==='v'){ x1+=sg*m; x2+=sg*m; yy1=attach(A,sqSides[0],x1)[1]; yy2=attach(B,sqSides[1],x2)[1]; }
        else { yy1+=sg*m; yy2+=sg*m; x1=attach(A,sqSides[0],yy1)[0]; x2=attach(B,sqSides[1],yy2)[0]; }
      }
      else if(ap){
        // the fan moves both ends by the same vector; an end shifted off a curved
        // outline, or off a box side it was not parallel to, is put back where
        // THE SHIFTED LINE meets the node's outline — not by a ray from
        // the centre, which would bring the two lines of a pair back together
        const P=[x1+ap[0],yy1+ap[1]], d=[x2-x1,yy2-yy1];
        const hit=(n,t0)=>{
          let best=null;
          for(const t of lineHits(n,P,d)) if(best===null||Math.abs(t-t0)<Math.abs(best-t0)) best=t;
          return best;
        };
        const tA=hit(A,0), tB=hit(B,1);
        x1=tA===null?P[0]:P[0]+tA*d[0]; yy1=tA===null?P[1]:P[1]+tA*d[1];
        x2=tB===null?x2+ap[0]:P[0]+tB*d[0]; yy2=tB===null?yy2+ap[1]:P[1]+tB*d[1];
      }
      // a nearly straight line between opposite sides is drawn along the axis; a
      // fanned, banded or square line, and a pair of pinned rectangles (which
      // the square rule above handles at any offset), keep their ends
      if(!banded&&!ap&&!sqAx&&A!==B&&!(sqPin(e.a)&&sqPin(e.b)&&shapeAxes(A).p===Infinity&&shapeAxes(B).p===Infinity)){
        const sn=axisSnap(e,A,B,[x1,yy1],[x2,yy2]);
        if(sn){ [x1,yy1]=sn[0]; [x2,yy2]=sn[1]; }
      }
      // group boxes and non-incident nodes are routing obstacles: a straight
      // run that pierces a node it does not touch, or a group box it neither
      // starts nor ends inside, detours around the obstacle boundary instead
      // (routeAround). Obstacle-free edges keep the plain line unchanged.
      let route=null;
      if(A!==B){
        const obs=nodes.filter(n=>n!==A&&n!==B&&!n.boundary).map(n=>({x:n.x,y:n.y,w:n.w,h:n.h}))
          .concat(lblObs(e));
        for(const k in gBox){
          const b=gBox[k];
          // the band an edge ends ON is not in its way: the anchor is the
          // nearest border point, so the line arrives from outside
          if(banded&&(k===e.a||k===e.b)) continue;
          const inG=(px,py)=>px>b.x0&&px<b.x1&&py>b.yA&&py<b.yB;
          if(!inG(x1,yy1)&&!inG(x2,yy2))
            obs.push({x:b.x0,y:b.yA,w:b.x1-b.x0,h:b.yB-b.yA});
        }
        route=routeAround([x1,yy1],[x2,yy2],obs);
        if(route){           // leave the node facing the first/last bend
          route[0]=anchor(A,route[1][0],route[1][1]);
          route[route.length-1]=anchor(B,route[route.length-2][0],route[route.length-2][1]);
        }
      }
      return {ax,ay,bx,by,x1,yy1,x2,yy2,ap,banded,sqAx,sqSides,route};
    };
    let {ax,ay,bx,by,x1,yy1,x2,yy2,ap,banded,sqAx,sqSides,route}=straightGeom(e,A,B);
    if(route){
      SH=shaftOf(route,wantsStart,wantsEnd,EW);
        esvg.push('<path data-edge="'+edgeRef(e)+'" d="'+roundPath(SH.stroke,SH.hd)+'" fill="none" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash+'/>');
      occEdge(e,route);
      noteSegs(e,route);
      if(e.mid){             // the longest segment carries the mid label
        let bi=0,bl=-1;
        for(let i=0;i+1<route.length;i++){
          const l=Math.hypot(route[i+1][0]-route[i][0],route[i+1][1]-route[i][1]);
          if(l>bl){ bl=l; bi=i; }
        }
        reqLabel({p:route[bi],q:route[bi+1],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:bi===0});
      }
      if(e.tail) seg(route[0],route[1],e.tail,TK.fsSmall,route[route.length-1],runLen(route));
      if(e.head) seg(route[route.length-1],route[route.length-2],e.head,TK.fsSmall,route[0],runLen(route));
      if(wantsStart) arrowTri(route[0],route[1],col,EW,SH.scale);
      if(wantsEnd)   arrowTri(route[route.length-1],route[route.length-2],col,EW,SH.scale);
      continue;
    }
    SH=shaftOf([[x1,yy1],[x2,yy2]],wantsStart,wantsEnd,EW);
    esvg.push('<line data-edge="'+edgeRef(e)+'" x1="'+SH.stroke[0][0]+'" y1="'+SH.stroke[0][1]+'" x2="'+SH.stroke[1][0]+'" y2="'+SH.stroke[1][1]+'" stroke="'+col+'" stroke-width="'+weightW(e.weight,TK.swEdge)+'"'+dash+'/>');
    occEdge(e,[[x1,yy1],[x2,yy2]]);
    noteSegs(e,[[x1,yy1],[x2,yy2]]);
    if(e.mid)
      reqLabel({p:[x1,yy1],q:[x2,yy2],text:e.mid,fs:TK.fsLabel,col:lcol,halo,e,A,B,kind:'mid',first:true});
    // endpoint labels at the tail/head positions (three-position model, `EDGE-LABEL-PLACEMENT`)
    if(e.tail) seg([x1,yy1],[x2,yy2],e.tail,TK.fsSmall,[x2,yy2],runLen([[x1,yy1],[x2,yy2]]));
    if(e.head) seg([x2,yy2],[x1,yy1],e.head,TK.fsSmall,[x1,yy1],runLen([[x1,yy1],[x2,yy2]]));
    if(wantsStart) arrowTri([x1,yy1],[x2,yy2],col,EW,SH.scale);
    if(wantsEnd)   arrowTri([x2,yy2],[x1,yy1],col,EW,SH.scale);
  }
  // 0.5: THREE OR MORE labelled links between one pair of nodes
  // each get a SLOT along the run, (k+1)/(n+1) in document order, measured
  // from the pair's first id so `a--b` and `b--a` share one ordering. The
  // default parameters (0.5, 0.38, 0.62, 0.28, 0.72) span only the middle 44 %
  // of the run, so five labels were stacked 4 to 10 px apart in it; the seam
  // pass above makes the run long enough to hold one line per slot. One or two
  // labels keep the default set of positions. Under horizontal flow a pair
  // on two ranks is NOT slotted: its labels sit side by side across the run,
  // and slotting them scored worse on conformance 252.
  const parSlot=new Map();
  { const per=Object.create(null);
    for(const e of doc.edges){ if(!e.mid||e.a===e.b) continue;
      // Slots go where the pass above made room along the run: under
      // vertical flow a pair on two ranks (the seam), under horizontal flow
      // a pair in one rank (the cross-axis gap). The other
      // pairings run across the room, and slots there stacked the labels.
      const A=byId[e.a],B=byId[e.b];
      if(!A||!B||A.rank===undefined||B.rank===undefined) continue;
      if(horiz ? A.rank!==B.rank : A.rank===B.rank) continue;
      const k=e.a<e.b?e.a+'\u0000'+e.b:e.b+'\u0000'+e.a; (per[k]||(per[k]=[])).push(e); }
    for(const k in per){ const g=per[k]; if(g.length<3) continue;
      const lo=k.split('\u0000')[0];
      g.forEach((e,i)=>{ const t=(i+1)/(g.length+1); parSlot.set(e,{t:e.a===lo?t:1-t,h:1/(g.length+1)}); }); } }
  // ── edge-label placement: candidates + greedy collision-aware choice ─────
  // For each registered label the carrying segment is sampled at several
  // parameters t and on both sides of the line, giving a small candidate set.
  // Candidates are scored by overlap area against everything already on the
  // canvas — the labels placed before it (document order), the node boxes,
  // the arrowheads, and the other edges — plus a pull back toward the
  // preferred point on the segment.  The lowest score wins.  No randomness,
  // no iteration to a fixed point: one deterministic pass.
  // `DRAWN-ANNOTATION-FORM`: this block used to be guarded by `if(lblReq.length)`,
  // with `obst`, `ovl`, `segHit` and `placed` local to it. The note pass below
  // is a SECOND claimant on exactly that machinery and must see exactly the
  // same `placed` list — a note that did not know where the edge labels went
  // could not yield to them, which is the first of the four placement rules.
  // So the scaffolding is hoisted and only the LOOP keeps the guard.
  // The node's own drawn label, computed by the SAME formulas the node pass
  // emits it with (shrink-to-fit included), so the obstacle and the drawing
  // cannot disagree about where a name is. (Hoisted to scene scope.)
  const nodeInk=n=>{
    if(!n||!n.label) return null;
    const T=fitNode(n);
    const lw=textWMax(n.label,T.fs,false), lh=T.lines.length*T.fs*1.15;
    return {x:n.x+n.w/2-lw/2, y:n.y+n.h/2+bodyDy(n)-lh/2, w:lw, h:lh};
  };
  // The glyph ink of the node's label where the node pass writes it, one box per
  // line. `nodeInk` above is a single LINE box, with leading on both sides and as
  // wide as the widest line; a port name inside the node is judged against this
  // one, so the room beside a short line counts as room.
  const nodeTextInk=n=>{
    if(!n||!n.label) return [];
    const T=fitNode(n), y=n.y+n.h/2+bodyDy(n)+T.fs*TEXT_BASE, mid=(T.lines.length-1)/2;
    return T.lines.map((t,i)=>inkBoxOf(n.x+n.w/2, y+(i-mid)*lineH(T.fs), T.fs, 'middle', t)).filter(b=>b.w>0);
  };
  const growBox=(b,g)=>({x:b.x-g, y:b.y-g, w:b.w+2*g, h:b.h+2*g});
  // ── MARKS THE LABEL PASS MUST SEE, REGISTERED BEFORE IT ──
  // The node outlines and their text, the bundle rings, the thresholds and the band
  // captions used to be drawn after the labels were placed, so the labels could not
  // see them. Each is now computed here, once, and registered; the drawing code below
  // reads the same lists, so the registry and the drawing cannot disagree.
  for(const n of nodes){
    if(n.boundary) continue;
    occ.add('node',occStroked(n.x,n.y,n.w,n.h,weightW(n.weight,TK.swNode)),n.id);
    const ni=nodeInk(n);
    if(ni) occ.add('nodeText',ni,n.id);
  }
  // the node's label box as the band captions read it (item 49): an empty label is a zero-width box
  const nodeLbl=new Map();
  for(const n of nodes){
    if(n.boundary) continue;
    const ni=nodeInk(n)||{x:n.x+n.w/2, y:n.y+n.h/2-FONT*1.15/2, w:0, h:FONT*1.15};
    nodeLbl.set(n.id,{x0:ni.x, x1:ni.x+ni.w, y0:ni.y, y1:ni.y+ni.h});
  }
  for(const t of zsort(doc.trunks)){
    const R=rings.get(t); if(!R||R.solo) continue;
    // the ring's box, plus its own geometry: the ring term hits the ellipse, not the box
    occ.add('ring',{x:R.cx-R.hw,y:R.cy-R.hh,w:2*R.hw,h:2*R.hh,geom:{R:R,rL:R.rL,rA:R.rA,solo:R.solo,pairs:t.pairs}},null);
  }
  const thrList=[];
  for(const gl of zsort(doc.thresholds)){
    const gn=byId[gl.target];
    const B=gBox[gl.target] || (gn ? {x0:gn.x, x1:gn.x+gn.w, yA:gn.y, yB:gn.y+gn.h} : null);
    if(!B) continue;
    const ly=B.yB-(B.yB-B.yA)*gl.pct/100;
    thrList.push({gl,gn,B,ly});
    occ.add('threshold',{pts:[[B.x0,ly],[B.x1,ly]],sw:(gl.pct>=100?TK.swThresholdFull:TK.swThreshold)},gn?gn.id:null);
    occ.add('threshold',occText(B.x1+8,ly+4,TK.fsLabel,'start',gl.label),gn?gn.id:null);
  }
  // band labels (`BAND-LABEL-STATUS`). The RECT is painted with its target — under
  // the nodes for a group-scope band, with the node for a node-scope one — so
  // the label cannot ride along there: it would be occluded by whatever sits on
  // top. It is written here instead, in the same top layer as the threshold
  // labels, CENTRED INSIDE the band's own rectangle. Inside, not beside: the
  // band already owns an area, so the name needs no gutter and the canvas box
  // does not grow — W and Hh are untouched, which is why adding the label moves
  // no existing geometry in any figure.
  // ── A BAND CAPTION CLEARS THE NAME OF THE THING IT IS DRAWN INSIDE ──────
  // (item 49.) Centred-in-the-band is right when the band is the
  // only ink in that area and wrong when the band is drawn INSIDE a node,
  // because the node's own label is already centred there: `block-experimental`
  // put "Drained", "Q2" and "Headroom" on one baseline 1.6 px apart and the
  // reader got `DrainedQ2Headroom`. This is item 44/45's finding at the
  // intra-node scale — ink-blind placement — so the answer is theirs: the node
  // label, and every caption already placed on the same node, are OBSTACLES.
  //
  // The caption keeps its band-centred position unless that box comes within
  // 4 px of one (F6's margin, and F6 is the axis that would charge it). It
  // then slides by the SMALLEST amount that opens the gap — along the band's
  // OWN long axis first, which keeps it inside the band it names, then across
  // — staying within the host node. Only when the interior can hold no such
  // position does it move OUTSIDE, just beyond the band's outer edge, which is
  // where a threshold's caption already goes. A group- or region-scope band is
  // untouched: there is no centred label in the middle of a group box, and
  // every such figure in the corpus is byte-identical.
  const bandBoxes=new Map(), bandSvg=[];
  for(const f of zsort(doc.bands)){
    const bn=byId[f.target];
    const B=gBox[f.target] || (bn ? {x0:bn.x, x1:bn.x+bn.w, yA:bn.y, yB:bn.y+bn.h} : null);
    if(!B) continue;
    const [bx,by,bw,bh]=bandRect(f,B.x0,B.yA,B.x1,B.yB);
    let tx=bx+bw/2, ty=by+bh/2+4, anchor='middle';
    const lw=textWMax(f.label,TK.fsLabel,false), M=4;
    const obst=[];
    if(bn){
      const nl=nodeLbl.get(bn.id); if(nl) obst.push(nl);
      for(const o of (bandBoxes.get(bn.id)||[])) obst.push(o);
    }
    const boxAt=(x,y)=>({x0:x-lw/2, x1:x+lw/2, y0:y-4-7.5, y1:y-4+3.5});
    const clear=b=>!obst.some(o=>b.x0<o.x1+M&&b.x1>o.x0-M&&b.y0<o.y1+M&&b.y1>o.y0-M);
    if(obst.length && !clear(boxAt(tx,ty))){
      // long axis first: a vertical slab slides up/down, a horizontal one
      // left/right. Inside the host node either way.
      const vert=(f.dir==='left'||f.dir==='right');
      const dirs=vert?[[0,-1],[0,1],[-1,0],[1,0]]:[[-1,0],[1,0],[0,-1],[0,1]];
      let done=false;
      for(let d=1; d<=160 && !done; d+=1){
        for(const [ux,uy] of dirs){
          const x=tx+ux*d, y=ty+uy*d, b=boxAt(x,y);
          // containment is asked of the axis being MOVED ALONG only. A
          // caption is routinely wider than the slab it names (a 30% band on
          // an 84 px node against a 45 px word), and it always was — sliding
          // it vertically must not be refused for an overhang the centred
          // placement already had.
          if(uy&&(b.y0<B.yA+1||b.y1>B.yB-1)) continue;
          if(ux&&(b.x0<B.x0+1||b.x1>B.x1-1)) continue;
          if(clear(b)){ tx=x; ty=y; done=true; break; }
        }
      }
      if(!done){
        // SIDE PLACEMENT: the interior cannot hold both, so the caption
        // leaves the node on the band's own outer side and keeps its
        // adjacency from outside.
        // `extend=` names the direction the band GROWS, so its outer side is
        // the edge it grew FROM: an `extend=right` band starts at the left
        // edge and leaves by the left.
        if(f.dir==='right')      { anchor='end';    tx=B.x0-6; ty=by+bh/2+4; }
        else if(f.dir==='left')  { anchor='start';  tx=B.x1+6; ty=by+bh/2+4; }
        else if(f.dir==='up')    { anchor='middle'; tx=bx+bw/2; ty=B.yB+13; }
        else                     { anchor='middle'; tx=bx+bw/2; ty=B.yA-6; }
      }
    }
    if(bn){
      const b=boxAt(anchor==='middle'?tx:(anchor==='end'?tx-lw/2:tx+lw/2), ty);
      if(!bandBoxes.has(bn.id)) bandBoxes.set(bn.id,[]);
      bandBoxes.get(bn.id).push(b);
    }
    // written after the nodes are placed: the outline takes the ground the caption ends on
    bandSvg.push(()=>textEl(tx, ty, TK.fsLabel, anchor, labelInk(f.fill,TK.bandInk), f.label,
                     HALO_ATTR,undefined,groundOf(tx, ty, TK.fsLabel, anchor, f.label)));
    if(f.label){ const bc=boxAt(anchor==='middle'?tx:(anchor==='end'?tx-lw/2:tx+lw/2), ty);
                 occ.add('bandCaption',{x:bc.x0,y:bc.y0,w:bc.x1-bc.x0,h:bc.y1-bc.y0},bn?bn.id:null); }
  }
  {
    // the node boxes the scorer reads are the RAW (ungrown) registry boxes: its overlap test is strict
    const obst=occ.boxes(['node']).map(b=>({x:b.raw.x,y:b.raw.y,w:b.raw.w,h:b.raw.h,n:b.owner}));
    // An `external` is never DRAWN as a shape, so its 12x12 anchor is not ink
    // and is rightly excluded above — but its LABEL is ink, and this pass could
    // not see it. arp-resolution put a 234 px edge label straight through
    // "rest of the LAN / (hosts C, D, ...)". The label box is added here with
    // the same geometry the node pass below emits it at, so the obstacle and
    // the drawing cannot disagree.
    for(const n of nodes){
      if(!n.boundary||!n.label) continue;
      const cx=n.x+n.w/2, cy=n.y+n.h/2, [bdx,bdy]=bDir(n);
      const bw=textWMax(n.label,TK.fsSmall,false), bl=String(n.label).split('\n').length, bh=13*bl;
      let ox,oy;
      if(Math.abs(bdx)>=Math.abs(bdy)){ ox=bdx>=0?cx+10:cx-10-bw; oy=cy+3.5-13*bl/2-1.5; }
      else { ox=cx-bw/2; oy=(bdy>=0?cy+17:cy-10)-13*bl/2-1.5; }
      occ.add('extLabel',{x:ox,y:oy,w:bw,h:bh},null);
    }
    for(const b of occ.boxes(['extLabel'])) obst.push({x:b.raw.x,y:b.raw.y,w:b.raw.w,h:b.raw.h,n:null});
    // heads, from the registry
    const arrowBox=occ.boxes(['head']).map(b=>b.raw);
    // Obstacle lists, all read from the registry
    const grpBorders=[];
    for(const b of occ.boxes(['group'])){ const q=b.raw, k=3, h=k/2;
      grpBorders.push({x:q.x,y:q.y-h,w:q.w,h:k}, {x:q.x,y:q.y+q.h-h,w:q.w,h:k},
                      {x:q.x-h,y:q.y,w:k,h:q.h}, {x:q.x+q.w-h,y:q.y,w:k,h:q.h}); }
    const grpNames=occ.boxes(['groupName']).map(b=>b.raw);
    const fixedTxt=occ.boxes(['threshold','bandCaption']).filter(b=>!b.pts).map(b=>b.raw);
    const nodeTxt=occ.boxes(['nodeText']).map(b=>Object.assign({owner:b.owner},b.raw));
    const ringGeo=occ.boxes(['ring']).map(b=>b.geom);
    // gap between two boxes, 0 when they touch or overlap (item 43's tie-break)
    const boxGap=(a,b)=>Math.hypot(Math.max(0,Math.max(a.x-(b.x+b.w), b.x-(a.x+a.w))),
                                   Math.max(0,Math.max(a.y-(b.y+b.h), b.y-(a.y+a.h))));
    const ovl=(a,b)=>{
      const ix=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
      const iy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
      return ix>0&&iy>0?ix*iy:0;
    };
    // Liang-Barsky: does segment p→q touch the interior of rect r?
    const segHit=(p,q,r)=>{
      let t0=0,t1=1;
      const d=[q[0]-p[0],q[1]-p[1]];
      const P=[-d[0],d[0],-d[1],d[1]];
      const Q=[p[0]-r.x, r.x+r.w-p[0], p[1]-r.y, r.y+r.h-p[1]];
      for(let i=0;i<4;i++){
        if(Math.abs(P[i])<1e-9){ if(Q[i]<0) return false; continue; }
        const t=Q[i]/P[i];
        if(P[i]<0){ if(t>t1) return false; if(t>t0) t0=t; }
        else      { if(t<t0) return false; if(t<t1) t1=t; }
      }
      return t1>t0;
    };
    // distance from a segment to a label box, measured to the box CENTRE —
    // the same point F5 measures from, so the scorer and the gate agree.
    const segBoxD=(p,q,b)=>{
      const cx=b.x+b.w/2, cy=b.y+b.h/2;
      const vx=q[0]-p[0], vy=q[1]-p[1], L2=vx*vx+vy*vy;
      const t=L2?Math.max(0,Math.min(1,((cx-p[0])*vx+(cy-p[1])*vy)/L2)):0;
      return Math.hypot(cx-(p[0]+t*vx), cy-(p[1]+t*vy));
    };
    // STANDOFF (item 59): the shortest distance from a carrying segment to the
    // label's own box — 0 when the line enters it. This is the distance a
    // reader crosses to get from the word to the line, and it is the quantity
    // the cap below is written in. It is NOT `segBoxD`, which measures to the
    // box CENTRE: a 117 px label beside a near-vertical shaft has its centre
    // 57 px away and its nearest edge 6 px away, and only the second number
    // says whether the two touch on the page.
    const segBoxGap=(p,q,b)=>{
      if(segHit(p,q,b)) return 0;
      const ptRect=(x,y)=>Math.hypot(Math.max(b.x-x,0,x-(b.x+b.w)),
                                     Math.max(b.y-y,0,y-(b.y+b.h)));
      const segPt=(x,y)=>{
        const vx=q[0]-p[0], vy=q[1]-p[1], L2=vx*vx+vy*vy;
        const t=L2?Math.max(0,Math.min(1,((x-p[0])*vx+(y-p[1])*vy)/L2)):0;
        return Math.hypot(x-(p[0]+t*vx), y-(p[1]+t*vy));
      };
      let d=Math.min(ptRect(p[0],p[1]), ptRect(q[0],q[1]));
      for(const c of [[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]])
        d=Math.min(d,segPt(c[0],c[1]));
      return d;
    };
    // THE CAP, AND WHERE THE NUMBER COMES FROM (item 59). Measured over the
    // 137 mid-labels the corpus places: min 0.3 px, median
    // 3.0, p75 5.3, p90 6.0, p95 6.0 — the base side offset is 6 px and nine
    // labels in ten sit at it or inside it. Above that the DRAWN corpus uses
    // 7.9, 11.0, 17.4 and 17.4 px (all four on `statechart/bfd-session`), and
    // one figure reaches 32.6 — `layout-compare/srl-evpn-irb-auto`, which is
    // refused at geometry time and never published.
    //
    // 18 px, and the corpus chose it. Caps of 8 and of 12 were both built and
    // measured: each one pulls bfd's two 17.4 px labels ("rx Down" and
    // "rx Init, rx Up") in to 6.0 px, where their own self-loop then draws
    // through them — lblcol 2 -> 4 on that figure, in both runs. That relief
    // is EARNED, so the cap has to sit above it; 18 is three times the base
    // offset, just clear of the largest standoff the corpus can justify, and
    // it still refuses a float half again as far. Past the cap a mid-label is
    // not simply placed further out — it takes a LEADER (below), so the
    // association is drawn rather than left to proximity.
    const STANDOFF_CAP=18;
    // Two labels on one text line closer than `WORD_GAP` px, about two spaces, read
    // as one phrase ("cond2cond3"), and no overlap test sees it. A near touch costs
    // what a near namesake costs (13, below): less than a strike (26), so a label is
    // never put on a line to win the gap.
    const WORD_GAP=6, WORD_GAP_COST=13;
    // Endpoint-label anchor distance (item 42). See the `kind==='end'` branch.
    const END_D=16;
    // SLOPE CLEARANCE (`cl`): "3 px above the line" clears the line only where
    // the box touches it. The offsets are axis-aligned while the segment is
    // not, so on a diagonal the line keeps climbing across the box's WIDTH and
    // re-enters it — which is why a label could sit squarely across its own
    // edge and the drawing showed a strikethrough. Over half a box the line
    // rises |dy/dx|*w/2, so that much extra offset is exactly what puts the
    // whole box on one side of the line. It is offered as a SECOND candidate
    // per side (cl=1) rather than imposed, priced per pixel of displacement
    // below: a label 7 px further out to stop being struck is worth it, a
    // 90 px shove for a long label on a 45 degree line is not, and the scorer
    // decides which case it is holding.
    const cand=(r,t,side,cl,ep)=>{
      const lines=String(r.text).split('\n'), n=lines.length;
      const w=textWMax(r.text,r.fs,false);
      const lh=lineH(r.fs), h=(n-1)*lh+r.fs*1.1;
      const up=(n-1)*lh/2+r.fs*0.85;          // baseline y = box top + up
      const mx=r.p[0]+(r.q[0]-r.p[0])*t, my=r.p[1]+(r.q[1]-r.p[1])*t;
      const sdx=Math.abs(r.q[0]-r.p[0]), sdy=Math.abs(r.q[1]-r.p[1]);
      let ex=ep||0;   // extra perpendicular push (endpoint labels' escape)
      if(cl){
        if(side==='above'||side==='below') ex+=sdx>1e-9?Math.min(1,sdy/sdx)*w/2:0;
        else if(side==='right'||side==='left') ex+=sdy>1e-9?Math.min(1,sdx/sdy)*h/2:0;
      }
      // FLUSH THE INK AGAINST THE SHAFT (item 59). `w` is an estimate, and
      // until this release it ran about a sixth wide of what the browser sets;
      // any slack has to go somewhere, and it went on whichever side the
      // anchor left it: a `left`
      // label was anchored `start` at the box's LEFT edge, so every pixel of
      // over-estimate opened up between the last glyph and the line the label
      // names. Measured on `showcase/tcp-state-machine`: both
      // "CLOSE / delete TCB" boxes hug their purple shaft at the placement's
      // own 6 px, and the TEXT stops 23 px short of it — which is the distance
      // the maintainer's review calls a drift the tone pairing cannot rescue.
      // A side label is therefore anchored on the edge that FACES its shaft:
      // `end` on the left, `start` on the right, so the ragged edge falls away
      // from the line and the estimate's slack can never be read as standoff.
      // The BOX is unchanged, so nothing in the collision scoring moves.
      let bx,by,x,anchor=n>1?'middle':'start';
      if(side==='on')          { bx=mx-w/2; by=my-4-up;  anchor='middle'; }
      else if(side==='above')  { bx=mx-w/2; by=my-3-h-ex; anchor='middle'; }
      else if(side==='below')  { bx=mx-w/2; by=my+3+ex;  anchor='middle'; }
      else if(side==='right')  { bx=mx+6+ex; by=my-h/2; anchor='start'; }
      else                     { bx=mx-6-w-ex; by=my-h/2; anchor='end'; }
      x=anchor==='middle'?bx+w/2:anchor==='end'?bx+w:bx;
      return {x,y:by+up,anchor,t,side,ex,box:{x:bx,y:by,w,h}};
    };
    // ── PORT-MARKER CANDIDATES (item 57) ──────────────────────────────────
    // The 16 px own-port anchor of item 42 becomes a BORDER-CROSSING anchor:
    // the box sits just inside the node, on the side the link crosses, with
    // its along-border position free so two ports on one border spread
    // instead of stacking. `PORT_IN` is the gap from the border line to the
    // marker (enough that the box does not sit ON the stroke); `PORT_END` is
    // how near a corner a marker may be written; the offsets are one marker
    // width apart, which is exactly the pitch two ports need to be two.
    const PORT_IN=2, PORT_END=4, PORT_HUG=25, PORT_OUT=60;
    // A name keeps `INK_CLEAR` px from its own node's text. `PORT_FREE` prices a
    // place at a free side of the node: just after the border the square sits on,
    // well before the shaft. `LEAD_DEPTH` is how far inside its own node the
    // leader of such a name may run, measured from that border: a leader that
    // skims the border reads as a tick on it, a deeper one as a stroke drawn
    // through the box. 6 px is half a line of a port name. For a square on the top
    // or bottom, a name in the corner passes (2.8 to 5.4 px over the example
    // figures) and one lifted a row off the corner does not (9.4 px and up).
    const INK_CLEAR=2, PORT_FREE=25.5, LEAD_DEPTH=6;
    // ── THE STRADDLING PORT SQUARE (item 57b) ─────────────────
    // OMG UML 2.5.1 §11.4's composite-structure port notation: a small square
    // drawn ON the classifier's boundary, half inside and half outside, with
    // the connector attaching to it and the port name labelling it. Here the
    // classifier is the device box, the connector is the link, and the name is
    // the interface. Item 57 put the NAME at the crossing; this puts a MARK
    // there, so the crossing is stated by the drawing rather than inferred
    // from where a word happens to sit.
    //
    // `PORT_SQ` is 7 px — the CAP-HEIGHT OF THE PORT NAME ITSELF (the endpoint
    // font is 10-11 px, so its capitals are about 7), which is what makes the
    // fitting read as the name's own mark rather than a second little box: it
    // is a fifth of an ordinary 36 px topology node's height and it never
    // competes with the device outline. The size was MEASURED, not chosen:
    // swept 7/8/9/10 px against layout-lint over this corpus, and 7 is the
    // only value that regresses no figure — `reference/topology` scores 6 at
    // 9 px, 4 at 8 px and 2 at 7 px against the pre-square 4, because every
    // extra pixel of fitting is a pixel of along-border room the name no
    // longer has on a small device.
    //
    // It is stroked in the OWNING NODE's own stroke at the node's own 1 px
    // weight and filled with the node's own fill, so it belongs to the device
    // that owns the port and to nothing else. `PORT_SQ_GAP` is the engine's
    // own 3 px label standoff, reused rather than reinvented; it is also the
    // width of the FORBIDDEN BAND around a foreign square (see `portCands`).
    const PORT_SQ=7, PORT_SQ_GAP=3;
    // Where the square goes: the crossing point snapped onto the nearest side
    // of the owner's box, clamped so a square can never hang off a corner.
    // The side comes back with it — the placement family needs it.
    // Which border a link crossed: the nearest side of the box. An end in the
    // corner zone of a `rounded` node (it lies on the arc, off every
    // side) belongs to the side its direction from the centre faces, the same
    // way the ray read before the arc was drawn.
    const portSide=(N,P)=>{
      const dl=Math.abs(P[0]-N.x), dr=Math.abs(P[0]-(N.x+N.w)),
            dt=Math.abs(P[1]-N.y), db=Math.abs(P[1]-(N.y+N.h));
      const m=Math.min(dl,dr,dt,db);
      if(N.shape==='rounded'&&m>=0.01){
        const rx=P[0]-(N.x+N.w/2), ry=P[1]-(N.y+N.h/2);
        if(Math.abs(rx)/(N.w/2)>=Math.abs(ry)/(N.h/2)) return {m,side:rx<0?'left':'right'};
        return {m,side:ry<0?'top':'bottom'};
      }
      return {m,side:m===dt?'top':m===db?'bottom':m===dl?'left':'right'};
    };
    const portSq=(N,p)=>{
      const {m,side}=portSide(N,p);
      const vert=(side==='top'||side==='bottom');
      const h2=PORT_SQ/2;
      let cx,cy;
      // A CURVED OR ANGLED OUTLINE IS STILL THE OUTLINE. Snapping to the
      // bounding box is right for the rectangle family and WRONG for
      // everything else: `showcase/srl-evpn-irb`'s EVPN-VXLAN cloud is an
      // ellipse 620 x 110, and its `irb0.24` port snapped to the box bottom
      // came out 8 px BELOW the drawn curve — a fitting floating in space
      // beside the thing it is fitted to. The edge already ends on the true
      // outline (`borderPoint` put it there), so for a non-rectangular shape
      // the crossing point IS the answer and the square is simply centred on
      // it, axis-aligned. It straddles a slanted or curved border at a slight
      // angle to it, which is how every hand-drawn figure does it too.
      // a `rounded` node is the one boxy shape whose outline leaves its box: an
      // end in a corner zone lies on the ARC, off every box side, so
      // there the crossing point itself is the answer (centred on it, not
      // clamped inward, so a row of squares is not pushed 3 px off its
      // neighbours); an end on a straight side keeps the square straddling the
      // border
      const boxy=!N.shape||N.shape==='box'||N.shape==='rounded'||N.shape==='cylinder';
      if(N.shape==='rounded'&&m>=0.01){ cx=p[0]; cy=p[1]; }
      else if(!boxy){ cx=Math.max(N.x+h2,Math.min(N.x+N.w-h2,p[0]));
                 cy=Math.max(N.y+h2,Math.min(N.y+N.h-h2,p[1])); }
      else if(vert){ cx=Math.max(N.x+h2,Math.min(N.x+N.w-h2,p[0]));
                     cy=N.shape==='cylinder'?p[1]:side==='top'?N.y:N.y+N.h; }   // a cylinder's end lies on its cap
      else         { cy=Math.max(N.y+h2,Math.min(N.y+N.h-h2,p[1]));
                     cx=side==='left'?N.x:N.x+N.w; }
      return {cx,cy,side,vert,key:cx.toFixed(2)+','+cy.toFixed(2),
              box:{x:cx-h2,y:cy-h2,w:PORT_SQ,h:PORT_SQ}};
    };
    // gap between two boxes, 0 when they meet — the same quantity `segBoxGap`
    // measures between a segment and a box, and it is what the standoff rule
    // below is written in.
    const boxSep=(a,b)=>Math.hypot(Math.max(b.x-(a.x+a.w),0,a.x-(b.x+b.w)),
                                   Math.max(b.y-(a.y+a.h),0,a.y-(b.y+b.h)));
    // A label's box is its LINE box: full leading above and below. Its INK is
    // the glyph band inside that, and the two questions are different (see the
    // own-name term in the scorer).
    const inkBox=(b,fs)=>({x:b.x, y:b.y+fs*0.14, w:b.w, h:Math.max(1,b.h-fs*0.28)});
    // A label request's own text box, in the one place both the slot pass and
    // the candidate family can read it — they must agree about how wide a name
    // is or the fan below spaces names by a width nobody draws.
    const lblDims=r=>{
      const lines=String(r.text).split('\n'), nL=lines.length;
      const w=textWMax(r.text,r.fs,false);
      const lh=lineH(r.fs);
      return {w, h:(nL-1)*lh+r.fs*1.1, up:(nL-1)*lh/2+r.fs*0.85};
    };
    // where a leader from label box `b` toward (fx,fy) starts: 2 px outside the box
    const leadStart=(b,fx,fy)=>{
      const cx=b.x+b.w/2, cy=b.y+b.h/2;
      const dx=fx-cx, dy=fy-cy, ax=Math.abs(dx)||1e-9, ay=Math.abs(dy)||1e-9;
      const k=Math.min((b.w/2+2)/ax,(b.h/2+2)/ay);
      return [cx+dx*k, cy+dy*k];
    };
    // do two segments cross at a point inside both?
    const segsCross=(a,b,c,d)=>{
      const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
      return o(c,d,a)*o(c,d,b)<0&&o(a,b,c)*o(a,b,d)<0;
    };
    // ── A NAME AT A FREE SIDE OF ITS NODE ──────────────────────────────────
    // A square with a line on one flank and the node's text above it can leave its
    // name no clear place on its own border. The two sides next to that border are
    // then offered, at the corner they share with it, and the leader below states
    // which square the name belongs to. A side is offered only when
    //   - no port of this node sits on it;
    //   - no other square of this border lies between this one and the corner, so
    //     the names still read in square order (equal crossings: request order);
    //   - the leader stays within LEAD_DEPTH of the border, inside the node.
    // A place whose leader would cross a line is marked (`leadCross`) and never taken.
    const freeSideCands=(r,SQ,w,h,up)=>{
      const N=r.port, side=SQ.side, out=[], u0=SQ.vert?SQ.cx:SQ.cy, at=lblReq.indexOf(r);
      for(const S2 of SQ.vert?['right','left']:['bottom','top']){
        const far=S2==='right'||S2==='bottom';      // the corner at the high end of the border
        const inWay=lblReq.some((q,i)=>{
          if(q===r||q.port!==N) return false;
          const Q=portSq(N,q.p);
          if(Q.side===S2) return true;
          if(Q.side!==side) return false;
          const du=(Q.vert?Q.cx:Q.cy)-u0;
          return Math.abs(du)<1e-9?(i>at)===far:(du>0)===far;
        });
        if(inWay) continue;
        for(const k of [0,1]){
          let x,y;
          if(SQ.vert){
            x=far?N.x+N.w+PORT_IN:N.x-PORT_IN-w;
            y=side==='bottom'?N.y+N.h-h-k*(h+4):N.y+k*(h+4);
          } else {
            y=far?N.y+N.h+PORT_IN:N.y-PORT_IN-h;
            x=side==='right'?N.x+N.w-w-k*(w+4):N.x+k*(w+4);
          }
          const box={x,y,w,h}, A=leadStart(box,SQ.cx,SQ.cy), C=[SQ.cx,SQ.cy];
          // the leader is drawn only past the standoff cap; it is deepest where it enters the node
          const inN=boxSep(box,SQ.box)>STANDOFF_CAP&&clipSegRect(A,C,N.x,N.y,N.x+N.w,N.y+N.h);
          if(inN){
            const px=A[0]+(C[0]-A[0])*inN[0], py=A[1]+(C[1]-A[1])*inN[0];
            if((SQ.vert?Math.abs(py-C[1]):Math.abs(px-C[0]))>LEAD_DEPTH) continue;
          }
          const L=Math.hypot(C[0]-A[0],C[1]-A[1])||1, f=Math.max(0,1-4/L);   // 4 px short: past the square's face
          const B=[A[0]+(C[0]-A[0])*f, A[1]+(C[1]-A[1])*f];
          out.push({x:x+w/2, y:y+up, anchor:'middle', t:undefined, side:S2,
                    sq:SQ.box, sqk:SQ.key, atBorder:true, ex:0, inPort:false, hug:false, free:true,
                    leadCross:edgeSegs.some(g=>segsCross(A,B,g.p,g.q)), box});
        }
      }
      return out;
    };
    // does a place inside the node come closer than INK_CLEAR to the node's text?
    const onOwnText=(r,c)=>c.inPort&&nodeTextInk(r.port).some(b=>ovl(inkBox(c.box,r.fs),growBox(b,INK_CLEAR))>0);
    // `clear`: leave out the places over the node's own text and offer its free sides
    const portCands=(r,clear)=>{
      const N=r.port, P=r.p, out=[];
      if(!N) return out;
      const D=lblDims(r), w=D.w, h=D.h, up=D.up;
      // Which border did the link cross? The nearest side of the box.
      const side=portSide(N,P).side;
      const vert=(side==='top'||side==='bottom');
      // ROOM. A marker that cannot be written between the two corners of the
      // side it crosses has no INSIDE form at all — but it still has an
      // outside one, hugging the border it could not get into, and that is a
      // far better answer than the along-the-shaft family it used to fall
      // through to (an unclamped `roomIn` return sent every name on a narrow
      // device out into the seam between its links, which is the defect the
      // port convention exists to end). So the shortage is now a filter on
      // the INSIDE ring only.
      const span=vert?N.w:N.h, need=(vert?w:h)+2*PORT_END;
      const roomIn=span>=need;
      const lo=(vert?N.x:N.y)+PORT_END, hi=(vert?N.x+N.w:N.y+N.h)-PORT_END;
      const pitch=(vert?w:h)+4;
      // THE NAME IS ANCHORED TO ITS OWN SQUARE, not to the raw
      // crossing: `u0` is the square's centreline along the border, so the
      // corner clamp inside `portSq` can never leave a name off the mark it
      // names. `base` is the smallest along-border offset at which the two
      // marks are two — half the square, the 3 px standoff, half the text —
      // and `deep` is the same clearance taken PERPENDICULARLY, past the
      // square's far face.
      const SQ=portSq(N,P);
      const u0=vert?SQ.cx:SQ.cy;
      const base=PORT_SQ/2+PORT_SQ_GAP+(vert?w:h)/2;
      const deep=PORT_SQ/2+PORT_SQ_GAP;
      // TWO RINGS OF CANDIDATES, AND BOTH ARE AT THE CROSSING.
      //   in = inside the border, the convention proper;
      //   out = the mirror image, just OUTSIDE the same border.
      // The second exists because a small box genuinely runs out of room —
      // `reference/topology`'s L1 is 42 x 36 and holds one port name, not two
      // — and the alternative fallback (the ordinary 16 px-along-the-shaft
      // family) puts the second name out in the seam BETWEEN the two shafts
      // arriving at that box, which measured F5 margin 0.47 px: a label that
      // has stopped saying which of two lines it names. Hugging the border it
      // could not get inside keeps it on its own port, which is the fact it
      // exists to state. It is surcharged, so it is taken only after inside
      // has failed.
      //
      // WITH A SQUARE AT THE CROSSING THE ANCHOR CHANGES, which is the
      // placement half of the maintainer's ruling ("A/B 皆有埠名文字定位不夠
      // 理想" — in both styles the port name is not sited well enough):
      //
      //   1. THE NAME IS ANCHORED TO ITS OWN SQUARE, on the square's
      //      centreline along the border. When the port is alone on that side
      //      the anchor IS `u0` and the name sits squarely on its fitting's
      //      line — which is the whole reading the notation buys.
      //   2. WHEN THE SIDE CARRIES SEVERAL PORTS the anchor is the SLOT the
      //      side pass assigned (`r.portU`): the same ideal, projected so that
      //      consecutive names clear each other IN SQUARE ORDER. Order is the
      //      property that matters and it is why the slot is computed for the
      //      whole side at once instead of being negotiated one label at a
      //      time by a greedy scorer — a greedy pass produced `p1 p3 p2` over
      //      squares in the order p1 p2 p3 on `patterns/topology-a`, and every
      //      one of those three labels is legible while two of them are wrong.
      //
      // The perpendicular offset follows from the anchor: a name still over
      // its own square's along-border extent must clear the square's face
      // (`deep`), and one that has stepped clear of it along the border only
      // needs the ordinary 2 px (`PORT_IN`).
      //
      // The ladder (±one text pitch at a time, from the slot) stays behind
      // that as relief for a name whose slot is occupied by something else —
      // the node's own name, a neighbour's label. Each of these exists inside
      // the border and outside it. INSIDE IS THE CONVENTION PROPER; the
      // outside ring is the mirror image, hugging the same border, and it is
      // surcharged (`hug`, PORT_HUG) so it is taken only after inside has
      // failed — but it is far cheaper than the ordinary along-the-shaft
      // family (PORT_OUT), which is the ruling's second clause: a crowded
      // interior sends the name to the OUTSIDE FLANK of its own port before it
      // ever sends it out onto the shaft.
      const uS=(r.portU===undefined?u0:r.portU);
      const dpFor=u=>(Math.abs(u-u0)<base-1e-9?deep:PORT_IN);
      const fam=[];
      for(const inside of [true,false]) fam.push({inside,u:uS,dp:dpFor(uS),ex:0});
      // OUTSIDE, THE NAME MAY ALSO STAND OFF THE BORDER. Inside, the far wall
      // of the box ends the argument; outside there is open paper, and one
      // step of it is often the whole difference. `05-lacp`'s DUT is 49.6 px
      // wide, carries three ports on its left face and their names are 41.4 px
      // — every name has to hug the outside, and every shaft converging on
      // those three fittings runs through the hug ring on its way in. Two
      // 8 px steps outward (priced like any other displacement, and past the
      // second one the standoff rule below draws the association as a leader)
      // let the fan open out to where the shafts have separated.
      for(const d of [8,16]) fam.push({inside:false,u:uS,dp:dpFor(uS)+d,ex:d});
      for(const inside of [true,false]) for(const sg of [1,-1]) for(const k of [0,1,2])
        fam.push({inside,u:uS+sg*(base+k*pitch),dp:PORT_IN,ex:base+k*pitch});
      for(const F of fam){
        const inside=F.inside, IN=F.dp;
        if(inside&&!roomIn) continue;
        // THE CORNERS BIND INSIDE AND DO NOT BIND OUTSIDE. Inside, a name is
        // written between the two corners of the face it belongs to or it is
        // written on another face; outside there is no face to run out of, so
        // clamping the outside ring to the node's own extent was simply
        // collapsing a fanned side back into a stack. A node 36 px tall with
        // three links arriving 8 px apart has no inside answer at all, and
        // its outside answer is the fan — which needs to reach past the
        // corner to exist.
        const half=(vert?w:h)/2;
        const u=inside?Math.max(lo+half, Math.min(hi-half, F.u)):F.u;
        let bx,by;
        if(side==='bottom'){ bx=u-w/2; by=inside?N.y+N.h-IN-h:N.y+N.h+IN; }
        else if(side==='top'){ bx=u-w/2; by=inside?N.y+IN:N.y-IN-h; }
        else if(side==='left'){ bx=inside?N.x+IN:N.x-IN-w; by=u-h/2; }
        else { bx=inside?N.x+N.w-IN-w:N.x+N.w+IN; by=u-h/2; }
        out.push({x:bx+w/2, y:by+up, anchor:'middle', t:undefined, side,
                  sq:SQ.box, sqk:SQ.key, atBorder:true,
                  ex:F.ex, inPort:inside, hug:!inside,
                  box:{x:bx,y:by,w,h}});
      }
      return clear?out.filter(c=>!onOwnText(r,c)).concat(freeSideCands(r,SQ,w,h,up)):out;
    };
    // ── DRAW EVERY PORT SQUARE BEFORE ANY NAME IS PLACED ──────────────────
    // The squares are a function of geometry alone (owner box + crossing
    // point), so they are all known before the greedy placement pass starts.
    // Computing them here rather than inside that loop buys the property that
    // matters: EVERY name is scored against EVERY square, including squares
    // belonging to names that have not been placed yet. A name written across
    // a later port's fitting would say the wrong thing about which link it
    // belongs to, and a one-pass greedy loop that emitted squares as it went
    // could only ever avoid the ones already drawn.
    //
    // Two crossings can coincide (co-located links on one border, a bundle's
    // members leaving through one face): the square is keyed on its snapped
    // centre so one fitting is drawn once, not stroked n times. That key is
    // also the square's IDENTITY in the drawing — it is written on the rect
    // as `data-port-sq` and on the name that belongs to it, so a reader (and
    // `tools/layout-lint.js`) can tell a name's own fitting from a foreign one
    // by reading rather than by guessing at distances.
    const sqSeen=new Set();
    for(const r of lblReq){
      if(!r.port) continue;
      const S=portSq(r.port,r.p);
      if(sqSeen.has(S.key)) continue;
      sqSeen.add(S.key);
      const N=r.port;
      sqsvg.push('<rect x="'+S.box.x.toFixed(2)+'" y="'+S.box.y.toFixed(2)+
                 '" width="'+PORT_SQ+'" height="'+PORT_SQ+'" fill="'+(N.fill||TK.nodeFill)+
                 '" stroke="'+(N.stroke||TK.nodeStroke)+'" data-port-sq="'+S.key+'"/>');
      occ.add('portSq',Object.assign({key:S.key},occStroked(S.box.x,S.box.y,S.box.w,S.box.h,TK.swNode)),N.id);
    }
    // the squares as the scorer reads them: raw boxes with their keys, from the registry
    const sqBox=occ.boxes(['portSq']).map(b=>Object.assign({key:b.key},b.raw));
    // ── ONE SIDE'S NAMES ARE ORDERED TOGETHER, NOT ONE AT A TIME ──────────
    // "Same side, several ports: the names serialize along the border in
    // SQUARE ORDER" is a property of the SIDE, and a greedy scorer cannot hold
    // it — it places one label at a time against what is already on the paper,
    // so the second name takes the cheapest gap rather than its own place in
    // the row. Measured: `patterns/topology-a`'s aggregation node came out
    // `p1 p3 p2` over squares in the order p1 p2 p3. Every one of those labels
    // is legible and two of them are wrong, which is worse than a collision:
    // a collision announces itself and a swapped pair does not.
    //
    // So each (node, side) group is projected ONCE, here, before any placement
    // is scored. The projection is the smallest order-preserving spreading of
    // the ideal positions: walk the group in square order, push each name just
    // far enough to clear the previous one, then slide the whole run back so
    // it stays centred on where the squares actually are. A side with one port
    // is unmoved by construction — its slot IS its square's centreline — so
    // this pass costs the ordinary figure nothing.
    //
    // Separation is measured in TEXT, not in squares: half of each of the two
    // names plus the 3 px standoff. Two fittings 8 px apart on a 36 px device
    // (three links into one small node, which is `05-lacp`'s DUT) cannot give
    // their names 8 px and be read as two names; the names take the room the
    // TEXT needs and the reader maps name to square by ORDER, which is exactly
    // what the order-preserving projection guarantees.
    {
      const sides=new Map();
      for(const r of lblReq){
        if(!r.port) continue;
        const S=portSq(r.port,r.p);
        const k=(r.port.id===undefined?'?':r.port.id)+'|'+S.side;
        if(!sides.has(k)) sides.set(k,[]);
        const D=lblDims(r);
        sides.get(k).push({r, u0:S.vert?S.cx:S.cy, ext:S.vert?D.w:D.h});
      }
      for(const g of sides.values()){
        if(g.length<2) continue;
        // stable: equal crossings keep registration (edge) order
        g.forEach((e,i)=>{e.i=i;});
        g.sort((a,b)=>a.u0-b.u0||a.i-b.i);
        let u=g[0].u0, sum=0;
        g[0].u=u;
        for(let i=1;i<g.length;i++){
          const sep=(g[i-1].ext+g[i].ext)/2+PORT_SQ_GAP;
          u=Math.max(g[i].u0, u+sep);
          g[i].u=u;
        }
        for(const e of g) sum+=e.u-e.u0;
        const shift=sum/g.length;                 // re-centre on the squares
        for(const e of g) e.r.portU=e.u-shift;
      }
    }
    const placed=[];
    // A request may name a SECOND carrying segment (`alt`). Back edges do: the
    // stub leaving the source is the preferred carrier because it says which
    // box the line comes out of, but on a figure where two edges leave the same
    // node the stub can only put the label where an earlier one already sits
    // (flowchart-b drew "no" twice, one under the other, and neither said which
    // line it named). The alternate carrier — the channel run — is offered at a
    // flat surcharge so it is taken only when the stub really has nowhere.
    //
    // A PORT NAME LEAVES ITS NODE'S TEXT ONLY FOR A CLEAN PLACE. A name whose best
    // place comes within INK_CLEAR of its own node's text is scored once more with
    // `clear`: without the places over the text, with the free sides. That second
    // choice is taken only when it is clean: the name's ink (0.5 px in) meets no
    // line and no group border, its box no label placed before it, and a leader to a
    // free side crosses no line. A name with nowhere to go stays on its node instead
    // of trading the node's text for a line, and a name clear of the text is not moved.
    const grpRects=occ.boxes(['group']).map(b=>b.raw);
    const cleanPlace=(r,c)=>{
      const b=growBox(inkBoxOf(c.x,c.y,r.fs,c.anchor,r.text),-0.5), x1=b.x+b.w, y1=b.y+b.h;
      const within=(v,a,z)=>v>a&&v<z;
      if(edgeSegs.some(g=>clipSegRect(g.p,g.q,b.x,b.y,x1,y1))) return false;
      for(const q of grpRects){
        if((within(q.y,b.y,y1)||within(q.y+q.h,b.y,y1))&&x1>q.x&&b.x<q.x+q.w) return false;
        if((within(q.x,b.x,x1)||within(q.x+q.w,b.x,x1))&&y1>q.y&&b.y<q.y+q.h) return false;
      }
      return !placed.some(p=>ovl(c.box,p)>0);
    };
    const choosePlace=(r0,clear)=>{
    const carriers=[[r0.p,r0.q]].concat(r0.alt?[r0.alt]:[]);
    let best=null,bestS=Infinity, anyBest=null,anyS=Infinity, offBest=null,offS=Infinity,
        farBest=null,farS=Infinity;
    for(let ci=0;ci<carriers.length;ci++){
      const r=ci?Object.assign({},r0,{p:carriers[ci][0],q:carriers[ci][1]}):r0;
      const dx=r.q[0]-r.p[0], dy=r.q[1]-r.p[1];
      const across=Math.abs(dx)>=Math.abs(dy);
      let sides, ts, tPref, apWant=null, tScale=r.tw||70;
      if(r.kind==='end'){
        // DISTANCE, NOT FRACTION (item 42). `END_D` is 16 px, chosen from the
        // instrument rather than from taste: F5's own filter (2) treats a
        // label within 18 px of a node border as one the reader ties to the
        // NODE and not to an edge-edge ambiguity, and that is precisely the
        // reading a port label wants. Anchoring at 16 px puts every endpoint
        // label inside that reading on every edge long enough to hold it.
        // The clamp is half the edge's whole run AND half the carrying
        // segment: a label may never reach the middle of the thing it slides
        // along, because the middle names no end. Below the clamp the label
        // sits as near its port as the geometry allows.
        const Lseg=Math.hypot(dx,dy)||1;
        const cap=Math.min(0.5*(r.tot||Lseg), 0.5*Lseg);
        const d0=Math.min(END_D,cap);
        // The push set is in PIXELS along the edge, outward-biased: a label
        // driven off its anchor by a collision walks INTO the span (it can
        // never walk off the end), and it stops at the clamp.
        const dset=[0,5,-4,10,-8,16,24].map(k=>d0+k).filter(d=>d>=2&&d<=cap+1e-9);
        if(!dset.length) dset.push(Math.max(1,cap));
        tPref=d0/Lseg;
        ts=dset.map(d=>d/Lseg);
        tScale=1.2*Lseg;   // the pull back to the anchor is priced in PIXELS
        sides=['on'].concat(across?['above','below']:['right','left']);
      } else {
        sides=across?['above','below']:['right','left'];
        // ANTI-PARALLEL PAIRS: the label belongs on the OUTSIDE of its own
        // stroke. `apOff` moved the two strokes of an A->B / B->A pair to
        // opposite sides of the pair's centre line so they stop coinciding —
        // "so opposite directions land on opposite sides" — and the label
        // rides its own offset segment. But which SIDE of that segment the
        // text lands on was decided here, independently, by score, and the two
        // strokes are only 7 px apart, so the two candidate sets are nearly
        // identical. Both labels took the same side and the pair drew as two
        // lines of text stacked 1.6 px apart (tcp-state-machine: "passive OPEN
        // / create TCB" directly over "CLOSE / delete TCB", 117 px of shared
        // width, one of them lying across the partner's stroke).
        // The offset vector IS the index that decided which side the stroke
        // took, so `apWant` is read straight off it. It is not merely ORDERED
        // first: measured on that pair, the outside candidate cost 52 and the
        // stacked one 36, because a stack that does not actually OVERLAP costs
        // the scorer NOTHING while the outside position crossed one edge (26).
        // Ordering is worth 10 and could not move it. The wrong side is
        // therefore PRICED, in the band the identical-text term already uses
        // (34): an anti-parallel pair is exactly two lines a reader must tell
        // apart, and a label on the inside of its own stroke — between the two,
        // or beyond the partner — has stopped saying which one it names, which
        // is the same defect that term exists to charge for.
        const apv=apOff.get(r.e);
        apWant=apv?(across?(apv[1]<0?'above':'below'):(apv[0]<0?'left':'right')):null;
        // flowchart convention: a short branch marker leaving a decision node
        // reads as that branch's name only if it sits next to the decision.
        // `FLOWCHART-ROLE-KEYWORDS`: the test is the ROLE, not the geometry. Until
        // this release it read `r.A.shape==='diamond'`, which is the renderer
        // consuming a `shape=` value AS a role — exactly what `SHAPE-ENUM-VOCABULARY`/`EXTERNAL-EDGE-ENDPOINTS` forbids,
        // and a live violation the backlog had recorded (entry 12). Now that
        // `decision` exists as a word, the heuristic can ask the model.
        const branch=r.first && r.A && r.A.role==='decision' &&
                     String(r.text).length<=3 && !String(r.text).includes('\n');
        tPref=branch?0.22:0.5;
        ts=r.ts?r.ts:(branch?[0.22,0.3,0.16,0.4,0.5,0.62]:[0.5,0.38,0.62,0.28,0.72]);
        const ps=!r.ts&&!branch&&parSlot.get(r.e);
        if(ps){ const f=Math.hypot(r.p[0]-r.A.x-r.A.w/2,r.p[1]-r.A.y-r.A.h/2)
                       <=Math.hypot(r.q[0]-r.A.x-r.A.w/2,r.q[1]-r.A.y-r.A.h/2);
          const t=f?ps.t:1-ps.t;   // the segment may run B to A
          // Clamp the slot before the filter: at 99+ links the outer slot
          // fell within 0.02 of an end, no candidate survived, render threw.
          const tc=Math.min(0.97,Math.max(0.03,t));
          tPref=tc; ts=[tc,tc-ps.h/2,tc+ps.h/2,tc-ps.h,tc+ps.h].filter(x=>x>0.02&&x<0.98); }
      }
      // The perpendicular escape (item 42). When every in-line position is
      // blocked, an endpoint label must still be able to say which end it
      // names, and the only remaining freedom is ACROSS the line. 9 px is one
      // text line-height: enough to clear a co-located neighbour, priced per
      // pixel below like every other displacement, so it is taken only when
      // the in-line positions really have nowhere.
      const eps=r.kind==='end'?[0,9]:[0];
      // ── THE CANDIDATE FAMILY ──────────────────────────────────────────
      // Normally: sides x parameters x slope-clearance x escape, as above.
      // A PORT MARKER (item 57) adds a family in FRONT of it — positions
      // just inside its own node's border at the crossing — and keeps the
      // ordinary family behind, surcharged. That is the fallback the
      // direction asks for, and it is a PRICE rather than a test, so a
      // marker is pushed back outside exactly when inside is genuinely
      // blocked (a box too narrow to hold the text, or the node's own name
      // already there) and never merely because outside happens to be tidy.
      const cs=[];
      if(r.port) for(const c of portCands(r,clear)) cs.push({c,si:0});
      // THE OWN SQUARE TRAVELS WITH THE REQUEST, NOT WITH THE FAMILY
      // A port name driven all the way out to the along-shaft
      // family still names its fitting and must still be told apart from the
      // next one, so those candidates carry the same square the border family
      // does — the forbidden band, the affinity filter and the standoff rule
      // below then apply to every position this label can take, instead of
      // stopping at the border.
      const RSQ=r.port?portSq(r.port,r.p):null;
      for(let si=0;si<sides.length;si++) for(const t of ts) for(const cl of [0,1]) for(const ep of eps){
        const c=cand(r,t,sides[si],cl,ep);
        if(RSQ){ c.sq=RSQ.box; c.sqk=RSQ.key; }
        cs.push({c,si,out:!!r.port});
      }
      for(const CS of cs){
        const c=CS.c, si=CS.si, t=(c.t===undefined?tPref:c.t);
        c.car=[r.p,r.q];          // the carrier this candidate rides (item 59)
        // ENDPOINT AFFINITY IS A HARD FILTER, NOT A PRICE. A tail label whose
        // box centre is nearer the head than the tail has stopped stating the
        // one fact it exists to state, and no amount of collision relief buys
        // that back. Candidates that fail are dropped; `bestAny` keeps the
        // least-bad one so a figure with no legal position still draws.
        // A DRAWN ASSOCIATION REPLACES AN INFERRED ONE. Every
        // filter in this pass is a proxy for one question — can the reader
        // tell what this word belongs to — and each answers it by PROXIMITY,
        // because proximity is all an unadorned label has. A port name past
        // the standoff cap is not unadorned: it takes a leader (below), and a
        // line from the word to the fitting states the association outright.
        // So `lead` is computed first and the proximity proxies stand down
        // for it. The BAND does not: a name written across a foreign fitting
        // is a wrong statement no leader can correct.
        const lead=!!(c.sq&&boxSep(c.box,c.sq)>STANDOFF_CAP);
        let owns=true;
        if(r.kind==='end'&&r.other&&!lead){
          const ccx=c.box.x+c.box.w/2, ccy=c.box.y+c.box.h/2;
          owns=Math.hypot(ccx-r.p[0],ccy-r.p[1])<Math.hypot(ccx-r.other[0],ccy-r.other[1]);
        }
        // A FOREIGN SQUARE'S BAND IS FORBIDDEN SPACE, NOT A PRICE
        // Once a fitting is drawn, a port name no longer names
        // "this end of this link" — it names THAT SQUARE, and the only thing
        // that says which square is proximity. On the first squared render of
        // `patterns/topology-a` the aggregation node's three names came out
        // `p1 p3 p2` over squares in the order p1 p2 p3, because the
        // free-space terms priced the second name into the gap past its own
        // fitting: every one of those labels is legible and two of the three
        // are wrong. No collision relief buys that back, so this is a filter,
        // exactly as endpoint affinity above is, and it has two halves that
        // apply to DIFFERENT candidates:
        //   • the BAND — the foreign square grown by the 3 px standoff — is
        //     space NO port name may enter, wherever it was going to be
        //     written. A name across a neighbour's fitting is the wrong
        //     statement whether it got there from the border ring or from the
        //     shaft, so this half is unconditional.
        //   • the AFFINITY — nearer a foreign square's centre than its own —
        //     applies only AT THE BORDER, where proximity is the only thing
        //     saying which square a name belongs to. Out on the shaft the
        //     name is associated by the LINE it rides (and, past the standoff
        //     cap, by a drawn leader), and item 42's own-endpoint filter
        //     already governs that ring. Applying it there was built and
        //     measured: on `05-lacp`, three names whose squares sit 14.5 px
        //     apart have their own shaft running through the middle of the
        //     7 px window the affinity test leaves them, so every clean
        //     position was disqualified and the figure took the strikes
        //     instead (lblcol 3 -> 5).
        if(c.sq){
          const ccx=c.box.x+c.box.w/2, ccy=c.box.y+c.box.h/2;
          const d0=Math.hypot(ccx-(c.sq.x+c.sq.w/2), ccy-(c.sq.y+c.sq.h/2));
          const G=PORT_SQ_GAP;
          for(const b of sqBox){
            if(b.key===c.sqk) continue;
            if(c.box.x<b.x+b.w+G&&b.x-G<c.box.x+c.box.w&&
               c.box.y<b.y+b.h+G&&b.y-G<c.box.y+c.box.h){ owns=false; break; }
            if(c.atBorder&&
               Math.hypot(ccx-(b.x+b.w/2),ccy-(b.y+b.h/2))<d0-1e-9){ owns=false; break; }
          }
        }
        if(c.leadCross) owns=false;
        let s=0;
        for(const b of placed){
          const o=ovl(c.box,b);
          s+=3*o;
          if(o) continue;
          const shared=Math.min(c.box.y+c.box.h,b.y+b.h)-Math.max(c.box.y,b.y);
          const apart=Math.max(b.x-(c.box.x+c.box.w), c.box.x-(b.x+b.w));
          if(shared>0.5*Math.min(c.box.h,b.h)&&apart<WORD_GAP) s+=WORD_GAP_COST;
        }
        // A NAME WRITTEN ACROSS ITS OWN FITTING is the one arrangement the
        // notation cannot survive, and unlike a foreign square this one is
        // PRICED rather than forbidden: the offset family already starts the
        // name clear of its own square, so the only way back onto it is the
        // corner clamp on a device too small to hold the name anywhere else —
        // and on that device the least-bad answer still has to exist. Charged
        // at the `placed` weight, because a drawn square is drawn ink of the
        // same order, and measured on the LINE box, because a 7 px square and
        // a 12 px line box brushing at all is already too close to read as
        // two marks.
        if(c.sq) s+=3*ovl(c.box,c.sq);
        // THE LEADER'S OWN PRICE, AND THE BAND IT HAS TO SIT IN. A leader is
        // extra ink and a second thing to follow, so it must be dearer than
        // every adjacency that needs none — and it must be CHEAPER THAN A
        // STRIKETHROUGH, which costs 26 here, or the pass would keep choosing
        // a name lying across a line over the same name standing clear with
        // its association drawn. 15 is the middle of that band and it is the
        // whole of the tuning: below 26 by construction, above the 0-12 px
        // displacement prices that separate one clean position from another.
        // A place at a free side is a leader form from the start: PORT_FREE holds it.
        if(lead&&!c.free) s+=15;
        // A PORT MARKER IS SUPPOSED TO BE INSIDE ITS OWN BOX (item 57), so
        // that one node is not charged for it. Every other box still is, at
        // the usual weights — a marker that has slid out of its own device
        // and into a neighbour is the defect this convention exists to end.
        for(const o of obst){ if(c.inPort&&o.n===(r.port&&r.port.id)) continue;
                              s+=(o.n!==null&&(o.n===(r.A&&r.A.id)||o.n===(r.B&&r.B.id))?6:2.4)*ovl(c.box,o); }
        // ...but the node's own NAME is ink, and a port written across it is
        // the same misreading `band` captions were fixed for (item 49).
        //
        // MEASURED INK TO INK, not line box to line box. Everywhere else in
        // this pass a label is its generous LINE box, which is right when the
        // question is "is there room to put this somewhere". Here the two
        // boxes are already inside one 36 px node and the question is whether
        // the GLYPHS touch: a 13 px name's line box is 15 px tall and its
        // letters are about 9, so the line boxes overlap by a pixel or two in
        // every ordinary topology node and the marker was priced out of a box
        // it fits in perfectly well. `topology-a` measured 4 of 12 markers
        // inside on line boxes and 12 of 12 on ink.
        if(c.inPort){ const li=nodeInk(r.port);
          if(li) s+=6*ovl(inkBox(c.box,r.fs), {x:li.x,y:li.y+li.h*0.09,w:li.w,h:li.h*0.82}); }
        // the marker leaves its box only under duress, and leaves its PORT
        // only after that (PORT_HUG < PORT_FREE < PORT_OUT)
        s+=CS.out?PORT_OUT:(c.free?PORT_FREE:(c.hug?PORT_HUG:0));
        for(const a of arrowBox) s+=4*ovl(c.box,a);
        // Ink the pass used to be blind to, priced per px^2 of overlap.
        // a group's border line: 4 per px^2 of the 3 px band, but one label pays at most
        // GRP_BORDER_CAP in all. The spec price (4, uncapped) outbids a strike (26) for a
        // box that grazes a border (measured), so it is a tie-break, not a wall.
        // A mid-label is the exception: its box is the label's whole text, and
        // one that stands across a border reads as belonging to both sides, so
        // it pays up to a strike (26) and a clear slide along its line is cheaper.
        // So does a port name at a free side: that place is beside the node, often
        // next to the border, and is never worth standing on it.
        { let gb=0; for(const b of grpBorders) gb+=4*ovl(c.box,b); s+=Math.min(gb,(r.kind==='mid'||c.free)?26:2); }
        for(const b of grpNames)   s+=6*ovl(c.box,b);        // a group's name
        for(const b of fixedTxt)   s+=6*ovl(c.box,b);        // threshold labels, band captions
        // the text of ANOTHER node; a port name is not charged for its own node's text (it has its own term above)
        for(const b of nodeTxt){ if(r.port&&b.owner===r.port.id) continue; s+=6*ovl(c.box,b); }
        // a bundle ring's outline, unless this label belongs to one of the ring's own member links
        for(const g of ringGeo){
          if(r.e&&g.pairs.some(p=>(p[0]===r.e.a&&p[1]===r.e.b)||(p[0]===r.e.b&&p[1]===r.e.a))) continue;
          if(ringHitsRect(g.R,g.R.rL,g.R.rA,c.box)) s+=26;
        }
        // The label's OWN edge is charged like any other. It used to be exempt
        // (`g.e!==r.e`), which made a label lying across the line it names FREE
        // — and that is the single commonest way a label stops saying which
        // line it belongs to, so the exemption was paying for the defect.
        for(const g of edgeSegs) if(segHit(g.p,g.q,c.box)) s+=26;
        // THE PERPENDICULAR STEP STAYS CHEAP, AND THAT IS A MEASURED RESULT
        // (item 59). The direction was "relief slides along the shaft first,
        // steps away only within a cap", and the obvious way to write the
        // first half is to make the step dearer than the slide — the slide is
        // priced in parameter units, `tScale`/L per pixel, which is 0.35/px on
        // a 200 px run, exactly what the step costs. Tripling the step to
        // 0.9/px was built and measured, and the corpus refused it:
        // `showcase/tcp-state-machine` went lblcol 0 -> 4 and
        // `patterns/erd-a` 0 -> 1. The reason is that a mid-label's ENTIRE
        // perpendicular displacement is slope clearance — the smallest step
        // that gets the box off its own diagonal shaft — and a strike costs
        // 26 in this scorer, so at 0.9/px any clearance over 29 px is outbid
        // by lying across the line the label names. Pricing the step above
        // the strike buys strikes. So the along-first half of item 59 is
        // carried by the CAP below (a step can never exceed it) and by the
        // along-shaft candidate family, not by this coefficient.
        s+=0.35*c.ex;             // price of the slope-clearance displacement
        s+=ci*30;                 // price of leaving the preferred carrier
        // Two identical texts sitting side by side is the defect in its purest
        // form: neither of them says which line it belongs to, and no overlap
        // test can see it because they do not overlap. It is a defect of
        // proximity, and a label lying across a line (26 above) is worse: a
        // twin must cost less than a strike plus the dearest slide off it (12
        // for a self-loop label), or a label is parked on a foreign line to
        // keep its distance from its namesake. 13 is that bound.
        for(const b of placed) if(b.text===r.text &&
            Math.hypot(b.x+b.w/2-c.box.x-c.box.w/2, b.y+b.h/2-c.box.y-c.box.h/2)<64) s+=13;
        // the inside of an anti-parallel pair — see `apWant` above
        if(apWant&&c.side!==apWant) s+=34;
        // The pull back toward the preferred point is priced in PARAMETER
        // units, so the same number means 70/L per pixel: cheap along a 900 px
        // channel leg, ruinous along a 16 px self-loop run. A request that
        // offers parameters outside [0,1] states its own weight so its escape
        // positions cost what they are worth in pixels rather than being
        // priced out by the length of the thing they slide along.
        s+=tScale*Math.abs(t-tPref)+si*10;
        // ASSOCIATION MARGIN, IN THE SCORER AT LAST (F5, §14).
        // The legibility floor asks how much NEARER a label is to the line it
        // names than to the next line, and until now that question was only
        // ever asked after the fact, by the lint. Two positions can both be
        // collision-free and one of them still sit in the gap BETWEEN two
        // lines, where the reader has to guess; nothing in the score saw the
        // difference and the side-order term then decided by index.
        // Measured on `showcase/arp-resolution` (item 58's acceptance
        // figure): `1: heard, ignored` scored 0 above its line and 0 below
        // it, took `above` by index, and parked in the 9.4 px gap between the
        // broadcast line and the reciprocal pair — which then left the ARP
        // REPLY's own 221 px label no clean position on a 194 px run, and it
        // drew struck. With the margin priced, that label takes the open
        // paper below and the reply's label follows it: `lblcol` 1 -> 0.
        // The bonus is capped so it can break a tie between two legal
        // positions and nothing more — it can never outrank an overlap,
        // which is an AREA and unbounded.
        { let own=Infinity, oth=Infinity;
          const perEdge=new Map();
          for(const g of edgeSegs){
            const d=segBoxD(g.p,g.q,c.box);
            if(g.e===r.e){ if(d<own) own=d; } else if(d<oth) oth=d;
            const cur=perEdge.get(g.e);
            if(cur===undefined||d<cur) perEdge.set(g.e,d);
          }
          if(own<Infinity&&oth<Infinity) s-=0.4*Math.min(45,Math.max(0,oth-own));
          // ...AND THE SCORER ALSO ASKS THE GATE'S OWN QUESTION (item 60).
          // The bonus above rewards a position that is NEARER ITS OWN line
          // than to the next one, and it is clamped at zero — so between two
          // positions that are BOTH nearer a foreign line, it says nothing,
          // and the figure falls back to the side-order index. The legibility
          // floor's F5 does not ask about ownership at that point: it asks
          // whether the two NEAREST lines are within M of each other, because
          // that is the reading where a human cannot tell which line the word
          // belongs to at all. Measured on `statechart/bfd-session` once the
          // admin transitions merged into one trunk (item 60): the green
          // "rx Init, rx Up" label sat 40.0 px from INIT's self-loop and
          // 40.0 px from UP's — margin 0.0, a coin toss — while sliding along
          // its own shaft to t=0.2 makes those 27 px and 53 px. Nothing in the
          // score could see the difference. The penalty is a CONSTANT, in the
          // band the identical-text and wrong-side terms already use, so it
          // can break the choice between two collision-free positions and can
          // never outbid an overlap.
          if(perEdge.size>1){
            const ds=[...perEdge.values()].sort((a,b)=>a-b);
            if(ds[1]-ds[0]<4) s+=26;
          } }
        // OFF THE CANVAS IS NOT A BAD PLACEMENT, IT IS NO PLACEMENT.
        // The canvas grows right and down and has no mechanism here to grow
        // up or left, so a box past those two margins is CLIPPED AWAY and the
        // text the author wrote is never seen. This was a score term worth
        // 400, and the note pass already records why a constant cannot do the
        // job: every other penalty is an AREA and grows without bound, so a
        // crowded right-hand alternative outbids the constant and the label
        // goes over the edge. Measured on `statechart/bfd-session` at
        // 0.4: "rx AdminDown / Detect expired, Echo failed" was
        // emitted at x = -88.6 and simply did not appear.
        // So it is a FILTER with its own fallback: an off-canvas candidate is
        // kept only as the last resort, behind every position that is on the
        // page at all, and behind the affinity filter for the same reason.
        // The LEFT margin only, which is the margin this pass has always
        // judged. (Whatever still lands past the left or the top is caught
        // after the pass: renderScene draws the scene once more, shifted by
        // the overshoot — 0.5, the label margin.) The top is left out
        // of THIS filter deliberately: the two corridor labels
        // `statechart/dhcp-client` parks above its top rank sit at the canvas
        // origin BY DESIGN (the return rows run above the figure and the
        // scene is shifted down to make room), and filtering on `y` pushed
        // them into one band and cost an F5.
        const offCanvas=(c.box.x<2);
        if(offCanvas){ if(s<offS-1e-9){ offS=s; offBest=c; } continue; }
        // THE CAP IS A FILTER, NOT A PRICE (item 59), for the reason the
        // off-canvas term above records: every other penalty here is an AREA
        // and grows without bound, so a constant surcharge on distance is
        // always outbid by a crowded near position and the label goes for a
        // walk. A mid-label further from its own shaft than STANDOFF_CAP is
        // therefore held back behind every position that is inside the cap,
        // and if one of them wins anyway — the geometry really had nothing
        // closer — it is drawn with a LEADER back to the shaft. Never a free
        // float. Endpoint labels are exempt: their distance is governed by
        // the 16 px anchor and the affinity filter, both of item 42's.
        if(r.kind!=='end'&&segBoxGap(c.car[0],c.car[1],c.box)>STANDOFF_CAP){
          if(s<farS-1e-9){ farS=s; farBest=c; } continue; }
        // A PORT NAME OWES ITS SQUARE THE SAME STANDOFF, AND IT
        // PAYS FOR IT WITH A LEADER RATHER THAN WITH A FILTER. Item 59 makes
        // the cap a filter for mid-labels because their displacement is
        // unbounded — a mid-label can wander anywhere along a 900 px channel.
        // A port name's family is bounded by construction (the border rings
        // are at the border; the shaft ring is 16-24 px along its own edge),
        // and the tier prices above — PORT_HUG then PORT_OUT — already order
        // it. Making the cap a filter HERE was built and measured, and the
        // corpus refused it: on `05-lacp` it disqualified the whole shaft ring
        // for six names whose only near positions lie across their own shaft,
        // and the figure took six strikethroughs rather than six clean names
        // 20 px out (lblcol 5 -> 7). So the cap does not decide WHERE the name
        // goes; it decides whether the association is drawn, below.
        if(s<anyS-1e-9){ anyS=s; anyBest=c; }
        if(owns&&s<bestS-1e-9){ bestS=s; best=c; }
      }
    }
      return best||anyBest||farBest||offBest;    // no legal position — least bad
    };
    for(const r0 of lblReq){
      let best=choosePlace(r0,false);
      if(r0.port&&onOwnText(r0,best)){ const c=choosePlace(r0,true); if(!c.leadCross&&cleanPlace(r0,c)) best=c; }
      r0.win=best;                     // kept for item 55's recolour pass
      occ.add('label',{x:best.box.x,y:best.box.y,w:best.box.w,h:best.box.h},r0.port?r0.port.id:null);
      // A PORT NAME CARRIES ITS SQUARE'S KEY. The name and the
      // fitting it names are one statement drawn as two marks, and nothing in
      // the finished SVG said they were a pair — a reader (and the layout
      // gate, which now scores a foreign name written across a fitting) had
      // only proximity to go on, which is the very thing the notation exists
      // to stop relying on. The key is the square's snapped centre, so the two
      // elements carry the same string and the association is READ.
      r0.extra=r0.halo+(best.sqk?' data-port-sq="'+best.sqk+'"':'');
      lblsvg[r0.idx]=textEl(best.x,best.y,r0.fs,best.anchor,r0.col,r0.text,r0.extra);
      // THE LEADER (item 59), AND ITS SECOND CALLER. A label that
      // had to be placed past the cap states its referent explicitly: a
      // hairline from the nearest point of its box to that referent, in the
      // label's own colour. It is drawn UNDER nothing and over nothing — it is
      // 1 px, it starts at the box and it stops at the thing — so it adds no
      // ink anywhere the reader is not already looking for the association.
      //
      // TWO REFERENTS, ONE LEADER. A mid-label's is the nearest point of its
      // own carrying segment; a port name's is the CENTRE OF ITS OWN SQUARE,
      // because that is the mark it names. The drawing is otherwise identical
      // and is therefore drawn by one closure rather than copied — a second
      // leader mechanism is a second set of rules about when a leader appears,
      // and this figure only ever needs one.
      const leadTo=(fx,fy)=>{
        // the box's own boundary point on the ray toward the referent
        const A=leadStart(best.box,fx,fy);
        r0.leadIdx=lblsvg.length;
        lblsvg.push('<line x1="'+A[0]+'" y1="'+A[1]+'" x2="'+fx+'" y2="'+fy+
                    '" stroke="'+r0.col+'" stroke-width="'+TK.swLeader+'" opacity="'+TK.opLeader+'"/>');
        occ.add('leader',{pts:[A,[fx,fy]],sw:TK.swLeader},null);
      };
      if(r0.kind!=='end'&&best.car&&segBoxGap(best.car[0],best.car[1],best.box)>STANDOFF_CAP){
        const b=best.box, cx=b.x+b.w/2, cy=b.y+b.h/2;
        const P0=best.car[0], Q0=best.car[1];
        const vx=Q0[0]-P0[0], vy=Q0[1]-P0[1], L2=vx*vx+vy*vy;
        const t=L2?Math.max(0,Math.min(1,((cx-P0[0])*vx+(cy-P0[1])*vy)/L2)):0;
        leadTo(P0[0]+t*vx, P0[1]+t*vy);
      } else if(best.sq&&boxSep(best.box,best.sq)>STANDOFF_CAP){
        leadTo(best.sq.x+best.sq.w/2, best.sq.y+best.sq.h/2);
      }
      placed.push(Object.assign({text:r0.text},best.box));
      lblSeen(best.box.x,best.box.y);
    }
    // ── A BUNDLE CAPTION SITS BESIDE ITS RING (item 43) ────────────────────
    // It used to be written at the ring's CENTRE, which is the one place on a
    // bundle ring that is guaranteed to be occupied: the waist is where the
    // member links cross. On `reference/topology` the `ECMP uplink set`
    // caption lay across three edge segments; on `patterns/topology-b`
    // `Link Bundle 1` lay on top of the `p3` endpoint label.
    //
    // So it is placed like every other free label in this pass, against the
    // same `placed` / `obst` / `arrowBox` / `edgeSegs` evidence, and it enters
    // AFTER the edge labels: a port label names one end of one link and has
    // one place to be, while a caption names a ring and has a whole rim to
    // choose from, so the caption is the one that yields. (Notes still enter
    // last — nothing yields to a note.)
    //
    // The candidate set is twelve stations around the RIM, in the ring's own
    // frame, so the family follows the ring's orientation instead of the
    // canvas's. `40*|cos phi|` prices the two stations at the ring's ENDS: the
    // ends are where the member links leave and where their nodes are, so a
    // caption there is reaching across the very links the ring encircles. The
    // flanks — across the members — are free, and between the two the
    // evidence decides which is clearer. A second tier, 30 px out with a short
    // dashed leader, exists for the figure where no flank is clear; it is
    // priced high enough that it is taken only when every rim station is
    // genuinely occupied.
    for(const t of doc.trunks||[]){
      const R=rings.get(t);
      if(!R||t.label===null||t.label===undefined||t.label==='') continue;
      const lines=String(t.label).split('\n'), nL=lines.length;
      const w=textWMax(t.label,TK.fsCaption,false), lh=lineH(TK.fsCaption);
      const h=(nL-1)*lh+TK.fsCaption*1.1, up=(nL-1)*lh/2+TK.fsCaption*0.85;
      let best=null, bestS=Infinity;
      for(const tier of [0,1]){
        const gap=tier?30:7;
        for(let k=0;k<12;k++){
          const ph=k*Math.PI/6, cp=Math.cos(ph), sp=Math.sin(ph);
          const dx=R.ux*cp+R.vx*sp, dy=R.uy*cp+R.vy*sp;
          const rim=1/Math.hypot(cp/R.rL, sp/R.rA);
          const out=rim+gap+Math.abs(dx)*w/2+Math.abs(dy)*h/2;
          const cb={x:R.cx+dx*out-w/2, y:R.cy+dy*out-h/2, w, h};
          let sc=0;
          for(const b of placed)   sc+=3*ovl(cb,b);
          for(const o of obst)     sc+=2.4*ovl(cb,o);
          // a group's NAME is ink too (item 45), and a caption written over it
          // reads as that band's second line
          for(const o of nameObs)  sc+=2.4*ovl(cb,o);
          for(const a of arrowBox) sc+=4*ovl(cb,a);
          for(const g of edgeSegs) if(segHit(g.p,g.q,cb)) sc+=26;
          // A caption lying across ANOTHER bundle's ring has stopped saying
          // which bundle it names — F5's mechanism again, between two rings
          // this time. It is charged like a strikethrough because that is
          // what it is, and measured against the ring's OUTLINE rather than
          // its bounding box: a tilted ring's box is mostly empty paper, and
          // charging the box drove the reference figure's caption off a clear
          // corner and onto an endpoint label. Its OWN ring is never charged
          // — being beside that one is the whole point.
          for(const [t2,R2] of rings)
            if(t2!==t&&!R2.solo&&ringHitsRect(R2,R2.rL,R2.rA,cb)) sc+=26;
          sc+=40*Math.abs(cp);          // the ring's ENDS belong to the links
          // THE CLEARER FLANK, when two flanks are equally legal. Both of
          // `patterns/topology-b`'s across-stations score exactly 0 — the
          // caption fits above the ring and below it — and "first index wins"
          // then chose by the loop's order rather than by the drawing. This
          // term is the tie-break and only the tie-break: a bonus of at most
          // 2, for the candidate with the most white around it, capped so it
          // can never outrank a single overlap, let alone a strikethrough.
          let clr=40;
          for(const b2 of placed) clr=Math.min(clr,boxGap(cb,b2));
          for(const o of obst)    clr=Math.min(clr,boxGap(cb,o));
          for(const o of nameObs) clr=Math.min(clr,boxGap(cb,o));
          sc-=0.05*Math.max(0,clr);
          sc+=tier*400;                 // the leader is a last resort
          if(cb.x<2||cb.y<y0) sc+=400;  // off the top or left margin
          if(sc<bestS-1e-9){ bestS=sc; best={cb,tier,dx,dy,rim,gap}; }
        }
      }
      ringLbl.set(t,best);
      if(best.tier){
        const p=[R.cx+best.dx*best.rim, R.cy+best.dy*best.rim];
        const q=[R.cx+best.dx*(best.rim+best.gap), R.cy+best.dy*(best.rim+best.gap)];
        ringLeads.push([p,q,t]);
      }
      placed.push({text:t.label, x:best.cb.x, y:best.cb.y, w, h});
      lblSeen(best.cb.x,best.cb.y);
      best.tx=best.cb.x+w/2; best.ty=best.cb.y+up;
    }
    // ── note placement (`DRAWN-ANNOTATION-FORM`) — the SAME pass, entered LAST ────────────────
    // Four rules, and they are in the spec rather than only here because two
    // engines have to agree on them:
    //
    //  1. Notes register LAST, after every edge label and arrowhead. The
    //     reason is semantic, not convenient: a label is ON the thing it names
    //     and an arrowhead IS part of the connector, whereas a note is BESIDE
    //     what it is about. A NOTE YIELDS; NOTHING YIELDS TO A NOTE. That is
    //     why this loop runs after the one above, reads the same `placed`, and
    //     is read by nothing after it.
    //  2. Candidates are generated around the CARRIER's final geometry — a
    //     node box, a group rect, or the edge's segment list, all of which are
    //     rects or segments by the time this pass runs — and scored by the same
    //     overlap function against `placed`, `obst`, `arrowBox` and `edgeSegs`.
    //  3. A LEADER LINE is drawn ONLY when the box could not be placed adjacent
    //     to its carrier. This is where attachment-by-syntax pays off twice:
    //     the carrier is known from the line, so the PREFERRED position is
    //     always adjacency and the leader is a fallback the engine reaches for
    //     rather than a permanent part of the construct. It is drawn AFTER
    //     placement, so it is correct by construction — the property `SELF-EDGE-DRAWING`/`EDGE-BEND-RETENTION`
    //     already records for arrowheads.
    //  4. Determinism is not optional. `RENDERING-DETERMINISM` promises byte-reproducible output,
    //     and one greedy pass in registration order with no iteration is what
    //     delivers it. Registration order here is DOCUMENT order — carriers are
    //     sorted by source line, across kinds — so moving a `group` line above
    //     a `node` line moves the notes with it and nothing else changes.
    //
    // `DOMAIN-CONVENTION-DIRECTIVES` binds throughout: `note=` accepts no `at=`, no `side=`, no
    // `left of`/`right of`. The author names the meaning; the engine owns the
    // drawing convention. The convention is the UML note symbol — a rectangle
    // with a folded top-right corner — which is what makes a note readable AS
    // a note without a legend entry, and is the notation belonging to the
    // metaclass the spelling is borrowed from (RULE 4.1).
    const noteCarriers=[];
    for(const n of nodes) if(n.note!==undefined&&n.note!==null&&!n.boundary)
      noteCarriers.push({line:n.line,text:n.note,kind:'node',ref:n.id,rect:{x:n.x,y:n.y,w:n.w,h:n.h},n,
                         lbl:n.label});
    for(const g of doc.groups) if(g.note!==undefined&&g.note!==null){
      const B=gBox[g.id]; if(!B) continue;
      noteCarriers.push({line:g.line,text:g.note,kind:'group',ref:g.id,
                         rect:{x:B.x0,y:B.yA,w:B.x1-B.x0,h:B.yB-B.yA},lbl:g.label});
    }
    for(const e of doc.edges) if(e.note!==undefined&&e.note!==null){
      // An edge is a polyline, not a rect. Its carrier POINT is the midpoint of
      // the middle registered segment — deterministic, and it is the same
      // "middle of the run" an author means when they annotate a wire. A note
      // whose edge never made it to the canvas (an endpoint that did not
      // resolve) simply has no carrier and is not drawn; the missing endpoint
      // is already its own line error.
      const segs=edgeSegs.filter(g=>g.e===e); if(!segs.length) continue;
      const m=segs[Math.floor((segs.length-1)/2)];
      const cx=(m.p[0]+m.q[0])/2, cy=(m.p[1]+m.q[1])/2;
      noteCarriers.push({line:e.line,text:e.note,kind:'edge',ref:e.line,rect:{x:cx,y:cy,w:0,h:0},e});
    }
    noteCarriers.sort((a,b)=>a.line-b.line);
    // ── ADJACENCY MUST BE DISCRIMINABLE (item 40) ─────────────────────────
    // "Adjacency where it can, a leader only when adjacency fails" was always
    // the rule; what was missing is that the failure test never asked whether
    // the adjacency SAYS ANYTHING. `annotated-datapath` — the `note=`
    // demonstrator itself — put the `mac` group note and the `pause` node note
    // at the same y, 3 px apart, one continuous strip that reads as a caption
    // row and binds neither box. Each was near-adjacent to the OTHER's target.
    //
    // This is F5's mechanism, a THIRD time (edge-label/edge = F5,
    // endpoint-label/endpoint = item 42, note/element = here): nearest versus
    // SECOND-nearest. A note is adjacent to its target only when
    //   (a) it sits substantially OVER its target's span on the axis across
    //       the side it takes — beside means beside THIS thing, and a box that
    //       overhangs its target is already reaching for a neighbour; and
    //   (b) its own target is the NEAREST annotatable element, by at least
    //       NOTE_M, to the second-nearest.
    // `annotatable` is the set of things a note can be written ON — nodes,
    // groups, connectors — because those are exactly the readings a reader can
    // mistake it for. When both tests pass the note simply sits there, as
    // before. When either fails, adjacency has FAILED and the candidate is not
    // offered at all, so the pass falls through to the far tiers, which is
    // where the dashed leader already lives. No new drawing machinery.
    //
    // NOTE_M = 12 px, not F5's 4: a note is a BOX tens of pixels tall, and the
    // eye ties it to a neighbour long before the gap closes to a hair. 12 px
    // is one note line-height (NOTE_FS * 1.35 rounded) — below one line of the
    // note's own text, two elements are not told apart.
    const NOTE_M=12;
    const noteLeads=[];
    const annot=[];
    for(const n of nodes) if(!n.boundary) annot.push({k:'node',id:n.id,rect:{x:n.x,y:n.y,w:n.w,h:n.h}});
    for(const g of doc.groups){ const B=gBox[g.id];
      if(B) annot.push({k:'group',id:g.id,rect:{x:B.x0,y:B.yA,w:B.x1-B.x0,h:B.yB-B.yA}}); }
    const noteEdges=[];
    for(const e of doc.edges) if(edgeSegs.some(g=>g.e===e)) noteEdges.push(e);
    // Does this candidate box read as belonging to THIS carrier and no other?
    //
    // The test is on SPANS, not on centre-to-centre distance, because that is
    // how the eye reads a note: it looks back along the side the box sits on
    // and takes the first thing it lands on. So a competitor is any
    // annotatable element whose PROJECTION across that side overlaps the note
    // — the reading the filed case describes exactly, the `pause` note's left
    // edge reaching "under the `mac` band's horizontal projection" — and the
    // margin is measured along the side, own gap versus second-nearest gap.
    const spanOf=(r,across)=>across?[r.y,r.y+r.h]:[r.x,r.x+r.w];
    const gapTo=(cb,r,side)=>side==='below'?cb.y-(r.y+r.h)
                            :side==='above'?r.y-(cb.y+cb.h)
                            :side==='right'?cb.x-(r.x+r.w)
                            :r.x-(cb.x+cb.w);
    const discriminable=(cb,c,side)=>{
      const across=(side==='left'||side==='right');
      // (a) the note sits substantially OVER its target's span. `beside` means
      // beside THIS thing; a box that hangs off its target is already halfway
      // to the neighbour. The denominator is the SMALLER of the two spans, so
      // a wide note fully covering a narrow target passes and a note sliding
      // off the end of a wide target fails.
      const [nA,nB]=spanOf(cb,across), [tA,tB]=spanOf(c.rect,across);
      const denom=Math.min(nB-nA,tB-tA);
      if(denom>1&&(Math.min(nB,tB)-Math.max(nA,tA))/denom<0.6) return false;
      // (b) nearest versus second-nearest, along the side, among the elements
      // whose projection the note actually lies across.
      const claim=r=>{ const [rA,rB]=spanOf(r,across);
        return Math.min(nB,rB)>Math.max(nA,rA); };
      let own=gapTo(cb,c.rect,side), second=Infinity;
      if(own<0) return false;                // the note overlaps its own target
      for(const a of annot){
        if(c.kind===a.k&&c.ref===a.id) continue;
        if(!claim(a.rect)) continue;
        const g=gapTo(cb,a.rect,side);
        if(g>=-1) second=Math.min(second,g);
      }
      for(const e of noteEdges){
        if(c.kind==='edge'&&c.e===e) continue;
        for(const g0 of edgeSegs){ if(g0.e!==e) continue;
          const r={x:Math.min(g0.p[0],g0.q[0]),y:Math.min(g0.p[1],g0.q[1]),
                   w:Math.abs(g0.q[0]-g0.p[0]),h:Math.abs(g0.q[1]-g0.p[1])};
          if(!claim(r)) continue;
          const g=gapTo(cb,r,side);
          if(g>=-1) second=Math.min(second,g);
        }
      }
      return own+NOTE_M<=second;
    };
    // ── AN ADJACENCY NOTE NAMES ITS TARGET; A LEADER NOTE DOES NOT (item 56b) ──
    // A note sited by ADJACENCY carries its whole association in a gap: the
    // box is beside a thing, and the reader has to guess which thing. The
    // drawing already knows the answer — `data-note-for` has carried the
    // resolved target since item 40b — so the note says it, in words: the
    // target's LABEL, bold, then a colon, then the note's own sentence
    // ("MAC layer: Runs on the recovered RX clock…"). It is derived, never
    // authored: `DOMAIN-CONVENTION-DIRECTIVES` keeps the drawing convention with the engine.
    //
    // A note with a DRAWN LEADER does not take the prefix, and that is the
    // whole of the split. The leader IS the association — a line from the box
    // to the thing — and repeating it in the text is ink for a fact the
    // drawing already states unambiguously.
    //
    // ONLY A LABELLED NODE OR GROUP can be named this way. A connector has no
    // id and no name (`data-note-for` carries its source LINE, which is not a
    // thing a reader can see), and the figure-level note on `title` names the
    // FIGURE — there is exactly one and it needs no naming.
    //
    // ORDER, because the two decisions are circular (the prefix changes the
    // box, the box changes whether adjacency succeeds): the note is sited
    // WITH the prefix first, since adjacency is the preferred outcome and the
    // prefixed box is the one that has to fit. If that siting takes a leader,
    // the note is re-sited WITHOUT the prefix, and THAT placement stands —
    // there is no third pass. It terminates by construction and it is
    // deterministic, which is what `RENDERING-DETERMINISM` needs of it.
    const notePrefix=c=>((c.kind==='node'||c.kind==='group')&&c.lbl&&String(c.lbl).trim()
                         ?String(c.lbl).replace(/\n/g,' ')+':':null);
    for(const c of noteCarriers){
      const pfx=notePrefix(c);
      let box=noteBox(c.text,pfx), sited=siteNote(c,box);
      if(pfx&&sited.best&&sited.best.far){ box=noteBox(c.text,null); sited=siteNote(c,box); }
      let best=sited.best;
      // Only if EVERY candidate was off-canvas: take the least-bad one and
      // clamp it on. It may overlap something; visible and overlapping is
      // recoverable by an author, invisible is not.
      if(!best){ best=sited.fallback; best.x=Math.max(0,best.x); best.y=Math.max(y0,best.y); }
      lblsvg.push(noteSvg(best.x,best.y,box,c));
      occ.add('note',occStroked(best.x,best.y,box.w,box.h,TK.note.sw),c.kind==='node'&&c.ref!==undefined&&c.ref!==null?String(c.ref):null);
      if(best.far){ lblsvg.push(noteLeader(best,box,c.rect));
                    noteLeads.push(noteLeaderPts(best,box,c.rect));
                    occ.add('leader',{pts:noteLeads[noteLeads.length-1],sw:TK.swLeader},null); }
      placed.push({x:best.x,y:best.y,w:box.w,h:box.h});
    }
    function siteNote(c,box){
      // Adjacency first, then the same four sides pushed out far enough that a
      // leader is legible. `si` orders the sides; `far` is what decides the
      // leader, and it costs enough that adjacency wins every time adjacency is
      // merely imperfect rather than blocked.
      // Sides in preference order, and for the two that straddle the carrier
      // an ALIGNMENT as well. Centring a wide note over a narrow carrier at the
      // left edge of the canvas puts the box off it; aligning the box's left
      // edge with the carrier's is the same "beside this thing" reading and
      // stays on the page. Found by eye — see the off-canvas note below.
      const SIDES=[['right','c'],['left','c'],
                   ['below','c'],['below','l'],['below','r'],
                   ['above','c'],['above','l'],['above','r']];
      // Three distance tiers, not two. `near` is adjacency and takes no leader;
      // the two `far` tiers do. The third exists because a crowded figure can
      // have NO free space within one leader length of the carrier — a note
      // then had to sit on top of an edge label, which is the exact inversion
      // of rule 1 (a note yields; nothing yields to a note). Given somewhere
      // further to go, it goes there and the canvas grows to fit.
      let best=null,bestS=Infinity, fallback=null,fallbackS=Infinity;
      for(const tier of [0,1,2]){
        const far=tier>0, gap=[10,46,96][tier];
        for(let si=0;si<SIDES.length;si++){
          const side=SIDES[si][0], al=SIDES[si][1];
          let bx,by;
          if(side==='right'){ bx=c.rect.x+c.rect.w+gap; by=c.rect.y+c.rect.h/2-box.h/2; }
          else if(side==='left'){ bx=c.rect.x-gap-box.w; by=c.rect.y+c.rect.h/2-box.h/2; }
          else {
            bx=al==='l'?c.rect.x
              :al==='r'?c.rect.x+c.rect.w-box.w
              :c.rect.x+c.rect.w/2-box.w/2;
            by=side==='below'?c.rect.y+c.rect.h+gap:c.rect.y-gap-box.h;
          }
          const cb={x:bx,y:by,w:box.w,h:box.h};
          // ADJACENCY THAT SAYS NOTHING IS NOT ADJACENCY (item 40). Tier 0 is
          // the no-leader tier; a candidate there must actually bind the note
          // to its carrier. If it does not, it is withdrawn and the far tiers
          // — which draw the dashed leader — are what remain.
          if(!far&&!discriminable(cb,c,side)) continue;
          let s=0;
          // A NOTE YIELDS; NOTHING YIELDS TO A NOTE. `placed` holds the edge
          // labels and the notes already sited, and its weight is the HIGHEST
          // of the three — higher than a node's — because a label is a small
          // box and an AREA-weighted penalty would otherwise let a note sit on
          // one for less than it costs to clip a node's corner. Found by eye: a
          // transition note landed across two edge labels while a node overlap
          // three times the area scored higher.
          for(const b of placed)   s+=10*ovl(cb,b);
          for(const o of obst)     s+=6*ovl(cb,o);
          for(const a of arrowBox) s+=8*ovl(cb,a);
          for(const g of edgeSegs) if(segHit(g.p,g.q,cb)) s+=26;
          for(const g of noteLeads) if(segHit(g[0],g[1],cb)) s+=26;
          for(const g of doc.groups){ const B=gBox[g.id];
            if(B) s+=1.2*ovl(cb,{x:B.x0,y:B.yA,w:B.x1-B.x0,h:B.yB-B.yA}); }
          s+=si*12;
          s+=tier*900;                          // the leader is a LAST resort
          // Falling off the top or the left margin is not a BAD placement, it
          // is NO placement. The canvas grows right and down but has no
          // mechanism here to grow up or left, so such a box is clipped away
          // and the annotation VANISHES — the author wrote a sentence and the
          // reader never sees it, which is the worst outcome available. So it
          // is a HARD FILTER and not a score term: every other penalty is an
          // AREA and grows without bound, so no constant can outrank one
          // reliably. Found by eye on a statechart, where the note on the
          // leftmost state was emitted at x=-267.8 and simply did not appear —
          // and then found AGAIN when a large constant was tried first and the
          // box landed on top of two states instead.
          // `<0`, not `<2`. The edge-label pass keeps a 2px margin because a
          // label is loose text; a note is a BOX whose left edge at x=0 IS the
          // canvas origin and is perfectly placed. With the label pass's
          // threshold copied over, the one candidate that rescues a wide note
          // on a leftmost element — below, left-aligned, at exactly x=0 — was
          // filtered as off-canvas, and the note went to the only survivor: on
          // top of the next two states.
          if(cb.x<0||cb.y<y0){
            if(s<fallbackS-1e-9){ fallbackS=s; fallback={x:bx,y:by,far,side}; }
            continue;
          }
          if(s<bestS-1e-9){ bestS=s; best={x:bx,y:by,far,side}; }
        }
      }
      return {best,fallback};
    }
    // ── TONE PAIRING FOR CROWDED UNCLASSED EDGES (item 55) ────────────────
    // Where several plain lines cross the middle of a figure, every one of
    // them is `#555` and every one of their labels is `#555`, so the reader
    // pairs word to line by tracing. `statechart/dhcp-client` is the case:
    // five long diagonals through one region, five two-line labels sitting
    // among them.
    //
    // The engine assigns those lines DISTINCT TONES, and each label takes its
    // own line's tone. That is all the tones do.
    //
    // THE `PRESENTATION-AS-MEANING-CARRIER` BOUNDARY, and it is the whole reason the palette looks like
    // this. `PRESENTATION-AS-MEANING-CARRIER` says presentation is never the sole carrier of meaning: a
    // reader must never have to read a colour to learn a fact. These tones
    // carry NO fact. They are not derived from anything the author wrote,
    // they earn NO legend entry, no `class` and no `stroke=` names them, and
    // a reader who goes looking for what "the olive one" means finds nothing
    // stated anywhere — because there is nothing. They are DISCRIMINATION,
    // the same job a fan-out offset does when two messages share a node pair,
    // and the palette is what keeps them readable as that: four MUTED hues,
    // none of them a signal colour and none of them one of the plane or
    // class colours a legend can name. A classed edge is never touched, because there
    // the colour DOES carry the legend's meaning and a second scheme on top
    // of it would be two claims about one stroke.
    //
    // ELIGIBILITY. An edge takes a tone only if it (a) joins no class,
    // (b) sets no `stroke=` of its own — both would be an authored choice —
    // (c) draws a `mid` label, since a line with nothing to pair needs no
    // pairing, and (d) is not a merge-bus member, whose whole construct is
    // that several edges are ONE line.
    //
    // CROWDING is measured on the FINISHED drawing, after every label is
    // sited: an eligible edge is crowded when its label box comes within
    // TONE_PROX of another edge's shaft or another edge's label. 30 px is the
    // threshold — a little over two label line-heights, the distance at which
    // a reader stops being able to sweep from word to line without crossing
    // something else.
    //
    // ASSIGNMENT is a greedy pass in DOCUMENT ORDER, and it asks about the
    // EYE rather than about the array: "not the same as its neighbour" was
    // never the requirement — the palette this replaced had two entries 8.7
    // apart in CIE L*a*b*, which is different and still not TELLABLE apart at
    // a glance, and that was the whole job. Every crowded edge takes a tone
    // clearly apart from every neighbour already assigned, and among those
    // the least-spent one, so a figure uses its whole palette instead of
    // ping-ponging between two extremes (see the choice below). Ordering by
    // source line and breaking ties by palette index makes it deterministic:
    // same source, same tones.
    {
      const TONE_PROX=30;
      // The palette (item 61). Four muted hues at essentially ONE lightness —
      // L* 38.6, 39.7, 38.9, 40.9 — so they differ by HUE and nothing else,
      // and no tone can be read as heavier or more important than another:
      //   slate blue #3f5b8c   warm brown #7a5638
      //   olive drab #55611f   steel      #206a72
      // Pairwise separation in CIE L*a*b* is 28.6 to 68.1, against the 8.7 of
      // the four slate-greys this replaced (a just-noticeable difference is
      // about 2.3, so those two were "different" and not tellable apart).
      // Because a label takes its line's tone and a label is TEXT, every one
      // is legible as type on white: 6.80, 6.53, 6.74 and 6.24 to 1, all above
      // the 4.5:1 floor for body text. A tone that discriminates by being too
      // faint to read has traded one defect for a worse one. None of them is
      // near a plane or class colour, and none is near the #555 default an
      // untoned line keeps: the nearest approach is warm brown at 26.
      const TONES=TK.tone;
      const busMem=new Set();
      for(const [e2] of busRoute) busMem.add(e2);
      for(const [e2,P2] of chPlan) if(P2.bus) busMem.add(e2);
      const lblOf=new Map();
      for(const q of lblReq) if(q.kind==='mid'&&q.win&&!lblOf.has(q.e)) lblOf.set(q.e,q.win.box);
      const elig=[];
      for(const e2 of edges){
        if(e2.stroke!==undefined||busMem.has(e2)) continue;
        const cl=e2.cls; if(cl!==undefined&&cl!==null&&(!Array.isArray(cl)||cl.length)) continue;
        if(!lblOf.has(e2)) continue;
        elig.push(e2);
      }
      const segD=(b,e2)=>{ let d=Infinity;
        for(const g of edgeSegs) if(g.e===e2) d=Math.min(d,segBoxD(g.p,g.q,b));
        return d; };
      const crowded=new Set(), near=new Map();
      for(const e2 of elig){
        const b=lblOf.get(e2);
        for(const f of edges){
          if(f===e2) continue;
          const hit=segD(b,f)<TONE_PROX ||
                    (lblOf.has(f)&&boxGap(b,lblOf.get(f))<TONE_PROX);
          if(!hit) continue;
          crowded.add(e2);
          if(elig.indexOf(f)>=0){
            if(!near.has(e2)) near.set(e2,new Set()); near.get(e2).add(f);
            if(!near.has(f))  near.set(f,new Set());  near.get(f).add(e2);
          }
        }
      }
      // DISTANCE IS MEASURED IN THE EYE, NOT IN THE ARRAY (item 61). The old
      // palette was ordered by darkness, so "furthest position in the list"
      // was a fair proxy for "most tellable apart". A palette that separates
      // by HUE has no such order — steel is not "between" slate blue and
      // olive — so the assignment asks the question directly, in CIE L*a*b*,
      // where a difference of about 2.3 is the just-noticeable one and these
      // four sit 28.6 to 68.1 apart.
      const tLab=h=>{
        const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
                       .map(c=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4));
        let X=(0.4124*v[0]+0.3576*v[1]+0.1805*v[2])/0.95047,
            Y=(0.2126*v[0]+0.7152*v[1]+0.0722*v[2]),
            Z=(0.0193*v[0]+0.1192*v[1]+0.9505*v[2])/1.08883;
        const f=t=>t>0.008856?Math.cbrt(t):(7.787*t+16/116);
        const fx=f(X), fy=f(Y), fz=f(Z);
        return [116*fy-16, 500*(fx-fy), 200*(fy-fz)];
      };
      const LAB=TONES.map(tLab);
      const dE=(i,j)=>Math.hypot(LAB[i][0]-LAB[j][0],LAB[i][1]-LAB[j][1],LAB[i][2]-LAB[j][2]);
      const tone=new Map(), used=TONES.map(()=>0);
      for(const e2 of elig.slice().sort((p,q)=>p.line-q.line)){
        if(!crowded.has(e2)) continue;
        const nb=[];
        for(const f of (near.get(e2)||[])) if(tone.has(f)) nb.push(TONES.indexOf(tone.get(f)));
        // ENOUGH IS ENOUGH, AND THEN SPREAD. Taking the FURTHEST tone from
        // each neighbour sounds right and collapses the palette: with one
        // assigned neighbour the furthest is always the same antipode, so a
        // figure whose crowding graph is a set of pairs paints itself in two
        // hues and the other two are never seen (dhcp-client, measured: 2 of
        // 4). Every pair in this palette is at least 28.6 apart — an order of
        // magnitude over the ~2.3 just-noticeable difference — so "furthest"
        // buys nothing a reader can use, while a THIRD identity in a crowded
        // corner buys a great deal. So: any tone clearly apart from every
        // neighbour (>= TONE_SEP) is admissible, and among the admissible the
        // LEAST-SPENT one wins; ties to the lowest index, so the same source
        // always paints the same figure. If nothing clears the bar — a future
        // palette with closer entries, or more crowding than tones — it falls
        // back to the plain furthest-from-the-neighbours choice.
        const TONE_SEP=25;
        let pick=-1, bestU=-1;
        for(let i=0;i<TONES.length;i++){
          const d=nb.length?Math.min(...nb.map(j=>dE(i,j))):Infinity;
          if(d<TONE_SEP) continue;
          const u=used[i];                       // how many lines already wear it
          if(pick<0||u<bestU){ bestU=u; pick=i; }
        }
        if(pick<0){ let bestD=-1; pick=0;
          for(let i=0;i<TONES.length;i++){
            const d=nb.length?Math.min(...nb.map(j=>dE(i,j))):Infinity;
            if(d>bestD+1e-9){ bestD=d; pick=i; }
          } }
        tone.set(e2, TONES[pick]);
        used[pick]++;
      }
      if(tone.size>1) for(const [e2,col2] of tone){
        const key='data-edge="'+edgeRef(e2)+'"';
        for(let i=0;i<esvg.length;i++)
          if(esvg[i].indexOf(key)>=0) esvg[i]=esvg[i].replace('stroke="'+TK.edge+'"','stroke="'+col2+'"');
        for(const i of (arrowIdx.get(e2)||[]))
          lblsvg[i]=lblsvg[i].replace('fill="'+TK.edge+'"','fill="'+col2+'"');
        for(const q of lblReq) if(q.e===e2&&q.win){
          lblsvg[q.idx]=textEl(q.win.x,q.win.y,q.fs,q.win.anchor,col2,q.text,q.halo);
          q.ink=col2; q.toned=true;
          // a standoff leader (item 59) is part of the label, so it takes the
          // label's tone with it — otherwise the one line drawn to state the
          // association would be the one line still painted the old colour.
          if(q.leadIdx!==undefined)
            lblsvg[q.leadIdx]=lblsvg[q.leadIdx].replace('stroke="'+q.col+'"','stroke="'+col2+'"');
        }
      }
    }
  }
  // THE VEIL (last resort of the label rule). A label is never drawn so that a
  // line under it disappears: it first takes a clear place, then the other line
  // makes room, and only a label that is STILL struck by an edge here is written
  // on a translucent ground. The ground is the colour a reader sees at the label
  // before any label is drawn, composited in paint order, so the veil is the page
  // or the group or the band or the node the label stands on, and the line under
  // it keeps its shape at (1 - TK.opVeil) of its strength.
  const groundAt=(px,py)=>{
    let c=hexOfFill(TK.halo);
    const inBox=(r)=>px>=r[0]&&px<=r[0]+r[2]&&py>=r[1]&&py<=r[1]+r[3];
    const zoneOver=(id,rect)=>{
      for(const f of zsort(doc.bands)){
        if(f.target!==id) continue;
        const z=bandRect(f,rect[0],rect[1],rect[0]+rect[2],rect[1]+rect[3]), zc=hexOfFill(f.fill);
        if(zc&&inBox(z)) c=mixHex(zc,c,TK.opBandNode);
      }
    };
    let gb=null, ga=Infinity;
    for(const g of doc.groups){
      const B=gBox[g.id]; if(!B) continue;
      const r=[B.x0,B.yA,B.x1-B.x0,B.yB-B.yA];
      if(inBox(r)&&hexOfFill(g.fill||TK.groupFill)&&r[2]*r[3]<ga){ ga=r[2]*r[3]; gb={g,r}; }
    }
    if(gb){ c=hexOfFill(gb.g.fill||TK.groupFill); zoneOver(gb.g.id,gb.r); }
    let nb=null, na=Infinity;
    for(const n of nodes){
      if(n.boundary) continue;
      if(outlineNorm(shapeAxes(n),px-(n.x+n.w/2),py-(n.y+n.h/2))>1) continue;
      if(hexOfFill(n.fill||TK.nodeFill)&&n.w*n.h<na){ na=n.w*n.h; nb=n; }
    }
    if(nb){ c=hexOfFill(nb.fill||TK.nodeFill); zoneOver(nb.id,[nb.x,nb.y,nb.w,nb.h]); }
    return c==='#ffffff'?'#fff':c;
  };
  // the ground to write a label on, or undefined when no edge line crosses its ink
  // (the same box the lint's `struck` axis asks about: the ink box shrunk by 0.5 px)
  const veilAt=(x,y,fs,anchor,content)=>{
    const b=inkBoxOf(x,y,fs,anchor,content);
    const x0=b.x+0.5, y0=b.y+0.5, x1=b.x+b.w-0.5, y1=b.y+b.h-0.5;
    if(x1<=x0||y1<=y0) return undefined;
    for(const g of edgeSegs) if(clipSegRect(g.p,g.q,x0,y0,x1,y1)) return groundAt(b.x+b.w/2,b.y+b.h/2);
    return undefined;
  };
  // the ground a label's outline is painted in: the one under its ink box, when the
  // whole box (its centre and four corners) stands on one ground; a label that
  // straddles two grounds keeps the white outline (undefined)
  const groundOf=(x,y,fs,anchor,content)=>{
    const b=inkBoxOf(x,y,fs,anchor,content), c=groundAt(b.x+b.w/2,b.y+b.h/2);
    for(const [px,py] of [[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]])
      if(groundAt(px,py)!==c) return undefined;
    return c;
  };
  for(const q of lblReq){
    if(!q.win) continue;
    const gnd=veilAt(q.win.x,q.win.y,q.fs,q.win.anchor,q.text), gOut=groundOf(q.win.x,q.win.y,q.fs,q.win.anchor,q.text);
    lblsvg[q.idx]=textEl(q.win.x,q.win.y,q.fs,q.win.anchor,q.toned?q.ink:q.col,q.text,q.toned?q.halo:q.extra,gnd,gOut);
  }
  // nodes on top (each wrapped in a draggable, identifiable group)
  const nsvg=[];
  for(const n of nodes){
    if(n.boundary){
      // never drawn as a shape (`EXTERNAL-EDGE-ENDPOINTS`): the edge already ended open at the
      // anchor; a declared label sits just beyond the open end, on the
      // side away from the figure — small muted text with a white halo
      if(!n.label) continue;
      const cx=n.x+n.w/2, cy=n.y+n.h/2, [bdx,bdy]=bDir(n);
      const bhalo=HALO_ATTR;
      // an `external` is never drawn (`EXTERNAL-EDGE-ENDPOINTS`): no fill, no line of its own, so
      // there is nothing to derive from. Its label keeps the muted canvas ink
      // (`LABEL-COLOUR-SOURCE` — stated in §5 rather than left to the engine).
      const bcol=TK.edge;
      const extBox=(x,y,a)=>occ.add('external',occText(x,y,TK.fsSmall,a,n.label),null);
      if(Math.abs(bdx)>=Math.abs(bdy)){
        if(bdx>=0){ lblsvg.push(textEl(cx+10,cy+3.5,TK.fsSmall,'start',bcol,n.label,bhalo,undefined,groundOf(cx+10,cy+3.5,TK.fsSmall,'start',n.label))); extBox(cx+10,cy+3.5,'start'); }
        else { lblsvg.push(textEl(cx-10,cy+3.5,TK.fsSmall,'end',bcol,n.label,bhalo,undefined,groundOf(cx-10,cy+3.5,TK.fsSmall,'end',n.label))); extBox(cx-10,cy+3.5,'end'); }
      } else if(bdy>=0){
        // 0.5: a centred label widens the canvas too, as the
        // right-pointing one above always did (0.7: through the registry).
        lblsvg.push(textEl(cx,cy+17,TK.fsSmall,'middle',bcol,n.label,bhalo,undefined,groundOf(cx,cy+17,TK.fsSmall,'middle',n.label))); extBox(cx,cy+17,'middle');
      } else { lblsvg.push(textEl(cx,cy-10,TK.fsSmall,'middle',bcol,n.label,bhalo,undefined,groundOf(cx,cy-10,TK.fsSmall,'middle',n.label))); extBox(cx,cy-10,'middle'); }
      continue;
    }
    nsvg.push('<g data-node="'+n.id+'" data-x="'+n.x+'" data-y="'+n.y+'"'
      +(lassoMem.has(n.id)?' data-lasso="'+lassoMem.get(n.id).join(' ')+'"':'')+' style="cursor:move">');
    if(n.desc!==undefined) nsvg.push('<title>'+esc(n.desc)+'</title>');
    const fill=n.fill||TK.nodeFill, stroke=n.stroke||TK.nodeStroke, txt=labelInk(fill,TK.text);
    const ndash=n.style==='dashed'?' stroke-dasharray="'+TK.dashDashed+'"':(n.style==='dotted'?' stroke-dasharray="'+TK.dashDotted+'"':'');
    const nsw=weightAttr(n.weight);
    if(n.shape==='diamond'){
      const cx=n.x+n.w/2, cy=n.y+n.h/2;
      nsvg.push('<polygon points="'+cx+','+n.y+' '+(n.x+n.w)+','+cy+' '+cx+','+(n.y+n.h)+' '+n.x+','+cy+'" fill="'+fill+'" stroke="'+stroke+'"'+ndash+nsw+'/>');
    } else if(n.shape==='rounded'){
      nsvg.push('<rect x="'+n.x+'" y="'+n.y+'" width="'+n.w+'" height="'+n.h+'" rx="'+cornerR(n)+'" fill="'+fill+'" stroke="'+stroke+'"'+ndash+nsw+'/>');
    } else if(n.shape==='ellipse'||n.shape==='circle'){
      nsvg.push('<ellipse cx="'+(n.x+n.w/2)+'" cy="'+(n.y+n.h/2)+'" rx="'+(n.w/2)+'" ry="'+(n.shape==='circle'?n.w/2:n.h/2)+'" fill="'+fill+'" stroke="'+stroke+'"'+ndash+nsw+'/>');
    } else if(n.shape==='cylinder'){
      // a real cylinder: the outline (filled) and the front edge of the lid (an
      // open arc), both with the node's stroke, dash and weight; the label sits on
      // the body below the cap
      const q3=v=>Math.round(v*1000)/1000, k=q3(cylCap(n)), x0=q3(n.x), x1=q3(n.x+n.w), yT=q3(n.y+k), yB=q3(n.y+n.h-k), rxc=q3((x1-x0)/2);
      nsvg.push('<path d="M'+x0+' '+yT+'A'+rxc+' '+k+' 0 0 1 '+x1+' '+yT+'V'+yB+'A'+rxc+' '+k+' 0 0 1 '+x0+' '+yB+'Z" fill="'+fill+'" stroke="'+stroke+'"'+ndash+nsw+'/>'
        +'<path d="M'+x0+' '+yT+'A'+rxc+' '+k+' 0 0 0 '+x1+' '+yT+'" fill="none" stroke="'+stroke+'"'+ndash+nsw+'/>');
    } else {
      // box = right-angle rectangle (the mainstream default: Mermaid/
      // Graphviz rects, hardware block diagrams); use shape=rounded for corners
      nsvg.push('<rect x="'+n.x+'" y="'+n.y+'" width="'+n.w+'" height="'+n.h+'" fill="'+fill+'" stroke="'+stroke+'"'+ndash+nsw+'/>');
    }
    // (the node's box and its text were registered before the label pass)
    // zone bands on this node (dir: up=bottom-based, down, left, right)
    for(const f of zsort(doc.bands)){
      if(f.target!==n.id) continue;
      const [bx,by,bw,bh]=bandRect(f,n.x,n.y,n.x+n.w,n.y+n.h);
      nsvg.push('<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="'+f.fill+'" opacity="'+TK.opBandNode+'"'+bandEdge(f)+'/>');
      occ.add('band',occStroked(bx,by,bw,bh,(f.stroke||f.style)?1:0),n.id);
    }
    // label with shrink-to-fit when size is rigid (`UNDECLARED-ATTRIBUTE-BEHAVIOUR`); multi-line via "\n"
    // The size is `fitNode`'s: the first whole size of the ladder at which the
    // label sits inside what the OUTLINE offers at the block's own height, less
    // 8 px clearance each side (for a rhombus or an ellipse that is the inscribed
    // width). A text that fits at no size is drawn at the floor and recorded.
    const fs=fitNode(n).fs;
    nsvg.push(textEl(n.x+n.w/2, n.y+n.h/2+bodyDy(n)+fs*TEXT_BASE, fs, 'middle', txt, n.label));
    // The node's own label as INK, for whoever else wants to write inside this
    // box — today the zone-band captions (item 49). Recorded here rather than
    // recomputed there, because `fs` is the shrink-to-fit size and only this
    // scope knows it.
    // (`nodeLbl` and the `nodeText` item come from `nodeInk`, which uses these same formulas.)
    nsvg.push('</g>');
  }
  // trunk rings (semantic LAG/ES bundles): the ellipse is DERIVED from the
  // member links — drag a node and the ring follows. Its geometry is computed
  // above (`ringOf`, item 43) because the caption has to be placed by the
  // label pass, which runs before this one; here the ring is only drawn.
  // `rL` is the semi-axis ALONG the members and `rA` the one ACROSS them, so
  // the SVG's rx/ry are the ring's own axes rotated onto the canvas.
  const tsvg=[];
  for(const t of zsort(doc.trunks)){
    const R=rings.get(t); if(!R) continue;
    // 0.1 (§8.4): the ring has no interior — `stroke=` is the one
    // name for its channel; `fill=` on a bundle is now a line error, so the
    // model field is always absent and the old `t.fill` fallback is gone.
    const col=t.stroke||TK.bundleStroke;
    const deg=R.th*180/Math.PI;
    const rot=Math.abs(deg)<0.05?'':' transform="rotate('+rnd3(deg)+' '+rnd3(R.cx)+' '+rnd3(R.cy)+')"';
    // ONE MEMBER = NO ELLIPSE (item 53). The caption below is the whole
    // drawing, and an unlabelled one-member bundle draws nothing.
    if(!R.solo){
      tsvg.push('<ellipse cx="'+rnd3(R.cx)+'" cy="'+rnd3(R.cy)+'" rx="'+rnd3(R.rL)+'" ry="'+rnd3(R.rA)+'" data-lasso="'+t.id+'" fill="transparent" stroke="'+(t.stroke||col)+'"'+dashOf(t.style,TK.dashDashed)+' stroke-width="'+TK.swBundle+'"'+rot+'/>');
    }
    const L=ringLbl.get(t);
    if(L){ tsvg.push(textEl(rnd3(L.tx), rnd3(L.ty), TK.fsCaption, 'middle', col, t.label,HALO_ATTR,
                            veilAt(rnd3(L.tx), rnd3(L.ty), TK.fsCaption, 'middle', t.label),
                            groundOf(rnd3(L.tx), rnd3(L.ty), TK.fsCaption, 'middle', t.label)));
           occ.add('ringCaption',{x:L.cb.x,y:L.cb.y,w:L.cb.w,h:L.cb.h},null); }
  }
  // the caption's leader, when no rim station was clear (item 43)
  for(const [p,q,t] of ringLeads)
    tsvg.push('<line x1="'+rnd3(p[0])+'" y1="'+rnd3(p[1])+'" x2="'+rnd3(q[0])+'" y2="'+rnd3(q[1])
      +'" stroke="'+(t.stroke||TK.bundleStroke)+'" stroke-width="'+TK.swLeader+'" stroke-dasharray="'+TK.dashBundleLeader+'"/>');
  for(const [p,q] of ringLeads) occ.add('leader',{pts:[p,q],sw:TK.swLeader},null);
  // threshold markers + labels (top layer). The target is a GROUP box or,
  // a single NODE box — the same two scopes `band` has always
  // taken (§2.6, `AUTHORING-INTENT-OVER-RENDERING`); a node's box is spelled in the gBox coordinate shape.
  for(const {gl,gn,B,ly} of thrList){
    // 0.1 (§8.4): same as the bundle ring — `stroke=` only.
    const col=gl.stroke||TK.thresholdStroke;
    tsvg.push('<g data-gline="'+gl.line+'" data-gtop="'+B.yA+'" data-gbot="'+B.yB+'" style="cursor:ns-resize">'
      +'<line x1="'+B.x0+'" y1="'+ly+'" x2="'+B.x1+'" y2="'+ly+'" stroke="'+(gl.stroke||col)+'" stroke-width="'+(gl.pct>=100?TK.swThresholdFull:TK.swThreshold)+'"'+dashOf(gl.style,TK.dashThreshold)+'/>'
      +'<line x1="'+B.x0+'" y1="'+ly+'" x2="'+B.x1+'" y2="'+ly+'" stroke="transparent" stroke-width="'+TK.swHit+'"/>'
      +textEl(B.x1+8, ly+4, TK.fsLabel, 'start', col, gl.label,HALO_ATTR,veilAt(B.x1+8, ly+4, TK.fsLabel, 'start', gl.label),groundOf(B.x1+8, ly+4, TK.fsLabel, 'start', gl.label))+'</g>');
  }
  // the band captions were placed and registered before the label pass
  for(const x of bandSvg) tsvg.push(x());
  // Only a box actually past an edge moves the scene: one that merely sits
  // near it is on the page, and shifting for it would move every connector.
  if(!(extra&&extra.x!==undefined)&&(lblMinX<0||lblMinY<y0))
    return renderScene(doc,y0,{...(extra||{}),x:Math.max(0,Math.ceil(-lblMinX)),y:Math.max(0,Math.ceil(y0-lblMinY))});
  { const ex=occ.extent();
    if(ex){ W=Math.ceil(ex.x1); Hh=Math.ceil(ex.y1)-(y0+20); }
    else  { W=480; Hh=280; } }                  // a scene with no mark keeps its 480 x 280 canvas
  const yEnd=y0+20+Hh+10;
  return {svg:gsvg.join('')+esvg.join('')+nsvg.join('')+tsvg.join('')+sqsvg.join('')+lblsvg.join(''), y:yEnd, w:W+2,
          meta:{W:W, top:y0+20+chShift+tShift, Hh:Hh, left:bShift+lShift}, errs:gErrs, warns:gWarns, occ:occ};
}
// borderPoint: where the ray from n's centre toward (tx,ty) leaves the shape.
// It must leave the DRAWN outline: a rectangle clip on a diamond or an ellipse
// stops on the bounding box, which for a rhombus can be a corner where the
// shape is not — the endpoint then floats in empty space next to the shape.
function borderPoint(n,tx,ty){
  const cx=n.x+n.w/2, cy=n.y+n.h/2, dx=tx-cx, dy=ty-cy;
  if(dx===0&&dy===0) return [cx,cy];
  const g=shapeAxes(n);
  // rectangles keep the original min-of-ratios expression (bit-for-bit, so
  // no rectangle figure moves); curved shapes divide the direction by the
  // homogeneous outline norm, which lands exactly on the outline.
  const s=g.p===Infinity
    ? Math.min(g.a/Math.abs(dx||1e-9), g.b/Math.abs(dy||1e-9))
    : 1/outlineNorm(g,dx,dy);
  const px=cx+dx*s, py=cy+dy*s;
  // a rounded node: the rectangle exit above lands on the bounding box, up to
  // r(sqrt2-1) outside the arc when the ray leaves through a corner zone
  // — there the exit is the outer root on that corner's circle
  if(n.shape==='cylinder'){
    // the rectangle exit above lies on the box; where the ray leaves through a
    // cap band it leaves the cap ellipse instead (the larger root, kept when it
    // is on the outer half)
    const k=cylCap(n), sy=dy>=0?1:-1;
    if(Math.abs(py-cy)>g.b-k){
      const qy=sy*(g.b-k), ex=dx/g.a, ey=dy/k, oy=-qy/k;
      const A=ex*ex+ey*ey, B=2*ey*oy, C=oy*oy-1, D=B*B-4*A*C;
      if(D>=0){
        const t=(-B+Math.sqrt(D))/(2*A);
        if((t*dy-qy)*sy>=-1e-9&&t<=s+1e-9) return [cx+t*dx, cy+t*dy];
      }
    }
    return [px,py];
  }
  if(n.shape==='rounded'){
    const r=cornerR(n), sx=px>=cx?1:-1, sy=py>=cy?1:-1;
    if(r>0&&Math.abs(px-cx)>g.a-r&&Math.abs(py-cy)>g.b-r){
      const qx=sx*(g.a-r), qy=sy*(g.b-r);
      const A=dx*dx+dy*dy, B=-2*(dx*qx+dy*qy), C=qx*qx+qy*qy-r*r, D=B*B-4*A*C;
      if(D>=0){ const t=(-B+Math.sqrt(D))/(2*A); return [cx+t*dx, cy+t*dy]; }
    }
  }
  return [px,py];
}
// straight-edge obstacle routing: group boxes and non-incident nodes are
// obstacles a straight edge must not cut through.
// clipSegRect (Liang-Barsky): the [t0,t1] parameter window where segment
// p->q lies inside the box, or null when it misses entirely.
function clipSegRect(p,q,x0,y0,x1,y1){
  let t0=0,t1=1; const dx=q[0]-p[0], dy=q[1]-p[1];
  for(let k=0;k<4;k++){
    const den=k===0?-dx:k===1?dx:k===2?-dy:dy;
    const num=k===0?p[0]-x0:k===1?x1-p[0]:k===2?p[1]-y0:y1-p[1];
    if(den===0){ if(num<0) return null; continue; }
    const t=num/den;
    if(den<0){ if(t>t1) return null; if(t>t0) t0=t; }
    else     { if(t<t0) return null; if(t<t1) t1=t; }
  }
  return t0<t1?[t0,t1]:null;
}
// routeAround: detour segment p->q around obstacle rects via the shortest
// clear polyline. Candidate bend points are the corners of each obstacle
// expanded by a 10px clearance margin; a sight-line is clear when it cuts
// no obstacle interior. Dijkstra over that visibility graph keeps routes
// short and calm, and is deterministic (fixed vertex order — endpoints,
// then obstacles in caller order with corners clockwise from top-left —
// breaks ties). Obstacles already containing an endpoint cannot be
// avoided and are ignored. Returns the detour polyline, or null when the
// straight segment is clear — callers keep their original rendering then.
function segHitsObs(p,q,obs){
  // A rectangle whose box does not reach the segment's own box cannot be hit
  // (the comparisons are strict, so a segment lying ON a rectangle's edge line
  // still goes to the exact test): this keeps the answer identical while
  // skipping the divisions for almost every obstacle.
  const lx=p[0]<q[0]?p[0]:q[0], hx=p[0]<q[0]?q[0]:p[0];
  const ly=p[1]<q[1]?p[1]:q[1], hy=p[1]<q[1]?q[1]:p[1];
  for(const r of obs){
    const x0=r.x+2, y0=r.y+2, x1=r.x+r.w-2, y1=r.y+r.h-2;
    if(hx<x0||lx>x1||hy<y0||ly>y1) continue;
    if(clipSegRect(p,q,x0,y0,x1,y1)) return true;
  }
  return false;
}
// A segment-versus-obstacles test with the SAME answer as segHitsObs, for
// callers that ask it many times over one fixed obstacle set. The obstacles go
// into a uniform grid; a query visits only the grid cells along the segment
// (widened by a hair, so rounding cannot drop a cell) and runs the exact
// clipSegRect on the obstacles found there. A hit anywhere is a hit, so the
// order the candidates are tried in cannot change the result.
function makeBlocked(obs){
  const plain=(a,b)=>segHitsObs(a,b,obs), n=obs.length;
  if(n<24) return plain;
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const r of obs){
    minX=Math.min(minX,r.x+2); minY=Math.min(minY,r.y+2);
    maxX=Math.max(maxX,r.x+r.w-2); maxY=Math.max(maxY,r.y+r.h-2);
  }
  if(!(isFinite(minX)&&isFinite(minY)&&isFinite(maxX)&&isFinite(maxY))) return plain;
  let cell=Math.max(24,Math.sqrt(Math.max(1,(maxX-minX)*(maxY-minY))/n));
  let cols=Math.floor((maxX-minX)/cell)+1, rows=Math.floor((maxY-minY)/cell)+1;
  while(cols*rows>4*n+16){ cell*=1.5; cols=Math.floor((maxX-minX)/cell)+1; rows=Math.floor((maxY-minY)/cell)+1; }
  const grid=new Array(cols*rows);
  const clampC=v=>v<0?0:v>=cols?cols-1:v, clampR=v=>v<0?0:v>=rows?rows-1:v;
  for(let i=0;i<n;i++){
    const r=obs[i];
    const c0=clampC(Math.floor((r.x+2-minX)/cell)), c1=clampC(Math.floor((r.x+r.w-2-minX)/cell));
    const r0=clampR(Math.floor((r.y+2-minY)/cell)), r1=clampR(Math.floor((r.y+r.h-2-minY)/cell));
    for(let cy=r0;cy<=r1;cy++) for(let cx=c0;cx<=c1;cx++){
      const k=cy*cols+cx; (grid[k]||(grid[k]=[])).push(i);
    }
  }
  const stamp=new Int32Array(n); let tick=0;
  const EPS=1e-3;
  return (p,q)=>{
    const lx=p[0]<q[0]?p[0]:q[0], hx=p[0]<q[0]?q[0]:p[0];
    const ly=p[1]<q[1]?p[1]:q[1], hy=p[1]<q[1]?q[1]:p[1];
    if(!(isFinite(lx)&&isFinite(hx)&&isFinite(ly)&&isFinite(hy))) return plain(p,q);
    if(hx<minX||lx>maxX||hy<minY||ly>maxY) return false;
    tick++;
    const dx=q[0]-p[0], dy=q[1]-p[1];
    const cx0=clampC(Math.floor((Math.max(lx,minX)-minX)/cell)), cx1=clampC(Math.floor((Math.min(hx,maxX)-minX)/cell));
    for(let cx=cx0;cx<=cx1;cx++){
      let ya=ly, yb=hy;
      if(dx!==0){
        const xa=Math.max(lx,minX+cx*cell), xb=Math.min(hx,minX+(cx+1)*cell);
        const t1=(xa-p[0])/dx, t2=(xb-p[0])/dx;
        const y1=p[1]+dy*t1, y2=p[1]+dy*t2;
        ya=Math.max(ly,Math.min(y1,y2)-EPS); yb=Math.min(hy,Math.max(y1,y2)+EPS);
      }
      const r0=clampR(Math.floor((ya-minY)/cell)), r1=clampR(Math.floor((yb-minY)/cell));
      for(let cy=r0;cy<=r1;cy++){
        const list=grid[cy*cols+cx]; if(!list) continue;
        for(const i of list){
          if(stamp[i]===tick) continue; stamp[i]=tick;
          const r=obs[i];
          if(clipSegRect(p,q,r.x+2,r.y+2,r.x+r.w-2,r.y+r.h-2)) return true;
        }
      }
    }
    return false;
  };
}
function routeAround(p,q,obs){
  const M=10;
  const inside=(pt,r)=>pt[0]>r.x+2&&pt[0]<r.x+r.w-2&&pt[1]>r.y+2&&pt[1]<r.y+r.h-2;
  obs=obs.filter(r=>!inside(p,r)&&!inside(q,r));
  const blocked=makeBlocked(obs);
  if(!blocked(p,q)) return null;
  const V=[p.slice(),q.slice()];
  for(const r of obs){
    const L=r.x-M, T=r.y-M, R=r.x+r.w+M, B=r.y+r.h+M;
    for(const c of [[L,T],[R,T],[R,B],[L,B]])
      if(!obs.some(o=>inside(c,o))) V.push(c);
  }
  const n=V.length, dist=Array(n).fill(Infinity), from=Array(n).fill(-1), done=Array(n).fill(false);
  dist[0]=0;
  for(;;){
    let u=-1;
    for(let i=0;i<n;i++) if(!done[i]&&(u<0||dist[i]<dist[u])) u=i;
    if(u<0||u===1||dist[u]===Infinity) break;
    done[u]=true;
    for(let v=0;v<n;v++){
      if(done[v]) continue;
      const dx=V[v][0]-V[u][0], dy=V[v][1]-V[u][1];
      // hypot(dx,dy) >= max(|dx|,|dy|) and addition rounds monotonically, so
      // when the larger leg alone cannot improve dist[v] the exact test below
      // cannot either: the same relaxations, minus most of the hypot calls.
      const lo=Math.abs(dx)>Math.abs(dy)?Math.abs(dx):Math.abs(dy);
      if(dist[u]+lo>=dist[v]-1e-9) continue;
      const d=dist[u]+Math.hypot(dx,dy);
      if(d<dist[v]-1e-9&&!blocked(V[u],V[v])){ dist[v]=d; from[v]=u; }
    }
  }
  if(dist[1]===Infinity) return null;    // boxed in: keep the straight line
  const pts=[]; for(let v=1;v!==-1;v=from[v]) pts.push(V[v]); pts.reverse();
  for(let i=1;i+1<pts.length;i++){ // drop duplicate / collinear midpoints
    const a=pts[i-1], b=pts[i], c=pts[i+1];
    const cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<0.5||Math.abs(cr)<1e-6){ pts.splice(i,1); i--; }
  }
  return pts.length>2?pts:null;
}

// ---- shared-edge grid (0.1.6) ----
// A boundary between two cells belongs to BOTH of them. Drawing each cell as a
// stroked rect drew that boundary twice, and the second painting won: a marked
// cell's colour, or a conditional field's dash, was whatever the neighbour
// happened to paint last. So the grid is now emitted edge-by-edge, each edge
// exactly once, and its appearance is decided by its (at most two) owners.
//
// WHAT THE OLD DRAWING DESTROYED. A `present=` field's shared edge was
// overwritten solid by a plain neighbour. `STYLE-KEY-SCOPE` rules that the dash IS
// conditional presence and that nothing else can set or clear it — so the
// model's flag was being silently erased at render time. This is a
// correctness fix, not a cosmetic one.
//
// WHY NOT HALF-WIDTH. The obvious alternative gives each owner half the
// boundary: two 0.5px bands, one per side. Point-sampled at 1× — the size a
// figure is actually read at — a shared edge between an orange mark and a
// green one reads #2E6E34: one muddy pixel with the orange unrecoverable,
// because half-width strokes sit at quarter-pixel offsets and the rasteriser
// averages them. The bands here land on integer pixels and every colour
// survives exactly. A zoomed crop hides this entirely, which is why the
// decision was made at 1× and must be re-checked at 1× if it is revisited.
//
// THE RESIDUAL AMBIGUITY, stated rather than hidden. A dashed edge between a
// conditional field and a plain one can be read locally as if the plain one
// were conditional too. Today's drawing has the same ambiguity whenever the
// dash happens to win the overwrite; this is strictly better, not solved.
//
// WHAT IT COSTS. Two adjacent marked cells put 3px of ink at their shared
// boundary (ring + line + ring) against 1px elsewhere: the grid stays even,
// but that region reads heavier. Four differently marked cells meeting at a
// point give four ring corners around one crossing — busy at 8×, invisible
// at 1×.
//
// `edges` are runs produced by edgeRuns(); `def` is the block's grid colour.
function edgeSvg(edges, def, once, look){
  const W=1, out=[];
  const L=(v,p,s,e,col,dash,w)=>'<line x1="'+(v?p:s)+'" y1="'+(v?s:p)+'" x2="'+(v?p:e)+'" y2="'+(v?e:p)
    +'" stroke="'+col+'"'+(w!==1?' stroke-width="'+w+'"':'')+(dash?' stroke-dasharray="'+TK.dashPresent+'"':'')+'/>';
  // `once` (the bit-field): a marked cell's border is drawn ONCE, in its class
  // colour, 2 px wide, on the grid rule itself and the pixel inside its own
  // cell — not as two rings beside a third line. The border of one cell is
  // one stroke along the whole side it owns (a neighbour that changes does not
  // cut it) and turns its corners square. Where both sides of a rule are
  // marked each cell still draws its own band, and the later (right or lower)
  // cell shows on the shared pixel. The default rule is not drawn under a mark;
  // only a dashed (`present=`) rule is, on top, so the dash is never erased
  // (`STYLE-KEY-SCOPE`). Every coordinate lands on the pixel grid inside the root half-pixel.
  if(once){
    const mk=(k)=>{
      const lines=[]; let cur=null;
      for(const g of edges){
        const o=g[k];
        if(!(o&&o.c)){ cur=null; continue; }
        if(cur && cur.v===g.v && cur.p===g.p && cur.e===g.s && (k==='a'?g.ca0:g.cb0)) cur.e=g.e;
        else { cur={v:g.v,p:g.p,s:g.s,e:g.e,c:o.c}; lines.push(cur); }
      }
      return lines;
    };
    const band=(l,d)=>L(l.v, l.p+d, l.s-0.5, l.e+0.5, l.c, false, 2*W);
    const mark=(g)=>(g.a&&g.a.c)||(g.b&&g.b.c), dsh=(g)=>(g.a&&g.a.d)||(g.b&&g.b.d);
    for(const g of edges) if(!mark(g)) out.push(L(g.v, g.p, g.s, g.e, def, dsh(g), W));
    for(const l of mk('a')) out.push(band(l,-0.5));
    for(const l of mk('b')) out.push(band(l,0.5));
    for(const g of edges) if(mark(g)&&dsh(g)) out.push(L(g.v, g.p, g.s, g.e, def, true, W));
    return out.join('');
  }
  for(const g of edges){
    const A=g.a, B=g.b;
    // The shared line: default colour, full weight, dashed iff EITHER owner
    // carries `present=`. A field with both `stroke=` and `present=` therefore
    // gets a dashed boundary AND a separate coloured ring, not a coloured
    // dash — the two marks answer different questions and must not merge.
    // `look` (the table, default grid colour only): a vertical rule inside the
    // table takes the lighter colour (its two outer sides keep the frame's), and the rule on `look.hy` (under the last header tier) is
    // drawn 2 px wide, on its own pixel and the one below it. A cell mark's
    // ring is drawn after, so it still shows on the pixel it always did.
    if(look && !g.v && g.p===look.hy) out.push(L(g.v, g.p+0.5, g.s, g.e, look.head, false, look.hw));
    else out.push(L(g.v, g.p, g.s, g.e, (look&&look.v&&g.v&&g.p>look.x0&&g.p<look.x1)?look.v:def, (A&&A.d)||(B&&B.d), W));
    // The class marks: solid, full weight, inset INSIDE their own cell. An end
    // pulls in by W/2 where the owner stops and the ring turns the corner;
    // it is left long where the owner continues past that end and the next run
    // carries on, so a run that ends only because the NEIGHBOUR changed joins
    // with no seam and no ring protrudes past its own cell. The test is the
    // ownership map (does this cell own the next unit too?), not the geometry.
    if(A&&A.c) out.push(L(g.v, g.p-W, g.s+(g.ca0?0:W/2), g.e-(g.ca1?0:W/2), A.c, false, W));
    if(B&&B.c) out.push(L(g.v, g.p+W, g.s+(g.cb0?0:W/2), g.e-(g.cb1?0:W/2), B.c, false, W));
  }
  return out.join('');
}
// Walk one grid line unit by unit and merge collinear units that have the same
// pair of owners into a single run. `v` is 1 for a vertical line, `p` its fixed
// coordinate; `n` units; `span(i)` -> [start,end]; `ownAt(i)` -> [before,after]
// where an owner is {id, c:colour|null, d:dashed}. A unit with no owner, or
// with the SAME owner on both sides (a merged/spanning cell's interior), draws
// nothing at all — which is where the doubled interior lines went.
function edgeRuns(v, p, n, span, ownAt){
  const out=[]; let run=null;
  const sid=(o)=>o?o.id:null;
  const cont=(i,k,o)=>!!o && sid((ownAt(i)||[])[k])===o.id;
  for(let i=0;i<n;i++){
    const o=ownAt(i)||[], a=o[0]||null, b=o[1]||null;
    const skip=(!a&&!b)||(a&&b&&a.id===b.id);
    const key=skip?null:JSON.stringify([a&&[a.c,a.d], b&&[b.c,b.d]]);
    const sp=span(i);
    if(run && run.key===key && run.e===sp[0]){ run.e=sp[1]; run.i1=i; continue; }
    if(run){ out.push(run); run=null; }
    if(!skip) run={v:v,p:p,s:sp[0],e:sp[1],key:key,a:a,b:b,i0:i,i1:i};
  }
  if(run) out.push(run);
  for(const r of out){
    r.ca0=cont(r.i0-1,0,r.a); r.ca1=cont(r.i1+1,0,r.a);
    r.cb0=cont(r.i0-1,1,r.b); r.cb1=cont(r.i1+1,1,r.b);
  }
  return out;
}

// ---- ladder (the `sequence` genre) ----
//
// THE ORDERING RULE, stated once, because everything below depends on it:
//
//   The TIME axis is the declaration order of the `message` and `state` lines
//   taken JOINTLY. Line m above line n asserts that m occurs before n.
//   `lifeline` declaration order is the COLUMN axis, left to right. Both axes
//   are declaration-ordered, and that is why this genre has no `flow` and no
//   `rank`: a key that reordered the drawing would make the picture disagree
//   with the text (`SEQUENCE-GENRE-VOCABULARY`). `fragment` and `operand` lines are
//   DECLARATIONS and carry no time position of their own; a container's drawn
//   extent is the span of its members' positions. Implementation: every
//   element carries its source line number, so the row order is recovered by
//   ONE sort on that number in `seqModel` — the model never stores an ordinal.
//
// Everything else in this function is a DRAWING CONVENTION the engine owns
// under `DOMAIN-CONVENTION-DIRECTIVES` and is marked CHOSEN where it is not obvious. The author names
// MEANING (who talks to whom, in what order, inside which fragment); the
// engine decides every coordinate, and there is no key that moves one.
//
// The layout is SIX DETERMINISTIC PASSES and no fixed-point iteration:
//   1. container column spans   (which columns each fragment/operand covers)
//   2. the column axis          (centre-to-centre distances, widened to fit)
//   3. the time axis            (one slot per row, plus container headroom)
//   4. container box geometry   (from the tops/bottoms the cursor recorded)
//   5. paint                    (background, mid, ink — three ordered layers)
//   6. the canvas extent        (widest of columns, boxes and overhanging ink)
//
// NOT DRAWN: activation bars. UML's ExecutionSpecification is a separate
// referent with a separate spelling, and the genre has no keyword for it — so
// the renderer must not invent one out of message adjacency, which would put
// an assertion in the picture that the source does not make.
function renderSequence(doc,y0){
  const M=seqModel(doc);
  const lls=doc.lifelines;
  if(!lls.length) return {svg:'',y:y0,w:0};
  const col=Object.create(null); lls.forEach((l,i)=>{ col[l.id]=i; });
  // `OMITTED-LABEL-RECORDING`/`EMPTY-LABEL-STATE` display fallback, applied here rather than in `render`: the model
  // records an omitted label as absent (null) and the RENDERER substitutes the
  // id, so `lifeline c` draws "c". An explicitly empty label draws nothing.
  const lblOf=(x)=>(x.label===null||x.label===undefined)?x.id:x.label;
  // class cascade — the same rule `render` applies to nodes and edges, applied
  // to this genre's elements (a `class` on a `message` is what `lost=` was
  // refused in favour of, `UNDELIVERED-MESSAGE-MARKING`). Read-only: the element is never patched.
  const C=Object.create(null); for(const c of doc.classes||[]) C[c.id]=c;
  const clsIds=(x)=>x.cls===undefined||x.cls===null?[]:(Array.isArray(x.cls)?x.cls:[x.cls]);
  const chan=(x,k)=>{ if(x[k]!==undefined) return x[k];
    let v; for(const id of clsIds(x)) if(C[id]&&C[id][k]!==undefined) v=C[id][k]; return v; };
  // `seqModel` reports the containment chain; DEPTH is a view of it and lives
  // here because only the drawing needs it (nesting inset, paint order).
  const depth=(id)=>M.chain(id).length-1;

  // ── geometry constants (CHOSEN, `DOMAIN-CONVENTION-DIRECTIVES`) ────────────────────────────────────
  // 0.5: every box that holds an author label is sized for its
  // LINE COUNT, not for one line. A `\n` in a head, state, fragment caption,
  // operand guard or message label used to overrun its box or the arrow above.
  const nExtra=(s)=>Math.max(0,String(s===null||s===undefined?'':s).split('\n').length-1);
  // A head is 32 for one line and its lines plus 4 px air above and below
  // beyond that (a two-line head at 32 touched both borders).
  const HEAD_H=Math.max(32,(1+Math.max(0,...lls.map(l=>nExtra(lblOf(l)))))*lineH(13)+8), HEAD_PADX=13, HEAD_MINW=76;
  const ROW_H=34;              // base row pitch. See the F5 note below.
  const SELF_W=40, SELF_EXTRA=26, STATE_H=22;
  const stateH=(el)=>STATE_H+nExtra(el.name)*lineH(11);   // LBL_FS, declared below
  const LBL_FS=TK.fsLabel, LBL_LIFT=8; // label sits LBL_LIFT px above its own arrow
  const FRAG_TOP=26, FRAG_BOT=12, OPERAND_TOP=26, FRAG_PADX=22, FRAG_INSET=9;
  const CAP_LH=lineH(TK.fsGuard);       // a caption's or guard's extra lines grow the box top down
  // A text written along a row is never crossed by a lifeline when the row has a
  // place for it: `alongRow(lo,w,hi)` is the first x, from `lo` rightwards, whose
  // ink box [x, x+w] keeps LL_CLEAR from every lifeline and ends by `hi`; the
  // candidates are `lo` and the right side of each lifeline. When no such place
  // exists it answers `lo`, where the text has always stood.
  const LL_CLEAR=3;
  const alongRow=(lo,w,hi)=>{
    const free=(s)=>s+w<=hi&&!x.some(lx=>lx>s-LL_CLEAR&&lx<s+w+LL_CLEAR);
    if(free(lo)) return lo;
    for(const lx of x){ const s=lx+LL_CLEAR; if(s>lo&&free(s)) return s; }
    return lo;
  };
  const ENC_PAD=6;             // clearance a container's frame keeps off its members
  // F5 (spec/core.md §14.3) is a CONSTRAINT ON ROW_H, not an afterthought.
  // A message label's centre sits LBL_LIFT + fs*0.55 ≈ 14 px above its own
  // arrow, so its margin against the arrow one row away is ROW_H - 2*14.
  // F5 requires that to exceed M = 4 px, i.e. ROW_H > 32. ROW_H = 34 gives a
  // computed margin of 6 px at the worst case (two consecutive messages over
  // the same span) and much more in practice. This is the whole reason a
  // ladder is F5-cheap: the geometry separates labels by CONSTRUCTION, so the
  // margin is a property of the row pitch and not of any per-figure search.

  const headW=lls.map(l=>Math.max(HEAD_MINW, fitW(lblOf(l),FONT,false)+2*HEAD_PADX));
  const lblPx=(s)=>s?fitW(s,LBL_FS,false)+8:0;
  // A state pill's width is needed in TWO passes — the container-enclosure
  // pass and the paint pass — so it is written once. A pill wider than its
  // container's padding is exactly the case that made the enclosure pass
  // necessary (see PASS 4).
  const statePillW=(el)=>Math.max(46, fitW(el.name,TK.fsLabel,false)+18);
  const STATE_CLEAR=10;                           // air between a pill and the lifeline beside it

  // ── PASS 1 — container column spans (needed BEFORE the column axis,
  //    because a fragment's operator tab and label have to fit inside its
  //    own box) ────────────────────────────────────────────────────────────
  const cspan=Object.create(null);
  for(const id in M.cont){
    const slots=M.owned[id];
    let cmin=Infinity,cmax=-Infinity;
    for(const sl of slots){ const r=M.rows[sl];
      if(r.kind==='message'){ const a=col[r.el.a],b=col[r.el.b];
        if(a!==undefined){cmin=Math.min(cmin,a);cmax=Math.max(cmax,a);}
        if(b!==undefined){cmin=Math.min(cmin,b);cmax=Math.max(cmax,b);} }
      else { const a=col[r.el.ref];
        if(a!==undefined){cmin=Math.min(cmin,a);cmax=Math.max(cmax,a);} } }
    cspan[id]=isFinite(cmin)?{cmin,cmax}:null;
  }
  // a fragment must be at least as wide as the operands it holds
  for(const id in M.cont){
    if(M.cont[id].kind!=='operand') continue;
    const p=M.cont[id].parent;
    if(p&&cspan[p]&&cspan[id]){ cspan[p].cmin=Math.min(cspan[p].cmin,cspan[id].cmin);
                                cspan[p].cmax=Math.max(cspan[p].cmax,cspan[id].cmax); }
  }
  const tabW=(id)=>fitW(M.cont[id].el.type||'',TK.fsGuard,false)+16;
  const capW=(id)=>{ const c=M.cont[id];
    const lab=(c.el.label===null||c.el.label===undefined)?'':('['+c.el.label+']');
    return (c.kind==='fragment'?tabW(id)+14:8)+fitW(lab,TK.fsGuard,false)+10; };

  // ── PASS 2 — the column axis: centre-to-centre distances ────────────────
  const nc=lls.length, cd=[];
  for(let k=0;k+1<nc;k++) cd.push(headW[k]/2+headW[k+1]/2+26);
  let rightPad=0;
  const widen=(i,j,need)=>{                       // need = required span i..j
    if(j<=i) return;
    let have=0; for(let k=i;k<j;k++) have+=cd[k];
    if(have>=need) return;
    const add=(need-have)/(j-i); for(let k=i;k<j;k++) cd[k]+=add;
  };
  for(const r of M.rows){
    if(r.kind!=='message') continue;
    const ci=col[r.el.a], cj=col[r.el.b];
    if(ci===undefined||cj===undefined) continue;
    const w=lblPx(r.el.label)+26;
    if(ci===cj){                                   // self-message
      const need=SELF_W+lblPx(r.el.label)+16;
      if(ci+1<nc) widen(ci,ci+1,need); else rightPad=Math.max(rightPad,need);
    } else widen(Math.min(ci,cj),Math.max(ci,cj),w);
  }
  // 0.5: a `state` pill is centred on its lifeline and as wide as
  // its name, so a long one reaches the NEIGHBOURING lifelines and paints over
  // them. Each side of the pill therefore constrains the gap to the lifeline
  // beside it, the same way a message label constrains the gap it spans.
  for(const r of M.rows){
    if(r.kind!=='state') continue;
    const c=col[r.el.ref]; if(c===undefined) continue;
    const half=statePillW(r.el)/2+STATE_CLEAR;
    if(c>0) widen(c-1,c,half);
    if(c+1<nc) widen(c,c+1,half);
  }
  // the fragment caption is INSIDE the box, so it constrains the columns the
  // box spans — a caption that overflows its own box names nothing.
  for(const id in M.cont){
    const cs=cspan[id]; if(!cs) continue;
    const d=depth(id), pad=Math.max(6,FRAG_PADX-d*FRAG_INSET);
    if(cs.cmin===cs.cmax) rightPad=Math.max(rightPad,capW(id)-pad-headW[cs.cmax]/2);
    else widen(cs.cmin,cs.cmax,capW(id)-2*pad);
  }
  // The LEFT margin is structural too. Column 0's head box normally sets it,
  // but two things drawn on that column are wider than it: a `state` pill (as
  // wide as its state name) and a container frame whose left edge sits a
  // padding outside the column. Whichever overhangs furthest pushes the whole
  // axis right, so nothing is ever drawn at a negative x — the canvas has no
  // room there and the ink would simply be clipped away.
  let leftPad=0;
  for(const r of M.rows)
    if(r.kind==='state'&&col[r.el.ref]===0)
      leftPad=Math.max(leftPad, statePillW(r.el)/2+ENC_PAD-headW[0]/2);
  for(const id in M.cont){
    const cs=cspan[id]; if(!cs||cs.cmin!==0) continue;
    const d=depth(id), pad=Math.max(6,FRAG_PADX-d*FRAG_INSET);
    leftPad=Math.max(leftPad, pad+ENC_PAD+6-headW[0]/2);
  }
  const x=[]; x[0]=headW[0]/2+Math.max(0,leftPad);
  for(let k=1;k<nc;k++) x[k]=x[k-1]+cd[k-1];

  // ── PASS 3 — the time axis: one slot per row, plus the space containers
  //    need for their frames ────────────────────────────────────────────────
  const opensAt={}, closesAt={};
  for(const id in M.cont){ const e=M.extent[id]; if(!e) continue;
    (opensAt[e.lo]=opensAt[e.lo]||[]).push(id);
    (closesAt[e.hi]=closesAt[e.hi]||[]).push(id); }
  const sortDeep=(a)=>a.slice().sort((p,q)=>depth(p)-depth(q));
  const yTop=y0;
  let y=yTop+HEAD_H+22;
  // Box tops and bottoms are recorded AS THE CURSOR PASSES THEM, so an outer
  // fragment and the operand that opens with it get DIFFERENT tops and their
  // captions cannot land on each other. (Deriving both from the member row
  // overlapped them — visible in the rendered pixels, not in any metric.)
  const boxTop=Object.create(null), boxBot=Object.create(null);
  for(const r of M.rows){
    for(const id of sortDeep(opensAt[r.slot]||[])){
      // a top-level fragment gets clear air above it, or two consecutive
      // fragments share a border and read as one box.
      if(depth(id)===0&&M.cont[id].kind==='fragment') y+=8;
      boxTop[id]=y; y+=(M.cont[id].kind==='fragment'?FRAG_TOP:OPERAND_TOP)+nExtra(M.cont[id].el.label)*CAP_LH; }
    r.y0=y;
    let h=ROW_H;
    if(r.kind==='message'&&r.el.a===r.el.b) h+=SELF_EXTRA;
    // A label is drawn ABOVE its own arrow, so every extra line of it is
    // extra row pitch — otherwise line 2 lands ON the arrow.
    // The extra lines go ABOVE the arrow (the label grows upward from it), so
    // the arrow sits that much lower in its row, not at the row's centre.
    let ext=0;
    if(r.kind==='message'){ ext=nExtra(r.el.label)*lineH(LBL_FS); h+=ext; }
    if(r.kind==='state') h+=stateH(r.el)-STATE_H;
    // NOTE what is NOT here: `description=` reserves no row height, because it
    // puts NO INK on the page (core §10, §12.7 — "description= addresses the
    // machine and draws nothing, note= addresses the human and always draws").
    // The ladder honours that division: a description becomes an SVG <title>
    // on the element it names and nothing else. (The prototype this was ported
    // from drew it as grey prose under the arrow, which is the one thing the
    // key is defined not to do.)
    r.yMid=(r.kind==='message'&&r.el.a!==r.el.b)?y+(h-ext)/2+ext:y+h/2;
    y+=h;
    r.y1=y;
    for(const id of sortDeep(closesAt[r.slot]||[]).reverse()){
      if(M.cont[id].kind==='fragment') y+=FRAG_BOT;
      boxBot[id]=y; }
    // The NEXT row's label is drawn ABOVE its own arrow, so a row that follows
    // a closing frame starts its label ~3 px under that frame's border and the
    // two read as one mark. A frame that closes therefore buys clear air below
    // it, on the same ground as the clear air a top-level fragment buys above.
    if((closesAt[r.slot]||[]).length && r.slot+1<M.rows.length) y+=10;
  }
  const bottom=y+10;

  // ── PASS 4 — containers: box geometry ───────────────────────────────────
  const fbox=Object.create(null);
  for(const id in M.cont){
    const e=M.extent[id]; if(!e) continue;
    const cs=cspan[id]||{cmin:0,cmax:nc-1};
    const d=depth(id), pad=Math.max(6,FRAG_PADX-d*FRAG_INSET);
    fbox[id]={x0:x[cs.cmin]-pad, x1:Math.max(x[cs.cmax]+pad, x[cs.cmin]-pad+capW(id)),
              y0:boxTop[id], y1:boxBot[id],
              cmin:cs.cmin,cmax:cs.cmax,d,kind:M.cont[id].kind};
  }
  // A container's frame must ENCLOSE THE INK OF ITS MEMBERS, and the column
  // span alone does not guarantee that: a member's drawing can be wider than
  // the column it sits on. A `state` pill is centred on its lifeline and is as
  // wide as its state name, so a long name overhangs the fixed padding and the
  // pill pokes out through the frame that is supposed to contain it — visible
  // in the rendered pixels of the reference figure ("RENEWING" inside `loop`)
  // and invisible to every metric. The frame is therefore grown to the drawn
  // extent of what it owns. `owned` is TRANSITIVE, so an inner operand's
  // members widen the enclosing fragment too.
  for(const id in fbox){
    for(const sl of M.owned[id]){
      const r=M.rows[sl];
      let lo,hi;
      if(r.kind==='state'){ const ci=col[r.el.ref]; if(ci===undefined) continue;
        const w=statePillW(r.el); lo=x[ci]-w/2; hi=x[ci]+w/2; }
      else { const a=col[r.el.a], b=col[r.el.b]; if(a===undefined||b===undefined) continue;
        lo=Math.min(x[a],x[b]);
        hi=(a===b)?x[a]+SELF_W+8+lblPx(r.el.label):Math.max(x[a],x[b]); }
      fbox[id].x0=Math.min(fbox[id].x0,lo-ENC_PAD);
      fbox[id].x1=Math.max(fbox[id].x1,hi+ENC_PAD);
    }
  }
  // a fragment must contain its operands' boxes
  for(const id in fbox){
    if(fbox[id].kind!=='operand') continue;
    const p=M.cont[id].parent;
    if(p&&fbox[p]){ fbox[p].y1=Math.max(fbox[p].y1,fbox[id].y1);
                    fbox[p].x0=Math.min(fbox[p].x0,fbox[id].x0-6);
                    fbox[p].x1=Math.max(fbox[p].x1,fbox[id].x1+6); }
  }
  // An operand is a COMPARTMENT OF its fragment, so it is exactly as wide as
  // the fragment: its separator rule DIVIDES the frame and must reach both
  // borders, and its guard is read against the frame's left edge. Derived from
  // the parent LAST, after the parent has finished growing, so the divider can
  // never be shorter than the box it divides (UML 2.5.1 §17.12.3/§17.12.14).
  for(const id in fbox){
    if(fbox[id].kind!=='operand') continue;
    const p=M.cont[id].parent;
    if(p&&fbox[p]){ fbox[id].x0=fbox[p].x0; fbox[id].x1=fbox[p].x1; }
  }

  // ── PASS 5 — paint ──────────────────────────────────────────────────────
  const bg=[], mid=[], ink=[];
  const HALO=HALO_ATTR;
  const arrowTri=(tip,from,c,w,scale)=>{
    const hp=headPts(tip,from,w,scale);
    ink.push('<path d="M'+r2(tip[0])+' '+r2(tip[1])+' L'+r2(hp[1][0])+' '+r2(hp[1][1])
            +' L'+r2(hp[2][0])+' '+r2(hp[2][1])+' z" fill="'+c+'" stroke="none"/>');
  };
  const inkExtent=[], pillL=[];   // right edges past the last head; left edges of the state pills
  // `description=` → an SVG <title> and nothing else (core §10). `DESCRIPTION-KEY-SPELLING`'s rule
  // applies: a <title> names its PARENT, so it is never a loose sibling in the
  // figure's single <g> — where every description in the figure would name the
  // same element and a conforming UA would show one arbitrary tooltip for the
  // whole picture. Here each one wraps its own shape in a one-element <g>,
  // which keeps the shape SELF-CLOSING so the reference linter's edge and node
  // readers still find it.
  const titleEl=(s)=>(s===undefined||s===null)?'':'<title>'+esc(s)+'</title>';
  const withTitle=(s,shape)=>s===undefined||s===null?shape:'<g>'+titleEl(s)+shape+'</g>';
  // `note=` carriers, with the point a leader lands on (PASS 6).
  const noteC=[];
  const noteOn=(el,kind,ref,px,py)=>{ if(el.note!==undefined&&el.note!==null)
    noteC.push({line:el.line,kind,ref,text:el.note,px,py}); };

  // lifelines: head box + descending dashed line.
  // The head is emitted as a `data-node` group — it IS the participant, and
  // the reference linter's node reader finds it there.
  lls.forEach((l,i)=>{
    const w=headW[i], hx=x[i]-w/2, lab=lblOf(l);
    const f=chan(l,'fill')||TK.seq.headFill, st=chan(l,'stroke')||TK.seq.headStroke;
    bg.push('<line x1="'+r2(x[i])+'" y1="'+r2(yTop+HEAD_H+8)+'" x2="'+r2(x[i])+'" y2="'+r2(bottom)
      +'" stroke="'+TK.seq.lifeline+'" stroke-width="'+TK.seq.swLifeline+'" stroke-dasharray="'+TK.seq.dashLifeline+'"/>');
    bg.push('<g data-node="'+esc(l.id)+'" data-x="'+r2(hx)+'" data-y="'+r2(yTop+8)+'">'
      +titleEl(l.desc)
      +'<rect x="'+r2(hx)+'" y="'+r2(yTop+8)+'" width="'+r2(w)+'" height="'+HEAD_H
      +'" rx="'+TK.seq.rHead+'" fill="'+f+'" stroke="'+st+'"'+dashOf(chan(l,'style'),'')+weightAttr(chan(l,'weight'),TK.seq.swHead)+'/>'
      +textEl(x[i], yTop+8+HEAD_H/2+4.5, TK.fsNode, 'middle', labelInk(f,TK.text), lab, '')
      +'</g>');
    // the leader lands on the lifeline just under its head: the band above
    // the first row holds no label, so it crosses only other lifelines there
    noteOn(l,'lifeline',l.id,x[i],yTop+HEAD_H+15);
  });

  // fragment / operand boxes, outermost first so nesting paints correctly
  const boxIds=Object.keys(fbox).sort((a,b)=>fbox[a].d-fbox[b].d);
  for(const id of boxIds){
    const B=fbox[id], c=M.cont[id];
    // both containers take `stroke=` and `class=`; the DEFAULT differs,
    // because a fragment's frame is a border and an operand's rule is a
    // divider inside one (CHOSEN, `DOMAIN-CONVENTION-DIRECTIVES`).
    const st=chan(c.el,'stroke')||(c.kind==='fragment'?TK.seq.frame:TK.seq.rule);
    noteOn(c.el,c.kind,id,B.x1,B.y0+(c.kind==='fragment'?11:13));
    if(c.kind==='fragment'){
      mid.push(withTitle(c.el.desc,
        '<rect x="'+r2(B.x0)+'" y="'+r2(B.y0)+'" width="'+r2(B.x1-B.x0)+'" height="'+r2(B.y1-B.y0)
        +'" fill="none" stroke="'+st+'" stroke-width="'+weightW(chan(c.el,'weight'),TK.seq.swFrame)+'"'+dashOf(chan(c.el,'style'),'')+'/>'));
      // the operator tab — UML's pentagon in the top-left corner (§17.12.3;
      // the operator vocabulary itself is §17.12.15.3's InteractionOperatorKind)
      const tw0=fitW(c.el.type,TK.fsGuard,false)+16, th=15;
      mid.push('<path d="M'+r2(B.x0)+' '+r2(B.y0)+' h'+r2(tw0)+' l6,'+r2(th-6)+' v'+r2(6)
        +' h'+r2(-tw0-6)+' z" fill="'+TK.seq.tabFill+'" stroke="'+st+'" stroke-width="'+TK.seq.swTab+'"/>');
      mid.push(textEl(B.x0+7, B.y0+11, TK.fsGuard, 'start', TK.seq.tabInk, c.el.type, ''));
      if(c.el.label!==null&&c.el.label!==undefined)
        mid.push(textEl(alongRow(B.x0+tw0+14,fitW('['+c.el.label+']',TK.fsGuard,false),B.x1-4), B.y0+11+nExtra(c.el.label)*CAP_LH/2, TK.fsGuard, 'start', TK.seq.guard, '['+c.el.label+']', HALO));
    } else {
      // an operand compartment: a dashed rule above it (except the first) and
      // its guard at the left. UML draws the guard in square brackets.
      const p=M.cont[id].parent, sibs=doc.operands.filter(o=>o['in']===p);
      const first=sibs.length&&sibs[0].id===id;
      const rule=first?''
        :'<line x1="'+r2(B.x0)+'" y1="'+r2(B.y0+4)+'" x2="'+r2(B.x1)+'" y2="'+r2(B.y0+4)
         +'" stroke="'+st+'" stroke-width="'+weightW(chan(c.el,'weight'),TK.seq.swFrame)+'" stroke-dasharray="'+TK.seq.dashRule+'"/>';
      const guard=(c.el.label!==null&&c.el.label!==undefined)
        ? textEl(alongRow(B.x0+8,fitW('['+c.el.label+']',TK.fsGuard,false),B.x1-4), B.y0+19+nExtra(c.el.label)*CAP_LH/2, TK.fsGuard, 'start', TK.seq.guard, '['+c.el.label+']', HALO) : '';
      // An operand has no box of its own, so its <title> names the group
      // holding the two marks it DOES draw — the separator rule and the guard.
      if(rule||guard) mid.push(withTitle(c.el.desc, rule+guard));
    }
  }

  // rows
  for(const r of M.rows){
    if(r.kind==='state'){
      // a state occurrence is a pill CENTRED ON ITS OWN COLUMN — the lifeline
      // it names in slot 1 (UML 2.5.1 §17.12.25's StateInvariant).
      const ci=col[r.el.ref]; if(ci===undefined) continue;
      const f=chan(r.el,'fill')||TK.seq.pillFill, st=chan(r.el,'stroke')||TK.seq.pillStroke;
      const w=statePillW(r.el);
      mid.push(withTitle(r.el.desc,
        '<rect x="'+r2(x[ci]-w/2)+'" y="'+r2(r.yMid-stateH(r.el)/2)+'" width="'+r2(w)+'" height="'+r2(stateH(r.el))
        +'" rx="'+r2(stateH(r.el)/2)+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+weightW(chan(r.el,'weight'),TK.seq.swPill)+'"'+dashOf(chan(r.el,'style'),'')+'/>'));
      ink.push(textEl(x[ci], r.yMid+4, LBL_FS, 'middle', labelInk(f,TK.seq.pillText), r.el.name, ''));
      inkExtent.push(x[ci]+w/2); pillL.push(x[ci]-w/2);
      noteOn(r.el,'state',r.el.line,x[ci]+w/2,r.yMid);
      continue;
    }
    // message
    const e=r.el, ci=col[e.a], cj=col[e.b];
    if(ci===undefined||cj===undefined) continue;
    const st=chan(e,'stroke')||TK.seq.msg;
    const dash=dashOf(chan(e,'style'),''), msw=weightW(chan(e,'weight'),TK.seq.swMsg);
    // Every message shaft carries `data-edge` (core §7, §13.7.5), as edge,
    // flowline and transition do; until 0.5 none did, so no tool
    // and no editor click could name a message.
    if(ci===cj){                                   // self-message
      // a rectangular loop off the column and back to it. The shaft is one
      // `path` at the same stroke-width as a straight message, so the axis
      // readers see one edge and not three.
      // `<->` is one shaft with two heads here too (reading rule 3): the
      // loop then starts under its second head, as it ends under its first.
      const sx=x[ci], top=r.yMid-11, bot=r.yMid+11, ex=sx+SELF_W, bi=e.op==='<->';
      const hsc=headScale(2*(ex-sx)+22,bi?2:1,msw), sin=sx+2+SHAFT_IN*headDims(msw).len*hsc;   // shaft ends inside the head
      mid.push(withTitle(e.desc,
        '<path data-edge="'+edgeRef(e)+'" d="M'+r2(bi?sin:sx)+' '+r2(top)+' L'+r2(ex)+' '+r2(top)+' L'+r2(ex)+' '+r2(bot)
        +' L'+r2(sin)+' '+r2(bot)+'" fill="none" stroke="'+st+'" stroke-width="'+msw+'"'+dash+'/>'));
      arrowTri([sx+2,bot],[sx+12,bot],st,msw,hsc);
      if(bi) arrowTri([sx+2,top],[sx+12,top],st,msw,hsc);
      // the leader lands on the loop's top corner, clear of the label beside it
      noteOn(e,'message',edgeRef(e),ex,top);
      if(e.label){ ink.push(textEl(ex+8, r.yMid+4, LBL_FS, 'start', TK.text, e.label, HALO));
                   inkExtent.push(ex+8+lblPx(e.label)); }
      continue;
    }
    // A message between NON-ADJACENT columns crosses the lifelines between
    // them: the shaft is drawn straight from source centre to target centre
    // and the dashed columns it passes are left intact. This is UML's drawing
    // and it is also the honest one — a jog around an intervening lifeline
    // would suggest the message went somewhere it did not.
    const fwd=(e.op==='<-')?false:true;            // '->' and '<->' read a→b
    let sx=fwd?x[ci]:x[cj], tx0=fwd?x[cj]:x[ci];
    const dir=Math.sign(tx0-sx)||1;
    sx+=dir*1.5;
    const ex=tx0-dir*1.5;
    const bi2=e.op==='<->', hsc=headScale(Math.abs(ex-sx),bi2?2:1,msw);
    const cut=Math.min(SHAFT_IN*headDims(msw).len*hsc,0.45*Math.abs(ex-sx));   // the shaft ends inside its heads
    mid.push(withTitle(e.desc,
      '<line data-edge="'+edgeRef(e)+'" x1="'+r2(bi2?sx+dir*cut:sx)+'" y1="'+r2(r.yMid)+'" x2="'+r2(ex-dir*cut)+'" y2="'+r2(r.yMid)
      +'" stroke="'+st+'" stroke-width="'+msw+'"'+dash+'/>'));
    arrowTri([ex,r.yMid],[ex-dir*10,r.yMid],st,msw,hsc);
    // `<->` is ONE shaft with TWO heads: the model says one occurrence, so
    // the drawing must not show two lines and invite a reader to count two.
    if(bi2) arrowTri([sx,r.yMid],[sx+dir*10,r.yMid],st,msw,hsc);
    noteOn(e,'message',edgeRef(e),Math.max(sx,ex),r.yMid);
    if(e.label){
      const nl=String(e.label).split('\n').length;
      // centred on the message, unless a lifeline it passes crosses the label: then
      // centred in the widest stretch between two lifelines of its span that holds it
      let lx=(sx+ex)/2;
      const lw=fitW(e.label,LBL_FS,false), c0=Math.min(ci,cj), c1=Math.max(ci,cj);
      const hit=(cx)=>{ for(let k=c0+1;k<c1;k++) if(x[k]>cx-lw/2-LL_CLEAR&&x[k]<cx+lw/2+LL_CLEAR) return true; return false; };
      if(hit(lx)){
        let best=null;
        for(let k=c0;k<c1;k++){ const g=x[k+1]-x[k]; if(g<lw+2*LL_CLEAR) continue;
          const mx=(x[k]+x[k+1])/2;
          if(!best||g>best.g+0.01||(Math.abs(g-best.g)<=0.01&&Math.abs(mx-lx)<Math.abs(best.mx-lx))) best={g,mx}; }
        if(best) lx=best.mx;
      }
      ink.push(textEl(lx, r.yMid-LBL_LIFT-(nl-1)*lineH(LBL_FS)/2, LBL_FS, 'middle', TK.text, e.label, HALO));
    }
  }

  // ── PASS 6 — notes (core §2.9), then the canvas extent ──────────────────
  // A ladder has no free space between its rows — ROW_H is chosen so labels
  // clear each other and nothing else (F5 above) — so the one candidate site
  // a note has is a NOTE COLUMN right of all other ink, at its carrier's
  // height. Notes register last and in document order, each below the one
  // before; a note that is not level with its carrier, or not within a
  // leader's length of it, takes a leader (rules 1-3). None is prefixed:
  // rule 5 names only a labelled node or group.
  const inkR=Math.max(x[nc-1]+headW[nc-1]/2, ...Object.keys(fbox).map(k=>fbox[k].x1), ...inkExtent);
  // 0.5: rightPad reserved room for last-column ink (a self
  // message label, a one-column fragment caption) that inkR already measures,
  // so adding it again doubled the right margin.
  let W=inkR+4, yEnd=bottom;
  // The block's ink box (no trailing space): heads, pills and frames left, heads and frames top, lifelines bottom, notes
  let exL=Math.min(x[0]-headW[0]/2, ...pillL, ...Object.keys(fbox).map(k=>fbox[k].x0));
  let exT=Math.min(yTop+8, ...Object.keys(fbox).map(k=>fbox[k].y0)), exR=inkR, exB=bottom;
  if(noteC.length){
    noteC.sort((p,q)=>p.line-q.line);
    const NX=r2(inkR+16); let lastB=-Infinity;
    for(const c of noteC){
      const box=noteBox(c.text,null);
      const ny=r2(Math.max(yTop, lastB+6, c.py-box.h/2));
      const best={x:NX, y:ny, side:'right',
                  far:!(NX-c.px<=24 && ny<=c.py && c.py<=ny+box.h)};
      const pt={x:c.px,y:c.py,w:0,h:0};
      if(best.far) ink.push(noteLeader(best,box,pt));
      ink.push(noteSvg(best.x,best.y,box,c));
      lastB=ny+box.h; W=Math.max(W,NX+box.w+4); yEnd=Math.max(yEnd,ny+box.h+4);
      exR=Math.max(exR,NX+box.w); exB=Math.max(exB,ny+box.h); exT=Math.min(exT,ny);
    }
  }
  return {svg:bg.join('')+mid.join('')+ink.join(''), y:yEnd, w:W,
          box:{x0:0,x1:W,yA:yTop,yB:yEnd}, ext:{x0:exL,y0:exT,x1:exR,y1:exB}};
}
// coordinates are emitted at 2 decimal places: the ladder's arithmetic divides
// (`widen` spreads a shortfall over a run of columns), and an unrounded double
// would put a 17-digit tail in the artifact for no reader's benefit.
function r2(v){ return Math.round(v*100)/100; }

// `TYPED-BLOCK-TITLE-CANVAS` (backlog 66): A TYPED BLOCK'S TITLE JOINS ITS OWN CANVAS.
//
// Each of the four typed-block renderers (bitfield/table/timing/chart) sizes
// its section from its DATA — cells, ruler, lanes, floor — and draws its own
// caption over that canvas afterwards, at x=0, without ever measuring the
// caption into the width it returns. A caption wider than the data therefore
// ran past the right edge of the section's own `<svg>` box, and a section
// canvas grows right and down only, so text at a negative coordinate is
// CLIPPED, never merely misplaced (`LABEL-PLACEMENT-METRIC`, which fixed exactly this
// for a `table` caption and a `chart` row/column label gutter but not for a
// bitfield/timing title or a chart's own top caption — reported from
// downstream production authoring).
//
// ONE MEASUREMENT, used by all four renderers below, so the title's width lives
// in one place rather than four: bold at the node size, from the bold table.
function typedBlockTitleW(label){ return fitW(label,FONT,true)+2; }
// ... the height its lines after the first add, and the title itself, first baseline
// 14 px under the block's top.
function typedBlockTitleH(label){ return (String(label).split('\n').length-1)*lineH(TK.fsNode); }
function typedBlockTitle(y0,label,attrs){
  const L=String(label).split('\n');
  return '<text x="0" y="'+(y0+14)+'" font-size="'+TK.fsNode+'" font-weight="600"'+(attrs||'')+'>'
    +(L.length===1?esc(label):L.map((l,i)=>'<tspan x="0" dy="'+(i?lineH(TK.fsNode):0)+'">'+esc(l)+'</tspan>').join(''))+'</text>';
}

// ---- bitfield ----
function renderBitfield(b,y0){
  const cell=Math.max(18,Math.min(28,Math.floor(760/b.word))), rh=30, ruler=16;
  // A block with no title (`bitfield x ""`) reserves no title line.
  const titled=String(b.label)!=='';
  const top=titled?18+typedBlockTitleH(b.label):0;
  const svg=[]; let y=y0+top;
  // §5 on the block: text= is the caption colour, fill=/stroke= are the
  // per-cell defaults a field can override.
  if(titled) svg.push(typedBlockTitle(y0,b.label));
  // ruler: lsb0 (register style, default) = N-1..0; msb0 (RFC style) = 0..N-1
  for(let i=0;i<b.word;i++){
    const bit=(b.numbering==='msb0') ? i : b.word-1-i;
    svg.push('<text x="'+(i*cell+cell/2)+'" y="'+(y+11)+'" font-size="'+TK.fsRuler+'" text-anchor="middle" fill="'+TK.textMuted+'">'+bit+'</text>');
  }
  y+=ruler;
  // ticks stand on the grid's top rule (local y, the rule's pixel row starts
  // at y-0.5 inside the root half-pixel): 3 px per bit boundary, 5 px at a byte
  // boundary counted from the numbering's own origin
  { let d='';
    for(let c=0;c<=b.word;c++){
      const n=b.numbering==='msb0' ? c : b.word-c;
      const t=(n%8===0)?TK.bitTickByte:TK.bitTick;
      d+='M'+(c*cell)+' '+(y-0.5-t)+'V'+(y-0.5);
    }
    svg.push('<path d="'+d+'" stroke="'+TK.textMuted+'" fill="none"/>'); }
  // `BITFIELD-REPETITION-CONSTRUCT`: the DERIVED elision row. A field carrying `index=` is
  // ONE ELEMENT of a repeated run, and the engine draws what that means. Same
  // division of labour as `present=`: the author names the meaning, the engine
  // owns the convention (`DOMAIN-CONVENTION-DIRECTIVES`), and there is no option key for any of it.
  //
  // `REPEATED-RUN-DRAWING`: WHAT that means is the RFC's own drawing — FIRST
  // element, elision, LAST element. RFC 8754 §2, the document examples/srh.fd
  // transcribes, prints
  //
  //     |            Segment List[0] (128-bit IPv6 address)             |
  //                                   ...
  //     |            Segment List[n] (128-bit IPv6 address)             |
  //
  // and 0.1 already ruled that a spanning field follows the RFC's
  // drawing rather than a FigDown one; this is the same ruling applied to the
  // other construct in the same figure. Until 0.1 the engine drew ONE
  // occurrence and hung `[first] … [last]` on the strip — a FigDown invention
  // where a convention already existed.
  //
  // THE INDEX IS APPENDED TO THE AUTHOR'S LABEL, never inserted into it:
  // `Segment List (128-bit IPv6 address) [0]`, not the RFC's
  // `Segment List[0] (128-bit IPv6 address)`. Placing it the RFC's way would
  // mean PARSING the label to find where a bracket belongs, and a label is
  // opaque text (§12.7) — the engine may not read it. This is a deliberate
  // departure from the RFC's typography and the trade is the right one: the
  // reader still learns which occurrence is which, and the cost is zero.
  //
  // THE ELISION MARK IS DERIVED, never special-cased. The elements not drawn
  // number `|last - first| - 1`, and the mark is drawn when that is not ZERO:
  //   index=0..7   6 undrawn   [0], elision, [7]
  //   index=0..n   indeterminate (a prose last index)   [0], elision, [n]
  //   index=0..1   0 undrawn   [0], [1], and NO elision mark — the mark means
  //                "there are more, not drawn", and drawing it over nothing
  //                would be a false statement. It falls out of the arithmetic.
  //   index=0..0   a line error before it reaches here (not repetition)
  //   index=53..0  descending, 52 undrawn — the absolute value is why
  //
  // `index=""` (the model records `{}`) keeps the ONE-occurrence drawing plus
  // a bare strip: the author claimed repetition and declined to state any
  // index, so there is no `[first]` and no `[last]` to write, and two boxes
  // would assert a first and a last the author did not state. Same ruling
  // `present=""` gets — the author does not say, the engine does not speak for
  // them.
  //
  // The strip itself carries NO text but the elision mark. With the indices on
  // the occurrences, `[first] … [last]` on the strip would repeat them.
  //
  // THE STRIP OCCUPIES NO BIT POSITIONS. The bit cursor is untouched by it —
  // it is vertical space only, in the same family as the blank cells a
  // `break` leaves behind — so the ruler keeps meaning what it means and a
  // reader that counts drawn rows is reading the drawing (`MEANING-RECOVERY-SOURCE`), which it must
  // not do. Its width is the element's OWN columns, never the whole word: a
  // full-width strip would claim columns the element does not occupy.
  const EL_H=16;
  const elis=[];  // {row, x, w, text} — one per repeated element, in row order
  // Two repeated elements ending on the SAME drawn row share one strip BAND,
  // so the shift counts distinct rows, never elements.
  const elisBands=(below)=>{ const s=new Set();
    for(const e of elis) if(below===null||e.row<below) s.add(e.row); return s.size; };
  const shiftFor=(row)=>elisBands(row)*EL_H;
  // `FIELD-WIDER-THAN-WORD`: ONE FIELD IS ONE BOX.
  //
  // A field wider than `word=` occupies several rows. Until 0.1 each
  // row was a separate fully-bordered <rect> carrying the full label, so a
  // 128-bit address at word=32 drew as FOUR captioned boxes and a reader saw
  // four fields where the model has one. In examples/srh.fd it was worse: the
  // four rows sat directly above that element's elision strip, so the figure
  // read as "elements 0,1,2,3 are drawn, more are elided" —
  // asserting a count of 4 that is 128/32, an artifact of the word width,
  // while the document records that run as INDETERMINATE. The drawing stated
  // a number the source refuses to state. `MEANING-RECOVERY-SOURCE` forbids a READER to take a
  // quantity off the drawing; this is the other half of that duty, which is
  // the engine's: do not draw a quantity the model does not carry.
  //
  // The convention is the RFCs' own. RFC 8200 §3 and RFC 8754 §2 draw a
  // multi-row field with `+   +` at its internal boundaries — the side
  // verticals continue, the horizontal rule is ABSENT — and write the name
  // once, centred on the whole extent.
  //
  // But a spanning field is not always a rectangle: a 48-bit MAC at word=32
  // fills all of row N and columns 0..15 of row N+1, an L (the case that was
  // examples/ethernet-ii.fd, cut — conformance case 424 now
  // carries all three geometries). So the rule is not "drop the horizontal
  // line". It is:
  //
  //     the boundary between two consecutive segments of the SAME field is
  //     unstroked over the horizontal extent the two segments SHARE, and
  //     stroked everywhere else.
  //
  // That is the RFCs' too, and not a generalisation of theirs: RFC 2892
  // §4.5/§4.6 draws exactly this L for a 48-bit MAC — the rule absent across
  // the field's own columns, a bare `+` at each end, the name once in the
  // wider piece. LaTeX `bytefield` §2.4 spells the same drawing as
  // `\bitbox[lrt]` over `\wordbox[lrb]`.
  //
  // Where that shared extent is EMPTY nothing can be suppressed and the field
  // has to draw as two boxes: `field "Sender Protocol Address" 32` in what
  // was examples/arp.fd starts at column 16 and ends at column 15 of the next
  // row, so its halves meet at one CORNER and share no column, and a corner
  // is not an edge a renderer can leave out. That is the ONLY geometry with
  // two boxes — every middle segment of a spanning field is a full row, so it
  // overlaps both neighbours, and disjointness can only ever happen between
  // the first segment and the second.
  //
  // The first cut of this rule captioned once per DRAWN BOX, which put the
  // name on both halves and reproduced the very misreading the rest of the
  // change removes — two captioned boxes read as two fields, and same-name
  // does not disambiguate in a language where eight fields may all be named
  // `U` (examples/srh.fd). So: THE NAME APPEARS ONCE, on the first box in
  // reading order, and every later box of the same field carries the
  // CONTINUATION MARK below instead. No box is left anonymous and no box
  // claims to be a field of its own.
  //
  // CONT — the continuation mark. RULE 4.1 says a vocabulary is borrowed
  // whole from ONE source and that invention is the last resort, so the
  // survey came first and it came back EMPTY: no packet- or register-diagram
  // tradition has a mark for this geometry. What was checked, and what each
  // does, so the next reader does not repeat it:
  //
  //   RFC ASCII art        — RFC 2892 §4.5/§4.6 is the one place the IETF
  //                          draws a 48-bit field wrapping MID-row: the
  //                          horizontal rule is absent across the field's
  //                          columns with a bare `+` at each end, and the
  //                          name is written ONCE, in the WIDER piece, the
  //                          narrow piece left blank. That is this engine's
  //                          L, and it corroborates the placement below —
  //                          but its pieces SHARE columns, so an unstroked
  //                          edge is available. RFC 826 never draws ARP's
  //                          addresses at all (a prose byte list), and RFC
  //                          903 defers to it, so the corner-touching case
  //                          has no IETF drawing anywhere. LaTeX
  //                          `bytefield` §2.4 encodes the same habit
  //                          (`\bitbox[lrt]` over `\wordbox[lrb]`).
  //   WaveDrom `bitfield`  — clips the field per lane and writes the FULL
  //                          name into every lane, each fully boxed. That
  //                          is precisely the drawing this release removes.
  //   IP-XACT / IEEE 1685  — a metadata schema with no rendering at all;
  //                          `fieldSegment` (1685-2022) slices a PORT onto
  //                          a field, not a field across a row. Nothing.
  //   Kaitai / DFDL        — neither draws a bit grid (Kaitai's graphviz
  //                          target is a pos/size/type table), so the case
  //                          cannot arise. Nothing.
  //   ISO 5807 / ISO 128   — the off-page connector is control flow, and a
  //                          break line means material REMOVED, the
  //                          opposite claim. Wrong semantics, not adopted.
  //
  // So this is a coinage, and it is the minimal one: the ordinary
  // typographic abbreviation for a thing continued below, in italic to mark
  // it as the ENGINE's word and not the author's — the same division of
  // labour as the derived `present=` caption and the derived index suffix
  // (`DOMAIN-CONVENTION-DIRECTIVES`), and like those it has no option key and cannot be turned off.
  // It is deliberately TEXT. The two graphical marks this genre already
  // spends are the dashed stroke, which IS `present=` and which nothing else
  // may set or clear (`STYLE-KEY-SCOPE`), and the dotted elision strip `index=` draws
  // (whose `…` is why the mark is not an ellipsis) — a third stroke pattern
  // could not be read unambiguously against those two.
  //
  // REJECTED, so it is not re-litigated blind: the hardware-datasheet
  // convention, which is the one real prior art for the geometry — repeat
  // the name on both pieces with a bit-range suffix, `Base 31:24` /
  // `Base Address 15:00` (Intel SDM Vol. 3A Fig. 3-8), `COUNT[15:8]` /
  // `COUNT[7:0]` (Microchip DS40001882). It loses twice. It repeats the
  // name, which is the misreading being removed; and the suffix is a
  // COMPUTED bit range, which core §12.7 keeps out of the model on purpose
  // and `MEANING-RECOVERY-SOURCE` forbids a reader to take off the drawing — drawing one would
  // publish the number the model declines to hold. WHAT WOULD REOPEN IT: a
  // decision to materialize bit ranges in the model, which would make the
  // suffix a fact the drawing merely displays rather than one it invents.
  const CONT='(cont.)';
  //
  // boxOutline: the true outline of a box that is not a rectangle. Merge
  // vertically adjacent segments of equal extent into BANDS, then walk the
  // right side down and the left side back up. Every horizontal edge the walk
  // emits is a real boundary of the field; the shared part of an internal
  // boundary is never reached, which is the `+   +` above. A <path> is used
  // rather than rects-plus-edge-suppression because the shared edge is the
  // one edge a per-row rect cannot leave out: a rect strokes four sides or
  // none, and "none" would also lose the two verticals that must continue.
  // Fill stays a single closed region, so `fill=` paints the field once with
  // no seam. Since 0.1.6 the path is unstroked and the boundary comes from the
  // shared-edge grid instead; the internal boundary is still never drawn,
  // because both of its sides are owned by the same field and edgeRuns() skips
  // a unit whose two owners are one (`STYLE-KEY-SCOPE`: the dash IS conditional presence,
  // and nothing else may set or clear it).
  const boxOutline=(bx)=>{
    const bands=[];
    for(const s of bx){
      const t=bands[bands.length-1];
      if(t && t.x===s.x && t.w===s.w) t.y1=s.y+rh;
      else bands.push({x:s.x, w:s.w, y0:s.y, y1:s.y+rh});
    }
    const pts=[], add=(px,py)=>{ const t=pts[pts.length-1];
      if(!t || t[0]!==px || t[1]!==py) pts.push([px,py]); };
    add(bands[0].x+bands[0].w, bands[0].y0);
    for(let j=0;j<bands.length;j++){                    // right side, downward
      add(bands[j].x+bands[j].w, bands[j].y1);
      if(j+1<bands.length) add(bands[j+1].x+bands[j+1].w, bands[j].y1);
    }
    add(bands[bands.length-1].x, bands[bands.length-1].y1);   // the bottom
    for(let j=bands.length-1;j>=0;j--){                 // left side, upward
      add(bands[j].x, bands[j].y0);
      if(j>0) add(bands[j-1].x, bands[j].y0);
    }
    return 'M'+pts.map(p=>p[0]+' '+p[1]).join(' L')+' Z';
  };
  // Shared-edge grid (0.1.6): field fills carry no stroke of their own. Every
  // bit column of every row records which field owns it, and the grid is
  // emitted once, edge by edge, after the fields — see edgeSvg() above.
  const BOWN=new Map(), BDEF=b.stroke||TK.bitGrid;
  const bkey=(rw,cl)=>rw+':'+cl; let BOXN=0;
  const caps=[];   // the field captions: {at (index in svg), set (row, box width, name or continuation), shrinks, fs, draw(fs)}
  let pos=0; // bit cursor
  for(const f of b.fields){
    if(f.wrap){ pos=Math.ceil((pos||1)/b.word)*b.word; continue; }
    // '*' = variable-length: fill the remainder of the current row
    const w0 = f.w==='*' ? (b.word - (pos % b.word)) : f.w;
    // The row segments ONE OCCURRENCE of this field occupies, in order — one
    // row's worth each. The bit cursor advances here and nowhere else, so
    // `break` and the elision strip keep meaning exactly what they meant.
    const cut=()=>{
      const segs=[]; let rem=w0;
      while(rem>0){
        const row=Math.floor(pos/b.word), col=pos%b.word;
        const span=Math.min(rem, b.word-col);
        segs.push({row:row, x:col*cell, w:span*cell, y:y+row*rh+shiftFor(row)});
        pos+=span; rem-=span;
      }
      return segs;
    };
    // `STYLE-KEY-SCOPE`: the dash IS conditional presence, and nothing else
    // can set or clear it. `style=` used to win here under `LAYOUT-STABILITY` (the explicit
    // beats the convention), which meant `style=solid` erased the only mark
    // that carried the flag while the model kept it — `PRESENTATION-AS-MEANING-CARRIER`'s prohibition.
    // `PRESENCE-CONDITION-EXPRESSION`: the carrier is now `present=`, and BOTH of its
    // written forms dash — `present=""` claims conditional presence just as
    // `present="C = 1"` does; only the caption below distinguishes them.
    // 0.1.6: the dash and the class colour no longer ride on the box's own
    // stroke — they are properties of the shared boundary and of the ring
    // inside the cell respectively, recorded per bit below and drawn once.
    const cfill=f.fill||b.fill||TK.blockFill;
    const paint=' fill="'+cfill+'" stroke="none"';
    // Draw one occurrence. `suffix` is the derived index label — '' for a
    // field that is not one element of a run, ' [0]' / ' [n]' for the two
    // occurrences `REPEATED-RUN-DRAWING` draws. It is APPENDED to the author's label, and the
    // label is never read (see the `REPEATED-RUN-DRAWING` note above).
    const drawOcc=(segs,suffix)=>{
    // Group the segments into DRAWN BOXES. Two consecutive segments join when
    // they are vertically adjacent AND share a positive horizontal extent.
    // The vertical test is not decoration: an elision strip can open a 16px
    // band between two rows, and a box must never be drawn across one.
    const boxes=[[segs[0]]];
    for(let i=1;i<segs.length;i++){
      const p=segs[i-1], q=segs[i];
      if(q.y===p.y+rh && Math.min(p.x+p.w,q.x+q.w) > Math.max(p.x,q.x))
        boxes[boxes.length-1].push(q);
      else boxes.push([q]);
    }
    boxes.forEach(function(bx,bi){
      // `DESCRIPTION-KEY-SPELLING`: the `<title>` is a CHILD of the shape it names, not
      // a sibling. Until 0.1 it was pushed into the block's stream
      // after the rect and the label, so it landed under the figure's single
      // <g> — and SVG says a <title> names its PARENT, so every description in
      // a figure named the same <g> and a conforming UA showed one arbitrary
      // tooltip for the whole figure. Written on the FIRST box of a spanning
      // field only: one field, one description.
      const desc=(f.description!==undefined && bi===0)?'<title>'+esc(f.description)+'</title>':'';
      // A box whose segments all have the same horizontal extent is a plain
      // rectangle — the RFC's `+   +` case, and the only shape a
      // single-segment field can have, which is why an unspanned field's
      // bytes are unchanged by all of this.
      const flat=bx.every(s=>s.x===bx[0].x&&s.w===bx[0].w);
      const shape=flat
        ? '<rect x="'+bx[0].x+'" y="'+bx[0].y+'" width="'+bx[0].w+'" height="'+(bx.length*rh)+'"'+paint
        : '<path d="'+boxOutline(bx)+'"'+paint;
      const tag=flat?'rect':'path';
      // Record ownership per BIT, one entry per (row, column) this occurrence
      // covers. Every occurrence of a repeated field is its own owner id, so
      // the boundary between two occurrences is a real boundary and is drawn.
      const bid=b.id+'_'+(BOXN++);
      const brec={id:bid, c:f.stroke||null, d:f.present!==undefined};
      bx.forEach(function(s){ const c0=Math.round(s.x/cell), n=Math.round(s.w/cell);
        for(let k=0;k<n;k++) BOWN.set(bkey(s.row,c0+k), brec); });
      svg.push(desc?shape+'>'+desc+'</'+tag+'>':shape+'/>');
      // ONE caption per box: the NAME on the first box, CONT on every later
      // one. The first box, not the widest — reading order is the order the
      // bits are in, so the name sits where the field starts, and a reader who
      // meets `(cont.)` has already met the name. Choosing the widest box
      // instead would put the name after the mark whenever the tail is the
      // roomier half, which is the ARP case (16 columns against 16 — a tie
      // that only reading order breaks anyway).
      //
      // A flat box is one open area, so it takes the RFC's placement: centred
      // on the box's whole vertical extent. A non-flat box has no row spanning
      // that extent, and centring there would put ink across a stroked
      // boundary or across columns that belong to the next field — so the
      // caption goes in the box's WIDEST segment, its largest contiguous area,
      // ties keeping the topmost.
      let lead=bx[0]; for(const s of bx) if(s.w>lead.w) lead=s;
      // A later box names its field: `NAME (cont.)`. With two or three
      // continuation boxes in one figure a bare `(cont.)` left readers
      // counting bits to pair each box with its field (hub report,
      // 2026-12-18). The mark stays, so the box still reads as the SAME
      // field continued — not the WaveDrom drawing rejected above, which
      // repeats the bare name and reads as a second field. Longest form that
      // fits at 9px or more wins: the whole name, then the name cut to a
      // `…` prefix of at least 3 characters, then the bare mark.
      let cap;
      if(bi===0) cap=String(f.name)+oneLine(suffix);
      else {
        const nm=Array.from(oneLine(f.name)), room=lead.w-BIT_PAD;
        cap=CONT;
        if(textW(nm.join('')+' '+CONT,9,false)<=room) cap=nm.join('')+' '+CONT;
        else for(let k=nm.length-1;k>=3;k--){
          const t=nm.slice(0,k).join('').trimEnd()+'\u2026 '+CONT;
          if(textW(t,9,false)<=room){ cap=t; break; }
        }
      }
      const ly=flat ? bx[0].y+bx.length*rh/2 : lead.y+rh/2;
      // The font steps down BIT_STEPS to the first whole size that fits the
      // segment that carries it, floor 7px — the
      // rule a too-narrow one-row field has always had. Below the floor the
      // caption overflows its box rather than vanishing: a name half outside
      // its box is legible, an undrawn one leaves a box no reader can
      // identify — and that applies to `(cont.)` for the same reason, since a
      // one-column continuation (`field "x" 2` starting at the last column)
      // is narrower than the mark at any size.
      // The name's own line breaks are kept while its lines fit the height of the box
      // (`boxH`) at some size of the ladder; otherwise they are spaces.
      const boxH=(flat?bx.length:1)*rh, nl=cap.split('\n').length;
      const tall=z=>(nl-1)*lineH(z)+(INK_CAP+INK_DESC)*z<=boxH-4;
      const txt=BIT_STEPS.some(tall)?cap:oneLine(cap), multi=txt.indexOf('\n')>=0;
      const fitIn=pad=>fitLadder(BIT_STEPS,z=>textWMax(txt,z,false)<=lead.w-pad&&(!multi||tall(z)));
      let fit=fitIn(BIT_PAD); const shrinks=fit.fs<BIT_STEPS[0];
      if(lead.w<=cell){ const tight=fitIn(BIT_PAD_TIGHT); if(tight.fs>fit.fs) fit=tight; }
      if(fit.over) noteOver('bitfield',f.name,txt,textWMax(txt,fit.fs,false),lead.w-BIT_PAD);
      caps.push({at:svg.length, set:lead.row+'|'+lead.w+(bi?'|cont':''), shrinks:shrinks, fs:fit.fs, draw:fs=>{
        const open='<text x="'+(lead.x+lead.w/2)+'" y="'+(ly+fs*TEXT_BASE-(multi?(nl-1)*lineH(fs)/2:0))+'" font-size="'+fs+'" text-anchor="middle"'+(bi?' font-style="italic"':'')+inkAttr(cfill)+'>';
        return open+(multi?txt.split('\n').map((l,i)=>'<tspan x="'+(lead.x+lead.w/2)+'" dy="'+(i?lineH(fs):0)+'">'+esc(l)+'</tspan>').join(''):esc(txt))+'</text>'; }});
      svg.push('');   // drawn below, when the sizes of its row are known
    });
    };
    const ix=f.index;
    // `REPEATED-RUN-DRAWING`: the FIRST element carries `[first]` — but only when the author
    // stated one. `index=""` names no index, so nothing is appended and only
    // this one occurrence is drawn.
    const stated = ix!==undefined && ix.first!==undefined;
    const first=cut();
    if(!first.length) continue;   // a zero-width field draws nothing (and cannot parse)
    drawOcc(first, stated?' ['+ix.first+']':'');
    if(ix!==undefined){
      // The elements between the two drawn ones. `null` = indeterminate: a
      // prose last index, or `index=""`, which states no index to subtract.
      const undrawn = (typeof ix.last==='number') ? Math.abs(ix.last-ix.first)-1 : null;
      // The elision strip, directly under the FIRST element's last drawn row —
      // between the two occurrences, which is where RFC 8754 §2 prints its
      // `...`. Not drawn when nothing is elided; see the `REPEATED-RUN-DRAWING` note above.
      if(undrawn!==0){
        const ls=first[first.length-1];
        elis.push({row:ls.row, x:ls.x, w:ls.w, y:ls.y+rh, text:'…'});
      }
      if(stated){
        // The LAST element is the first one translated straight down by its
        // own height, so the two occurrences stand in the same columns and
        // read as the same shape repeated. The cursor moves by whole ROWS to
        // get there — the skipped cells are blank drawing, in the same family
        // as the ones a `break` leaves, and are NOT bits.
        pos += first.length*b.word - w0;
        drawOcc(cut(), ' ['+ix.last+']');
      }
    }
  }
  // CAPTIONS OF ONE ROW IN BOXES OF ONE WIDTH SHARE A SIZE. Each name steps down only
  // as far as it must, so eight one-bit flags came out in three sizes and read as
  // three ranks. The names that do not fit at the full size with BIT_PAD of air take
  // the smallest size any of them needs; a name that fits keeps the full size.
  // A `(cont.)` caption is cut to its box already and is no peer of a name.
  const least=new Map();
  for(const c of caps) if(c.shrinks) least.set(c.set,Math.min(c.fs,least.get(c.set)||c.fs));
  for(const c of caps) svg[c.at]=c.draw(c.shrinks?least.get(c.set):c.fs);
  // The shared-edge grid for the bitfield: one pass over every vertical bit
  // boundary and every horizontal row boundary, each emitted once.
  let maxRow=-1;
  BOWN.forEach(function(v,k){ const r=+k.split(':')[0]; if(r>maxRow) maxRow=r; });
  const yrow=(r)=>y+r*rh+shiftFor(r);
  const at=(r,c)=>(r<0||r>maxRow||c<0||c>=b.word)?null:(BOWN.get(bkey(r,c))||null);
  const BE=[];
  for(let c=0;c<=b.word;c++)
    BE.push.apply(BE, edgeRuns(1, c*cell, maxRow+1,
      i=>[yrow(i), yrow(i)+rh], i=>[at(i,c-1), at(i,c)]));
  // A horizontal boundary is a row's TOP, shared with the row above when the
  // two are vertically adjacent. A row also needs a bottom of its own when the
  // row below is not adjacent — an elision strip has been inserted between
  // them, and shiftFor() has pushed it down.
  const hb=[];
  for(let r=0;r<=maxRow;r++){
    hb.push({y:yrow(r), ar:(r>0 && yrow(r-1)+rh===yrow(r))?r-1:-1, br:r});
    if(r===maxRow || yrow(r+1)!==yrow(r)+rh) hb.push({y:yrow(r)+rh, ar:r, br:-1});
  }
  for(const hbe of hb)
    BE.push.apply(BE, edgeRuns(0, hbe.y, b.word,
      i=>[i*cell, (i+1)*cell], i=>[hbe.ar<0?null:at(hbe.ar,i), hbe.br<0?null:at(hbe.br,i)]));
  svg.push(edgeSvg(BE, BDEF, true));
  for(const e of elis){
    const st=(b.stroke||TK.bitGrid);
    // `ELISION-MARK-EXTENT`: THE SIDE DOTS ARE ALWAYS DRAWN. This reverses `ELISION-MARK-EXTENT`,
    // which suppressed them when the strip already spanned the whole word.
    //
    // `ELISION-MARK-EXTENT`'s reasoning was sound and incomplete. It asked what the dots MEAN —
    // which columns are elided — found that answer vacuous for an element
    // occupying every column, and removed them. What it never asked is what
    // the dots DO. They have a second job that was never written down: they
    // make the gap read as part of the figure. Without them a full-word
    // elision is two boxes with whitespace between and a 10px grey ellipsis
    // floating in it, which reads as a rendering artefact rather than as a
    // deliberate mark. That is the reading the maintainer had on seeing it,
    // and the author of a convention misreading its own output is the
    // strongest evidence available that the convention does not communicate.
    //
    // `ELISION-MARK-EXTENT` also copied RFC 8754 §2's `...` row, which indeed carries no `|`,
    // without copying what makes it legible there: in a monospace block the
    // lines above and below put `|` in the same two columns, so the eye reads
    // one break in a continuous wall. This renderer is far sparser — bordered
    // boxes with a 16px gap and no frame across it — so the same mark in the
    // same place does not do the same work. A mark borrowed without its
    // context is not the same mark.
    //
    // The general rule this leaves: before removing a mark because its stated
    // meaning is redundant, establish that the stated meaning was its only
    // job.
    svg.push('<line x1="'+e.x+'" y1="'+e.y+'" x2="'+e.x+'" y2="'+(e.y+EL_H)+'" stroke="'+st+'" stroke-dasharray="'+TK.dashElision+'"/>');
    svg.push('<line x1="'+(e.x+e.w)+'" y1="'+e.y+'" x2="'+(e.x+e.w)+'" y2="'+(e.y+EL_H)+'" stroke="'+st+'" stroke-dasharray="'+TK.dashElision+'"/>');
    const fit=fitLadder([TK.fsGuard,9,8,7],z=>textW(e.text,z,false)<=e.w-6), fs=fit.fs;
    if(fit.over) noteOver('bitfield',b.id,e.text,textW(e.text,fs,false),e.w-6);
    svg.push('<text x="'+(e.x+e.w/2)+'" y="'+(e.y+EL_H/2+fs*TEXT_BASE)+'" font-size="'+fs+'" text-anchor="middle" fill="'+TK.textMuted+'">'+esc(e.text)+'</text>');
  }
  const rows=Math.max(1,Math.ceil(pos/b.word));
  let yb=y+rows*rh+elisBands(null)*EL_H+6, wb=b.word*cell+2;
  let inkB=yb-6;   // the block's ink bottom, without the trailing 6
  // `PRESENCE-CONDITION-EXPRESSION`: the DERIVED presence caption. `present=` must DRAW, or
  // the condition would be visible to a reading agent and invisible to the
  // human looking at the same figure — half an inversion, and the shape `CLASS-EMPTY-MEANING`
  // rejected `legend=hide` for. The author names the meaning; the engine owns
  // the drawing convention (`DOMAIN-CONVENTION-DIRECTIVES`), exactly as with the derived legend and the
  // derived bundle ring — there is no option key for this.
  // `present=""` draws NO caption line: the author claimed nothing, and
  // "condition unknown" would be the engine speaking for the author.
  const capt=b.fields.filter(f=>f.present);
  if(capt.length){
    yb+=4;
    for(const f of capt){
      const s=oneLine(f.name)+' — present: '+f.present;
      s.split('\n').forEach((l,i)=>{
        if(i) yb+=lineH(TK.fsGuard);
        svg.push('<text x="0" y="'+(yb+9)+'" font-size="'+TK.fsGuard+'" fill="'+TK.textMuted+'">'+esc(l)+'</text>');
      });
      inkB=yb+9+0.25*TK.fsGuard;
      wb=Math.max(wb, fitW(s,TK.fsGuard,false)+2); yb+=14;
    }
    yb+=2;
  }
  // THE SECTION IS AS WIDE AS ITS WIDEST INK, AND THE CAPTION IS INK (`TYPED-BLOCK-TITLE-CANVAS`).
  // `wb` is the DATA extent alone (cells, ruler, `present=` captions) — the
  // BOX below stays measured against it, because a region-scope
  // `threshold`/`band` is a statement about the data, not about the title
  // that names it. Only the returned canvas width grows for the caption.
  return {svg:svg.join(''), y:yb, w:Math.max(wb, typedBlockTitleW(b.label)),
          box:{x0:0, x1:wb, yA:y0+top, yB:yb},
          ext:{x0:0, y0:titled?y0+14-0.85*TK.fsNode:y0+11-0.85*TK.fsRuler, x1:Math.max(wb,typedBlockTitleW(b.label))-2, y1:inkB}};
}

// ---- table (with ^ rowspan / < colspan merging and per-cell marks) ----
function renderTable(t,y0){
  // Per-row height grows with multi-line cells (<br> → U+000A at parse).
  // Single-line rows keep the historical 26px so existing figures stay put.
  const CFS=TK.fsCell, CLH=lineH(CFS), CMIN=26;
  const titled=String(t.label)!=='';          // no title, no title line
  const svg=[]; let y=y0+(titled?18+typedBlockTitleH(t.label):-4);
  if(titled) svg.push(typedBlockTitle(y0,t.label,' fill="'+TK.text+'"'));
  // grid: header tiers (from `head`/`cols` lines) then data rows
  const H=t.heads.length;
  const grid=t.heads.map(hr=>hr.map(c=>({v:c.v,m:c.m,hdr:true})))
    .concat(t.rows.map(r=>r.cells.map(c=>({v:c.v,m:c.m}))));
  const hlRow=r=>r>=H&&(t.rowmarks||[]).some(mk=>mk.r===r-H+1);
  const alignOf=c=>(t.aligns&&t.aligns[c])||null;
  const nLines=v=>Math.max(1,String(v==null?'':v).split('\n').length);
  const widths=t.cols.map((c,i)=>{
    let w=30;
    for(const hr of t.heads) if(!hr[i].m) w=Math.max(w,fitW(hr[i].v,CFS,true)+14);
    for(const r of t.rows) if(!r.cells[i].m) w=Math.max(w,fitW(r.cells[i].v,CFS,false)+14);
    return Math.ceil(w);               // whole-pixel columns, so every grid line lands on an integer
  });
  if(t.width){                      // width: auto = natural, px fixed, % of natural total
    const base=widths.reduce((a,b2)=>a+b2,0);
    t.width.vals.forEach((v,i)=>{
      if(v.t==='px') widths[i]=v.v;
      else if(v.t==='pct') widths[i]=Math.ceil(v.v/100*base);
    });
  }
  const totalW=widths.reduce((a,b)=>a+b,0);
  // 0.6: a column the author gave an explicit width (`width 90,25%`)
  // WRAPS its text to that width; an `auto` column still grows to its text and
  // never wraps. Before this the text ran out of its cell as one long line. A
  // spanning cell wraps to the sum of its columns, and only when every column
  // it spans is explicit.
  if(t.width){
    const expl=t.width.vals.map(v=>v.t==='px'||v.t==='pct');
    for(let r=0;r<grid.length;r++) for(let c=0;c<grid[r].length;c++){
      const cell=grid[r][c]; if(cell.m||cell.v==null) continue;
      let cs=1; while(c+cs<grid[r].length && grid[r][c+cs].m==='left') cs++;
      let all=true; for(let k=c;k<c+cs;k++) if(!expl[k]) all=false;
      if(!all) continue;
      // the room a cell really has: 7px of padding a side, 12px text (CFS)
      const maxPx=widths.slice(c,c+cs).reduce((a,b)=>a+b,0)-14;
      cell.v=String(cell.v).split('\n').map(l=>wrapToPx(l,maxPx,CFS,!!cell.hdr)).join('\n');
    }
  }
  // row heights from max line-count among anchors that start on that row
  const rowH=grid.map(row=>{
    let ml=1;
    for(let c=0;c<row.length;c++) if(!row[c].m) ml=Math.max(ml,nLines(row[c].v));
    return Math.max(CMIN, Math.round(8+ml*CLH));
  });
  const yAt=[0];
  for(let r=0;r<grid.length;r++) yAt.push(yAt[r]+rowH[r]);
  // cell marks: h1..hN address header tiers top-down, r>=1 the data rows
  const markOf=(r,c)=>(t.marks||[]).find(mk=>(mk.hdr?mk.r-1:H+mk.r-1)===r&&mk.c===c+1);
  const yTop=y+4;
  // Shared-edge grid (0.1.6): cell fills carry no stroke of their own. Every
  // grid cell records its owning (anchor) cell, and the grid is emitted once,
  // edge by edge, after the cells — see edgeSvg() above. Table cells have no
  // conditional-presence mark, so `d` is always false here; the dash branch
  // exists for the bitfield and is kept common so both genres draw alike.
  const NC=t.cols.length, DEF=t.stroke||TK.grid;
  const OWN=grid.map(()=>new Array(NC).fill(null));
  const xAt=[0]; for(let i=0;i<NC;i++) xAt.push(xAt[i]+widths[i]);
  for(let r=0;r<grid.length;r++){
    for(let c=0;c<grid[r].length;c++){
      const cell=grid[r][c];
      if(cell.m) continue;                    // merged into an anchor cell
      let cs=1; while(c+cs<grid[r].length && grid[r][c+cs].m==='left') cs++;
      let rs=1; while(r+rs<grid.length && grid[r+rs][c].m==='up') rs++;
      const x=widths.slice(0,c).reduce((a,b)=>a+b,0);
      const wsum=widths.slice(c,c+cs).reduce((a,b)=>a+b,0);
      const yy=yTop+yAt[r], h=yAt[r+rs]-yAt[r];
      const mk=markOf(r,c);
      // block fill= is the default DATA-cell fill (header tint is structural)
      const fill=(mk&&mk.fill)||(cell.hdr?TK.headerFill:(hlRow(r)?TK.rowHi:(t.fill||TK.blockFill)));
      // addressable cells carry table-id:row:col for EVERY tier (backlog 71):
      // data rows are 1..n, the bottom header tier keeps its historical `0`
      // spelling so existing consumers of that channel see no change, and
      // every tier above it is `hN` (1-indexed from the top) — the same
      // spelling the editor's own internal row-token model already used, so
      // the editor can read this channel with no translation table.
      const addrR = r>=H ? String(r-H+1) : (r===H-1 ? '0' : 'h'+(r+1));
      const addr = ' data-cell="'+t.id+':'+addrR+':'+(c+1)+'" style="cursor:pointer"';
      // A merged cell owns every grid square it spans, so its internal
      // boundaries have the same owner on both sides and are never drawn.
      const rec={id:'c'+r+'_'+c, c:(mk&&mk.stroke)||null, d:false};
      for(let rr=r;rr<r+rs;rr++) for(let cc=c;cc<c+cs;cc++) if(OWN[rr]) OWN[rr][cc]=rec;
      svg.push('<rect x="'+x+'" y="'+yy+'" width="'+wsum+'" height="'+h+'" fill="'+fill+'" stroke="none"'+addr+'/>');
      // alignment: headers centered; data follows GFM colon alignment (default left)
      const al=cell.hdr?'center':(alignOf(c)||'left');
      const tx=al==='center'?x+wsum/2:(al==='right'?x+wsum-7:x+7);
      const anchor=al==='center'?'middle':(al==='right'?'end':'start');
      // multi-line via U+000A (from <br> at parse). Every cell,
      // single- and multi-line, carries the one ink (TK.text, or the light
      // ink on a dark fill, as labelInk derives it).
      const cv=cell.v==null?'':String(cell.v);
      if(cv.indexOf('\n')<0){
        svg.push('<text x="'+tx+'" y="'+(yy+h/2+4.3)+'" font-size="'+TK.fsCell+'" text-anchor="'+anchor+'"'+(cell.hdr?' font-weight="600"':'')+' fill="'+labelInk(fill,TK.text)+'">'+esc(cv)+'</text>');
      } else {
        svg.push(textEl(tx, yy+h/2+4, CFS, anchor, labelInk(fill,TK.text), cv, cell.hdr?' font-weight="600"':''));
      }
    }
  }
  // Each edge drawn exactly once, owned by the (at most two) cells it divides.
  const EDG=[];
  const cellAt=(r,c)=>(r<0||r>=grid.length||c<0||c>=NC)?null:OWN[r][c];
  for(let c=0;c<=NC;c++)
    EDG.push.apply(EDG, edgeRuns(1, xAt[c], grid.length,
      i=>[yTop+yAt[i], yTop+yAt[i+1]], i=>[cellAt(i,c-1), cellAt(i,c)]));
  for(let r=0;r<=grid.length;r++)
    EDG.push.apply(EDG, edgeRuns(0, yTop+yAt[r], NC,
      i=>[xAt[i], xAt[i+1]], i=>[cellAt(r-1,i), cellAt(r,i)]));
  // Rules: a table with its own `stroke=` keeps one weight and colour. Any other
  // table has a stronger rule under its last header tier, and the horizontal
  // rules stay as they were. Its vertical rules are lighter, except in a wide
  // table (five columns or more: a state by event matrix, a frame of fields),
  // where every vertical rule separates something and keeps the full grid.
  const look=!t.stroke?{v:NC<5?TK.gridV:null, head:TK.gridHead, hw:TK.swGridHead, x0:0, x1:totalW, hy:(H>0&&H<grid.length)?yTop+yAt[H]:null}:null;
  svg.push(edgeSvg(EDG, DEF, false, look));
  const yEnd=yTop+yAt[grid.length];
  // `MARKER-TARGET-KINDS`: the GRID's box, so a region-scope `threshold`/`band`
  // can be drawn across it. It is the grid and not the returned slot: the slot
  // includes the caption row and the trailing gap, and `offset=50%` on a table
  // must mean half way down the ROWS, not half way down the whitespace.
  // `MARKER-TARGET-KINDS`: the box a region-scope `threshold`/`band` is measured
  // against spans the DATA ROWS, not the whole grid. Measured over the grid,
  // `offset=85%` on a three-row table lands on the COLUMN HEADINGS and strikes
  // through them — found by eye on the WRED figure this widening exists for.
  // The header tiers are chrome: they name the columns, they are not values,
  // and a threshold is a statement about values. `h1..hN` and `1..` are already
  // separate address spaces in this genre (genres/table.md), so the split is
  // the genre's own and not invented here.
  // THE SECTION IS AS WIDE AS ITS WIDEST INK, AND THE CAPTION IS INK.
  // `w` was the GRID's width alone, so a caption longer than the table it names
  // ran past the right edge of the section and was CLIPPED — patterns/table-b
  // shipped as "Feature Matrix — rowspan/colspan merges with c", losing 86 px
  // of a sentence that is the only place the figure says what it is about. The
  // grid is not the figure; the caption is not decoration.
  // The caption is bold at 13 px and measured with the bold table.
  // `typedBlockTitleW` (`TYPED-BLOCK-TITLE-CANVAS`) is that measurement, shared by all
  // four typed-block renderers.
  return {svg:svg.join(''), y:yEnd+6, w:Math.max(totalW+2,typedBlockTitleW(t.label)),
          box:{x0:0, x1:totalW, yA:yTop+yAt[H], yB:yEnd},
          ext:{x0:0, y0:titled?y0+14-0.85*TK.fsNode:yTop, x1:Math.max(totalW,typedBlockTitleW(t.label)-2), y1:yEnd}};
}

// ---- chart bar3d: deterministic isometric projection of a table ----
function shade(hex,f){
  const v=parseInt(hex.slice(1),16);
  const c=x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0');
  return '#'+c(((v>>16)&255)*f)+c(((v>>8)&255)*f)+c((v&255)*f);
}
const CHART_PALETTE=TK.chart;
// Does an axis-aligned box overlap a CONVEX polygon? Separating-axis test:
// two convex shapes miss each other iff some edge normal of either separates
// them. The bar faces this is asked about are quads by construction (three
// per bar), so the test is exact and needs no clipping library.
function chartQuadHitsBox(poly,box){
  const bx=[[box.x0,box.y0],[box.x1,box.y0],[box.x1,box.y1],[box.x0,box.y1]];
  const shapes=[poly,bx];
  for(const sh of shapes){
    for(let i=0;i<sh.length;i++){
      const a=sh[i], c=sh[(i+1)%sh.length];
      const nx=-(c[1]-a[1]), ny=(c[0]-a[0]);
      let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
      for(const q of poly){ const d=q[0]*nx+q[1]*ny; if(d<a0)a0=d; if(d>a1)a1=d; }
      for(const q of bx){   const d=q[0]*nx+q[1]*ny; if(d<b0)b0=d; if(d>b1)b1=d; }
      if(a1<b0||b1<a0) return false;
    }
  }
  return true;
}
function renderChart(b,y0,doc){
  const t=doc.blocks.find(x=>x.type==='table'&&x.id===b.tid);
  const rows=t.rows.map(r=>r.cells.slice(1).map(c=>parseFloat(c.v)||0));
  const rLab=t.rows.map(r=>r.cells[0].v), cLab=t.cols.slice(1);
  const R=rows.length, C=cLab.length;
  const zmax=Math.max(maxOf(rows.flat()), 1);
  const W2=20,H2=10,ZS=130/zmax,BAR=0.72;
  // LEFT GUTTER for the row labels. They are anchored `end` at the floor's
  // left corner and hang LEFTWARD from it, and nothing reserved room for them:
  // the section's width is measured from the floor's RIGHT corner, and a
  // section has no mechanism to grow leftwards, so any row label wider than
  // its corner's own offset was clipped away at x<0 and the reader saw a
  // sliver or nothing. Measured on the shipped corpus: telemetry-export lost
  // 16.0 px of "Export ring" (24.6% of the box) and 41.9 px of "gRPC encoder"
  // (59.1%), and table-experimental shaved "00:05".
  // The LABEL is not moved. A row label belongs beside its row — that
  // adjacency is what makes it a row label rather than a caption — so the
  // ORIGIN moves right instead, by exactly what the widest label overhangs.
  // That is the "grow the canvas" answer, and it is the right one here
  // because the space is genuinely needed: no placement of a right-anchored
  // label at the left edge of the floor can avoid needing a margin, and the
  // gutter costs only the width it actually uses (0 when no label overhangs,
  // so every chart whose labels already fitted is byte-unchanged).
  const rLabPx=l=>textWMax(l,10,false);          // textEl draws these at font-size 10
  const title=t.label+' — bar3d';
  const oy=y0+18+typedBlockTitleH(title)+ZS*zmax+6;
  // EVERYTHING BELOW IS COMPUTED IN A FRAME WHOSE x IS RELATIVE TO THE FLOOR
  // ORIGIN `ox`, because the gutter that fixes `ox` is not known until the
  // labels have been placed, and label placement is invariant to it: a nudge
  // is a shift relative to the bars, and the bars shift with the origin.
  const PR=(r,c,z)=>[(c-r)*W2, oy+(c+r)*H2-z*ZS];
  const svg=[], lsvg=[];
  svg.push(typedBlockTitle(y0,title));
  // bars, far to near — polygons kept for the label occlusion test below
  const order=[], faces=[];
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)order.push([r,c]);
  order.sort((a,b2)=>(a[0]+a[1])-(b2[0]+b2[1]));
  const bars=[];
  for(const [r,c] of order){
    const h=rows[r][c]; if(h<=0) continue;
    const col=CHART_PALETTE[c%CHART_PALETTE.length];
    const i0=r+(1-BAR)/2, i1=r+(1+BAR)/2, j0=c+(1-BAR)/2, j1=c+(1+BAR)/2;
    const A=PR(i0,j0,h),Bp=PR(i1,j0,h),Cp=PR(i1,j1,h),D=PR(i0,j1,h);
    const B0=PR(i1,j0,0),C0=PR(i1,j1,0),D0=PR(i0,j1,0);
    bars.push([Bp,Cp,C0,B0],[Cp,D,D0,C0],[A,Bp,Cp,D]);
    faces.push([[Bp,Cp,C0,B0],shade(col,0.72)],[[Cp,D,D0,C0],shade(col,0.55)],[[A,Bp,Cp,D],col]);
  }
  // AXIS LABELS ARE PLACED LAST AND PAINTED LAST (backlog 48).
  // They used to be emitted in WORLD space at the floor's edge and then left
  // where they landed, which put them inside the projection's own footprint:
  // a tall bar rises up-and-left across exactly the row line whose name sits
  // out there, so the categories a tall bar celebrates were the ones it hid
  // (`telemetry-export`: "Sampler" on the 12000 bar; `queue-heatmap`: P0, P1
  // and P2 on the bar field, and the Q captions under the bar feet). Paint
  // order alone does not fix it — dark grey on a saturated fill is unread
  // whichever is on top — so the label LEANS OUT along its own grid line,
  // the one direction that keeps it a label OF that row or column: a row
  // name travels outward at constant r (decreasing c), a column name outward
  // at constant c (increasing r), each stepping 2 px until its box clears
  // every bar face. Leaning out is bounded (40 px); the halo is what carries
  // the rare label that cannot fully clear. The nudge changes no bar, no
  // floor and no ruler — only where a name sits on the line it already
  // belonged to.
  const HALO=HALO_ATTR;
  const LEAN=2, LEAN_MAX=96, CEIL=y0+18;
  function leanBox(px,py,wpx,anchor){
    return {x0:anchor==='end'?px-wpx:px, x1:anchor==='end'?px:px+wpx, y0:py-8, y1:py+2.5};
  }
  function leanOut(x,y,wpx,anchor,dx,dy){
    const n=Math.hypot(dx,dy), ux=dx/n, uy=dy/n;
    let last=[x,y,leanBox(x,y,wpx,anchor),false];
    for(let k=0;k<=LEAN_MAX/LEAN;k++){
      const px=x+ux*k*LEAN, py=y+uy*k*LEAN;
      const box=leanBox(px,py,wpx,anchor);
      // never lean up past the section's own caption line: a name that
      // escapes the bars by leaving the chart is not a fix.
      if(box.y0<CEIL) break;
      last=[px,py,box];
      // 3 px of air, so "clear" reads as clear rather than as a name
      // ruled off by the bar it is standing against.
      const pad={x0:box.x0-3,x1:box.x1+3,y0:box.y0-2,y1:box.y1+2};
      let hit=false;
      for(const q of bars) if(chartQuadHitsBox(q,pad)){ hit=true; break; }
      // an axis label already placed is ink too: the column captions of
      // `telemetry-export` are 20 px apart in x and 10 px in y, so two long
      // ones ("Rate (pps)", "Drops/min") overlap by a line's descender unless
      // each leans clear of the last.
      if(!hit) for(const o of laid)
        if(pad.x0<o.x1&&pad.x1>o.x0&&pad.y0<o.y1&&pad.y1>o.y0){ hit=true; break; }
      if(!hit) return [px,py,box,true];
    }
    return [last[0],last[1],last[2],false];
  }
  let overhang=0, farRight=-Infinity, farDown=-Infinity;
  const placed=[], laid=[];
  rLab.forEach((l,r)=>{
    const p=PR(r+0.5,-0.15,0);
    const [x,y,box,ok]=leanOut(p[0]-4,p[1]+10,rLabPx(l),'end',-W2,-H2);
    placed.push([x,y,'end',l,ok]); laid.push(box);
    overhang=Math.max(overhang,-box.x0); farRight=Math.max(farRight,box.x1); farDown=Math.max(farDown,box.y1);
  });
  cLab.forEach((l,c)=>{
    const p=PR(R+0.15,c+0.5,0);
    const [x,y,box,ok]=leanOut(p[0]+4,p[1]+10,rLabPx(l),'start',-W2,H2);
    placed.push([x,y,'start',l,ok]); laid.push(box);
    overhang=Math.max(overhang,-box.x0); farRight=Math.max(farRight,box.x1); farDown=Math.max(farDown,box.y1);
  });
  const ox=Math.max(R*W2+8, overhang+4);
  for(const [poly,fill] of faces)
    svg.push('<polygon points="'+poly.map(p=>(p[0]+ox)+','+p[1]).join(' ')+'" fill="'+fill+'"/>');
  // THE HALO IS THE LAST RESORT, NOT THE HABIT. A label that found clear air
  // is drawn plainly: `tools/layout-lint.js` tells an EDGE label from every
  // other label by the halo twin (two <text> at one point), so haloing a chart
  // axis caption enrols it in F5's denominator, and an axis whose denominator
  // silently absorbs five non-edge labels is measuring something other than
  // what it prints. Only a caption the lean could not clear keeps the halo,
  // which is the one case where it is carrying the legibility.
  for(const [x,y,anchor,l,ok] of placed)
    lsvg.push(textEl(x+ox,y,TK.fsSmall,anchor,TK.textMuted,l,ok?'':HALO));
  // floor grid edges — drawn UNDER the bars, so it is spliced in ahead of them
  const F=[PR(0,0,0),PR(R,0,0),PR(R,C,0),PR(0,C,0)];
  svg.splice(1,0,'<polygon points="'+F.map(p=>(p[0]+ox)+','+p[1]).join(' ')+'" fill="'+TK.chart3d.floorFill+'" stroke="'+TK.chart3d.floorStroke+'"/>');
  // z ruler at the right-back corner
  const zr=[PR(0,C,0)[0]+ox, PR(0,C,0)[1]];
  svg.push('<line x1="'+(zr[0]+14)+'" y1="'+zr[1]+'" x2="'+(zr[0]+14)+'" y2="'+(zr[1]-zmax*ZS)+'" stroke="'+TK.chart3d.axis+'"/>');
  // 0.5: the tick labels are the section's ink, so the width
  // counts them; and a tick never names a value above the data maximum
  // (Math.round put "10" over a 9.6 ruler top).
  const zTicks=[...new Set([0, Math.floor(zmax/2), Math.floor(zmax)])];
  const zTickR=zr[0]+21+Math.max(...zTicks.map(z=>textWMax(String(z),TK.fsPort,false)))+4;
  for(const z of zTicks){
    svg.push('<line x1="'+(zr[0]+11)+'" y1="'+(zr[1]-z*ZS)+'" x2="'+(zr[0]+17)+'" y2="'+(zr[1]-z*ZS)+'" stroke="'+TK.chart3d.axis+'"/>');
    svg.push(textEl(zr[0]+21, zr[1]-z*ZS+3.5, TK.fsPort, 'start', TK.textMuted, String(z)));
  }
  const near=[PR(R,C,0)[0]+ox, PR(R,C,0)[1]];
  // THE TOP CAPTION IS THE SECTION'S OWN INK TOO (`TYPED-BLOCK-TITLE-CANVAS`). The
  // row/column axis-label gutter (`ox`, above) was widened for exactly this
  // reason, but that pass measured the LEANED-OUT axis labels
  // and never the caption drawn at the section's fixed x=0 top-left corner —
  // a `chart` whose table name is long enough still ran the caption off the
  // right edge under its own data floor. The caption is never shifted (it is
  // already the section's leftmost, topmost ink); only the canvas grows.
  const w=Math.max(near[0]+70, farRight+ox+4, zTickR, typedBlockTitleW(title));
  const hgt=Math.max(near[1]+24, farDown+6)-y0;
  // Ink box — title top-left, floor / bars / tick labels / axis labels, no trailing slack
  const exR=Math.max(farRight+ox, zTickR-4, ...F.map(p=>p[0]+ox), typedBlockTitleW(title)-2);
  return {svg:svg.join('')+lsvg.join(''), y:y0+hgt, w:w,
          ext:{x0:0, y0:y0+14-0.85*TK.fsNode, x1:exR, y1:Math.max(near[1], farDown)}};
}

// ---- timing ----
function renderTiming(w,y0){
  const cycleW=26, laneH=30, laneGap=12, nameW=Math.ceil(Math.max(maxOf(w.signals.map(s=>fitW(oneLine(s.name),TK.fsCaption,false)+20)),60));  // whole pixels
  const titled=String(w.label)!=='';          // no title, no title line
  const top=titled?18+typedBlockTitleH(w.label):0;
  const svg=[]; let y=y0+top;
  if(titled) svg.push(typedBlockTitle(y0,w.label));
  const cycles=maxOf(w.signals.map(s=>s.lane.length));
  // THE TIME GRID: a dotted hairline at every cycle boundary, first lane to
  // last, drawn first so every wave and box sits over it. A GAP is a slot
  // `gapSlot` wide centred on its boundary; nothing of any lane is drawn in it
  // (the wave is cut, a box is two boxes), and two short strokes mark the cut.
  const laneTop=y+8, laneBot=y+8+(w.signals.length-1)*(laneH+laneGap)+laneH-8;
  { let gd='';
    for(let k=0;k<=cycles;k++) gd+=(gd?' ':'')+'M'+(nameW+k*cycleW+0.5)+','+laneTop+' V'+laneBot;
    svg.push('<path d="'+gd+'" fill="none" stroke="'+TK.timing.grid+'" stroke-width="'+TK.timing.swGrid+'" stroke-dasharray="'+TK.timing.dashGrid+'"/>'); }
  const slots=w.gaps.map(g=>{ const c=(g&&typeof g==='object')?g.t:g, gx=nameW+c*cycleW, h=TK.timing.gapSlot/2; return {gx:gx, lo:gx-h, hi:gx+h}; })
    .sort((a,b)=>a.gx-b.gx);
  // the parts of [a,b] that lie outside every slot
  const cutSpan=(a,b)=>{
    const out=[]; let pos=a;
    for(const t of slots){ if(t.hi<=pos) continue; if(t.lo>=b) break; if(t.lo>pos) out.push([pos,t.lo]); pos=Math.max(pos,t.hi); }
    if(pos<b) out.push([pos,b]);
    return out.filter(q=>q[1]-q[0]>=1);
  };
  w.signals.forEach((s,si)=>{
    const top=y+8+si*(laneH+laneGap), bot=top+laneH-8;
    // §5 per signal: fill= data-box fill, stroke= the waveform colour.
    // There is no per-signal dash: `STYLE-KEY-SCOPE` took `style=` away from `signal`,
    // so the waveform path carries none. 0.1 (`LABEL-COLOUR-SOURCE`): the signal NAME sits in the
    // left gutter, on the canvas, so it takes the canvas ink; only the data
    // labels sit on `sbox` and derive from it.
    const sbox=s.fill||w.fill||TK.timing.dataFill, spath=s.stroke||w.stroke||TK.timing.wave;
    svg.push('<text x="'+(nameW-10)+'" y="'+(top+(laneH-8)/2+4)+'" font-size="'+TK.fsCaption+'" text-anchor="end">'+esc(oneLine(s.name))+'</text>');
    // One sub-path per UNBROKEN RUN of 0/1/p/n cells (a run ends at
    // `x`, `=`, any other cell, or the lane end), so every corner is a join,
    // not two butt ends. Collinear points are merged: a run of `0` is one L.
    let d='', prev=null, dataIdx=0, run=null;
    // A run is cut where it crosses a gap slot: a level step inside a slot is
    // dropped, a level held across one is two pieces that stop at its edges.
    const endRun=()=>{
      if(!run) return;
      const pieces=[]; let cur=null;
      const push=(q)=>{
        if(!cur){ cur=[q]; return; }
        const n=cur.length, l=cur[n-1];
        if(l[0]===q[0]&&l[1]===q[1]) return;
        if(n>=2){ const k=cur[n-2]; if((k[0]===l[0]&&l[0]===q[0])||(k[1]===l[1]&&l[1]===q[1])){ cur[n-1]=q; return; } }
        cur.push(q);
      };
      const brk=()=>{ if(cur&&cur.length>1) pieces.push(cur); cur=null; };
      const inSlot=x=>slots.some(t=>x>t.lo&&x<t.hi);
      if(!inSlot(run[0][0])||slots.length===0) cur=[run[0]];
      for(let m=1;m<run.length;m++){
        const p=run[m-1], q=run[m];
        if(p[0]===q[0]){ if(inSlot(q[0])) brk(); else { if(!cur) cur=[p]; push(q); } continue; }
        let pos=p[0];
        for(const t of slots){
          if(t.hi<=pos) continue; if(t.lo>=q[0]) break;
          if(t.lo>=pos){ if(t.lo>pos){ if(!cur) cur=[[pos,p[1]]]; push([t.lo,p[1]]); } brk(); }
          pos=Math.max(pos,t.hi);
        }
        if(pos<q[0]){ if(!cur) cur=[[pos,p[1]]]; push(q); }
      }
      brk();
      for(const c of pieces) d+=(d?' ':'')+'M'+c.map(q=>q[0]+','+q[1]).join(' L');
      run=null;
    };
    const pt=(x,y)=>{
      if(!run){ run=[[x,y]]; return; }
      const n=run.length, l=run[n-1];
      if(l[0]===x&&l[1]===y) return;
      if(n>=2){ const k=run[n-2]; if((k[0]===l[0]&&l[0]===x)||(k[1]===l[1]&&l[1]===y)){ run[n-1]=[x,y]; return; } }
      run.push([x,y]);
    };
    for(let i=0;i<s.lane.length;i++){
      let ch=s.lane[i];
      if(ch==='.') ch=prev||'0';
      const x=nameW+i*cycleW;
      if(ch==='p'||ch==='n'){
        const hiFirst=(ch==='p');
        const a=hiFirst?top:bot, b=hiFirst?bot:top;
        // `p` is high then low, `n` low then high. The edge at the cycle
        // start appears only where the level CHANGES (0.5: `pn`, `1p`,
        // `np`, `0n` meet at one level): the run's last point is the previous
        // cell's end level, so pt() draws the vertical only when it differs.
        pt(x,a); pt(x+cycleW/2,a); pt(x+cycleW/2,b); pt(x+cycleW,b);
      } else if(ch==='0'||ch==='1'){
        const yy=(ch==='1')?top:bot;
        pt(x,yy); pt(x+cycleW,yy);
      } else {
        endRun();
        if(ch==='x'){
        // consecutive unknown cycles are ONE hatched box, not one per cycle
        let j=i; while(j+1<s.lane.length && (s.lane[j+1]==='x'||s.lane[j+1]==='.')) j++;
        for(const [a,b] of cutSpan(x,x+cycleW*(j-i+1)))
          svg.push('<rect x="'+a+'" y="'+top+'" width="'+(b-a)+'" height="'+(bot-top)+'" fill="url(#hatch)" stroke="'+TK.timing.unknown+'"/>');
        i=j;
      } else if(ch==='='){
        // merge consecutive identical data chars
        let j=i; while(j+1<s.lane.length && s.lane[j+1]==='.') j++;
        const span=j-i+1;
        const parts=cutSpan(x,x+cycleW*span);
        for(const [a,b] of parts)
          svg.push('<rect x="'+a+'" y="'+top+'" width="'+(b-a)+'" height="'+(bot-top)+'" fill="'+sbox+'" stroke="'+(s.stroke||w.stroke||TK.timing.dataStroke)+'"/>');
        const lbl = oneLine((s.labels&&s.labels[dataIdx++])||'');   // the box is one line high
        if(lbl&&parts.length){
          // the label steps down whole sizes until it fits the box it sits in (3 px a side);
          // a box a gap cut in two carries it in the wider piece
          const wide=parts.reduce((m,q)=>(q[1]-q[0]>m[1]-m[0]?q:m));
          const room=wide[1]-wide[0]-6, fit=fitLadder([TK.fsGuard,9,8],z=>textW(lbl,z,false)<=room);
          if(fit.over) noteOver('timing',s.name,lbl,textW(lbl,fit.fs,false),room);
          svg.push('<text x="'+((wide[0]+wide[1])/2)+'" y="'+((top+bot)/2+(fit.fs===TK.fsGuard?4:fit.fs*TEXT_BASE))+'" font-size="'+fit.fs+'" text-anchor="middle"'+inkAttr(sbox)+'>'+esc(lbl)+'</text>');
        }
        i=j;
      }
      }
      prev=ch;
    }
    endRun();
    if(d) svg.push('<path d="'+d+'" fill="none" stroke="'+spath+'" stroke-width="'+TK.timing.swWave+'"/>');
  });
  // the cut mark, per lane that reaches the gap: two short slanted strokes
  // `gapTick` apart, centred on the lane's middle
  { let md='';
    for(const t of slots) w.signals.forEach((s,si)=>{
      if(nameW+s.lane.length*cycleW<t.gx) return;
      const top=y+8+si*(laneH+laneGap), mid=(top+top+laneH-8)/2, hh=TK.timing.gapTickH/2, o=TK.timing.gapTick/2;
      for(const sx of [-o,o]) md+=(md?' ':'')+'M'+(t.gx+sx-1.5)+','+(mid+hh)+' L'+(t.gx+sx+1.5)+','+(mid-hh);
    });
    if(md) svg.push('<path d="'+md+'" fill="none" stroke="'+TK.timing.gap+'" stroke-width="'+TK.timing.swGap+'"/>'); }
  const H=y+8+w.signals.length*(laneH+laneGap);
  // THE SECTION IS AS WIDE AS ITS WIDEST INK, AND THE TITLE IS INK (`TYPED-BLOCK-TITLE-CANVAS`,
  // 0.5). `nameW+cycles*cycleW+2` is the DATA extent alone (the
  // signal-name gutter plus the lane grid); the BOX below stays measured
  // against it, unchanged, for the same reason a table's region box stays
  // measured against the grid and not the caption.
  return {svg:svg.join(''), y:H, w:Math.max(nameW+cycles*cycleW+2, typedBlockTitleW(w.label)),
          box:{x0:nameW, x1:nameW+cycles*cycleW, yA:y0+top, yB:H},
          ext:{x0:0, y0:titled?y0+14-0.85*TK.fsNode:y+8, x1:Math.max(nameW+cycles*cycleW,typedBlockTitleW(w.label)-2),
               y1:laneBot}};
}

// ============================================================
return { parse: parse, render: render, stackSectionSvgs: stackSectionSvgs,
         a11yApply: a11yApply, renderOptionsAttr: renderOptionsAttr, tokens: TK };
})();

// ---- minimal synchronous SHA-256 (FIPS 180-4), hex output ----
// Dependency-free so artifact() works in browsers and Node alike.
var __SHA_K = [
0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function __sha256hex(text) {
  var b = [], i, c;
  for (i = 0; i < text.length; i++) {           // UTF-8 encode
    c = text.codePointAt(i); if (c > 0xffff) i++;
    // A lone surrogate is encoded as U+FFFD, as TextEncoder and Node's Buffer
    // do, so this hash matches theirs for every JS string.
    if (c >= 0xd800 && c <= 0xdfff) c = 0xfffd;
    if (c < 0x80) b.push(c);
    else if (c < 0x800) b.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) b.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else b.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  var len = b.length, hi = Math.floor(len / 0x20000000), lo = (len << 3) >>> 0;
  b.push(0x80);
  while (b.length % 64 !== 56) b.push(0);
  b.push(hi >>> 24 & 255, hi >>> 16 & 255, hi >>> 8 & 255, hi & 255,
         lo >>> 24 & 255, lo >>> 16 & 255, lo >>> 8 & 255, lo & 255);
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var w = new Array(64), r = function (x, n) { return (x >>> n) | (x << (32 - n)); };
  for (var off = 0; off < b.length; off += 64) {
    for (i = 0; i < 16; i++)
      w[i] = (b[off+4*i] << 24) | (b[off+4*i+1] << 16) | (b[off+4*i+2] << 8) | b[off+4*i+3];
    for (i = 16; i < 64; i++)
      w[i] = (w[i-16] + (r(w[i-15],7) ^ r(w[i-15],18) ^ (w[i-15] >>> 3))
            + w[i-7]  + (r(w[i-2],17) ^ r(w[i-2],19)  ^ (w[i-2] >>> 10))) | 0;
    var a=H[0],bb=H[1],cc=H[2],d=H[3],e=H[4],f=H[5],g=H[6],hh=H[7];
    for (i = 0; i < 64; i++) {
      var t1 = (hh + (r(e,6)^r(e,11)^r(e,25)) + ((e & f) ^ (~e & g)) + __SHA_K[i] + w[i]) | 0;
      var t2 = ((r(a,2)^r(a,13)^r(a,22)) + ((a & bb) ^ (a & cc) ^ (bb & cc))) | 0;
      hh=g; g=f; f=e; e=(d+t1)|0; d=cc; cc=bb; bb=a; a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0; H[1]=(H[1]+bb)|0; H[2]=(H[2]+cc)|0; H[3]=(H[3]+d)|0;
    H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+hh)|0;
  }
  var out = '';
  for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
  return out;
}

// ---- public API ----
// parse(text) -> { doc, errors, docs }
//   errors: "Line N: message"
//   docs: one entry per figdown section (length 1 for ordinary files)
//   doc: docs[0] (compat for single-section callers)
function parse(text) {
  var p = __engine.parse(String(text));
  var docs = p.docs && p.docs.length ? p.docs : (p.doc ? [p.doc] : []);
  return { doc: p.doc, errors: p.errs, docs: docs };
}
// render(text, opts) -> { svg, errors }  svg is null when there are errors
// (determinism over convenience: no partial renders of invalid input).
// opts (presentation, renderer tier): { title: true } draws the title;
// the default does NOT (embedded figures almost always sit under the
// host document's caption — the majority case). { a11y: true } adds the
// accessibility profile's emission (spec/figdown-a11y.md; ACCESSIBILITY-PROFILE):
// role="graphics-document" on the root, the non-visual <title> as its first
// child, and a state-flagged derived <desc>. The two are ORTHOGONAL — one
// decides ink, the other the accessible name — and both default to off.
// Multi-section sources are stacked vertically into a single SVG (MULTI-FIGURE-DOCUMENTS).
//
// TWO ERROR CHANNELS REACH ONE errors ARRAY. parse cannot see a
// coordinate, so a document whose SOURCE is impeccable can still draw a false
// statement — a group band enclosing a non-member, a pin covering a node
// completely. The engine reports those from render (as .errs on its render
// result), and core §8 requires a caller to treat a non-empty render
// diagnostic list EXACTLY as it treats a parse error list. Until 0.4
// this wrapper discarded that channel and returned errors: [] with an SVG of
// the picture the engine had just said was wrong — the one copy of the engine
// a require('figdown') user actually gets. Both channels now land here, and
// either withholds the SVG.
function render(text, opts) {
  var p = parse(text);
  if (p.errors.length) return { svg: null, errors: p.errors };
  if (!p.docs.length) return { svg: null, errors: [] };
  var rs = p.docs.map(function (d) { return __engine.render(d, opts); });
  var errs = [], warns = [];
  for (var i = 0; i < rs.length; i++) { errs = errs.concat(rs[i].errs || []); warns = warns.concat(rs[i].warns || []); }
  if (errs.length) return { svg: null, errors: errs };
  var svg = rs.length > 1 ? __engine.stackSectionSvgs(rs) : rs[0].svg;
  return { svg: __a11y(svg, p.docs[0], opts), errors: [], warnings: warns };
}
// The accessibility profile's emission (spec/figdown-a11y.md; ACCESSIBILITY-PROFILE).
// Applied to the FINISHED root, never inside a per-section render: ACCESSIBILITY-PROFILE gives
// an artifact ONE root, ONE name, and the name is the FIRST section's title.
// A caller that does not ask gets the byte-identical default (core §7 / RENDERING-DETERMINISM).
function __a11y(svg, doc, opts) {
  if (!svg || !(opts && opts.a11y === true)) return svg;
  if (typeof __engine.a11yApply !== 'function') return svg;
  return __engine.a11yApply(svg, doc);
}
// renderDoc(doc, opts) -> svg string, for an already-validated doc from parse().
// For multi-section, pass parse().docs to renderDocs instead.
function renderDoc(doc, opts) {
  return __a11y(__engine.render(doc, opts).svg, doc, opts);
}
function renderDocs(docs, opts) {
  if (!docs || !docs.length) return '';
  if (docs.length === 1) return __a11y(__engine.render(docs[0], opts).svg, docs[0], opts);
  return __a11y(__engine.stackSectionSvgs(docs.map(function (d) { return __engine.render(d, opts); })),
                docs[0], opts);
}
// artifact(text) -> { svg, errors, warnings }  svg is the full self-carrying SVG:
// the render plus a <metadata id="figdown-source"> block
// embedding the source text, the SHA-256 OF THAT SOURCE, and the engine
// version that rendered it (same convention as tools/build-svg.js; spec §7).
// svg is null when there are errors — parse-time OR geometry-time, on
// tools/build-svg.js's contract (core §8): a non-empty render diagnostic list
// refuses the artifact exactly as a parse error does, because writing it
// anyway publishes the picture the engine has just said is wrong.
function artifact(text, opts) {
  var src = String(text);
  var p = render(src, opts);
  if (p.errors.length) return { svg: null, errors: p.errors };
  // The artifact records the SHA-256 OF THE SOURCE, the ENGINE VERSION that
  // rendered it, and any non-default render option (core §7) — together they
  // keep third-party rebuilds bit-identical and give a diff somewhere to point
  var optAttr = __engine.renderOptionsAttr(opts);
  // CRLF is embedded and hashed as LF (core §15.4).
  src = src.replace(/\r\n/g, '\n');
  var meta = '<metadata id="figdown-source" data-sha256="' + __sha256hex(src) + '"'
    + ' data-engine-version="' + VERSION + '"' + optAttr + '><![CDATA[\n'
    + src.replace(/]]>/g, ']]]]><![CDATA[>') + '\n]]></metadata>';
  return { svg: p.svg.replace(/<\/svg>$/, function () { return meta + '</svg>'; }), errors: [], warnings: p.warnings };
}

  return { parse: parse, render: render, renderDoc: renderDoc, renderDocs: renderDocs, artifact: artifact, version: VERSION, tokens: __engine.tokens };
}));
