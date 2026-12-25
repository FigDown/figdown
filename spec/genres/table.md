# FigDown Genre: `table`

> Normative genre document (`GENRE-DOCUMENT-CONTRACT`). Core doc + this doc suffice to author and
> read any table figure.
>
> **Genre status: NORMATIVE (`CONSTRUCT-STATUS-TIERS`).** `table` is
> inside the v0.1 conformance surface and inside the compatibility promise: a
> conforming implementation MUST support it, and it changes only through a
> migration entry (`VERSION-MIGRATION-MODEL`). The NORMATIVE v0.1 genres are `block`, `bitfield`
> and `table`; `topology`, `flowchart` and `timing` are EXPERIMENTAL. See core
> doc §10 for what the status means.

**Census**: #3, 9.6% weighted. Prior art: GFM pipe tables (content rows),
markdown-it-multimd-table (span markers).

## Purpose

Expresses configuration tables, state tables, and memory maps as a logical
grid with optional multi-level headers, cell spanning, per-cell colors, and
row highlights. Renders as a formatted table SVG.

**When not to reach for it.** When the knowledge is which part connects to
which rather than what sits in the cells, `block` carries it; when the grid is
the bit layout of a word on the wire, `bitfield` does. In the other direction
this genre is the destination rather than the fallback: a trend, bar or line
chart is deliberately expressed here, because the chart's knowledge is its
values and a table states them (`CHART-SCOPE-BOUNDARY`).

## Defaults

| Setting | Default | Notes |
|---------|---------|-------|
| Column alignment (data rows) | left | GFM convention |
| Column alignment (header rows) | center | GFM convention |
| Column width | `auto` | All columns auto-sized |

## Complete vocabulary (normative)

Every keyword and option key valid in a `table` document, with this genre's
defaults. Generated from the reference engine's behaviour and verified
against it; where this table and the core doc's prose disagree,
the disagreement is a defect — report it.

**NS** = namespace (§1, `GENRE-NAMESPACE`): **C** = the universal core of three
(`figdown` `title` `layout`), identical under every genre and never
redefined (`UNIVERSAL-CORE-KEYWORDS` — a **fixity** guarantee, not a ubiquity requirement: a
`table` document has no `pin` and no `layout` zone at all, and is complete
without them); **T** = this genre's own vocabulary; **S** = the scene
namespace (see below); **N** = another genre's opener (composition, §4 `GENRE-COMPOSITION`).
The layout zone is a fourth namespace, owned by no genre (`LAYOUT-ZONE-NAMESPACE`)
and reached by no row of this table.

**Status** = the `CONSTRUCT-STATUS-TIERS` status (§10): **NORMATIVE** = NORMATIVE, inside the v0.1
conformance surface and the compatibility promise; **EXPERIMENTAL** =
EXPERIMENTAL, the engine accepts it but it is outside both and may change or
be withdrawn in a later `0.x` without a migration entry. `table` is itself a
normative genre, so a document that uses only NORMATIVE rows **is** a portable
v0.1 document; the EXPERIMENTAL rows are exactly what would carry it outside the
conformance surface.

### The `table` genre's own vocabulary (NS = T)

| Keyword | Form | Where | Status | Option keys | Default |
|---|---|---|---|---|---|
| `table` | `table <id> ["label"]` | top level, under any genre | NORMATIVE | `fill` `stroke` | label absent |
| `\|` (row token) | `\| cell \| cell \|` | inside a `table` region ONLY | NORMATIVE | — | header tier above `\|---\|`, data row below |
| `cell` | `cell (<r>,<c>)` · `cell <r> mark=highlight` (`cell <r> highlight` before `figdown 0.6`) | inside a `table` region ONLY | NORMATIVE | `fill` `stroke` `class` `mark` (`mark` from `figdown 0.6`, the row form only) — **`style=` LEFT this list at 0.1** (`STYLE-KEY-SCOPE`); **and NO `note=`** — this genre takes no drawn annotation on a cell at any version (`DRAWN-ANNOTATION-FORM`; see below) | needs a mark or a row mark |
| `width` | `width <w1>,<w2>[,<w3>…]` | inside a `table` region ONLY | NORMATIVE | — | all columns `auto`; ONE whitespace-free comma-delimited token. The space form was RETIRED at 0.1 (`POSITIONAL-LIST-SPELLING`); a `px` SUFFIX was rejected at 0.1, so this shares one unit grammar with the `width=` option (auto \| `<n>` \| `<n>%`) |
| `chart` | `chart <table-id>` | top level, under any genre that hosts a `table` | **EXPERIMENTAL** | `type` | reads the table AS the data (rows→X, columns→Y, numeric cells→Z); `type=bar3d` is the only value. Added at 0.1: the keyword had prose mentions but no vocabulary row. Spelled `plot` with `kind=bars3d` until 0.1; `level=` was DELETED at 0.1, so `chart <table-id> [type=bar3d]` is the whole grammar. |

All of this genre's own vocabulary is normative — the row token included:
`table` owns no experimental construct. The experimental constructs a pure
`table` document can still reach is `chart` (below). The two cross-namespace
colour keys used to be on this list and are not any more: `stroke=` was
promoted to NORMATIVE (`STROKE-KEY-STATUS`) and `color=` was retired
language-wide in the same release (`COLOUR-KEY-STATUS`). The engine accepts
them exactly as before and every document that uses them keeps rendering —
but a `table` document that avoids them stays wholly inside the v0.1
conformance surface. Scene keywords including `threshold` and `band` are **not**
on the pure-`table` top-level allowlist (`GENRE-KEYWORD-ALLOWLIST`); put them on a scene section if
needed. (`chart` remains experimental and may attach to a table id in the
same pure-`table` section.)

