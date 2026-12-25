# Changelog

All notable changes to the FigDown standard and its reference engine are
recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/).

## Two version numbers

This file is organised by **release** version. FigDown carries two version
numbers and they are bound: **`figdown X.Y` is the first two parts of the
release version `vX.Y.Z`.** Release `v0.3.2` implements language `figdown 0.3`.

| number | versions | where it is written |
|---|---|---|
| **`figdown X.Y`** | the **language** — the document format | the header line of every `.fd` file |
| **`vX.Y.Z`** | the **release** — this repository and its engine | the git tag, and every artifact's `data-engine-version` |

**`package.json`'s `version` is a different object and may differ.** It is the
**npm package's release pin** — it carries pre-release suffixes (`0.1.0-rc.1`)
while the language and the engine are already at `0.1`/`0.1.0`, because a
package can be published for testing before the release it belongs to is
tagged. The engine's own `data-engine-version` is the authority for "which
build rendered this artifact"; `package.json` is the authority for "which npm
release you installed". Neither is derived from the other, and forcing them
equal would make one of them lie.

What each part of a release version commits to:

| part | meaning for this file |
|---|---|
| **`Z`** | **The language did not move — that is the test, not the size of the entry.** No **Language** section may appear and no `.fd` document's meaning changes; a `Z` entry may still record a new tool, document, non-core profile, schema, render option or gate. |
| **`Y`** | **Features added, nothing removed.** A **Language** section may add constructs; it may never take one away. |
| **`X`** | **The only release that may remove support**, and it ships the migration that removal forces. |

So every heading below names the release version and the language version it
implements. **A release that moves the language says so explicitly** and carries
its migration entry; a release with no **Language** section did not touch it.

