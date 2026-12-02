# Adjusting a figure's layout in the editor

Every control below writes ordinary `.fd` text; the text stays the source of
truth and every change can be undone (↶). A control the figure's kind does not
allow is greyed out, with the reason on hover. If a write would make the file
invalid, nothing is written and the reason is shown instead.

**Where to look.** Click an element on the canvas and the **inspector** (right
column, below on a narrow window) shows that element's controls. Click empty
canvas — or press nothing — and it shows the controls for the whole section:
title, flow, ranks, bundles, sequence structure, timing, regions.

## Scene figures (`block`, `topology`, `flowchart`, `statechart`)

| I want to… | Do this | Writes |
|---|---|---|
| move a node or a group | drag it; arrow keys nudge (Shift = ×10); or inspector **Position** x/y → Pin | `pin <id> at=(x,y)` |
| give a node a size | drag the corner handle; or inspector **Size** width/height → Set (either one) | `pin <id> width= height=` |
| go back to automatic placement | inspector **Unpin** (one element), **Size → Auto**, toolbar **Unpin all** | removes the pin keys / lines |
| freeze what I see | toolbar **Pin all** | one `pin` per element |
| line nodes up | select ≥2 nodes → **L Cx R T My B**, **H V** (even spread), inspector **Exact spacing**, **Grid** snap | `pin … at=` |
| put nodes on one row or column | select ≥2 nodes → **Make these peers (rank)**; edit or delete under **Ranks** | `rank a,b,c` |
| change the reading direction | nothing selected → **Flow**; **(genre default)** removes the line | `flow …` |
| group nodes | ⬚ **Group**, drag a marquee; a node's **Group** select moves it in or out | `group`, `in=` |
| space a group's members | group inspector **Gap** | `gap=` |
| place an `external` endpoint | nothing selected → **External endpoints → Position** | `pin <id> at=` |
| reorder things | **Raise / Lower** (nodes), connector **Earlier / Later** | line order |
| add a threshold or band | node or group inspector → **Threshold and band** | `threshold`, `band` |
| ring parallel links | nothing selected → **Bundles** (topology) | `bundle` |
| change a flowchart node's role | node inspector **Role** | leading word |

## Other figure kinds

| Kind | Control | Writes |
|---|---|---|
| `sequence` | connector **Earlier / Later** reorders messages in time; nothing selected → **Sequence structure**: states, fragments (wrap the last line), operand guards, **In** selects | line order, `state`, `fragment`, `operand`, `in=` |
| `table` | click a cell → **Merge right / down**, **Unmerge**, **Column align**, **Row ↑↓**, **Column ←→**, **Add / Remove header tier**, **Widths** | `<<`, `^^`, delimiter row, row/column order, `width` |
| `bitfield` | field list: width, `*`, ↑↓ and drag to reorder, **+ Break**, **Word**, **Numbering**, **Repeats (index)**, compact items ←→ | `field`, `break`, `word=`, `index=` |
| `timing` | nothing selected → **Timing**: signals (lane, data names, order), gaps | `signal`, `gap` |
| any scene or table figure with regions | nothing selected → **Regions**: order, and the chart checkbox per table | region order, `chart` |

A table, bitfield or timing block hosted inside a scene figure is edited the
same way; **Regions → Edit fields…** opens a hosted bitfield's field list.

## Good to know

- Pinned elements ignore `flow` and `rank`: auto layout arranges around them.
  Use **Unpin** to hand a node back.
- Moves refuse to cross a merge (table) or a container boundary (sequence);
  the message says what to undo first.
- Multi-section files: canvas gestures act on the first section; the inspector
  acts on whichever section you select in.
- The language, header version and section structure are edited in the text.