`cell` and `width` at a document's top level are the line error
`"cell" is a typed-block child — it needs a bitfield/table/timing block above it`;
inside another genre's region they are `"cell" not valid inside bitfield`
(§4, `GENRE-COMPOSITION`).

The region is closed by the next top-level directive — there is no `end`
keyword (§4). Content rows use verbatim GFM pipe syntax; `|` is a registered
line-start token, so the grammar stays closed.

### Row types (inside the region)

| Line form | Meaning |
|-----------|---------|
| `\| cell \| cell \|` before `\|---\|` | Header tier row (`h1`, `h2`, … top-down) |
| `\|---\|` (delimiter row) | REQUIRED GFM **delimiter row** (GFM's own term); marks the header/data boundary; `:` colons give per-column alignment |
| `\| cell \| cell \|` after `\|---\|` | Data row (1-based) |

**The delimiter→alignment mapping, stated.** Each delimiter
segment is trimmed, then read for a leading and a trailing colon; the model's
`aligns` entry for that column (core §12.2) is:

| segment | leading `:` | trailing `:` | `aligns[c]` |
|---|---|---|---|
| `---` | no | no | `"none"` |
| `:--` | yes | no | `"left"` |
| `:-:` | yes | yes | `"center"` |
| `--:` | no | yes | `"right"` |

Any number of hyphens works; `-` alone is a legal segment. `"none"` is a
FOURTH value, not a synonym for `"left"`: it records that the author declared
no alignment, and rendering then applies GFM's defaults (data rows left,
header rows centre). Until 0.1 this document said `|---|` *was* left
and never mentioned `:--` at all, while conformance case
`502-table-separator-forms` pinned all four — so a second implementation had
to reproduce a mapping no normative text stated.

### The colspan is the token `<<`; before `figdown 0.6` it was an EMPTY segment

**Normative.** From `figdown 0.6` a cell merges LEFT when its content is exactly
`<<` — the colspan twin of `^^`, which merges UP. The cell merges into the one
on its left, so `<<` may not be written in the first column.

| written (`figdown 0.6`) | reading |
|---|---|
| `\| A \| << \| B \|` | two columns; the first header cell **spans two** |
| `\| A \|  \| B \|` | **three** independent cells, the middle one an ordinary empty cell |
| `\| A \|\| B \|` | **a line error**: an empty segment (zero characters between the pipes) is not a merge from `figdown 0.6`, and is not silently an empty cell either, so a table written for an older header cannot change meaning by changing its header |
| `\| \<< \| x \|` | an ordinary cell whose text is `<<` (the backslash is the escape, as `\^^` is for the caret pair) |

**What this replaced, and why.** Up to `figdown 0.5` a merge was a **zero-length
segment**: `| A || B |` merged and `| A |  | B |` did not. The encoding was
injective, but the only evidence was the absence of characters, so a Markdown
formatter that padded cells rewrote the figure with no error: `| A || B |`
became four independent single-column headers. `TABLE-ROW-SYNTAX`, the decision that adopted
`||`, had rejected whitespace-as-alignment for exactly that reason ("formatters
like Prettier pad cells arbitrarily"; "invisible characters carrying semantics
is a classic failure mode"), and applied the same argument to nothing else.
Owner decision of 2026-11-13 (core §9 `COLSPAN-EMPTY-CELL-SPELLING`, closed) replaced the invisible
character with a written one. After it, **no whitespace change inside a cell can
alter the model**: a segment is `<<`, `^^`, or text, and an empty segment is a
refusal.

**The header decides the spelling (core §13.0, §13.7.2b).** A section that
declares `figdown 0.5` or earlier still reads `||` as a merge, and reads `<<`
as the two-character text it always was; nothing about an archived table moves.
`node tools/migrate-figdown.js --to-0.6` rewrites a section's `||` to `<<` (and
its bare row flag to `mark=highlight`, below) and raises its header to
`figdown 0.6` (MIGRATIONS `0.5 → 0.6`).

**The price, stated (RULE 4.5).** `<<` is a reserved cell content in `table`
from `figdown 0.6`: a cell whose whole text is `<<` must be written `\<<`, and the escape is
the WHOLE cell (`<<x` and `\<<x` are ordinary text), so a cell whose whole text
is `\<<` has no spelling under `figdown 0.6`. It
spends no keyword and no option key, and it is local to a pipe row.

`^^` is illegal in the first row and `<<` (`||` before `figdown 0.6`) in the
first column — both are line errors. Comments are not recognized inside pipe rows (cell text is raw).
Addressing: header tiers `h1..hN` top-down, data rows `1..` below the
delimiter row; targeting a cell merged away by `^^`/`<<` (`||` before `figdown 0.6`) is a line error —
annotate the anchor cell. Use `cell … class=<id>` rather than a bare
`fill=` whenever the mark means something (`MEANING-RECOVERY-SOURCE`/`CATEGORICAL-MEANING-MAPPING`): the class label states
the meaning and its colour renders it.

### In-cell line breaks (Br2)