The normative policy is
[`spec/core.md` §13](spec/core.md#13-stability-and-versioning-normative); the
reader-facing summary is in the
[README](README.md#stability--read-this-before-adopting).

## How to read an entry

Each release lists only the categories that apply:

| Category | Means |
|---|---|
| **Language** | a change to the document format itself. Present only when the language version moves, or when a frozen construct changes within it. Always links its [`spec/migrations.md`](spec/migrations.md) entry and names the diagnostic that fires on the old spelling |
| **Added** | new tools, documents, genres or capabilities |
| **Changed** | behaviour that differs from the previous release without changing the language |
| **Deprecated** | still accepted, scheduled to go, with the replacement named |
| **Removed** | no longer accepted. For a frozen construct this is a **Language** change with a migration, never a silent drop; for an **experimental** construct it may be a plain removal |
| **Fixed** | engine, tooling or documentation defects, including specification/implementation discrepancies resolved |
| **Experimental** | anything outside the compatibility promise. Kept in its own category so a reader building on the frozen surface can skip it |

**This file is the release narrative, not the migration authority.** When a
change requires documents to be rewritten, the mechanical rewrite rule and its
named diagnostic live in [`spec/migrations.md`](spec/migrations.md); the entry
here links to it and does not restate it.

Statuses referred to above are defined in [`spec/README.md`](spec/README.md).

## Unreleased

Nothing yet.

## v0.7.2 — 2026-12-25

**Release `v0.7.2`, language version `figdown 0.7`** — the ninth `Z`. The
language did not move: no `.fd` document gains, loses or changes meaning, no
check is added, every error text is the one of v0.7.1, and no document needs a
header change. This release is about how a figure **looks**: text is measured
instead of estimated, and the marks are redrawn to be read more easily. Every
one of the 63 shipped figures is redrawn, and the canvas size changes in 52. If
you commit generated `.svg` files, regenerate them, and read *Upgrading* first
if you place nodes with `pin`.

### Changed — drawing, every figure

- **An opaque white ground.** Every figure starts with a white rectangle the
  size of its canvas, so it reads as a white card on a dark page. Dark fills
  chosen to suit a dark page now sit on white.
- **Text is measured, and the font is named.** Every box, label, legend entry
  and table column is sized from a built-in table of glyph widths, not from a
  count of characters. The font is `Helvetica,Arial,Liberation Sans,Nimbus
  Sans,Arimo,sans-serif` (it was `system-ui,sans-serif`): five families with the
  same widths, which the table matches. Boxes with capitals grow, most others
  and most tables shrink. Timing signal names are no longer monospaced.
- **Outlines heavier, lines lighter, heads smaller.** A node outline is 1.25 px
  and darker (it was 1 px, or 1.8 px when `rounded`). A line is 1.3 px (it was
  1.6). An arrowhead is 8.5 × 6.5 px (it was 10.1 × 11.2), grows and shrinks with
  `weight=`, and the line ends inside it, not at its point; so does every line
  of a merged fan-in.
- **Whole-number type sizes.** Text is 15, 13, 12, 11, 10 or 9 px. Text that does
  not fit a stated width steps down in whole pixels, to 8 px in a node and 7 px
  in a bit field.
- **The legend is a key in columns.** Entries line up in two to four columns, or
  stand one per row; a long entry wraps and no longer widens the canvas. The
  line sample is 24 px long and has the width of the line it stands for.
- **Smaller corners.** Groups, bends in lines and `rounded` nodes of several
  lines have an 8 px radius; a one-line `rounded` node keeps 14 px.

### Changed — drawing, some figures

- **A line under a label stays visible.** A label that a line still crosses is
  drawn on a translucent ground, not behind a wide white outline (6 labels in 5
  figures); other label outlines take the colour of the node, group or band
  they stand on (27 labels in 7 figures).
- **Labels and group titles can be read on dark and mid-tone fills.** Where a
  label's colour is too close to the ground, its outline is white, or a darker
  shade of the ground when white would not help (yellow on grey). A group's
  title on a mid-tone fill is dark, not grey. No shipped figure changes.
- **Port names keep off their node's text** where a clean place exists. Names
  closer than 2 px to it fall from 25 to 4. `examples/srl-evpn-irb.fd` also gives
  its bridge domains more height.
- **Two labels on one text line keep a word gap,** so `cond2` and `cond3` no
  longer read as one word (2 figures).
- **Nearly straight lines are straight.** A line between opposite sides whose
  ends are at most 6 px out of line runs exactly along the axis (4 figures).
- **Parallel lines between two nodes are 12 px apart** (they were 7), or as much
  as the nodes have room for.
- **Return lines on one side of a box end 14 px apart** and no longer share a
  point. No shipped figure changes; one of yours may.
- **`shape=cylinder` is a cylinder,** with a curved lid and foot (2 figures).
- **Bit fields:** a field with a class colour has one 2 px outline, not two thin
  ones, and the ruler has a tick at every bit and a longer one at every byte (13
  figures). Names in equal boxes of one row that must shrink share one size, so
  the eight TCP flags are all 8 px.
- **Tables:** the rule under the header is stronger, and the inner vertical
  rules are lighter in tables of up to four columns (15 figures).
- **Timing diagrams:** a dotted line marks every cycle, a gap is a `//` mark in
  each lane and no longer one wavy line across all of them, and a run of unknown
  cycles is one hatched box (4 figures).
- **Sequence diagrams:** a guard, and a label on a long message, move clear of a
  lifeline where there is room (3 figures), and a `state` pill wider than its
  lifeline's head stays inside the canvas.
- **A line break is a line break.** A `\n` in a class label, a title, a field name
  or a bit field's `present=` is drawn as lines, and as a space where the place
  holds one line (a group or signal name). The two words used to be glued
  together.

### Changed — specification

- **Core §13.7.2c: when an input that was drawn wrongly may be refused.** What
  was written is honoured where it can be. If it cannot, and the old drawing
  misstated the source, then before `v1.0.0` it is refused under every declared
  version, in any release; from `v1.0.0` only under the language version that
  introduces the refusal and later ones, and older documents are drawn with a
  warning. Refusing what was drawn truthfully still needs a new language
  version. Core §13.0 and §13.0.5, which said that a `Z` release never makes a
  document need a rewrite, now name this exception. Nothing in this release uses
  the rule.

### Fixed — a node's `description=` was missing from the model

- **`tools/figdown-diff.js` called a changed node `description=` "comment-only"**
  and exited 0. The option has been legal on `node`, `process`, `decision`,
  `terminator` and the `statechart` `state` since `figdown 0.6`, but core §12.2, the
  model schema and the canonical projection left it out. All of them carry it now,
  and the diff reports it as a change of meaning. If you check models against your
  own copy of `spec/figdown-model.schema.json`, take the new one.
- **The same tool counted a class's `weight=` as meaning.** It is presentation.

### Changed — library and tools

- **`tokens` has a different set of names.** `swNodeRounded`, `rCylinder`,
  `arrowLen`, `arrowHalf` and `seq.rPill` are gone, and names for the new marks
  are added. `rRounded` is now the radius of a `rounded` node of several lines;
  `rRoundedLine` is that of a one-line node.
- **`build-svg.js --check`** compares each figure with the render options its
  `.svg` records, names an `.svg` left beside a refused figure, and exits 2 when
  the paths hold no `.fd` (it used to report a clean check).
- **New tools:** `tools/ab-compare.js` (two engine builds, figure by figure),
  `tools/strike-check.js` (labels crossed by a line or an outline),
  `tools/fuzz-check.js`, `tools/option-effect.js`, `tools/oracle-coverage.js`,
  `tools/error-coverage-check.js`, `tools/text-audit.js` (the glyph table against
  a real browser font; advisory), and `tools/run-gates.js`, which runs
  `npm test`, prints each gate's time and takes `--jobs=N`.

### Known limits

- **On a host with none of the five font families,** text can be wider than its
  box: about 12 % with DejaVu Sans alone. Install one of them where you render.
  Characters outside the built-in table are still estimated.
- **Six labels in five shipped figures are still crossed by a line,** four port
  names in three figures stand within 2 px of their node's text, and one pair of
  arrowheads in `examples/statechart/bfd-session` overlaps.
- **Text that does not fit at the smallest size overflows its box, and nothing
  warns you.** One label does so in the shipped figures (`examples/rainbow`).
- **Some options in `sequence` are accepted and not drawn:** a `class=` that names
  no declared class, on any element; `style=` on an `operand`; `stroke=` and
  `class=` as well on the first operand of a fragment; and `in=` on a `lifeline`.
- **A class's `style=` and `weight=` do not reach a `timing` waveform.** The legend
  used to show them although the waveform did not; now neither does.
- **A `flow down` figure can be far wider than its boxes need** when a group holds
  every second one of many unconnected nodes.
- **A very dense scene with many labels can take up to about three times as long
  to draw.** Ordinary figures take as long as before.
- As in v0.7.1, a figure placed by `pin` and some `statechart` layouts keep an
  empty band of about 20 px above the ink, and labels between one pair of nodes
  can meet in a `flow left` or `flow up` figure.

### Changed — gates

- Gates: 50 here (43 at v0.7.1). Added: `gate:ab-selftest`,
  `gate:error-coverage`, `gate:fuzz`, `gate:option-effect`,
  `gate:oracle-coverage`, `gate:render-bytes`, `gate:runner` and `gate:strike`.
  `gate:conformance-experimental` is gone because `gate:conformance` already runs
  those cases. Conformance: 337 cases, one more, with new assertions on measured
  text, label outlines and spacing, port names, return lines and straight lines.

### Upgrading

**Check figures that use `pin`.** No check was added and no message changed, but
measured text makes boxes a few pixels wider, narrower or taller, and a capitals-only
label can grow by more. A figure close to an existing layout check (a pin on or
inside another node or group, or a group that would enclose a non-member) can
cross it in either direction: it may newly be refused, newly be drawn, or gain or
lose an overlap warning. None of the shipped figures or conformance cases
changes verdict. Of 1,211 figures of a larger private set that v0.7.1 drew, 2
(copies of one figure) are refused, and one that was refused is drawn. **Repair:**
move the pin that the message names.

Nothing else in a document needs a change. Regenerate committed `.svg` files and
expect every figure to differ. Most are narrower: 34 of the 63 shipped figures by
more than 1 %, 18 of them by more than 10 %, tables among them; 5 are wider. A page
that sets a fixed width for a figure may need a new one. Code that reads `tokens`
should drop the five names above. Full details:
[`spec/migrations.md`](spec/migrations.md).

## v0.7.1 — 2026-12-19

**Release `v0.7.1`, language version `figdown 0.7`** — the eighth `Z`. The
language did not move: no `.fd` document changes meaning, nothing is added or
refused, and no document needs a header change. This release is about how a
figure is **drawn**. Every one of the 63 shipped figures is redrawn (a new
canvas, margins and number format), and several change their drawing beyond
that. If you commit generated `.svg` files, regenerate them.

### Changed — drawing, every figure

- **Equal margins.** The canvas is the ink plus 16 px on all four sides (it
  was 18, 8, 6 and 4), so a figure is a few pixels larger or smaller and
  offset differently. Parts of a figure and sections of a document sit a
  fixed distance apart, ink to ink. Nine group outlines that touched the top
  edge are now inside the canvas, and no mark is outside it.
- **Cleaner numbers.** Numbers in the drawing are written with at most two
  decimals (`41.8`, not `41.800000000000004`). No mark moves by more than
  0.005 px.
- **No unused definitions.** The hatch pattern is written only when a mark
  uses it; a table's columns and a timing diagram's name column are whole
  pixels.

### Changed — drawing, some figures

- **Line ends land on the drawn outline.** A line that meets a `rounded` node
  at its corner, or a circle, ellipse or diamond, ends on the outline and not
  on the bounding box a few pixels outside it; the two lines of a same-pair
  fan stay parallel (18 figures).
- **A fillet no longer runs into an arrowhead** (2 figures).
- **Labels keep clear of more things:** a bundle ring, a group name, a
  threshold, a band caption and other nodes' text; the gap beside a lane reads
  both neighbours' labels.
- **`flow left` and `flow up` have no extra leading margin** that the forward
  figure lacks (figures with a `pin` keep the old extent).
- **A table's text is one ink** (`#1d1d1b`), where single-line cells were pure
  black (16 figures).
- **A timing waveform is joined at its corners** instead of one stroke per
  cycle (4 figures).
- **A band inside a rounded group follows the group's corner** (1 figure).
- **A sequence guard sits 6 px lower,** clear of the separator above it (3
  figures grow taller).
- **Three or more arrows into one box are one trunk when the boxes are
  pinned too,** and two long lines that end on one side of a box end 14 px
  apart. No shipped figure changes; one of yours may when rebuilt, and
  `build-svg.js --check` names it.
- **A long edge no longer grazes the node beside it.**

### Added — library and tools

- `dist/figdown.js` and `dist/figdown.mjs` export `tokens`, the engine's frozen
  style-token table (read-only data; changes no output).
- New tools and gates: `tools/ink-check.js` (`gate:ink`, every mark inside the
  canvas), `tools/shape-unit.js` (`gate:shape-unit`, the shape geometry asked
  directly), `tools/contact-sheet.js` (before/after sheet of changed figures,
  with `tools/rsvg-render.py`), and advisory drawing-quality columns in
  `tools/layout-lint.js` that gate nothing.

### Known limits

- A figure whose nodes are placed by `pin`, and some `statechart` and shape
  layouts, keep an empty band of about 20 px above the ink on top of the 16 px
  margin; the top margin is larger there than the other three.
- In a `flow left` or `flow up` figure, a pair of nodes with several labelled
  links and no node beyond them can draw two labels over each other, because
  the label pass keeps a label off the canvas's left edge (`flow right` already
  did).

### Changed — gates

- Gates: 43 here (41 at v0.7.0, plus `gate:ink` and `gate:shape-unit`).
  Conformance: 336 cases, unchanged, with new assertions on canvas, occupancy,
  group-band corners, the merge bus and corridor ends.

### Upgrading

Nothing in a document changes. Regenerate committed `.svg` files; expect every
figure to differ in size, offset and number format, and the figures named
above to differ in their drawing. Full details:
[`spec/migrations.md`](spec/migrations.md).

## v0.7.0 — 2026-12-18

**Release `v0.7.0`, language version `figdown 0.7`** — the sixth `Y`. The
language gains two things, each gated at `figdown 0.7`, and takes nothing away:
an `edge` may end on a group, and a `class` may set line weight. **Three
changes act on documents that do not raise their header**; they are listed
first under *Upgrading*. `read/0.7/` is the live reading contract; `read/0.6/`
is frozen at the bytes `v0.6.0` shipped; `archive/0.7/` freezes this release's
conformance suite and normative text.

### Added — language (`figdown 0.7`)

- **An `edge` may end on a group** (`block`, `topology`). `edge mgmt -> cp`,
  where `cp` is a group, is one relation with the group as a unit, drawn
  ending on the group's band; it is not one edge per member. A group and its
  own member, a group and itself, and a group with no members are line
  errors. Under an older header the line is an error that names
  `figdown 0.7`.
- **Line weight is a class channel.** `class main "Primary link" weight=thick`
  — `thin`, `normal` or `thick` — sets half, the same or twice the default
  line on every member, and the legend sample shows it. `weight=` on an
  element is a line error naming the class form. A `field`, `cell` or
  `signal` takes no weight.

### Changed — language behaviour, every header

- **A quoted `=` is text:** the compact field `"C=0":1` is the field `C=0`.
- **An option key carries no quotes:** `"fill"=red` is no longer the option
  `fill=`; it is the error `unexpected argument`. Write `fill=red`.

### Changed — layout and drawing

- **A straight line between two pinned nodes runs square across the gap**
  when one node faces the other's border and the square line crosses nothing
  and keeps 14 px from other line ends. Both lines of a pinned pair run
  square and fan out.
- **The two edges of one node pair are not a corridor conflict,** so an
  anti-parallel pair between aligned nodes stays straight instead of going to
  a margin.
- **A `bitfield` continuation box names its field:** `NAME (cont.)`.
- Seven shipped figures change their drawing: `examples/quic`,
  `examples/hash-chaining`, `examples/patterns/erd-a`, `examples/pvlan-flows`,
  `examples/showcase/tcp-state-machine`, `examples/srl-evpn-irb` and
  `examples/statechart/dhcp-client`. One figure is new:
  `examples/active-backup-uplinks` (line weight).

### Changed — diagnostics

- Under a header older than `0.7`, an edge to a group and a `weight=` name
  `figdown 0.7` and the fix; one fault reports one error; "did you mean"
  never suggests a key the header lacks.
- A group named in `rank` or in a `bundle` member is reported as a group, not
  as an unknown id.

### Added — the editor

- From `figdown 0.7` the edge Source and Target lists offer groups that have
  members, and ungroup refuses a group an edge ends on.
- The class inspector has a Weight control.

### Documentation

- Core §0 item 7: **the layout is the author's in the end** — automatic
  layout is the default, not the ceiling; what the author writes in the
  layout zone takes precedence. The known gap (edge routes) is recorded.
- The skill and `read/0.7` explain the engine's automatic tint on crowded,
  unclassed edges (no meaning, no legend entry), and how to check a 32-bit
  header with `--report-pt`.

### Known limit

- An edge to a group that skips a rank can have its arrowhead crossed by
  another long edge. Keep the other end in the next rank (`rank`, `pin`).

### Changed — gates

- Gates: 43, unchanged. Conformance grows by ten cases (`129`, `258`, `259`,
  `265`, `312`–`315`, `480`, experimental `242`); 336 in all.

### Upgrading

**Three changes act on documents that do not raise their header.**

1. **Quoted option keys are not options.** Write the key bare. The 662
   tracked sources were unaffected.
2. **Lines between pinned nodes may run square.** A figure may re-render;
   move a pin to keep the old slant.
3. **Continuation boxes name their field.** Nothing to do.

A `figdown 0.7` header is needed only for group endpoints and `weight=`. The
rest of the endpoint model (edges to tables, rows, cells, fields and edges) is
planned for `figdown 0.8`.

Full details: [`spec/migrations.md`](spec/migrations.md).

## v0.6.0 — 2026-12-02

**Release `v0.6.0`, language version `figdown 0.6`** — the fifth `Y`. The
language gains four spellings, each gated at `figdown 0.6`, and takes nothing
away: every document legal at `v0.5.4` parses to the same model. The release
also ships the GUI editor as a complete layout tool, new build modes, a
stricter error model and a larger gate set. **Four changes act on documents
that do not raise their header**; they are listed first under *Upgrading*.
`read/0.6/` is the live reading contract; `read/0.5/` is frozen at the bytes
`v0.5.4` shipped; `archive/0.6/` freezes this release's conformance suite and
normative text.

### Added — language (`figdown 0.6`)

- **`<<` merges a table cell into the cell on its left.** An empty segment
  (`||`) is a line error under `figdown 0.6` and still merges under `0.5`.
  A literal `<<` cell is written `\<<`.
- **`mark=highlight` marks a table row.** The bare word `highlight` is a line
  error under `figdown 0.6`.
- **`class=` on a timing `signal`.** The class's `stroke=` paints the wave and
  its `fill=` the data boxes.
- **`description=` on `node`, `state`, `process`, `decision` and `terminator`**
  (block, topology, flowchart, statechart): an SVG `<title>`, drawn as no ink.
- `node tools/migrate-figdown.js --write --to-0.6` rewrites a table section to
  the new spellings. It is opt-in; nothing makes a document raise its header.

### Changed — layout and drawing

- **A table column with an explicit width wraps its text** to that width, and
  **a node with an explicit width wraps its label.**
- **A `block` of five or more nodes with no edge, group, rank, pin, external or
  bundle is drawn as a grid** instead of one lane.
- **Overlapping node boxes print a warning** (`warning: Line N: …`; the library
  returns a `warnings` list). The figure is drawn exactly as before.
- Two shipped figures change their drawing: `figures/census-summary` (one more
  line in a cell) and `examples/reference/experimental/flowchart` (two labels
  wrap at 13 px).

### Changed — language behaviour that refuses less

- **A spelling withdrawn at `0.3` parses again under a `figdown 0.2` or older
  header.** The header now determines the language.
- **`sequence`: a `state` is compared only with the previous `state` of the
  same container**, so a real transition back out of a fragment is no longer
  refused as a restatement.
- **One fault, one error:** a failed line no longer declares its id, and two
  checks no longer report a second error for the same fault.

### Added — tools

- **`build-svg.js --check`** reports, without writing, whether committed
  `.svg` files are what this engine would write now (exit 1 on drift).
- **`--model`** prints the parsed semantic model as JSON from a `.fd` or from
  the source embedded in its `.svg`.
- **`--report-pt=<w>x<h>`** reports body text size in points once a figure is
  scaled into a slide box, and fails under 14 pt (`--pt-min`, `--pt-warn`).
- **`--version`** prints the engine version on one line.
- A repeated long diagnostic prints once, then `same as line N`.
- Diagnostics for an unresolved name may end ` — did you mean "x"?` (advisory).
- Three diagnostics now name the fix they used to hide.
- `tools/layout-lint.js` gains an owner-aware F5 axis and an auto axis that
  scores each pinned figure with its pins removed.
- **The MCP server fences every read and write to `FIGDOWN_ROOT`** and bounds
  source size and render time.
- Core §7 specifies `data-node` and `data-group` as stable ids.

### Added — the editor as a layout tool

The editor in `editor/figdown.html` (one file, no network) now covers every
layout expectation a supported `.fd` can state. Each control writes ordinary
source text through one transaction that re-parses the result and refuses an
invalid one. [`EDITOR-LAYOUT.md`](EDITOR-LAYOUT.md) is the how-to.

- **Scene:** numeric position and size; `Unpin` and `Unpin all`; group
  membership, origin, note and description; create, edit and delete `rank`
  lines; flow direction; ungroup (member pins are translated, so nodes stay in
  place); threshold, band and bundle create, edit and delete; connector order,
  id and note; flowchart role.
- **Table:** merge and unmerge (column and row spans); column alignment; row and
  column moves; header tiers.
- **Sequence:** states, fragments, operands and containment; reordering.
- **Timing:** signals, lanes, data names and gaps.
- **Bitfield, regions and charts:** word width, index, compact-item moves,
  region order, chart add and remove, external pin, title note.
- The page uses the full window width and height.
- **Typed in the source by decision:** the header's version and genre and the
  `---` section boundaries; they are not layout.
- `gate:editor-sweep` applies every control to every example, figure and
  conformance source (192 files, about 1,600 applications): layout controls
  must keep the meaning, moving controls must move the drawing, and every
  result must build.

### Fixed — engine

- A chain of about 6,000 nodes no longer overflows the stack.
- Detour routing is several times faster (a hub with 200 leaves: 22 s to 3 s)
  with the same output.
- `dupMk` line numbers count from the top of the file; a Hi-Z lane such as
  `z======z` is a lane, not the retired `z=` key.

### Changed — gates

- Gates: 38 to 43 (`gate:check-mode`, `gate:semantic` with 28 render-side
  meaning oracles, `gate:editor-sweep`, and others).
- Conformance grows with the new cases (`978`–`982` and later).

### Upgrading

**Four changes act on documents that do not raise their header.**

1. **Withdrawn spellings are accepted again under `figdown 0.2` and older
   headers.** Nothing to do.
2. **An explicit table column width, or an explicit node width, wraps its text.**
   A figure may re-render; to keep one line, give the column `auto` or drop the
   `width=`.
3. **A `block` of five or more nodes with nothing placing them is drawn as a
   grid.** Add a `rank` line to keep one lane.
4. **Overlapping node boxes print a warning.** Space the pins, or ignore it.

A `figdown 0.6` header is needed only for the four new spellings. Rendered
`.svg` files that you keep under version control change their version stamp on
every rebuild.

Full details: [`spec/migrations.md`](spec/migrations.md).

## v0.5.4 — 2026-11-10

**Release `v0.5.4`, language version `figdown 0.5`.** **The language did
not move.** No keyword, option key, enum value or genre was added or removed,
every existing conformance golden passes, and `read/0.5/` is reused
byte-for-byte. What ships is a set of refusals for inputs that used to be
accepted and mis-drawn, drawing fixes for labels and groups, the sequence and
timing profiles, editor repairs, two integration limits, and a larger, stricter
gate set. **Four groups of changes act on documents without touching their headers.**
They are listed first under *Upgrading*.

**Every scene SVG changes its bytes:** the unused arrow `<marker>` is no longer
written into `<defs>`. Nothing a figure draws moves for that reason. Every
published artifact also changes its version stamp.

### Changed — layout and drawing

- **Three or more labelled links between two nodes of one rank under
  horizontal flow get their own label slots** instead of sharing the middle.
- **A group push no longer lands one node on another.** A band that covered two
  non-members of one rank pushed the first onto the second; such figures now
  draw without overlap.
- **An edge label past the top or left edge moves the scene.** The canvas used
  to grow right and down only, so the label was clipped; it is now drawn whole.
- **Labels stay inside their box or canvas.** `sequence` boxes are sized by
  their line count (a three-line lifeline head no longer spills out of its
  box), a centred `external` label widens the canvas, and `bar3d` z-ruler ticks
  are computed on the drawn scale.
- **`sequence`:** a long `state` pill no longer paints over the lifelines beside
  it; the right margin no longer counts a self-message label twice;
  `note=` is drawn on the five elements that accept it; a self-message `<->`
  has two heads; every message shaft carries `data-edge`.
- **`timing`:** the vertical edge at a cell boundary is drawn where the level
  changes, and only there.
- **Stacked sections no longer rewrite author text.** A label containing
  `url(#…)` in a multi-section document was changed to `url(#s0_…)`.

### Changed — refusals

Each of the following inputs was accepted and mis-drawn or silently altered.
Each is now a line error.

- A second `cell (<r>,<c>)` line for the same table cell.
- A text with no header line (an empty or comment-only text).
- A quote inside an id, a quoted keyword, or a quote inside an enum position.
- A plain decimal too long to be a finite number, at any numeric position, and a
  chart over a table cell that holds one.
- A bare carriage return. A CRLF source is embedded as LF, so an XML reader can
  recover the source and verify `data-sha256`.
- `[tail]` and `[head]` on a `sequence` message; an empty `bundle` member.

### Fixed — engine and integrations

- A failed `field` or `signal` line no longer adds a false `bitfield has no
  fields` / `timing has no signals` error.
- The group-enclosure refusal names a `rank` fix. The same-version refusal
  advice, three per-genre vocabulary citations and four `sequence` citations
  point to text a reader can open.
- `dist` content hashes agree with `TextEncoder` on lone surrogates.
- `kroki-service` enforces source, output, time and heap limits (core §15.5)
  and reads Kroki's zlib encoding as well as raw deflate.

### Fixed — editor

- One document owns one undo history and one baseline. A save keeps a CRLF
  file's line ending.
- Table row and column edits: a deleted merge head keeps its `cell` mark; a
  `cell` mark is re-addressed wherever it writes its address; row insert is
  rowspan-aware; deleting the head row of a span over rows and columns moves
  the whole head; a column cannot be inserted through such a span, and the
  refusal says to split the merge, insert, then merge again.
- A classic `field` with a quoted width can be renamed and resized. Layout
  lines stay in their section. Option-first declarations are found. The typed
  block insert point is correct.

### Changed — gates

Two gates were added and one tightened: `gate:kroki` and `gate:markdown-it`
run the integration tests, and `gate:stability` now runs `--strict`.

- The locality gate ratchets displacement and canvas growth.
- Wired into existing gates: embed forms in the alt check; a closed conformance
  corpus; repository-relative paths in the comment check; Markdown fences in the
  fence check; legend colours; model equality in the strip check; the
  conformance-actor, accessibility and plugin checks; BCP numbers harvested as
  their RFCs; empty-corpus and link floors; reference links and `href` in the
  isolation check; the landing-page release in the plugin check.
- The capability check probes the Option-keys cells of every genre table.
- Conformance grows from 302 to 310 cases.

### Fixed — documentation and specification

- [`spec/ERRATA.md`](spec/ERRATA.md) gains **E3–E10**: frozen-tree statements
  that were wrong as written, each with the ruling that corrects it. The frozen
  trees are unchanged; the next reading tree carries the corrected wording.
- Stale statements corrected against the engine in `core.md` (§5, §8.1, §10),
  the genre specs, the guides, the tool docs, the gallery and the showcase.
  `tools/README.md` lists the 16 tool scripts it omitted.
- [`spec/syntax-style.md`](spec/syntax-style.md) rule 2.2 says when a list
  element must be quoted. Core cites the style guide by section, not line
  number.

### Upgrading

**Four groups of changes act on documents without a header change.** None is
version-gated. No shipped document is affected by the refusals.

1. **Refusals** (see *Changed — refusals*): drop the second `cell` line, add a
   header, unquote the id or keyword, shorten the number, replace the bare
   carriage return, drop `[tail]`/`[head]`, name the `bundle` member.
2. **A chart over a non-finite number** is refused; fix the cell.
3. **Figures may re-render**: three or more labelled same-rank links under
   horizontal flow; a group push that used to land two nodes on each other; a
   label that used to be clipped; a `sequence` with line-counted boxes, a long
   `state`, a `note=` or a self `<->`; a `timing` cell edge; `bar3d` ticks; a `sequence` whose last column ends in a
   self-message label (narrower canvas); every `sequence` message shaft gains
   `data-edge`. Some figures once refused for a group push now draw.
4. **Every scene SVG loses one `<marker>`** and every stamp changes. If you keep
   rendered `.svg` files under version control, expect a change on every
   rebuilt artifact whose source did not change.

No frozen-surface document needs a mechanical rewrite.
Full details: [`spec/migrations.md`](spec/migrations.md).

## v0.5.3 — 2026-10-31

**Release `v0.5.3`, language version `figdown 0.5`.** A `Z`: **the language did
not move.** No keyword, option key, enum value or genre changed, every
existing conformance golden passes unmodified, and `read/0.5/` is reused
byte-for-byte. What ships is layout room for labelled links, two table inputs
that were silently wrong and are now refused, engine robustness fixes, three
editor repairs and stricter tools. **Three changes act on documents without
touching their headers.** They are listed first under *Upgrading*.

Two published figures change their drawing: `examples/evpn-fabric` and
`examples/statechart/bfd-session`. Every published artifact changes its
version stamp.

### Changed — layout

- **A labelled edge between two nodes in one `rank` gets a gap that holds its
  label.** The gap was the default one, and a long label was written over both
  boxes. This applies in `topology`, `flowchart` and `statechart`.
- **Parallel labelled links get room under vertical flow.** The seam between
  two ranks now holds the labels of every labelled link between one pair of
  nodes. With three or more such links, each label takes its own slot along
  the run instead of competing for the middle. Five links went from 6
  overlapping label pairs to 0. One or two links, links between two nodes of
  the same rank, and horizontal flow keep their placement.
- **The fix trades a little edit locality**
  (`BOUNDED-GROWTH-ACCOMMODATION`). Room that a label asks for leaves with the
  label: removing the labelled leaf-to-leaf edge from
  `examples/evpn-fabric.fd` moves one node back 53.5 px.

### Fixed — engine

- **Words that name JavaScript object members are ordinary words.** An id,
  class name, option value or keyword spelled `constructor`, `toString`,
  `valueOf`, `hasOwnProperty` or `__proto__` could crash the engine, draw a
  `NaN` canvas, or print a native function in a diagnostic. Each now behaves
  like any other word: a legal id renders, and an unknown value or keyword
  gets the ordinary diagnostic.
- **Edge routing is about 13× faster** on large figures. A 100-node
  `topology` tree went from about 8.7 s to 0.65 s, with byte-identical output.
- **Two table inputs that did nothing are refused.** `fill=`, `stroke=` and
  `class=` on the row form `cell <r> highlight` were accepted and dropped. A
  `width` of zero drew a zero-width column. Both are now line errors. See
  *Upgrading*.
- **Diagnostics.** An `x-` option key on a timing `signal` line, read in lane
  mode, gets the RESERVED diagnostic every other directive gives, instead of
  `unexpected argument`.

### Fixed — editor

- Inspector edits re-find the table or bitfield they edited by its id, not
  the section's first one, and compare numbers by value (`gap=8.0`,
  `word=032` and `width auto,70.0` are no longer refused).
