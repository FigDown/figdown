# Genre `table` — config, state, memory maps, any grid of cells

Status: NORMATIVE and portable.

The rows are **verbatim GFM**: write the Markdown table you would have
written anyway, then annotate it.

```figdown
figdown 0.6 table
title "Retention policy"

table r "Per-tier retention"
| Tier     | Copies | Retained |
|----------|:------:|----------|
| Hot      | 3      | 30 days  |
| Warm     | 2      | 1 year   |
| Archive  | 1      | 7 years  |
width auto,25%,auto          # optional column widths: auto | px | %
                             # ONE comma-delimited token, no spaces
cell (h1,3) fill=#e5e7eb     # header tiers are h1..hN, top down
cell (2,3) class=cold        # data rows are 1-based
cell 3 mark=highlight        # a whole-ROW mark
class cold "Cold storage" fill=#dbeafe
```

## The rules

**The logical grid is the pipe rows plus the merges**, and nothing else
changes it. `^^` merges a cell into the one above (rowspan), `<<` into the
one to its left (colspan), and `\|` is a literal pipe inside a cell. A cell
whose whole text is `<<` or `^^` is written `\<<` or `\^^`.
Column widths, colours and alignment never alter the grid.

**An explicit width wraps (figdown 0.6).** A column given a number or a
percentage (`width 90,25%`) wraps its cell text to that width, at spaces, or at
the character for a word or CJK run wider than the column; an `auto` column
grows to its text and never wraps. `<br>` still forces a break.

**A percentage is a share of the table's natural width**, the sum of the columns
as they would be drawn with no `width` line; it is not a share of the page. So
`width 10%,60%,30%` keeps the table's width and only narrows the columns. To cap
the width of the whole table, write pixels (`width 60,300,120`).

**Address the anchor, never a merged-away cell.** A `cell` line naming a
position that a merge absorbed has nothing to paint.

**A row mark is emphasis, not a category.** `mark=highlight` tints the row and
says nothing about why, so it gets no legend entry. If the row *means* something
("re-measured"), declare a `class` and join it with `class=`: that is the channel
that draws a legend. Use `mark=highlight` only to make a row easy to find.

**`mark=highlight` and `cell … fill=` are one channel.** A cell `fill=`, or a
`class=` resolving to a fill, on a row that also carries `cell <n> mark=highlight`
is an error: the model would say "row 3 is highlighted" while the drawing
tinted only part of it. Pick one.

```figdown
figdown 0.6 table
table m "Memory map"
| Region | Base | Size |
|--------|------|------|
| Boot   | 0x0  | 64K  |
| Config ^^ | 0x10000 | << |
| Data   | 0x20000 | 1M |
cell (1,1) fill=#fee2e2
```

## Vocabulary

| Line | Purpose |
|---|---|
| `table <id> "<title>"` | opens the block; the id is required |

The block title is a string and takes **quotes**. The row mark is the option
`mark=highlight`, a BARE value — never `mark="highlight"`. A `width` value may
be quoted or bare; it changes nothing. **A colspan is the token `<<`**
(`| A | << | B |`); an EMPTY segment (`| A || B |`) is a line error from
`figdown 0.6`, and a cell holding only spaces is an ordinary empty cell, so
padding a cell can never change the grid. A document that declares
`figdown 0.5` or earlier still has the old forms: an empty segment is the
merge and a bare `highlight` is the row mark, so read the header before the
row.
| `\| … \| … \|` | a row; the second row is the GFM separator and sets alignment |
| `width auto,25%,auto` | column widths, one per column |
| `cell (<row>,<col>) …` | annotate one cell — `fill=` `stroke=` `class=` |
| `cell <row> mark=highlight` | tint a whole row |

Use a `table` rather than a figure whenever the content is genuinely
tabular: a grid of values is not made clearer by being drawn as boxes.