Pipe cells are **raw GFM text**. The only supported **in-cell line break**
is the HTML break used in GFM tables in practice:

| Written in the cell | In the model | Rendered |
|---|---|---|
| `<br>` · `<br/>` · `<br />` (case-insensitive) | U+000A (a real newline) | multi-line cell text; row height grows |
| `\n` (backslash + letter n) | the two characters `\` and `n` | literal, **not** a break |
| any other HTML (`<b>`, `<p>`, …) | literal characters | drawn as text, never as markup |

This is a **deliberate partial alignment with GFM** (HTML `<br>` inside
table cells), not a full HTML-in-cell renderer and not the quoted-string
`\n` escape of §1. The pipe-row escape set remains `\|` (literal
pipe), `\^^` (literal caret pair) and, from `figdown 0.6`, `\<<` (literal `<<`). A reading agent treats U+000A in a
cell value as a soft line break inside that cell; it MUST NOT invent
breaks from geometry.

Attaching a table to a scene element (so an edge can point at a named cell)
is `CROSS-BLOCK-REFERENCES`, has never been implemented, and the engine rejects `attach=` as an
unknown option. Whether a composed region can be declared subordinate to an
element of its host document is a v0.2 question (§4, `GENRE-COMPOSITION`); no v0.1 syntax
expresses it, and when one is designed it must live in the content zone,
never in the layout zone.

### Option-key values and positional forms

| Key | Values | Status | Default |
|---|---|---|---|
| `class` | one or more comma-separated ids of declared classes — `class=`'s value is multi-valued (core §12.5); a channel two carried classes both bind is a line error (`CLASS-CHANNEL-COLLISION`) | NORMATIVE | absent |
| `fill` | `#rgb` · `#rrggbb` · one of the 147 CSS colour names · `transparent` | NORMATIVE | absent |
| `stroke` | same value set as `fill` — the OUTLINE of anything with an interior, and the WHOLE of a line, which is SVG's own asymmetry | NORMATIVE | absent |
| *width value* (positional) | `auto` \| `<N>` \| `<N>%` | NORMATIVE | `auto`; count MUST match the column count. The value is a bare number — a `px` SUFFIX was REJECTED at 0.1 so that this keyword and the `width=` option share ONE unit grammar; `90px` is the line error `bad width "90px" — write the number without a unit: 90 (auto \| <px> \| <n>%)`. A number MUST be positive: any zero (`0`, `0.0`, `0%`, `0px`, …) is the line error `bad width "0" — a column needs a positive width (auto \| <px> \| <n>%)` (and `0px` from 0.5; a zero drew a zero-width column, while `pin width=0` was already refused). The form is ONE comma-delimited token, `width auto,90,25%`; the space form was RETIRED at 0.1 (`POSITIONAL-LIST-SPELLING`) — a positional list must terminate at whitespace for the rest of the line to be reservable for future `key=` options |
| *cell address* (positional) | `h1..hN` header tiers top-down · `1..` data rows | NORMATIVE | required |
| `mark` (option key, from `figdown 0.6`) | a comma list of row marks, BARE; `highlight` is the only member | NORMATIVE | absent; data rows only. The bare positional flag `highlight` is the same row mark under `figdown 0.5` or earlier and a named line error from `figdown 0.6`. **Never on a two-part address, and never on a row that also carries a cell `fill=` — 0.1, `ROW-HIGHLIGHT-CELL-FILL-COLLISION`** |
| span markers (in cell text) | `<<` colspan-left (an EMPTY segment `\|\|` before `figdown 0.6`) · `^^` rowspan-up · `\\\|` literal pipe · `\\^^` literal caret pair · `\<<` literal `<<` (from `figdown 0.6`) | NORMATIVE | — |
| in-cell line break | `<br>` · `<br/>` · `<br />` → U+000A in the model | NORMATIVE | absent; `\n` is **not** an escape in pipe cells |
| alignment (delimiter-row colons) | `\|:--\|` → `"left"` · `\|:-:\|` → `"center"` · `\|--:\|` → `"right"` · `\|---\|` (no colon) → `"none"` | NORMATIVE | `"none"` — the model records that the author declared nothing, not a guessed side. A `"none"` column RENDERS left in data rows and centre in header rows (GFM's own defaults) |

`fill=` and `stroke=` are normative (`STROKE-KEY-STATUS`
promoted `stroke=`; `COLOUR-KEY-STATUS` retired `color=`, so there is no text channel).
Neither may ever be meaning's only carrier (`GUI-WRITEBACK-STRUCTURE`/`PRESENTATION-AS-MEANING-CARRIER`).

**`style=` left `cell` (`STYLE-KEY-SCOPE`).** A dash on one cell carried no
meaning the table did not already carry, and it had **0 uses outside this
repository**. It moved together with `field`'s and `signal`'s copies as one
minimum set — the removal that mattered was `field`'s, where `style=solid`
could erase the dash that is conditional presence's only carrier (`PRESENTATION-AS-MEANING-CARRIER` — the
flag was then spelled `optional`; both it and `conditional` were retired in favour of `present=`); taking one of
the three and leaving the others would have been a special case rather than a
rule. A cell's dash now comes only from a `class=` it joins. Everything the `cell`/`width` surface is made of
is normative: the cell addresses, the row mark and the span markers,
which carry the grid's meaning, and the column widths and alignment, which
are presentation but have converged just as firmly.