- Link mode requires exactly one new connector, so an existing identical
  connector no longer lets a failed link pass.
- Removing an empty container ignores a kept comment that spells `in=<id>`.

### Fixed — tools and integrations

- The migrator rewrites the retired `field` flag `conditional` to
  `present=""`, and writes a quoted genre token in the header bare.
- The MCP server treats reference names such as `constructor` as unknown.
- `build-svg` answers `--help`, refuses unknown options and reports missing
  paths. A dangling symbolic link no longer aborts a directory walk.

### Changed — gates

No gate was added or removed. Several now fail where they used to pass
silently.

- Every gate tool refuses an unknown command-line option instead of
  ignoring it, so a mistyped flag cannot turn a check off.
- The F5 and locality ratchets fail on a baseline that is higher than the
  measured value, so a stale baseline cannot hide a later regression.
- The shape check fails an edge drawn with a non-finite coordinate. The
  accessibility, manifest and schema checks fail a negative control whose
  invalid file is missing. The artifact check under `--strict` fails a
  paired `.svg` stripped of its source metadata.
- The schema check requires both schemas to stay closed. The dist check
  requires `package.json`'s entry points to name the builds and exist. The
  editor check executes pin emission on a synthetic snapshot. The plugin and
  MCP checks pin their manifests, and the plugin check reports an unreadable
  manifest instead of crashing.
- The conformance-actor check reads an emphasised conformance claim, and
  the errata check fails a newer reading tree that copies an erratum forward.
- Six conformance cases (296 → 302) and two property tests pin the engine
  changes above.
- Continuous integration runs on pushes to `dev`, `main` and tags only, with a
  timeout on every job.

### Fixed — documentation and specification

- [`spec/syntax-style.md`](spec/syntax-style.md) rule 2.2 states what the engine accepts unquoted.
- `block`: a single-percent band is stated as shorthand for `0..<pct>%`.
- [`spec/genres/table.md`](spec/genres/table.md) states that any zero width
  is refused and that the row highlight takes no presentation keys.
- `MIGRATE.md` states the migrator's exit codes for a refused rewrite.
- The shipped guides name the installed command-line tool. The skill install
  command creates its parent directory. `CONTRIBUTING` names the retired
  colour keys precisely.
- Counts in core §15.7, experimental E0.1, `conformance/README.md` and
  `tools/README.md` are recounted against the tree.

### Upgrading

**Three changes act on documents without a header change.** None is
version-gated.

1. **`cell <r> highlight` with `fill=`, `stroke=` or `class=`** is now a line
   error. Drop the key, or paint a cell (`cell (r,c) fill=…`). No shipped
   document has one.
2. **A table `width` of zero** (`0`, `0.0`, `0%`, `0px`) is now a line error.
   Give a positive width. No shipped document has one.
3. **Figures with labelled links** may re-render: a same-rank pair joined by
   a labelled edge, or, under vertical flow, a pair with two or more labelled
   links whose labels did not fit. Two shipped figures change.

No frozen-surface document needs a mechanical rewrite. If you keep rendered
`.svg` files under version control, expect a stamp-only change on every
rebuilt artifact whose source did not change, apart from the cases above.
Full details: [`spec/migrations.md`](spec/migrations.md).

## v0.5.2 — 2026-10-21

**Release `v0.5.2`, language version `figdown 0.5`.** A `Z`: **the language did
not move.** No keyword, option key, enum value or genre changed, every
existing conformance golden passes unmodified, and `read/0.5/` is reused byte-for-byte.
What ships is repair work: one layout defect, eight engine fixes, nine editor
fixes, a set of hardened gates, and corrections to the specification's text.
**Three changes act on documents without touching their headers.** They are
listed first under *Upgrading*.

No published figure changes its drawing. Every published artifact changes its
version stamp. Four also embed a source whose comments were corrected.

### Changed

- **Where a release's archived page lives is now ruled**
  (`RELEASE-ARCHIVE-GRANULARITY`). `archive/0.5/figdown.html` is `v0.5.0`'s
  page. A `Z` release adds no page under `archive/`: its immutable page is the
  `editor/figdown.html` its own tag carries, which the release's archival
  deposit also holds. [`spec/core.md` §13.5](spec/core.md) says so. Before,
  §13.5 promised one page per release and practice wrote one per language
  version. To reproduce `v0.5.1`'s exact output, run `v0.5.1`'s tagged page.

### Fixed — engine

- **The group-separation push keeps every node on the canvas and off every
  other node** (`GROUP-SEPARATION-PLACEMENT`). The push could carry a node past
  the figure's edge, where it was clipped away, or land a node on top of
  another. Both rendered with exit 0. Figures with groups may re-render. On
  random group figures this removes every off-canvas drawing, halves the
  refusals and newly refuses none. The residue is disclosed: of 6,000 random
  figures, 2 that `v0.5.1` refused and 1 it drew off the canvas are now
  drawn with one partial node overlap. No published figure changes.
- **An artifact embeds its source exactly.** A source containing `$$`, `$&`,
  `` $` `` or `$'` was expanded as a replacement pattern when written into the
  artifact, so the embedded source did not match its own hash. This is fixed in
  the engine, the library build and both CLI copies.
- **A `node` line refused for its arity no longer claims its id.** The
  corrected line no longer gets a false `duplicate id`, and an edge to the
  refused node reports `unknown endpoint`, as the error-recovery rules say.
- **Diagnostics name the right thing.**
  - A line that holds only options names its first token instead of
    `"undefined"`.
  - In a multi-section file, an error whose message contains a newline, and a
    fragment's `(lines A–B)` range, now give file line numbers rather than
    section-local ones.
  - Complete-cover advice names the node the author did not pin. Before, it
    could tell the author to pin a node again, which is itself an error.
- **Very large inputs no longer overflow the stack.** This covers labels, table
  cells and timing figures of about 130,000 lines. Output for every input that
  rendered before is unchanged.

### Fixed — editor

- Creating a group from several nodes works again. Every multi-node group was
  refused. An `in=` inside a label or `note=` no longer counts as membership.
- A threshold drag commits again. Every drag was refused. An `offset=` inside a
  label or comment is left alone.