**How a cell's border draws (`SHARED-CELL-BOUNDARY`).** A boundary between two cells
belongs to both of them and is drawn **exactly once**, in the block's `stroke=`
colour at full weight. A `cell`'s own `stroke=` (or the one it inherits from a
`class=`) is drawn as a solid full-weight ring **inside** that cell, so a marked
cell can no longer overwrite its neighbour's boundary and two adjacent marks
both survive. A merged cell has no interior lines at all: both sides of every
boundary it spans have the same owner, so nothing is emitted there.

**Rule weights.** The rule under the last header tier is a 2 px
stroke in a darker grey than the grid; the horizontal rules keep the grid colour
at one pixel. A table of four columns or fewer draws its inner vertical rules
in a lighter grey (its two outer sides keep the grid colour); a table of five or
more columns, such as a state by event matrix or a row of frame fields, keeps the
full grid at one weight. A table that carries its own `stroke=` keeps one weight
and colour everywhere. A marked cell's ring is unchanged: it is drawn inside the
cell, after the rules.

Retired language-wide (`COLOUR-KEY-STATUS`): `color=`. It set the FILL
in one era and the LABEL in another, and no engine can tell the
two source files apart — so its diagnostic names BOTH eras and hands the
choice to a human. v0.1 has no label-colour key at all; the label colour is
derived from the background it sits on (core §5, `LABEL-COLOUR-SOURCE`).

**Renamed (`CHART-BLOCK-NAMING`).** The one construct this genre hosts without
owning changed spelling, and so did its option key; both old spellings are
now line errors carrying named diagnostics.

| Old | New | Why |
|---|---|---|
| `plot` | `chart` | `plot` reads as an imperative — the reason `render` was retired at 0.1 — while every other block opener is a noun, and ECharts, Chart.js and Mermaid all name the object a chart |
| `kind=` | `type=` | Vega, Chart.js and ECharts spell the chart-type key `type`; `kind=` was retired on `node` and live on `plot` at the same time, inside one namespace, so it is now retired LANGUAGE-WIDE. Its one legal value was renamed `bars3d` → `bar3d` |

**Deleted: `chart level=`.** Not renamed — **deleted**, and
there is no replacement, because the value it carried has no other home.
Zero corpus uses, zero 3-D bar charts, zero requests; it was also the only
construct in the language whose caption the ENGINE wrote rather than the
author, and its `parseFloat` grammar uniquely accepted `1e3`, breaking the
otherwise-uniform `\d+(\.\d+)?` numeric grammar. `chart <table-id>
[type=bar3d]` is now the whole grammar, and the migration tool deletes a
`level=` token from a `chart` line mechanically.

### `cell` REFUSES `note=`, and the genre owns its own surface (`DRAWN-ANNOTATION-FORM`)

`note=` became a live option key — the **DRAWN** annotation, the
one that puts an explanation on the page — accepted on the scene genres'
elements and on `title`. **`table` grants it to nothing.** `cell` refuses
`note=` at every version:

<!-- fence-check: skip -->
```figdown
figdown 0.3 table
table t "Queue profile"
| Queue | Depth |
|---|---|
| q0 | 40 |
| q1 | 80 |
cell (2,2) note="tuned by hand in 2024"
```

That last line is a line error under `figdown 0.3` exactly as it was under
`figdown 0.1`.

**Why, in this genre's own terms.** Two reasons, and the second is the one
that would still hold if the first changed:

1. **Zero measured instances.** Across the corpus that decided the acceptor
   list, no `table`-genre figure carries a drawn per-cell aside. A key granted
   without evidence is a key that has to be kept.
2. **A table already owns its own surface.** Where a scene genre has empty
   canvas around a node for a note to occupy, a grid has *cells* — and the
   place a caveat about a value goes is a cell: another column, a footnote
   row, or the sentence in the host Markdown beside the figure. An annotation
   box floating over a grid has to point at a cell to mean anything, and the
   moment it does it is competing with the row it is sitting on.

**What would reopen it:** **a count from `table`-genre figures** — measured
figures whose per-cell caveat must be visible on the page and cannot be a
column, a row, or host prose. Bring the count and the figures; `cell` is the
directive that would take the key.

**`note=` and `description=` divide by AUDIENCE, and `table` accepts neither.**
`description=` reaches the **machine** — no ink beyond an SVG `<title>`
tooltip — and is accepted on `bitfield`'s `field`
([bitfield.md](bitfield.md)) and, since 0.4, on `sequence`'s elements; `note=` reaches the **human** and always draws.
Neither is a fallback for the other, and neither is a `table` key. A hybrid
figure that genuinely needs a drawn note puts the table in a scene section
(§4, `GENRE-COMPOSITION`, below) and writes the `note=` on the scene element or on `title`,
where this release does accept it.

**Where a typed slot exists, `note=` would not be the right answer anyway.**
`table`'s slots are small and exact: a **category** shared by several cells is
a `class` meaning, which earns a legend entry; a **row worth pointing at** is
`cell <r> mark=highlight`; **column widths** are `width` and **alignment** is the
delimiter row's colons; and a cell's own text is the cell. What a table cannot
express in those, it expresses as another column.

### This region's ADDRESS SPACE, and what `in=` consumes today (`MARKER-TARGET-KINDS`, `GENRE-DOCUMENT-CONTRACT`)

**A `table` region's address space is `(row)` and `(row,col)`** — the same
address the `cell` directive already takes, stated here as the region's own,
normatively (`GENRE-DOCUMENT-CONTRACT`):

- **rows** are `h1`, `h2`, … `hN` for the header tiers, counted top-down from
  the first one, and then `1`, `2`, … for the DATA rows, counted from the
  first row below the delimiter row;
- **columns** are `1`, `2`, … left to right.

**Only the region HEAD is consumed today.** `threshold` and `band`
resolve (`MARKER-TARGET-KINDS`) `in=<region-id>` against a nested
`bitfield`/`table`/`timing` region as well as a `node` or a `group`:
`threshold "max_th" in=wred offset=75%` names the whole `table wred` block.
The widening is **ungated** — it adds no spelling, and the only documents it
affects are ones that previously answered `unknown target "wred" for threshold`
and drew nothing at all.

**A region-scope `threshold` or `band` measures its `offset=` over the DATA
ROWS, not the whole grid.** The header tiers name the columns; they are not
values, and a threshold is a statement about values. `offset=0%` is therefore
the top edge of data row 1 and `offset=100%` the bottom edge of the last data
row, whatever number of header tiers sits above them — so adding a second
header tier to a table does not move its thresholds.

**The coordinate grammar is designed and deliberately NOT built.** `in=wred(3)`
or `in=wred(3,2)` — a mark addressed to one row or one cell inside the region —
has no shipping consumer, and RULE 4.7 argues against spending a grammar
before one exists. The address space is written down here so a later consumer
inherits a decided answer instead of inventing a second one; the engine
accepts the region head and nothing else.

**`GENRE-KEYWORD-ALLOWLIST` is unchanged by this, and nothing here should be read as widening it.**
`threshold` and `band` are still **not** on the pure-`table` top-level
allowlist: under `figdown 0.1 table` they remain the line error
`"threshold" is not allowed in genre table`, exactly as stated above and in the
allowlist paragraph below. `MARKER-TARGET-KINDS` changed what `in=` may NAME, not where the two
keywords may be WRITTEN. The path that works is **composition** (§4, `GENRE-COMPOSITION`) — a
scene header hosting a nested `table` region, with the marks at the scene's
top level — and it is the path the WRED figures use:

Written out, that is a `figdown 0.1 block` header; `table wred "WRED profile"`
opening the region; its GFM pipe rows (`| Queue | min_th | max_th |`, the
delimiter row, then `| q0 | 40 | 80 |` and `| q1 | 30 | 70 |`); and then, back at
the scene's top level, `threshold "max_th" in=wred offset=75%` and
`band "drop zone" 40..80% in=wred`.
<!-- fence-check: skip -->