- A commented `layout` line counts as the layout marker. Before, pin-writing
  edits added a second one and were refused.
- A document that opens with a comment no longer gains a second header on
  every drag or add.
- Deleting a line keeps its trailing comment, as a line of its own. This
  applies to deleting a title, connector, class, external or node, to
  ungrouping, and to removing an empty container.
- Deleting an endpoint that a `bundle` names by connector id keeps the
  bundle's other members. The delete was refused before.
- Inserts land after a trailing typed region, not inside it.
- Deleting a rowspan head row keeps its text in the span.
- A table-cell edit keeps a leading literal caret pair as text.

### Fixed — tools and integrations

- The MCP server dispatches only its own tool names. A name such as
  `constructor` now gets `-32601`.
- `migrate-figdown --flag-experimental` also flags `statechart` and
  `sequence`.
- `safe-svg-check` rejects processing instructions and DOCTYPE or markup
  declarations, and it decodes XML character references before judging.
- The schema and manifest validators apply keywords beside `$ref`. A manifest
  `date` must be a real calendar day.

### Changed — gates

No gate was added or removed. Several now fail where they used to pass
silently.

- Fence detection now handles:
  - `~~~` fences, longer fences, info strings, and a space before the info
    string;
  - closers matched to their openers;
  - a triple-backtick span at the start of a line, which is not a fence.
- The requirement-keyword and conformance-actor checks catch capitalised,
  emphasised and line-wrapped claims, including inside blockquotes. The
  standards check sees "IEEE Std".
- The comment check reads edge labels, escaped quotes and bare drawn text.
- The capability check works in both directions and refuses a missing genre
  document.
- The skill-coverage check byte-compares the bundled engine and CLI and sees
  stray files that are not `.md`.
- Empty or vacuous inputs now fail:
  - an empty legend corpus;
  - an unfired boundary probe under `--strict`;
  - a broken `.fd`/`.svg` pair under `artifact --strict`;
  - a negative control with no recorded reason;
  - an unreadable file, which is a tool error, not a skip.
- The conformance runner fails on a golden with no `.fd` beside it. A refused
  case may not keep a geometry golden.
- Six conformance cases (290 → 296) pin the engine fixes above. A property
  test pins the large-input fix.
- The accessibility check catches an identity element under a hidden ancestor.
  It recovers an embedded source that contains `</metadata>`. Node and edge
  readers accept any attribute order.
- An artifact round-trip now pins the embedded-source fix at every entry
  point.

A gate is still a check, not a proof. The gates that pass on an empty scope or
an unarmed threshold are the same ones as at `v0.5.1`, and each is documented
where it lives.

### Fixed — documentation and specification

- **Specification, the one normative correction:**
  [`spec/core.md`](spec/core.md) §12.4 rule 7 said `cell` coordinates keep
  their sign and any fraction. The engine refused both at `v0.5.1` and still
  does. The rule now says they are 1-based unsigned integers.
- **Specification, other corrections:** fixes to cross-references, quoted
  diagnostics, counts and table rows; none of them changes a rule. Among them:
  - ids in `sequence` share the section's namespace, not the document's;
  - `state` derives a rounded shape;
  - typed-block openers do not take `class=`;
  - thresholds and bundles take no `fill=`;
  - a threshold or band `in=` may name a region.
- **Errata:** [`spec/ERRATA.md`](spec/ERRATA.md) gains **E2**.
  `read/0.5/experimental/statechart.md` gives `box` as `state`'s default shape
  where the engine derives `rounded`. It also points readers of `read/0.4/` to
  the release where that default changed.
- **Layout guidance:** the pipeline and flowchart sketches in
  [`guide/layout.md`](guide/layout.md) and
  [`guide/expressing.md`](guide/expressing.md) no longer `rank` the main chain.
  Under `flow right` that stacked the chain into one column. They rank the side
  exit instead.
- **Authoring:** in [`guide/authoring.md`](guide/authoring.md), `flow` and
  `rank` are line errors in `sequence` and `pin` moves nothing there.
  `description=` is offered only where it is accepted.
- **Showcase:** every [`guide/showcase.md`](guide/showcase.md) fence quotes its
  `.fd` verbatim again.
- **Counts:** the examples index, `conformance/README.md`, `tools/README.md`,
  the MCP README and the skill's version list are recounted against the tree.
- **README:** the reading route for a handed `.fd` points at `read/0.5/`,
  including its experimental genre files. The two file sizes that row quoted
  are dropped, because they drifted; the comparison stays.

### Upgrading

**Three changes act on documents without a header change.** None is
version-gated.

1. **Experimental `sequence`:** a `lifeline`, or a `message`'s `id=`, that
   reuses the id of an earlier `fragment` or `operand` is now refused. Rename
   one of the two. See *Experimental*.
2. **Figures with groups** may re-render where the push used to clip a node or
   overlap two. No published figure is affected.
3. **Artifacts whose source contains `$$`, `$&`, `` $` `` or `$'`** were written
   with a corrupt embedded source. Rebuild them.

No frozen-surface document needs a rewrite. If you keep rendered `.svg` files
under version control, expect a stamp-only change on every rebuilt artifact
whose source did not change. Anything beyond the changes above is worth
reporting. Full details:
[`spec/migrations.md`](spec/migrations.md).

### Experimental

- **`sequence` id collisions are now refused in both orders.** Ids were always
  meant to be unique per section, but a lifeline or message `id=` declared
  *after* a fragment or operand of the same id was accepted, and `in=` then
  resolved to the lifeline. An experimental change owes no migration
  ([`spec/experimental.md`](spec/experimental.md) §E7). It is disclosed here
  because it makes an accepted document need a rewrite. No shipped document
  had one.
- **An open question ships open** (`FLOWCHART-CONNECTOR-READING`):
  `flowchart` never states what its connector asserts, and the reading
  contract's generic rule says a relationship. No rule moves in this release.

## v0.5.1 — 2026-08-29

**Release `v0.5.1`, language version `figdown 0.5`.** A `Z`: **the language did
not move.** Every `figdown 0.5` document parses to the same model it did under
`v0.5.0`, and no document needs a rewrite. What moved is what the specification
says, what the engine draws in three places, and what this project can
demonstrate — a `Z` is defined by the first of those and not by the size of the
other two, which is itself one of this release's corrections
(`VERSION-PART-SEMANTICS`).

Nineteen published figures change their drawing; forty-one change only the
version stamp they carry. Both sets are named under *Upgrading*.

### Added

**Three normative profiles, and they are normative for someone other than the
language.** [`spec/host-profile.md`](spec/host-profile.md) states what a
Markdown host must do to make a figure work — discovery, verification, multiple
sections, and the failure modes — with a claim-to-anchor table and its
CommonMark behaviour checked first-hand.
[`spec/figdown-manifest.md`](spec/figdown-manifest.md) and its
[schema](spec/figdown-manifest.schema.json) define an optional JSON sidecar
recording where a figure's knowledge came from and how far anyone has checked
it (`PUBLICATION-MANIFEST-PROFILE`).
[`spec/figdown-a11y.md`](spec/figdown-a11y.md) states what a *published* figure
owes a reader who cannot see it (`ACCESSIBILITY-PROFILE`). Each is optional,
none changes the language, and each says in its own first line who it is for.

**A review state that is bound to the bytes it is about.** The manifest's
`review` records one of four claims — authored, transcribed, reviewed,
source-verified — together with the hash of the source it was made about. A
state whose hash no longer matches is reported as **stale and fatal**, because
a review that outlives its subject is a claim still standing after the thing it
described has changed. The field exists because a production corpus built it by
hand first, after measuring an audit that still read *verified* about a figure
that had silently regressed.

**`--with-a11y`, an opt-in render option.** It emits `role="graphics-document"`,
a non-visual `<title>` taken unchanged from the document's own `title`, and a
`<desc>` derived from the model and flagged with the state that produced it
(`ACCESSIBLE-TEXT-EMISSION`). **Default output is unchanged**: a figure built
without the flag is byte-identical to one built by the previous engine, apart
from its version stamp. The derived description covers three genres and
deliberately covers no others — an uncovered genre gets no description rather
than one invented outside a ruling.

**The conformance suite can be run by an implementation this project did not
write** (`CONFORMANCE-HARNESS-CONTRACT`). `conformance/run.js` gained
`--engine-cmd=<command>`: the runner writes each fixture to the command's stdin
and compares its stdout against the same goldens. The command may be in any
language. The contract — input, output, exit codes, error ordering, encoding —
is written in [`conformance/README.md`](conformance/README.md), with a worked
adapter beside it. The in-process path stays the default and its results are
unchanged. `--update` is refused in subprocess mode: an implementation that
could mint a golden could pass by minting one.

**A published JSON Schema for the semantic model**
([`spec/figdown-model.schema.json`](spec/figdown-model.schema.json)), derived
from the projection the conformance goldens already use, and checked against
every golden on every run.

**A migration guide, published for the first time**
([`spec/migrate.md`](spec/migrate.md)) — the upgrade path for a corpus, beside
[`migrations.md`](spec/migrations.md), which is the chronological log. It was
always cited by the specification and had never been publishable.

**Ten more gates** (28 → 38 in the development tree, 36 in this one). They
check: edit locality, the model's shape against its schema, a non-empty `alt`
on every embed, the manifest's five assertions, the accessibility profile's
six, the requirement-keyword forms, the vocabulary carrier against the
registry in both directions, the closed list of conformance classes, the
harness contract's refusal branches, and the currency of the project's own
working figures. **A gate is a check, not a proof**: several of these pass on
an empty scope or an unarmed threshold, which is stated where each one is
documented rather than counted as coverage.

### Changed

**The derived legend draws what a class actually paints**
(`LEGEND-SWATCH-SHAPE`). A class carried only by connectors now draws a **line**
in the legend, in its own stroke and dash; a class carried only by boxes keeps
its rectangle; a class carried by both draws both. Previously every class drew
a rectangle, so a class that paints lines was explained by a shape it never
draws. A declared `fill` always draws an area, since a fill with no area is
invisible; a class that declares no paint still draws no swatch.

**A group's band is crossed, not terminated on** (`GROUP-BOUNDARY-OBSTACLE`).
An edge with one endpoint inside a `group` and one outside now runs to its
endpoint. It previously detoured to the group's rectangle and entered the
member from the side. The cause was the strip that carries the group's **name**:
element labels became routing obstacles in an earlier release, correctly, and
the exemption that change wrote for an element's own edge was never extended to
a group over its own members. The band and its name remain obstacles to an edge
that neither starts nor ends inside the group. The behaviour was previously
unspecified and is now stated in [`spec/core.md` §2.2](spec/core.md).

**Every header tier of a table carries its own cell identity.** `data-cell` is
now emitted for all header rows, not the first alone.

**Requirement keywords are declared, once, and mean what BCP 14 says**
(`NORMATIVE-KEYWORD-DECLARATION`). The specification used MUST, SHOULD and MAY
throughout and had never said it used them in RFC 2119's sense. It says so now,
in one place, using RFC 8174's wording. The audit this creates — every existing
occurrence is now a claim — is named and scheduled in the same section rather
than discovered later.

**The specification says whom its requirements bind**
(`CONFORMANCE-CLASS-LIST`, `CONFORMANCE-CLASS-OBLIGATIONS`). Six classes,
closed: Parser, Renderer, Reading agent, Host, Publisher, and Document as an
artifact class. *Engine* and *Implementation* are labels for a conjunction of
classes rather than classes. Each class's obligations are pointers to sentences
that already existed. The list is derived from the parties the specification
already named, not invented for the occasion, and it says out loud what had
been true and unstated: **the normative fixtures are the Parser class's
conformance suite.**

**The language is closed, and the reserved prefix says so to the author who
meets it** (`LANGUAGE-EXTENSION-POLICY`, `RESERVED-PREFIX-ENFORCEMENT`). A
document writing `x-something` used to get the diagnostic a typo gets. It now
gets one naming the reservation, saying the prefix will not open by waiting,
and giving three routes that are open: record the fact in a publication
manifest, propose the construct through the evidence gate, or fork with your
own header token. Identifiers are untouched — `node x-foo` and `class x-bar`
parse — and the message says so.

**The grammar's layers are written down** (`GRAMMAR-LAYERING-MODEL`): a scope
axis (core, genre, profile) and a stage axis, carried on the vocabulary file
the project already maintained. Four places where the language crosses its own
layering are **declared rather than repaired** — an exception that is written
down is a boundary; an exception that is not is a trap.

**Error recovery is specified.** A line that reports an error performs none of
its state effects, and no other line's parse changes because of it — with the
stage table, the effects that are skipped, the one exception and the cascade
shapes. Investigation found the behaviour had been frozen by the multi-error
goldens all along; what was missing was the rule that predicts them, so no
golden moved.

**What a reader may conclude from a figure has classes**
(`spec/core.md` §12.7): explicit, derived, not asserted, unknown — and the rule
that **a drawn graph cannot assert the totality of its relation**, so what a
figure omits is not a claim that the thing does not exist.

### Fixed

- An edge crossing a `group` boundary is routed to its endpoint. Introduced in a
  `0.4` development release and present in `v0.5.0`; see *Changed* above.
- The legend no longer explains a line with a rectangle; see *Changed* above.
- `spec/core.md` §10 said `type=` was live only on the experimental `chart`
  genre. It has been a mandatory key on `sequence`'s `fragment`, with a
  disjoint value set, since `0.4`. The registry is corrected, and the gap the
  error sat in is filled: the language had a rule for a keyword used twice and
  none for a genre giving a registered option key a second value grammar.