**`threshold` and `band` are EXPERIMENTAL** (`CONSTRUCT-STATUS-TIERS`), which is why this is prose
rather than a ` ```figdown ` block: a frozen normative document may cite an
experimental construct but may not *define* one in a fence, and this file is
frozen. The runnable version lives in [../experimental.md](../experimental.md).

### The core, and what else a `table` document may contain

Core keywords (NS = C, never redefined by any genre — §1 `UNIVERSAL-CORE-KEYWORDS`): `figdown`
`title` `layout` — **three** (`LAYOUT-ZONE-NAMESPACE`; five
until then). Beside them stands the **layout namespace** (`LAYOUT-ZONE-NAMESPACE`):
the zone `layout` opens is a namespace of its own, owned by no genre, and
holds `pin` (NORMATIVE) alone. Every member of it is
**genre-independent** — no genre may define, redefine or extend a keyword
inside the zone, and `GENRE-VOCABULARY-OBLIGATION` does not reach in. The zone also held `path` and
`routing` (EXPERIMENTAL) until 0.1, when **`EDGE-GEOMETRY-CONSTRUCTS` withdrew both from the
language**: they were core until 0.1, EXPERIMENTAL from `CONSTRUCT-STATUS-TIERS`, and
removed outright on prior-art and demand evidence
([../migrations.md](../migrations.md) 0.1, core §9 **`EDGE-IDENTITY-AND-GEOMETRY`**).
There is no replacement spelling, and `LAYOUT-ZONE-NAMESPACE` itself is unchanged — only its
membership is. `pin` did not leave
the language when it left the core, and it absorbed `size`
(`ELEMENT-GEOMETRY-DIRECTIVE`): `size` is retired, and one `pin` line now carries an element's whole
declared geometry —
`pin <id> [at=(<x>,<y>)] [width=<px>] [height=<px>]`.

A typed block's geometry derives from its content, so it can be neither
pinned nor sized — and since `ELEMENT-GEOMETRY-DIRECTIVE` the two halves fail with two different
named diagnostics:

- `pin <table-id> at=(0,0)` → `pin of unknown id "<id>"`. A typed block is
  not a node, a group or an `external` endpoint, and those are the only ids
  `at=` may place.
- `pin <table-id> width=200` →
  `pin width=/height= do not apply to the table block "<id>" — its geometry derives from its content`.

(`size of unknown id` is gone with the directive: a line-start `size` is now
its own migration error, naming MIGRATIONS 0.1.) In a document that
contains only its own region, the layout zone therefore has nothing to
target.

That is not a gap in the genre. `UNIVERSAL-CORE-KEYWORDS` fixes what a core keyword *means* wherever
it appears; it does not require every genre to use one. The normal `table`
document has no `pin` and no `layout` zone at all, and is a
complete, conforming v0.1 document without them.

**Top-level allowlist (`GENRE-KEYWORD-ALLOWLIST`).** A pure `table` section accepts only
`UNIVERSAL-CORE-KEYWORDS` core (`figdown` `title` `layout`), the layout namespace's normative
member `pin`, `class` (so `cell class=`
can resolve), the `table` opener, and experimental `chart`. The layout
namespace has no other member to consider: `path` and `routing` were kept off
this list as a **status** fact rather than a namespace one (`LAYOUT-ZONE-NAMESPACE` fixes what a
zone member means wherever it is legal, not which genres admit it), and `EDGE-GEOMETRY-CONSTRUCTS`
withdrew them from the language. Scene keywords
(`node` `group` `external` `edge` `bundle` `threshold` `band`
`flow` `rank`) are line errors: `"<kw>" is not allowed in genre table` (`plane` is answered ahead of this list by its language-wide withdrawal —
core §2.4, `PAINT-ORDER-CONSTRUCT`).
That is deliberate narrowing of `GENRE-NAMESPACE`: corpus measurement already showed ten of the
eleven scene keywords appear **zero** times in pure `bitfield`/`table`/`timing`
documents; `class` is the exception and stays on the allowlist. Hybrid
figures that need both a scene and a table panel use **multi-section `MULTI-FIGURE-DOCUMENTS`**
(a later `figdown 0.1 …` line; one file → one stacked SVG) or a scene-host
document with a nested `table` region (`GENRE-COMPOSITION`) — never `node` under
`figdown 0.1 table`. Nested composition under a scene header remains legal
(legacy); multi-section is the taught main-standard path.

### How this differs from the other genres

`table`'s own words — `table`, the `|` row token, `cell`, `width` — are
spelled by no other genre, and it introduces no option key of its own. The
overlaps are deliberate and are the same thing under every genre: the core
of three (NS = C), the layout namespace (`LAYOUT-ZONE-NAMESPACE`), and the cross-namespace keys
`fill` `stroke` `class` (§10), all
NORMATIVE (`STROKE-KEY-STATUS`/`COLOUR-KEY-STATUS`). `style=` was a fourth until 0.1, when `STYLE-KEY-SCOPE` removed it from `cell`; it remains a
cross-namespace key on the scene directives. One shared spelling is worth naming: the `table` child keyword
`width` (a line, one value per column) and the `width=` option on `pin`
(one element's px extent — a layout-namespace directive,
and the home of the extent keys since `ELEMENT-GEOMETRY-DIRECTIVE` retired `size`) are the SAME
word, as they have been, when
`w=` was retired. That is correct, not tolerated: both denote a horizontal
extent, and `UNSAFE-DEFAULT-ELIMINATION`'s single-source rule says a language that took `fill` and
`stroke` whole from SVG must take `width` and `height` whole too. They
never collide either — a keyword is only ever a line's first token, an
option key only ever the left of a `key=` (§10) — and the two live in
different namespaces besides, `width` in this genre's and `width=` in the
layout zone's. Under `GENRE-NAMESPACE` `GENRE-VOCABULARY-OBLIGATION` a future genre MAY spell a keyword the same
as `table`'s with a different meaning; none does today — and `GENRE-VOCABULARY-OBLIGATION` stops at
the layout zone, whose members no genre may respell (`LAYOUT-ZONE-NAMESPACE`).

Status is the other axis of difference, and it is a statement about
convergence rather than about syntax: `table` is a NORMATIVE v0.1 genre
alongside `block` and `bitfield`, while `topology`, `flowchart` and `timing`
are EXPERIMENTAL (`CONSTRUCT-STATUS-TIERS`, §10). `table` converged early — it owns its own words
and its own error conditions, and it takes its content-row syntax whole from
GFM, which is exactly the settledness the three experimental genres still
lack.

### The row mark is `mark=highlight`; before `figdown 0.6` it was the bare flag `highlight`

**Normative.** From `figdown 0.6` a data row is highlighted by the option key
`mark=highlight`, written on a `cell` line whose address is the row alone:
`cell 2 mark=highlight`. `mark=` takes a comma list of row marks; `highlight`
is the only one today, so a second mark is one more list member and not a new
grammar. The value is a closed set of spellings and is written BARE
(SYNTAX-STYLE RULE 2.4); an unknown or repeated member, a header-tier address,
a two-part address and a `fill=`/`stroke=`/`class=` beside it are line errors,
as they were for the bare word. The model is unchanged: `highlights`.

| written | reading |
|---|---|
| `figdown 0.6` · `cell 2 mark=highlight` | row 2 is highlighted |
| `figdown 0.6` · `cell 2 highlight` | **line error** `` `highlight` as a bare word is not a row mark from figdown 0.6 — write `cell <row> mark=highlight` `` |
| `figdown 0.5` · `cell 2 highlight` | row 2 is highlighted, as before |
| `figdown 0.5` · `cell 2 mark=highlight` | **line error** naming the version and both ways out: raise the header, or keep the bare word |

**What this replaced, and why.** `POSITIONAL-FLAG-SPELLING`: a bare positional flag cannot grow.
Two bare words have no terminator, no order and no way to say "none", so the
first second flag would have forced a grammar change on a frozen genre; a
`key=value` token terminates itself (SYNTAX-STYLE RULE 3.1). The key is the
HTML `<mark>` borrow `cell.highlight` already recorded, and the value stays the
coinage it was. **Rejected:** `attributes=highlight`, the spec's first
proposal (a key that names nothing and invites every future flag into one
bucket); `highlight=row` (the address already says row); keeping both spellings
(two ways to write one thing, with a withdrawal still owed later).
**The header decides the spelling** (core §13.0, §13.7.2b): an archived table
keeps its bare word. `node tools/migrate-figdown.js --to-0.6` moves a section's
row marks together with its merges and raises the header.

**An explicit column width wraps its text (owner decision 2026-11-24, option B).**
A column the author gave a number or a percentage (`width 90,25%`) WRAPS the text of
its cells to that width; an `auto` column still grows to fit its text and never
wraps. Before 0.6 a cell wider than its explicit column ran out of the
cell as one long line (reported by a downstream user in about 45 sessions, who
pre-wrapped with `<br>` by hand). Breaks fall at a space; a word wider than the
column, and a run of wide (CJK) characters, break at the character. The room is
the column less 7 px of padding a side, measured in the engine's own width unit,
so a column sized to its text never wraps. A spanning cell wraps to the sum of
its columns and only when every column it spans is explicit. `<br>` still forces
a break. No new spelling: the author already stated the width. Header cells wrap
like data cells. **Not done:** punctuation line-breaking rules (kinsoku), hyphenation,
and any limit on an `auto` column. **Rejected:** a `wrap` option (spends an
option key for a thing `width` already says); wrapping `auto` columns at a
maximum (changes documents that stated no width). The estimate is the engine's
(see `GLYPH-WIDTH-GROUND-TRUTH` in core section 9), so a wrap can come a little early in a
narrow real font. Reopen if the real tables a downstream user supplies show `auto`
columns that also need a limit.

**A row mark is emphasis, not a category (owner decision 2026-11-14, option A).**
`mark=highlight` tints a row and states NO meaning of its own, so it earns no
legend entry and the engine invents no text for one: the model says "row 2 is
highlighted" and nothing about why. A fact the reader must be told — "re-measured",
"over budget" — is a `class` meaning, which is the one channel that draws a
legend (§10; `GUI-WRITEBACK-STRUCTURE`/`PRESENTATION-AS-MEANING-CARRIER`: presentation may render meaning, never be its only
carrier). Write `class review "Re-measured" fill=…` and `cell (2,1) class=review`
when the row means something, and `mark=highlight` when it is only to be found
quickly. **Rejected:** a fixed legend line such as "Highlighted row" (engine-written
text that still does not say why, and it would move every existing figure);
`mark=highlight "text"` (a second place to state a meaning, which `class` exists
to prevent). Reopen if a corpus audit finds highlighted rows whose meaning is
stated nowhere on the figure at a rate that makes the guidance unusable.

**The sections below were written for the bare word.** Read `cell <r> highlight`
there as `cell <r> mark=highlight` from `figdown 0.6`; every rule they state is
unchanged, and the diagnostics quote the spelling the section uses.

### `highlight` and a cell `fill=` are one channel (`ROW-HIGHLIGHT-CELL-FILL-COLLISION`)

A row `highlight` and a cell `fill=` both paint the **cell interior**. Writing
both for the same cell is a **line error**, in either of its two forms:

```
cell (1,1) fill=#eeeeee highlight     # one line, two writers
cell 1 highlight                      # …and the two-line form
cell (1,2) fill=#ffffff
```

Both used to parse, and each resolved silently in a different direction. On
one line the `highlight` flag was **discarded and never reached the model**,
while the cell fill drew — so the document lost authored meaning with no
diagnostic. Across two lines both reached the model and the per-cell fill won
at paint time, so the model said "row 1 is highlighted" while the drawing
tinted only part of the row: presentation deleting the visual carrier of
meaning, which is what `PRESENTATION-AS-MEANING-CARRIER` forbids and what `STYLE-KEY-SCOPE` removed `style=` from `field`
for.

**Two keys for one channel resolved by an undocumented precedence is a defect
this language has met before** — `color=` (`COLOUR-KEY-STATUS`) and `fill=`/`stroke=` on
interior-less constructs (SYNTAX-STYLE §8.4, `INTERIOR-LESS-ELEMENT-PAINT`) — and the answer has always been a named
line error, never a precedence rule. A precedence rule is exactly what `STYLE-KEY-SCOPE`
had just finished removing.

The fix costs nothing an author needs: tint the row (`cell <r> highlight`) or
paint the cell (`cell (<r>,<c>) fill=…` / `class=`), and if the distinction is
knowledge, put it in a `class` whose meaning states it. A `stroke=`-only or
`style`-free `class=` mark on a highlighted row paints a **different** channel
and stays legal.

**The row form takes no presentation keys.** `cell 1 highlight
fill=#ff0000` used to parse, and its `fill=`, `stroke=` and `class=` never
reached the model: the row drew in the fixed tint and nothing said so. That is
the same defect, a key silently discarded, so it gets the same answer, a line
error. Tint the row with `cell <r> highlight` alone, or paint a cell with
`cell (<r>,<c>) fill=…` / `class=`.