- The vocabulary carrier was missing `id=` — added at `0.5` and never recorded —
  and its own arithmetic had been wrong since `0.1`, attributing a duplicate
  count to the wrong key. Both are corrected and both are now machine-checked
  in both directions.
- The genre status table described the `v0.1` surface and read as though it
  described the current one. It keeps its content and gains its date, and a
  current table sits beside it listing all eight genres with the release that
  added each.
- A registered claim about RFC 2119 quoted a span that does not exist in that
  document — it crossed a line break. Eight further register rows presented
  joined text as verbatim. All are corrected against the fetched sources, and
  the convention the register had only ever followed implicitly is now written
  into it.
- The editor's transaction postconditions asked their question in a grammar
  that does not govern the bytes they check, refusing a legal edit; and the
  table toolbar acted on the first table in a document rather than the selected
  one — as did the postconditions that verified it.
- The conformance runner ignored an unrecognised flag. A mistyped
  `--engine-cmd` therefore ran the reference engine and reported its pass as
  the caller's. Unknown flags are refused.

### Upgrading

**No document needs a rewrite.** No keyword, option key, enum value or genre
changed; `figdown 0.5` accepts exactly what it accepted at `v0.5.0`.

**Rebuilt artifacts will differ.** Of the figures published here, **nineteen
change their drawing** — those with a legend class carried only by connectors,
and those with an edge crossing a `group` boundary — and **forty-one change
only their `data-engine-version` stamp**. If you keep rendered `.svg` files
under version control, expect that split and check it against these two causes;
anything outside them is worth reporting.

**If you consume `data-*`**, table header cells now carry `data-cell` on every
tier rather than the first.

**If you have been reading the specification for a rule about `x-`**, it is now
stated: the prefix is reserved against FigDown's own vocabulary and is not an
extension namespace.

### Experimental

The `sequence` genre remains experimental and gains no construct here. The
accessibility profile's default emission — making the option's output the
default rather than opt-in — is registered for a future language release and is
deliberately not in this one, because changing default output is a language
event and this is not one.

## v0.5.0 — 2026-08-21

**Release `v0.5.0`, language version `figdown 0.5`.** The fourth `Y`: new
language surface is added and nothing is removed. Every `figdown 0.1` through
`0.4` document parses to the same model it always did. Five behaviour
corrections act on documents that never change their header — all five are
listed under *Upgrading* below. This is also the first release whose archive
carries more than an engine page.

**Language — a connector may be named:
[`id=`](spec/core.md) on the four scene connectors, requires `figdown 0.5`.**
`edge`, `flowline`, `transition` and `message` accept a trailing, keyword-only,
optional `id=`, unique within its section and sharing the section's existing id
namespace. The key is a **handle and nothing else**: naming a message asserts
no order, no equivalence and no identity across a branch boundary, so
`sequence`'s total order is still declaration order and its no-restatement rule
is untouched. `figdown 0.5` adds **no genre** — its genre table is a copy of
`0.4`'s, and the language number moves for one option key, which is what a `Y`
is for. A document that writes `id=` under `figdown 0.4` gets a line error
naming the version and the one-step fix.

**Language — the rule behind the version gate is restated, and one sentence is
withdrawn.** `spec/core.md` §13.7.2 said a key that had never been spelled
before "would carry no such risk and would need no gate". Every prior gated
change contradicts it — two connector keywords, two genre tokens and one option
key were all gated, and the only ungated change added no spelling at all. The
sentence is **withdrawn, kept visible in place**, and replaced by the rule the
record actually shows: **the gate engages on adding a spelling to the accepted
surface, never on what the spelling used to mean.**

**Language — three consumers land with the handle.** A `bundle` member may now
be a connector id as well as an endpoint pair, in the same comma list;
[`figdown-diff`](tools/figdown-diff.js) pairs identified edges by id in a pass
ahead of its tuple passes, leaving anonymous edges to the three conservative
passes they already had; and every rendered connector carries `data-edge` —
the authored id where it has one, the source line where it does not.

**Changed — a source character XML forbids is a line error.** An adversarial
probe of every label surface found no escaping hole and one defect that was not
an injection: a raw code point XML forbids passed through the parser, rendered
clean, and produced an `.svg` that no conforming XML reader will open. The
parser now refuses the document, names the code point, and renders nothing —
an artifact that cannot be well-formed is not an artifact. The reasoning, the
threat model and what is deliberately left unspecified are new normative text
at [`spec/core.md` §15](spec/core.md), with a gate
([`tools/safe-svg-check.js`](tools/safe-svg-check.js)) that measures every
shipped artifact against the Safe SVG profile rather than asserting it.

**Changed — a `bundle` member is stated once.** A member repeated in one member
list used to draw a two-member bundle over a single link. It is now a line
error, bound to the resolved link rather than to the spelling, so the two ways
of writing the same member collide too.

**Changed — one paint channel, one class.** `class=` is multi-valued, and where
two carried classes both declared the same channel (`fill`, `stroke` or
`style`) the engine silently drew whichever was written last. That is now a
line error. Classes that **partition** the channels stay exactly as legal as
they have always been; the rule fires only on a channel two classes both claim.

**Changed — a lasso may ring only what it collects.** A `bundle`'s ring is the
drawn extent of its member links, so a node drawn wholly inside it is drawn as
one of them. In two tiers, inheriting the group band's own principle — whoever
chose the position bears the responsibility: where an author coordinate put the
bystander inside, the engine reports on the `bundle` line and writes no
artifact; where no author coordinate is involved, the separation pass moves the
bystander clear before anything is drawn and reports only when there is nowhere
to move it to.

**Changed — a typed block's canvas covers its own title.** The canvas a
`bitfield`, `table`, `timing` or `chart` section returns is now the union of its
data extent and its title's extent. A title wider than the data used to run off
the right edge of the section it names. `pin width=`/`height=` stays refused for
a typed block: the author states the title's text, the engine owns how much room
the drawing gives it.

**Fixed — a pinned state keeps its self-transition.** A self-transition on a
pinned state collapsed to a zero-length line at the state's centre and printed
its trigger label across the state's name, so pinning silently deleted a
construct the language grants. A self-loop now draws the same way whether its
state's coordinate came from a pin or from the layout pass, on the same side
selection as before.

**Changed — a port is drawn as a fitting on the border it belongs to.** The
`topology` genre's interface names sit in the border crossing as a drawn
fitting rather than as free-floating text near the box, so a reader can tell
which side of which device an interface is on without tracing the line.

**Added — the editor becomes an editor.** The GUI edit path is now a single
transaction — one parse, one model edit, one re-render — instead of a sequence
of writes any one of which could leave the document half-changed. On top of it:
a **property inspector** for the selected element; **parametric GUIs** for
`table` and `bitfield`; **multi-select** with align, distribute and duplicate,
all section-aware; and a **source pane** whose highlighting is driven by the
keyword registry rather than by a second hand-kept copy of the grammar. Edge
editing calls the same connector grammar the parser does, so the two can no
longer disagree.

**Added — the archive freezes the suite and the spec, from this release
forward.** `archive/<X.Y>/figdown.html` answers "which engine drew this?"; it
never answered "what was a conforming implementation of `figdown X.Y` required
to do?" or "which words fixed what this document means?", and neither question
could be answered from a live tree, because `conformance/` tracks the
development language and `spec/` is edited continuously. This release freezes
both beside the page — `archive/0.5/conformance/` and `archive/0.5/spec/` — held
byte-for-byte by `archive/MANIFEST.tsv` and its gate. The mechanism is
**forward-only**: `0.1`–`0.4` are released trees, and adding files to a released
archive is rewriting it, so their suite and their spec text are reached through
their release tags, which the stability promise already guarantees. The gap is
real, it is named where a reader will look for it, and it closes by itself as
versions ship.

**Added — the reading contract for `figdown 0.5`,
[`read/0.5/`](read/0.5/reading.md), frozen at this release.**

**Added — [`PROOF.md`](PROOF.md): check this project instead of believing it.**
Every claim this repository makes about itself is listed beside the command that
decides it, and the page is generated from the tree it ships in, so a claim
whose evidence moved cannot quietly keep standing.

**Upgrading.** Raise a document's header to `figdown 0.5` only to use `id=` on a
connector. Five checks act regardless of header, and each names its own fix: a
source character XML forbids is refused (remove the code point the error names);
a `bundle` member repeated in one list is refused (state it once); two carried
classes claiming one paint channel is refused (split the channels, or carry one
class); a `bundle` lasso that would enclose a non-member is refused where an
author coordinate put it there (move the pin clear, or state the membership);
and a typed block's title now widens its own section, which changes no meaning
and may change a figure's width. Full details:
[`spec/migrations.md`](spec/migrations.md).

## v0.4.1 — 2026-08-18

**Release `v0.4.1`, language version `figdown 0.4`.** A patch release: the
language does not move — no `.fd` gains or loses a spelling, every conformance
golden passes unmodified, and `read/0.4/` is reused byte-for-byte. What ships
is a **rendering repair line**, seven batches of layout and legibility work
driven by a figure-by-figure review of the whole corpus, plus two behaviour
corrections that act on documents without touching their headers.

**Changed — the renderer asks better questions before it draws.** Seams
between ranks and groups are sized to the ink that must live in them (labels,
lassos, captions), so construct-dense figures stop piling into a few pixels.
Endpoint labels anchor a fixed distance from their own port instead of a
fraction of the span, so short edges keep their labels at their ends. A note
must be *discriminably* adjacent to its target or it takes a drawn leader, and
notes associated by adjacency alone open with their target's name in bold.
Element labels join the set that edge routing avoids. A bundle's lasso orients
by its members' direction — narrow along the links, long across them — and a
one-link bundle draws its caption without a ring. Long edges pick the free
side of the figure; parallel returns to one target take distinct lanes; three
or more same-meaning returns may merge onto one labelled trunk. The `topology`
genre adopts the port convention: interface names sit inside the device box at
the border crossing. Reciprocal message pairs run antiparallel-adjacent.
Crowded unclassed lines pair with their labels by muted tone — four hues a
just-noticeable difference apart, deriving no legend entry and stating no
meaning. Chart captions lean out of the bars' footprint; band captions clear
their node's label; `state` derives its rounded geometry from the word.

**Changed — two behaviours, neither version-gated.** A `pin` that makes one
node's box cover another **completely** is refused at geometry time when the
covered position was chosen by the engine — a cover both of whose boxes are
pinned is the author's paint-order statement and still draws, and partial
overlap never errors. And `sequence`'s no-restatement rule is now
operand-scoped, which only legalises: two mutually exclusive branches may both
end in the same state, because at most one of them occurs.

**Corpus.** The bundled examples were reviewed figure by figure and repaired
alongside the engine: the RPF check is now a fully automatic flowchart, a new
`block-c` pattern demonstrates a right-to-left response path, and the
reference topology's peer group joined its subject. The layout gate's floor
residue fell from seven flagged labels to one across the whole corpus.

**Upgrading.** Nothing to do. Figures re-render with the improvements on the
next build; no source changes are required or implied. Full details:
[`spec/migrations.md`](spec/migrations.md).

## v0.4.0 — 2026-08-17

**Release `v0.4.0`, language version `figdown 0.4`.** The third `Y`: new
language surface is added and nothing is removed. Every `figdown 0.1`, `0.2`
and `0.3` document parses to the same model it always did. Two behaviour
corrections act on documents that never change their header — both are listed
under *Upgrading* below.

**Added — the `sequence` genre (experimental, requires `figdown 0.4`),
[`spec/genres/experimental/sequence.md`](spec/genres/experimental/sequence.md).**
A ladder: participants are columns, time runs down the page, and **declaration
order is the time order** — a message's place in the source *is* its place in
the exchange, so nothing rides on label-numbering conventions. Five keywords,
every one taken from OMG UML 2.5.1 clause 17 (standing on ISO/IEC 19505-2
clause 14): `lifeline`, `message`, `state`, `fragment`, `operand`. A
`fragment` carries one of UML's twelve interaction operators in a mandatory
`type=`; `in=` states containment at five acceptors with nesting capped at one
level; the order model is deliberately **stronger than the source standard's
partial order**, and the genre document declares that divergence rather than
hiding it. No activation bars, no new option key, and three constructs the
design refused (`gap`, `group`, `lost=`) answer with named errors that say
what to write instead. Worked figures at
[`examples/sequence/`](examples/sequence/index.md) — the RFC 2131 DHCP lease
ladder and a twelve-operator tour.

**Added — the `figdown 0.4` reading contract, [`read/0.4/`](read/0.4/reading.md),
frozen at this release.** Written from `read/0.3/` with one correction the
[errata register](spec/ERRATA.md) has owed since three frozen trees shipped it:
the layout zone is ignored by **namespace membership, never by textual
position** — a `pin` before the `layout` line is ignored on the same terms as
one after it.

**Changed — the group band now means membership, in both directions.** A
`group`'s band contains every member and nothing else. Where auto-layout has
freedom, members are placed contiguously, silently. Where the author's `pin`
forces a non-member inside the band, the engine reports a geometry-time error
naming the pin line and renders nothing — it will not draw a membership the
source does not state. One bundled comparison figure's auto arm now
demonstrates exactly this refusal, and its artifact is removed rather than
left as a picture the engine calls false
([`examples/layout-compare/`](examples/layout-compare/)).

**Changed — the class-channel rule reaches every collection, and half of an
older rule retires.** A class that declares `fill=` and is joined by a member
with no interior (an `edge`, a `message`) is the same line error everywhere it
can occur. A class that declares a **meaning and no paint at all is now legal
on every member** — it draws its meaning in the derived legend with no swatch
— which only legalises: nothing that parsed before fails now, and the old
paint-less error is retired on its own obsoleted premise.

**Added — [`spec/standards-claims.tsv`](spec/standards-claims.tsv) and its
gate.** Every claim this repository makes about an external standard — what
ISO 5807, UML 2.5.1, a YANG RFC or an IEEE schema says, names, or lacks — now
needs a register row carrying its kind and its evidence, and the gate fails a
claim with no row. The register was seeded by an audit that read the source
texts; the corrections it forced are in this tree.

**Added — the cold-reader comprehension baseline crosses its floor.** The
suite ([`tools/comprehension-check.js`](tools/comprehension-check.js)) now
covers eight genres and nine figures; corpus raw comprehension stands at
**71.8%** against the 70% floor, and the new genre measures **85.4% raw /
91.5% adjusted** against the 80% bar it was commissioned under — readers who
have never seen the spec, reading `.fd` source alone.

**Upgrading.** No document changes its meaning by keeping its header. Two
checks act regardless of header: a `pin` that forces a non-member inside a
group band is now an error (move the pin clear, or state the membership with
`in=`), and a class declaring `fill=` joined by an interior-less member is now
an error everywhere (add `stroke=` to the class). Raise a document's header to
`figdown 0.4` only to use the `sequence` genre. Full details:
[`spec/migrations.md`](spec/migrations.md).

## v0.3.2 — 2026-08-15

**Release `v0.3.2`, language version `0.3`.** A patch release: the language does
not move — `figdown` stays `0.3`, no `.fd` source changes, every `figdown 0.1`,
`0.2` and `0.3` conformance golden passes unmodified, and the engine
([`editor/figdown.html`](editor/figdown.html)) is **byte-identical to v0.3.1**,
so every figure renders exactly as it did. **There is no rendering change.** What
ships is the standard's **first normative constraint on human readability**.

**Added — a legibility floor, [`spec/core.md` §14](spec/core.md).** The floor is
a MUST-NOT list of renderer *output* constraints, each decidable from the emitted
SVG alone and never touching the author's meaning. It is deliberately **not a
fourth promise** beside COMPATIBLE / REPRODUCIBLE / AVAILABLE, and a boundary
(§14.4) names what it does not cover: a floor is never a ceiling. Its first and
only rule, **F5 — label-association margin**, forbids an edge label whose
distances to its nearest and second-nearest distinct edges differ by less than
**M = 4 px**, measured from the label box centre — the geometry under which a
reader cannot tell which line a label names. Four filters keep the predicate
honest, so only genuine edge labels are ever charged.

**Added — `gate:layout` measures F5 as an advisory ratchet.**
[`tools/layout-lint.js`](tools/layout-lint.js) computes F5 as a named axis
*outside* the score and prints its count every run against a checked-in
per-figure baseline (currently **9 labels across 6 figures**, every one in a
figure still under layout repair). The gate **fails only on regression** — a
currently-clean figure that gains its first F5 defect, or any figure whose count
exceeds its baseline — so a new ambiguity is caught the moment it lands while the
filed residue is never masked as clean. When the baseline reaches 0, F5 becomes a
hard `--strict` zero and the ratchet retires.

**No `spec/migrations.md` entry, and no new author-facing spelling.** A normative
constraint on renderer output and a gate axis are not a change to the language a
`.fd` author writes, so — on the precedent for spec-only rulings with no engine
source-state change — the public migration log does not move. The internal ruling
ledger records the floor as its current watermark; that ledger is working record
and is not published.

## v0.3.1 — 2026-08-14

**Release `v0.3.1`, language version `0.3`.** A patch release: it is **rendering
and tooling only**. There is no **Language** section, because the language does
not move — `figdown` stays `0.3`, no `.fd` source changes, every `figdown 0.1`,
`0.2` and `0.3` conformance golden passes unmodified, and the frozen reading
contract [`read/0.3`](read/0.3/) is reused byte-for-byte. The same figures are
drawn better, and four new gates check things prose alone could not.

**Fixed — three or more edges into one target are drawn as one merge bus.** A
target reached by three or more edges that carry the same label used to be drawn
as that many separate lines, arrowheads and copies of the label; it is now a
single shared rail into one trunk with one arrowhead and one label. The bus is
adopted **once per figure and all-or-none** — a drawing never mixes a merged
convergence with a fanned one — and there is deliberately no per-edge override.
Alongside it, a **spine-priority straightening pass** holds a deep decision
spine in one column instead of letting it staircase across the page: the
eleven-branch reference fixture goes from **2208 px wide to 854**, with its
waypoint columns still fully reserved.

**Fixed — an edge label is placed to say which line it belongs to.** The rule
that let a label lie free across its own line is removed, and the metric that
judged placement is corrected — it had read multi-line labels as empty and every
label as left-anchored, so it could not see half of what it was scoring. On the
corrected reader, label strikes across the example corpus fall **256 → 180**
(`tcp-state-machine` 12 → 1, `srl-evpn-irb` 6 → 0, `packet-ingress` 4 → 0).
Back-edge **return lanes** land with it, and the two labels of a bidirectional
pair now sit on opposite sides: `bfd-session` goes from **`coincident` 2 to 0**
under a stricter metric.

**Fixed — a pin on a group member lands where written.** A `pin at=(400,80)` on
a member of an unpinned group used to be offset by the group's auto-layout
extent, so it landed at `min_auto_x + 400` rather than at canvas `400` and
drifted under edits it did not name — the one thing a `pin` exists to prevent.
A member of an unpinned group is now placed in canvas pixels exactly like an
ungrouped node; a member of a pinned group is unchanged.

**Added — a Model Context Protocol server, and a namespace gate.** A new
[MCP server](integrations/mcp-server/README.md) (`figdown-mcp`) carries FigDown
to agents that have no checkout, skill or shell; it adds **no fifth engine
copy**, reaching the engine only through `dist/figdown.js`, and `gate:mcp`
exercises it as a real subprocess over stdio. `gate:namespace` joins the gate
list, holding the layout namespace to one membership across the specification
and the engine. Two further checks — that every decision citation resolves to a
real ruling, and that every erratum entry matches the frozen files it corrects —
run in development, where the internal ruling ledger they read lives; that ledger
is working record and is not published, so those two checks are not among the
gates in this tree. (A shared recursive corpus walk, `tools/lib/corpus.js`, now
backs every corpus gate, replacing the hand-copied non-recursive directory lists
that had drifted between them.)

**Fixed — a frozen reading contract found wrong is corrected by *erratum*, not
by editing frozen bytes.** [`spec/ERRATA.md`](spec/ERRATA.md) is a new register,
and its first entry **E1** records that the layout namespace is ignorable by
**membership, not textual position**: the frozen reading contract says "ignore
everything from the `layout` keyword down", but a `pin` may appear *before* that
opener — 54% of the `pin` lines in the corpus do — so position is the wrong
test. The register ships with the release; the check that proves each entry
against the bytes it corrects runs in development, where the ruling ledger it
reads lives.

**The honest limit, stated plainly.** Because `read/` is indexed by **language**
version, E1 **cannot reach the frozen `read/0.3/` tree in any `0.3.z` release** —
a patch release implements `figdown 0.3` and reuses `read/0.3/` unchanged, so
those bytes stay wrong-by-bytes and correct-by-erratum. E1's corrected wording
lands in a `read/` tree only when `figdown 0.4` writes `read/0.4/`. Until then it
reaches reading-contract consumers **only** through `spec/ERRATA.md` and, for an
agent, the inline correction carried in
[`skill/figdown/SKILL.md`](skill/figdown/SKILL.md). That gap is real, and this is
exactly the kind of limit worth naming rather than papering over.

## v0.3.0 — 2026-08-13

**Language version: `0.3`.** The second minor release. It **adds** one option
key and one resolver widening, and takes nothing away from the frozen surface:
every frozen construct behaves exactly as it did at v0.2.0, and every
`figdown 0.1` and `figdown 0.2` conformance golden passes unmodified. It does
**withdraw experimental vocabulary**, which the compatibility promise has never
covered — if you write `plane`, or a scene keyword in a genre other than the
one that still declares it, read the **Experimental** sections below before
upgrading. Everything else needs no rewriting.

**Language — `note=`, the drawn annotation.** A figure often needs a short
aside that the reader must *see*: a caveat, a unit, a "counted here". Until now
the language had no way to say it, and authors reached for a detached node, a
`shape=cloud`, or a `class` invented to mean "this box is a remark". Those are
workarounds with a cost: a detached node **is a participant** in the model, so
the figure asserts something that is not true of the subject.

    figdown 0.3 block
    title "Ingress" note="counters are per port"
    node q "Queue" note="drops counted here"
    node a "A"
    edge a -> q note="backpressure"

`note=` is an **attribute**, written on the annotated element's own line. There
is no id to resolve, no target key and no ambiguity about which of three
identically labelled elements is meant. It is accepted on ten directives:
`node` and its flowchart role siblings `process`, `decision` and `terminator`;
`state`; `group`; the three connector spellings `edge`, `flowline` and
`transition`; and `title` — the first option key `title` has ever taken, and
the way to write a remark about the figure as a whole, which draws at the
bottom of the canvas with no leader line. A connector is the case that decides
the shape: an edge has no id, so an attribute is the only form that could reach
it at all.

**`note=` and `description=` are both live, and neither is a fallback for the
other.** They divide by **audience**:

| key | audience | draws | accepted on |
|---|---|---|---|
| `description=` | the machine — an SVG `<title>` tooltip | no | `field`, unchanged |
| `note=` | the human reader | **yes** | the ten directives above |

Writing both on one element is legal and means what it says: a long
machine-facing description beside a short drawn aside. The machine-only channel
is deliberate. It is what lets a bitfield carry a register's full vendor
description, a provenance note or a conformance caveat without spending ink a
human reader did not ask for, and merging the two keys would force every
machine-facing fact into the picture.

**`note=` requires `figdown 0.3`, and the reason is specific to this key** —
"a new key needs a gate" is not a reason, because it would gate every key the
language ever adds. `note=` **has a prior meaning on the record**: it was the
retired spelling of `description=`, and its retirement message actively told
authors to write `description=` for a tooltip that is never drawn. An engine
accepting `note=` under a `figdown 0.2` header would take that author at the
word the language taught them and **repaint their tooltip as ink on the page**
— a figure that looks right and means something else. So under `figdown 0.1`
and `figdown 0.2` the key is an error that names the version and the one-step
fix. A key that had never been spelled before would carry no such risk and
would need no gate; the second change in this release is exactly that case.

**Where `note=` is *not* accepted, and what would change that.** `field` keeps
`description=` and gains nothing, because there are zero measured cases of a
per-field aside that must be drawn — granting one directive both keys with no
evidence spends the distinction before anyone needs it. `cell` is syntactically
possible with zero measured cases and the `table` genre owns its own surface.
`external`, `threshold`, `band`, `bundle` and `class` have zero measured cases
on any of them. Each of those reopens on a count of real figures, not on the
observation that it would be convenient.

**There is no standalone `note` keyword, and the measurement is why.** Across
two corpora — 70 annotation instances in 23 figures of one, 75 in 25 of the
other — the two populations disagree about almost everything and agree on the
only number that decides anything: annotations spanning **two or more**
elements are between **6.7% and 10%** of the demand. Three quarters are about
exactly one element, which an attribute covers exactly, and a seventh are about
the whole figure, which `title note=` covers. For the residual tenth, authors
had already invented a footnote marker (`*`, `**`) in the annotated labels keyed
to a note carrying the same marker; its only loss is that the correspondence is
not machine-readable. That reopens if a corpus shows spanning demand exceeding
single-element demand, or a measured need to make many-to-one attribution
machine-readable.

**Language — `in=` on `threshold` and `band` now reaches a region, and this
change is *not* gated.** A marker laid across a `bitfield`, `table` or `timing`
block used to be unwritable: the target resolver's accepted set was hard-coded
to nodes and groups, so

    threshold "Max" in=q offset=50%

over a `table q` answered `unknown target "q" for threshold` — the same message
a nonexistent id gets — while the id was mandatory and another directive
already consumed it. The document was well-formed and named a real element of
itself, and the engine said the element did not exist. Region ids now resolve.

No spelling is added: no keyword, no option key, no enum value, no character,
and the option-key registry is byte-unchanged. The only documents affected are
ones that **did not parse at all**, so nothing valid changes meaning and
nothing valid becomes invalid. A version gate exists to stop a meaning drifting
under a declared header; `in=q` naming the document's own region has exactly one
possible meaning and the alternative it replaces was an error message rather
than a different figure, so there is nothing to drift from and gating would only
withhold a fix from documents that are broken today. This is not a third sense
of `in=` — it is the same relation with a larger set of ids behind it.

That two changes ship together, one gated and one not, is the point: **a
feature release may hold changes that need a version gate and changes that do
not, and the discriminator is not how new they are.**

**Experimental — each scene genre now declares its own vocabulary, and there is
no shared scene namespace.** Six keywords used to be accepted by all four scene
genres, and the specification described them as a shared category. That was an
**intersection recorded as a rule**: each genre happened to define the same six.
The description was already false in its own terms, because since v0.2.0 the
scene genres do not share the connector — `flowchart` spells it `flowline` and
`statechart` spells it `transition`.