**One cell, one mark line.** A second `cell (<r>,<c>)` line
for the same cell used to parse, and only the first line's options were
drawn: `cell (1,1) fill=#ff0000` then `cell (1,1) stroke=#0000ff` drew no
blue border and said nothing. The second line is now a line error,
`duplicate mark for cell (1,1) — first on line N; write all its options on
that one line`, as a second `width` line is. Write every option of a cell
on one line: `cell (1,1) fill=#ff0000 stroke=#0000ff`. Repeating
`cell <r> highlight` stays legal: it loses nothing.

## Semantic model (normative — reading rule, `MEANING-RECOVERY-SOURCE`)

A table's meaning is its **logical grid**: header tiers (rows above the
delimiter row, addressed `h1..hN` top-down) and data rows (1-based below the
delimiter row), with `<<`/`^^` (`||`/`^^` before `figdown 0.6`) producing spanned logical cells anchored at their
top-left cell.

- `cell` marks and `highlight` are annotations attached to grid addresses.
  The fact of annotation is semantic; its color is presentation.
- `width` and column alignment are presentation-only and never change the grid.
- A reading agent derives the grid from the declared rows and span markers,
  not from rendered cell widths or visual geometry.

## Errors

| Condition | Error |
|-----------|-------|
| Missing `\|---\|` delimiter row | line error |
| A SECOND `\|---\|` delimiter row in one table | line error, `duplicate delimiter row` |
| A SECOND `width` line in one table | line error, `duplicate width` |
| `width` column count does not match table column count | line error |
| `width` written in the retired SPACE form (`width auto 90 25%`) | line error naming MIGRATIONS 0.1 |  <!-- fence-check: skip -->
| `width` value with a `px` suffix (`90px`) | line error naming the unit-free spelling |
| `width` value of any zero (`0`, `0.0`, `0%`, `0px`, …) | line error |
| `^^` in the first data or header row | line error |
| `\|\|` in the first column | line error |
| `cell` targeting a merged-away cell (not the anchor) | line error |
| `cell` with an unknown row/column address | line error |
| `table` with a BARE label (`table t Caption`) | line error naming the quote, `table label must be quoted` (`RULE-POSITION-ENUMERATION`). It parsed until then, at 3 of the language's 15 labelled positions, while this document already wrote the form `table <id> ["label"]` |  <!-- fence-check: skip -->
| `highlight` written QUOTED (`cell 1 "highlight"`) | line error, RULE 2.4 (`RULE-POSITION-ENUMERATION`) — a bare keyword flag is a closed set of spellings, of size one |
| `width` element written QUOTED (`width "auto",90`) | **legal, and inert** — a table `width` element is `auto\|<n>\|<n>%`, an open value space (SYNTAX-STYLE RULE 2.3b), and `auto` is a declared exception, SYNTAX-STYLE §8.6 |
| `highlight` on a two-part cell address (`cell (1,1) fill=… highlight`) | line error (`ROW-HIGHLIGHT-CELL-FILL-COLLISION`) |
| A cell mark resolving to a `fill` on a row that carries `highlight` | line error (`ROW-HIGHLIGHT-CELL-FILL-COLLISION`) |
| `fill=`, `stroke=` or `class=` on the row form (`cell 1 highlight fill=…`) | line error |
| A SECOND `cell (<r>,<c>)` line for the same cell | line error at the second line, `duplicate mark for cell (r,c)` |
| Unknown option on `table`, `width`, or `cell` | line error |