The category is dissolved. Only the core keywords (`figdown`, `title`, `layout`)
are cross-genre, and that is a guarantee about **meaning being fixed**, never a
statement that a word is available everywhere. Each genre documents its own
complete vocabulary in its own document, even where the wording is identical —
which is also the only place a difference can be stated. `topology` can now
define `bundle` by what it refers to (a LAG, an ECMP set, an EVPN Ethernet
Segment) where `block` has no referent to name; `flowchart` can cite ISO 5807
§9.4.2 for `external` and warn that FigDown's spelling is not ISO's, which
`block`'s declaration has no reason to carry.

**16 of the 24 genre-and-keyword pairs are withdrawn.** Each was weighed on two
independent grounds — no evidence of need in that genre, and the word already
being taken there by a more established meaning — and most fail both. What
remains:

| genre | subject vocabulary it declares |
|---|---|
| `block` | `group`, `external`, `threshold`, `band` |
| `topology` | `group`, `external`, `bundle` |
| `flowchart` | `external` |
| `statechart` | none — and the empty declaration is the declaration |

Nothing is renamed. `threshold` and `band` keep their spellings in `block`
because a future scalar-marker genre should be free to name them once, with a
scale, and renaming now would hand it a retired word. `topology` keeps `group`
and `external` because every networking synonym is *more* taken — `zone`,
`cluster`, `domain`, `area`, `site` — and both collisions are contradicted by
the picture: a multicast group is never drawn as a box round its members, and
an `external` is never drawn at all.

**The error you get is not a spellcheck.** A withdrawn word is known, not
unknown, so the message says it was withdrawn from *this* genre, gives the
ground for that cell, and names the genre that still declares it.

**Experimental — `plane`, `plane=` and `z-index=` are removed from the
language**, from every genre rather than from four, and removed rather than
renamed: there is no replacement spelling. `plane` declared a **drawing layer**
— a paint order. In `topology`, the genre network engineers actually author in,
a plane is the **control / data / management partition** of a device, so the one
figure in the corpus that used the keyword declared a `plane` it named *overlay*
— and *overlay* is itself a networking word, so the line read as a
network-architectural assertion while being a z-order. It had two
authored uses in the whole corpus, and stripping it out of the figure that
declared it produces the same drawn markup down to one edge index: the overlay's
entire appearance came from the `class=` the figure had already declared.

**What to write instead.** If a set of elements is a logical layer of the
subject, that is a `class` whose label says so — which is what both authored
uses were already doing alongside the keyword. If elements merely need to paint
on top, write them later: paint order is document order, and the implicit base
layer every element is on is unchanged. `z-index=` goes because it was legal on
`plane` and on nothing else; `plane=` goes because with no way to declare a
plane it would have had exactly one legal value, the default. `external` is left
taking no option key at all.

**Three older messages were repaired at the same time.** `layer`, `layer=` and
`z=` were each retired years of increments ago by renaming them to `plane`,
`plane=` and `z-index=` — spellings that no longer exist. A message naming a
destination that is not there is worse than no message, because it sends the
author one hop further from a working document. All three now state the whole
chain and end in the withdrawal.

**Experimental — `in=` is no longer accepted in `flowchart` or `statechart`.**
It states membership, and its only value domain was the id of a containing
`group`, which neither genre declares any more. Every value it could take was a
dead end: `in=g` answered `unknown group "g"` and no spelling of `g` succeeded.
An error that names the reason beats a dangling reference no author can satisfy.
Write `class=` instead — it earns a legend entry and applies to every member at
once. `in=` is untouched under `block` and `topology`.

For `statechart` this is not merely tidying, and the reason is worth stating
because it is not the obvious one. If state nesting ever arrives it will arrive
as **a state inside a state**, through this exact key, because `in=` is already
the language's membership spelling. A key left live with a *group*-id domain
would not merely fail — it would **teach the wrong model using the exact
spelling reserved for the right one**, which is worse than an error and worse
than silence. It is expected back with a state-id domain if composite states are
ever measured as needed; both genres are experimental, so that will cost
documents nothing then, exactly as this costs them nothing now.

**Fixed — a message claimed ISO's spelling for a word ISO does not use.** The
error that fires when a `figdown 0.2 flowchart` document writes `edge` said the
connecting line is a *flowline*, "the term ISO 5807 uses for it". That clause is
false. ISO 5807:1985 §9.3.1 names the symbol **`Line`** — and §9.3.1 is on p. 7,
inside the part of the standard this project has always been able to read, so
this was not a bet on an unread clause that went the wrong way. It was a claim
that could have been checked at any time and was not.

**The keyword does not move.** `flowline` was chosen because it is what the
flowchart domain commonly writes — draw.io, Visio and the teaching texts all say
it — and that decision stands, as does the `figdown 0.2` gate and every other
diagnostic. One sentence changes: the message now says `flowline` is the term
the flowchart domain commonly uses for the symbol ISO 5807 §9.3.1 names "Line".
The failure was escalating *the domain says X* into *the standard spells it X* —
two different claims settled by two different kinds of evidence, and a message
that borrows the standard's authority for a claim the standard does not make is
worse than one that claims less, because a reader cannot tell which of the two
it means. Prefer a weaker verifiable claim to a stronger false one. The
repository's own vocabulary-source record had it right all along; only the
user-facing message overstated, and the two now agree.

No `.fd` file changes for this, no keyword moves, and the archived v0.1.0 page
is untouched: it carries an older engine that never had this message.

**Also.** `read/0.3/` is the reading contract for the new language version and
is the live one from this release on; `read/0.1/` and `read/0.2/` stay exactly
as their releases published them.

## v0.2.0 — 2026-08-12

**Language version: `0.2`.** The first minor release, and the first time the
language number has moved. It **adds** and removes nothing: every document
that declares `figdown 0.1` parses to exactly the same model under this
release as under v0.1.8, and every `figdown 0.1` conformance golden passes
unmodified. Nothing needs rewriting.

**Language — the `statechart` genre, EXPERIMENTAL.** A figure whose nodes are
*states* — modes a machine is in — and whose edges are *transitions* can now
say so on line 1:

    figdown 0.2 statechart

The genre uses the same `group`, `class`, `flow` and `rank` every scene figure
uses, with the same meanings and the same default left-to-right flow. What it
adds is a **reading**: under `statechart`, a node is a state rather than a
step, a connector is a transition on an event, its label is that transition's
trigger and guard as free text, and a self-loop means the event happens and
the machine stays where it is. Under `flowchart` that same self-loop means
something else entirely — "not ready, check again" — and that difference is
the reason the genre exists.

**Each scene genre now uses its own domain's words for the two things every
figure is made of.** A figure is nodes and the lines between them, and the
word for each depends on what kind of figure it is:

| genre | the thing | the line |
|---|---|---|
| `block`, `topology` | `node` | `edge` |
| `flowchart` (at `figdown 0.2`) | `node` | `flowline` |
| `statechart` | `state` | `transition` |

`block` and `topology` are unchanged at every version. In the other two, the
word being replaced is an error that tells you which word to write and why —
you cannot get this wrong silently. Everything else is identical: the same
operators, the same labels, the same options, the same meaning. ISO 5807 calls
a flowchart's connecting line a *flowline*; UML calls a state machine's arc a
*transition*. Those are the words the people who read these figures already
use. The mechanical rewrite and its diagnostics are in
[`spec/migrations.md`](spec/migrations.md).

**The flowchart rename is gated by the language version, and the promise this
release makes was deliberately kept rather than quietly broken.** An earlier
step in this cycle applied the rename to *the language* instead of to a version
of it, which stopped documents that were legal at v0.1.8 from parsing. That was
a compatibility break in a `Y` release, and it is corrected here:

| declares | `edge` | `flowline` |
|---|---|---|
| `figdown 0.1 flowchart` | **legal** | version error, naming the fix |
| `figdown 0.2 flowchart` | wrong-word error | **legal** |

`statechart` needs no gate: the genre itself requires `figdown 0.2`, so its
vocabulary is unreachable from `0.1`. Writing `flowline` in a `figdown 0.1`
document reports that it requires `figdown 0.2`, that `figdown 0.1 flowchart`
spells this `edge`, and that the fix is to raise the header or write `edge` —
a one-step repair, named in the message.

Why not accept both spellings under one version? Because two forms of one
construct are justified only when each accepts input the other cannot express.
`edge` and `flowline` accept exactly the same input, so under a single version
one of them is a spelling variant and must be retired — and a retired spelling
becomes a line error that names its migration entry, so neither silent
acceptance nor silent rejection is available. Two spellings across *different
versions* is not a variant at all; it is ordinary language evolution, and each
version accepts exactly one.

**`edge` under `figdown 0.1 flowchart` goes away at v1.0, and not before.**
Only a major version may remove, so the dual support ends by version rather
than by mood: no `0.x` release may drop it, and when it goes it goes as a
scheduled act with its own migration entry and a named diagnostic. Write
nothing new against it — a new flowchart figure should declare `figdown 0.2`
and spell the connector `flowline`. Thirteen documents in this repository were
raised to `figdown 0.2` accordingly, plus eleven documentation fences.

**`node` stays in `flowchart`, and that is not an inconsistency.** A statechart
has exactly one kind of node, so `state` gives up nothing. A flowchart has
many, so it keeps a word for the stage whose kind is not stated. Two domains,
two different facts, the same rule.

**But what that word means has been corrected, and the old reason is
withdrawn.** Since `process`, `decision` and `terminator` were adopted, a bare
`node` in a flowchart was justified as the spelling for a symbol FigDown has
no word for. That was wrong, and it was wrong in a way this project refuses
everywhere else. ISO 5807 is a complete symbol set — this repository's own
record enumerates sixteen of its names, twelve stage symbols and four line
symbols, not the "around ten" previously claimed — so "none of the three" is
not a fact about your figure. It is a **coverage gap in FigDown**, and
recording it as a bare `node` disguised a gap as an authorial judgement.

A bare `node` under `flowchart` now has exactly one meaning: **the source does
not state the role.** That is permanent, it is the transcriber's honest case,
and it is the same rule as `*` for an unstated length — ISO is a drawing
standard with no "unspecified", but FigDown separates role from geometry and
so is able to say "I was not told, and I must not invent one."

**In a flowchart, prefer a role**, and write `node` only when the source
genuinely does not say. When you write `node` because FigDown has no word for
the symbol you are transcribing, do three things: write `node`; name the ISO
symbol in a `#` comment on the same line, which is never parsed and never a
second channel of meaning —

    node cfg "Read config file"   # ISO 5807 Data (input/output) — no FigDown role

— and report the gap, so it is counted rather than absorbed. Of the eighteen
flowchart documents in this repository, not one such comment existed before
this release.

**No new role was added, and the bar for adding one is stated rather than
felt.** The two live candidates are ISO's *Stored data* and a comment or
annotation symbol; each names the measurement that would settle it. Every
other symbol was measured and argues against itself — twenty-three
preparation-shaped stages are all drawn as plain steps, and across 3266 nodes
and 2684 edges there is not one fork, join or merge.

**What this costs, said plainly.** Reclassifying a flowchart as a statechart
used to be a one-line edit. It now rewrites every connector line. That was a
deliberate trade: the one-line convenience was bought by having two genres
spell two different things with one word. `tools/migrate-figdown.js` does the
rewrite for you, scoped by each document's declared genre, so your `block` and
`topology` figures are left untouched.

**One error message changed wording.** A second `flow` line used to report
`duplicate flow line`, which now reads like "a duplicate flowline" — a thing
that is not an error at all. It reports `duplicate flow directive` instead.

**Why the header and not the drawing.** The obvious alternative is to
recognise a state machine by its shape, and it was tried and measured. Every
state machine in this project's corpus contains a cycle — and so do half the
figures that are not state machines; in a larger production corpus only about
one in four cyclic flowcharts is a state machine. Self-loops appear in one
figure out of five. Worse, the figure the shape test most reliably
misclassifies is a retry loop, which is exactly the figure a state-machine
reading would get wrong. The title does not help either: "State Machine" in a
title is routinely a polling flowchart. Only the author can say which kind of
figure this is, and line 1 is where they say it.

**Deliberately not included.** There is no vocabulary for an initial state, a
final state or a state hierarchy, and no reader may infer one from a figure's
shape. There is no change to how anything is laid out or drawn: the five
figures in this repository that became statecharts render identically to
before. This release makes the distinction *expressible*, and stops there.

**No `start` keyword, and the usual argument for one rests on a false
premise.** It is often said that `terminator` names the *end* and so leaves
the start unspelled. ISO 5807 says otherwise: its Terminator is an exit to or
an entry from the outside of the procedure — a start, an end, or a halt — one
symbol for both ends, told apart by its label text. So there is no word to
borrow, and this project does not coin one. A reader without the word answers
"unstated", which is safe rather than wrong. What would reopen it is measured
evidence that readers name the *wrong* terminator as the start; that it would
be convenient, or that other tools have one, would not.

**Two states with the same label are two states, and the language cannot yet
say otherwise.** FigDown has no way to assert that two elements are the same
entity — `class` asserts a shared category, not an identity — and that gap
had been filed separately in three places that did not name each other. They
now cross-reference, and the `statechart` genre gains a reading rule for it:
a reader must report two states, may note that the labels match and that a
comment or class meaning claims they are one, must attribute that claim to the
prose rather than to the model, and must neither merge them nor read distinct
ids as states known to be *different*. The showcase TCP figure is the live
instance — it declares twelve `state` lines for TCP's eleven states because
the RFC's own figure draws CLOSED twice. Merging them was tried and rejected
on readability evidence, so that figure is recorded as evidence the primitive
is missing, not as a workaround that makes it unnecessary. The question stays
open; this release only stops it being answered by accident.