**The two `duplicate …` rows were golden-pinned but MISSING from this
table until 0.1**, in a document that opens by calling exactly that
disagreement a defect to report. They are instances of the general rule
(core §8.1): a single-valued construct is a line error on its second
occurrence. `width` is single-valued per table and the delimiter row is
single-valued per table, the same way `title` is single-valued per
section.

**Precedence, and it is not what the sibling construct does.** When a
second `width` line ALSO carries a bad value, only `duplicate width` is
reported — the value error is swallowed (the first `width` spent the slot,
so the second is a duplicate before its value is read). `pin`, the other
single-valued per-id construct, resolves this the OPPOSITE way: it reports
the value error and never fires `duplicate pin`. Both orders are specified
in core §8.3.6 (which closed `ERROR-RECOVERY-MODEL`) and frozen in goldens. Do not infer one
from the other.

## Example

```figdown
figdown 0.6 table
table fib "FIB Table"
| Route          | << | Forwarding    | << |
| Prefix | Next Hop | Port | VRF   |
|--------|:--------:|------|-------|
| 10.0.0.0/8  | R2  | p1  | default |
| 10.1.0.0/16 | R4  | p2  | default |
| ^^          | R3  | p2  | default |
width auto,90,auto,25%
cell 2 mark=highlight
cell (3,2) fill=#dbeafe
cell (h1,1) fill=#eeede6
```

**What a percentage is a share of (decided 2026-11-24, option A; behaviour unchanged).**
In `width <w1>,<w2>,…` a `<n>%` is a share of the table's NATURAL width: the sum
of its columns as they would be drawn with no `width` line (each `auto` column
sized to its text). It is not a share of the page or of the canvas, so
`width 10%,60%,30%` leaves the table as wide as before and only narrows the
columns (text then wraps). A writer who needs to cap the width of
the whole table writes pixels: the column widths are then the table width.
**Rejected:** a fixed reference width as the basis (it changes the meaning of every
existing percentage and puts a new constant in the spec), and a new table-level
width spelling (the pixel form already gives the capability). **Reopen** when a
real table shows pixel widths are not enough (many columns that must scale with
the page).