**Marked experimental, and here is the honest reason.** Three documents out
of ninety-one in the production corpus are state machines. That is a thin
basis for a genre, and this is the first one this project has added ahead of
its evidence. Experimental status is what makes that reversible: withdrawing
it would cost a document its two renamed words and its header line, which
`tools/migrate-figdown.js` can undo as mechanically as it applied them, and
nothing else in the language would have to change. If a re-measurement shows
those figures were not representative, withdrawal is the right answer.

**Reading `figdown 0.1` documents.** They are unaffected and should stay as
they are. Declare `figdown 0.2` only in a document that needs `statechart` —
a lower declaration is read by more engines. In a file with several sections,
each section declares its own version, so a `statechart` section can sit
beside a `figdown 0.1 table` section in the same file.

**An engine that only knows `figdown 0.1`** — including the archived v0.1.0
page — will reject a `figdown 0.2` document by name rather than guess at it.

**A multi-genre file was always legal, and three normative sentences said it
was not.** `spec/core.md`'s genre-namespace guarantees G1, G3 and G7 said
"document" where the language means "section". Read literally, G1 gave a file
one keyword namespace and so prohibited something the engine has always
accepted: a `figdown 0.1 block` section followed by a `figdown 0.1 flowchart`
section builds clean and reports one artifact. All three now read per section.
G3 additionally names the two mechanisms apart — **composition** is the nested
genre case, a second `figdown` header is the **section** case, and one file may
use both. G7 states that the layout zone is per section, so a `pin` naming an
id declared in another section answers `pin of unknown id "<id>"`.

Nothing to rewrite: the correction removes a prohibition and adds none. It is
recorded rather than fixed silently because a normative sentence that forbids
supported behaviour is the same class of defect as a wrong diagnostic — an
author who believes it writes two files where one would do, and an implementer
who reads it may enforce it. `.fd` → `.svg` stays one-to-one whatever the file
holds.

**Added — `title` now migrates mechanically.** `title` has required a quoted
string for many increments, so a figure transcribed before that does not build
at all, and until now the entry that retired the bare form left the repair to
the author. `tools/migrate-figdown.js` does it: it takes the line's text after
`title` as the engine saw it — comments are scanned first, so a trailing
`# note` stays a comment and is never pulled inside the quotes — and wraps
that in `"`. Unlike a bare block label there is nothing to arbitrate, because
`title` takes one positional string and no option keys, so the whole remainder
of the line is the title.

    title TCP Header        →  title "TCP Header"
    title A # note          →  title "A" # note

**It refuses rather than guesses** when the bare argument contains a `"` or a
`\`. Quoting either blind changes the rendered text — an inner quote has to be
escaped or dropped, and a backslash starts an escape — so the tool reports the
line and names the entry to read, and leaves the file alone.

**Fixed — two checks were reporting success for work they had not done.**

**The engine's version constant is correct again.** The engine stamps its
version into every artifact it builds, and that attribute is the only
machine-readable handle a reader has on which engine reproduces a figure. The
constant had been left three source states behind — one of which changed
parsing outright — so all 56 shipped artifacts named an engine that would not
necessarily have produced them, and nothing failed: every existing check
compared the engine copies against each other, and none against the tree. A new
check now holds it to the newest migration entry and requires all four engine
copies to agree. **It runs in the development repository and is not among the
gates here**: the constant is rewritten to the release number when this tree is
built, so the rule it enforces — the constant equals the newest entry the log
reached — is true only where the engine is edited.

`gate:layout` now recurses and always states its coverage. It searched a
hard-coded list of directories, so `examples/statechart/`, `examples/showcase/`,
`examples/reference/` and `examples/layout-compare/` were never opened by it at
all — it scored 22 figures out of the 56 that exist and reported no skips,
because it had never counted the 34 it could not see. Fifteen more of the 22 it
did open were dropped silently, so a figure the tool could not read produced
output identical to a figure with no defects. It now walks recursively from the
project root, names the roots it searched and the roots it deliberately does not
judge, prints considered/scored/skipped with a reason breakdown whether or not
any count is zero, refuses a non-`.fd` path by name instead of parsing markup as
FigDown, and runs strict.

**Also.** `read/0.2/` is the reading contract for the new language version
and is now the live one; `read/0.1/` stays exactly as v0.1.0 published it.

**Nothing moved on the canvas.** Every figure this release rewrote renders
byte-for-byte as it did before — the words changed, the drawings did not.

## v0.1.8 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

FigDown documents are UTF-8, and the conformance suite carries Chinese
precisely to prove non-ASCII is supported — but the engine sized every text
box by counting characters and multiplying by one constant. That constant is
a Latin average: about 0.554 em per character. A Chinese character advances a
full em. So a Chinese label was given a box a little over half the width it
needs, and the engine drew the text outside the box it had just sized for it.
`node a "封包進入交換器的轉發流程"` asked for a 114 px box and needed 184,
overhanging roughly 35 px past each wall. The suite's own UTF-8 case was
drawing its label outside its box, through every release since the first.

Text is now measured with a script-aware advance. The width classes come from
Unicode East Asian Width — a fixed character property, so the measurement is a
lookup by codepoint range: no font-metrics library, no measurement at draw
time, and the same answer on every machine. The weights are measured rather
than chosen, by rendering probe strings in the font stack the engine actually
names and reading back the advance: an ideograph, kana, bopomofo, a fullwidth
letter and the ideographic space all come to exactly one em; emoji to 1.245
em; combining marks and zero-width formatting characters to zero. Characters
whose width is *ambiguous* under that standard — the section sign, the em
dash, arrows, the check mark — stay narrow, which is the conventional reading
outside an East Asian context.

The same measurement is now used everywhere text is sized: node labels and
their shrink-to-fit, edge labels, table cells, bitfield field captions,
timing signal names, legend rows and the title. A fix in one place would have
left the defect alive where it is less visible.

Every character below U+0300 weighs exactly one, so an all-ASCII string
measures exactly as it did before. No figure in this repository changes its
drawing; all 55 artifacts are regenerated and differ only in the engine
version they record.

This makes the measurement true. It does not wrap lines — a long label is
still one line, now in a box the right size for it.

## v0.1.7 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

Two drawing conventions the auto-layout was violating are corrected; the
engine owns drawing conventions, so no document changes and no keyword
appears.

A self-transition — an edge from a state to itself — was routed through the
same side channel as long return edges, so it could lap the entire figure:
the turnstile example drew LOCKED's `push` loop around both states, asserting
a path the machine does not take. It is now what every drawing tool draws: a
small loop on one side of its own state, label beside it, on the first side
(right, left, bottom, top) where it overlaps nothing.

An edge that crosses several ranks used to pick up a bend at every rank — a
drift clamp allows only a few pixels of sideways travel per rank, so a run
that wanted to move 35 px sideways drew a nine-segment staircase. An interior
bend now survives only if removing it would make the edge pierce a node, or a
group box the edge neither starts nor ends inside. A line through a group
interior would assert a membership the figure does not declare, which is why
the group clause is part of the rule and not an optimisation.

Six figures redraw (the turnstile statechart, three flowcharts, the packet
ingress pipeline, and the auto-layout fabric comparison), with fewer bends
and no new line through anything; the remaining artifacts change only in the
engine version they record. Routing changes of this kind are placed upstream
of the engine's label and arrowhead machinery, which places both from final
geometry — the reason labels and arrows follow their edges through this
change.

## v0.1.6 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

Table cells and bitfield fields were each drawn as their own stroked box, so
every interior boundary was painted twice and whichever paint came second won.
That made a boundary's appearance an accident of document order, and it cost
more than tidiness: a conditional field's dashed boundary was overwritten solid
by an ordinary neighbour, and the dash is the only thing that says a field is
conditionally present. A figure was quietly disagreeing with its own source.

The grid is now emitted edge by edge, once per edge, and each edge is decided
by the cells on both sides of it. An edge is dashed if either neighbour is
conditional. A cell's own colour is drawn as a solid ring inside that cell
instead of on the boundary, so two adjacent marked cells both keep their
colour, and a field carrying both a colour and a condition shows a dashed
boundary and a separate coloured ring rather than a coloured dash. Ring ends
pull in only where the cell that owns them actually stops, so a mark spanning
several cells draws as one unbroken ring and never protrudes past its own cell.

Giving each side half the boundary was tried first and measured at the size
figures are read at, not zoomed: at 1× two half-width strokes land on
quarter-pixel offsets and average into one muddy pixel, losing one of the two
colours outright. The inset rings land on whole pixels and every colour
survives.

One ambiguity is left rather than claimed solved: a dashed edge between a
conditional field and a plain one reads locally as if both were conditional.
The previous drawing had the same ambiguity whenever the dash happened to win.
Every figure containing a table or a bitfield redraws — 27 of them — and the
remaining artifacts change only in the engine version they record.

Separately, the QUIC example was drawing a false offset map and is corrected.
A QUIC long header is not word-aligned: Version begins at bit offset 8. The
figure ended the drawing row after the first byte, which left 24 bits blank and
pushed every offset below it 24 bits too high — a reader computed DCID Length
at byte 8 when it is at byte 5. The row break is removed. Blank space is not a
placeholder: the same figure fabricates six widths and declares that it does,
in the model, where a reader can discount it, whereas empty cells inside a
header row declare nothing and are simply believed. Five fields now wrap with a
continuation mark, which is what a format that is not word-aligned looks like
on a fixed word grid.

## v0.1.5 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

The skill shipped as a directory to copy. That still works and stays
supported, but it could not be installed through the plugin mechanism and
could not be submitted anywhere. Two manifests fix both without a second copy
of anything: the plugin manifest's skills path resolves to the directory
already documented, and the marketplace entry's source is this repository
root. Nothing is duplicated, so nothing has to be kept in sync.
`/plugin marketplace add FigDown/figdown` works from this release.

A gate now guards the joins rather than the bytes, since a wrapper cannot
drift in content: one release number across three files, a skills path
resolving to exactly one skill, the source still the root. The failure it
exists for is silent — a plugin with a missed skills path installs perfectly
and teaches nothing.

The elision strip's dotted side lines are drawn unconditionally again,
reversing a ruling in v0.1.0 that suppressed them when the strip spanned the
whole word. That reasoning established what the marks MEAN — which columns
are elided — and never asked what they DO. Their second job had never been
written down: they make the gap read as part of the figure. Without them a
full-word elision is two bordered boxes with whitespace between and a small
grey ellipsis floating in it, which reads as an artefact rather than a mark.
Two figures redraw.

(v0.1.4 was prepared and never published; its contents are in this release.)

## v0.1.3 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

A gallery on the front page put two figures side by side, so one rendered at
37% of its natural size and its table text landed near four pixels. A figure
whose text cannot be read demonstrates nothing, and on a front page it argues
against the tool rather than for it. The gallery no longer juxtaposes: the
wider figure takes the full column alone at native size, and the second became
a line and a link, because 1243 by 832 with four sub-figures needs a page
rather than a slot.

## v0.1.2 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

The skill gained the process around drawing, which had been missing entirely:
take the structure out of a source rather than reading its picture, since a
container ships the drawing twice and the render is not the source; let the
extraction choose the genre; keep what the source states apart from what you
concluded. And the step that did not exist — diff the `.fd` against the
extracted structure, because an invented node and a dropped edge are both
invisible in a picture that looks fine, then look at the render. A process
whose last step is "write the file" has no way to fail.

Both front doors illustrated a standard that claims to cover what a flowchart
tool cannot express with a diagram any flowchart tool draws. The worked example
is now a protocol header, spliced in by byte so its claim of completeness is
checkable.

The publish pipeline now asserts the files the published tree owns outright.
`CNAME` was the one that mattered: it had no source, no generator and no gate,
so nothing could lose it — and nothing would have noticed if something did.

## v0.1.1 — 2026-08-11

**Language version: `0.1`.** Patch. No language change.

v0.1.0 stated in this repository that each released version's entry links its
tag and its runnable engine page, and then shipped without such an entry. This
release meets that obligation: `archive/0.1/figdown.html` is the engine v0.1.0
shipped, byte-identical to what anyone who installed that release ran, served
at an address that does not move.

`gate:archive` asks two questions that are not the same one: that generated
content still matches its generator, and that every archived version is
byte-unchanged from the release that shipped it. It fails on modification and
on deletion, because a manifest that notices only edits is blind to the
likelier accident.

## v0.1.0 — 2026-08-11

**Language version: `0.1`.** The first release of the FigDown standard.

The frozen core framework; three frozen genres (`block`, `bitfield`, `table`);
the normative semantic model and its reading-agent contract; the conformance
corpus; the reference engine and browser editor; the command-line tooling; and
the agent skill.

**Language `0.x` is a preview and is NOT stable** — see
[Stability](README.md#stability--read-this-before-adopting). "Frozen" names the
scope of the change-management promise, not the absence of change.

Detail is filled in when the release is cut.

<!--
Entries below this line are added at release. Categories in the order given in
"How to read an entry"; omit any that do not apply.

### Language
### Added
### Changed
### Removed
### Fixed
### Experimental
-->
