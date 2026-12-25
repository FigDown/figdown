# FigDown Migration Log

<!-- fence-check: migration-record -->

> Policy (`VERSION-MIGRATION-MODEL`): the spec versions like a **database schema** — before
> convergence it changes often, so every semantic change ships with a
> migration entry containing a **mechanical rewrite rule**. Upgrading a
> document from vA to vZ = applying every entry between them, in order.
> A v1 document MUST convert correctly to v5 by following
> v1→v2→v3→v4→v5.
>
>
> **Document layout.** The normative core framework file is
> [`core.md`](core.md); per-genre vocabulary is only under
> [`genres/`](genres/README.md).

## What this log promises, and what it does not

The stability policy is normative in
[`core.md` §13](core.md#13-stability-and-versioning-normative). Read it
before relying on anything here. In particular:

- **0.x is a preview and is NOT stable** (§13.1). A migration entry is
  evidence of care, not of a stability promise.
- **In 0.x a mechanical migration is a SHOULD** — best effort — and it
  becomes a MUST only from v1.0 (§13.3). The entries below are written
  anyway because **accumulating them is the rehearsal for v1.0's
  machinery** (§13.4).
- That rehearsal is why
  [`tools/migrate-figdown.js`](../tools/migrate-figdown.js) **MUST be
  cumulative and idempotent across versions**, not merely correct for the
  latest hop: every rewrite ever shipped stays in the tool, a document
  from any earlier version reaches the current one in a single run, and
  running it on an already-current document changes nothing (§13.4).
- **"Frozen" does not mean "stable"** (§13.2). It names the scope of the
  change-management promise: a frozen construct may still change, but
  only with an entry here, a named diagnostic, and a rewrite in the tool.

## This log is the index over the archive

Per **released** version the project commits to one **git tag** and one
**immutable, self-contained engine page**, neither ever rewritten
(§13.5). This log is the **narrative index** over that archive: each
released version's entry links **its tag** and **its runnable page**, so
a reader who needs to run an old document finds the version here and
follows the link.

The pre-release increments are not releases and are not narrated here;
this log begins at the first released language version. `0.1` is the
first release the archive obligation attaches to, and its entry is the
next section.

## 0.1  (2026-08-10, released as `v0.1.0`)

The first released language version. There is nothing to migrate **to**
`figdown 0.1`: it is where the log begins, and every dev increment below
it squashes into it.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | [`v0.1.0`](https://github.com/FigDown/figdown/releases/tag/v0.1.0) |
| **runnable page** | [`archive/0.1/figdown.html`](../archive/0.1/figdown.html) — served at `https://figdown.org/archive/0.1/figdown.html` |

Open the page in any browser, paste a `figdown 0.1` document into it, and
it renders exactly as `v0.1.0` rendered it. It is a single self-contained
HTML file: no network, no install, no server.

**Which bytes the page is, and why it matters.** The archived page is the
engine **as users ran it** — the published `v0.1.0` artifact, which stamps
`data-engine-version="0.1.0"`. It is *not* the engine in the source tree at
tag `v0.1.0`, which stamps 0.1 (§13.0.4). Recovering a figure needs
the engine the reader had, and a differently-stamped engine would emit a
different `data-engine-version` and therefore different SVG bytes — which is
the one thing `RENDERING-DETERMINISM` reproducibility is about.

**The page is not the editor.** `editor/figdown.html` tracks the current
source state and changes with every increment; it is a tool, not an archive.
Only the versioned `archive/<X.Y>/` path is promised never to change.

**What else is frozen at `0.1`.** [`read/0.1/`](../read/0.1/reading.md), the
reading contract for this language version, was published with `v0.1.0` and
is archived on the same terms. `figdown 0.1` is frozen, so what its
constructs *mean* is frozen with it; a later release that needs to say
something different writes `read/0.2/`.

Both are held byte-unchanged by `gate:archive`
([`tools/archive-check.js`](../tools/archive-check.js), against
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv)), which fails on
modification, on deletion, and on a file appearing under an archived prefix
that the release did not ship — over every archived version, every run.

## 0.2  (2026-08-12, releasing as `v0.2.0`)

The second released language version, and the project's **first `Y`**. It
adds `statechart` (an EXPERIMENTAL genre requiring `figdown 0.2`) and
**removes nothing**: every `figdown 0.1` document parses to the same model
under this release as under `v0.1.8`, and every `figdown 0.1` conformance
golden passes unmodified. The full account, with the rewrite that is not
owed, is the `0.1 → 0.2` entry below.

**The reading contract.** [`read/0.2/`](../read/0.2/reading.md) is the
reading contract for `figdown 0.2` and is the **live** one from this release
on: `read/0.1/` is frozen at the bytes `v0.1.0` shipped and is never edited
again, which is exactly the version-directory mechanism `0.1`'s entry above
predicted would be used. `read/0.2/` carries `figdown 0.1`'s reading
unchanged plus the new genre's, because `Y` removes nothing.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | `v0.2.0` — created by the release act |
| **runnable page** | `archive/0.2/figdown.html` — written at **publish**, from the published engine stamped `0.2.0` |

Both are **owed at the release act and not before**, for the reason `0.1`'s
entry states: the archived page is the engine *as users ran it*, and that
artifact does not exist until `publish.py` stamps it. `node
tools/archive-check.js --write 0.2` then appends the `0.2` rows — covering
`archive/0.2/figdown.html` and every file under `read/0.2/` — to
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv), after which `gate:archive`
holds them byte-frozen forever on the same terms as `0.1`.

**An engine that accepts only `figdown 0.1`** — including
[`archive/0.1/figdown.html`](../archive/0.1/figdown.html) — rejects a
`figdown 0.2` document by name (`unsupported version "0.2" (expected 0.1)`)
rather than guessing. That is core §13.0.1's `Y` < `y` branch working as
specified, and it is why a document should declare the **lowest** version
that carries what it needs.

## 0.3  (2026-08-13, releasing as `v0.3.0`)

The third released language version, and **the first that removes**. It
adds one construct — `note=`, the drawn annotation, which requires
`figdown 0.3` — and it withdraws six scene keywords from the genres whose
own domains could not defend them, `plane` from the language entirely, and
`in=` from `flowchart` and `statechart`. Every withdrawal falls outside the
compatibility promise, because the genres and keywords it touches are
EXPERIMENTAL and say so in their own documents; a real document that used
one nevertheless stops parsing. The full account, and the only list an
author can act on, is the `0.2 → 0.3` entry below.

**Superseded at 0.5 (owner decision 2026-11-13).** The withdrawals
now read the declared version: under `figdown 0.2` or earlier every one of
them is accepted again, and "stops parsing" holds only for a document that
declares `figdown 0.3` or later (core §13.7.2b). The paragraph above is what
`v0.3.0` through `v0.5.4` did.

**The reading contract.** [`read/0.3/`](../read/0.3/reading.md) is the
reading contract for `figdown 0.3` and is the **live** one from this release
on: `read/0.2/` is frozen at the bytes `v0.2.0` shipped and is never edited
again, on the same terms as `read/0.1/`. `read/0.3/` carries the drawn
annotation's reading and the withdrawn constructs' absence.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | `v0.3.0` — created by the release act |
| **runnable page** | `archive/0.3/figdown.html` — written at **publish**, from the published engine stamped `0.3.0` |

Both are **owed at the release act and not before**, for the reason `0.1`'s
entry states: the archived page is the engine *as users ran it*, and that
artifact does not exist until `publish.py` stamps it. `node
tools/archive-check.js --write 0.3` then appends the `0.3` rows — covering
`archive/0.3/figdown.html` and every file under `read/0.3/` — to
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv), after which `gate:archive`
holds them byte-frozen forever on the same terms as `0.1` and `0.2`.

**An engine that accepts only `figdown 0.1`** — including
[`archive/0.1/figdown.html`](../archive/0.1/figdown.html) — rejects a
`figdown 0.3` document by name (`unsupported version "0.3" (expected 0.1)`)
rather than guessing, and an engine that stops at `figdown 0.2` names its own
ceiling the same way. That is core §13.0.1's `Y` < `y` branch working as
specified. The withdrawals are the mirror image and are worth stating here
too: they are **not** version-gated, so a newer engine reading an older
header enforces them, and an archived engine is the only place a withdrawn
spelling still runs.

## 0.4  (2026-08-17, releasing as `v0.4.0`)

The fourth released language version, and the project's **third `Y`**. It adds
**one genre token** — `sequence`, EXPERIMENTAL, requiring `figdown 0.4` — and
at the language surface it removes nothing: §10's option-key registry is
byte-unchanged, no keyword is renamed or retired, and every `figdown 0.1`,
`0.2` and `0.3` document parses to the same model under this release as it did
under `v0.3.2`. This is deliberately the same increment `STATECHART-GENRE-SCOPE` made for
`statechart`, one genre later (core §13.7.4).

**Two things nevertheless act on documents that do not move their header**, and
they are the sentences to read first, because neither is version-gated: a
`class` that declares paint the member joining it cannot use is now a line
error on **all ten** collections that accept `class=` and not on `edge` alone
(`CLASS-CHANNEL-REACH`), and a `group` band that would enclose a node the source never put in it
is now refused at geometry time rather than drawn. The first
legalises more than it rejects and was measured to move **zero** of the
repository's 524 `.fd`; the second refuses **one** published figure. The full
account, and the only list an author can act on, is the `0.3 → 0.4` entry below.

**The reading contract.** [`read/0.4/`](../read/0.4/reading.md) is the reading
contract for `figdown 0.4` and is the **live** one from this release on:
`read/0.3/` is frozen at the bytes `v0.3.0` shipped and is never edited again,
on the same terms as `read/0.1/` and `read/0.2/`. `read/0.4/` carries the
`sequence` genre's reading and **discharges erratum E1**
([ERRATA.md](ERRATA.md), `GENRE-NAMESPACE`/`FROZEN-CONTRACT-CORRECTION`): the layout zone is ignorable by
**namespace membership**, not by textual position, which is what a `pin` written
above the `layout` line — 54% of the corpus's pins — always needed it to say.
The three frozen trees keep the wording they shipped, so E1 stays in the
register for anyone reading them directly; that is the freeze working, not a
second defect. **`read/0.4/` itself freezes at this publish**, on the terms
`read/0.1/` set: from `v0.4.0` on it is the bytes this release shipped, a later
release that needs to say something different writes `read/0.5/`, and the
`--write 0.4` run below is what makes that checkable rather than merely stated.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | `v0.4.0` — created by the release act |
| **runnable page** | `archive/0.4/figdown.html` — written at **publish**, from the published engine stamped `0.4.0` |

Both are **owed at the release act and not before**, for the reason `0.1`'s
entry states: the archived page is the engine *as users ran it*, and that
artifact does not exist until `publish.py` stamps it — the source engine at this
tag stamps 0.4 (§13.0.4) and is therefore the wrong bytes by
definition. `node tools/archive-check.js --write 0.4` then appends the `0.4`
rows — covering `archive/0.4/figdown.html` and every file under `read/0.4/` — to
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv), after which `gate:archive`
holds them byte-frozen forever on the same terms as `0.1`.

**A pre-existing archive debt this release inherits and does NOT quietly
settle.** `archive/MANIFEST.tsv` holds **`0.1` rows only**: the `--write` step
the `0.2` and `0.3` entries above each describe was not run at those publishes,
so `read/0.2/` and `read/0.3/` are frozen by policy and hashed by nothing, and
`gate:archive`'s green is a statement about `0.1` and about no other version.
Back-filling them now would hash today's bytes and assert they are the bytes
those releases shipped — the one claim the manifest exists to make honestly and
the one claim nobody can make retroactively. So the debt is **recorded, not
fixed** (core §13.7.4, and the `0.3 → 0.4` entry below), and the
record is what keeps `0.4` from adding a fourth unhashed tree unnoticed. The
`0.4` rows are written at the `0.4` publish, on time, for the first time since
`0.1`.

**Corrected 2026-10-14: that debt was a fact about the source tree only.**
The published `archive/MANIFEST.tsv` is accumulated by the publish, not copied
from the source, and it received each release's rows at that release's own
publish — `0.2` at `v0.2.0`, `0.3` at `v0.3.0`, `0.4` at `v0.4.0`, `0.5` at
`v0.5.0` — hashed over the bytes that shipped, so in the published tree
`gate:archive` holds every release byte-frozen. The source tree hashes its
own bytes, which the publish transform rewrites, so its rows can never be the
published ones; it carries `0.2`–`0.4` rows for `read/0.2/`–`read/0.4/`,
written on 2026-10-14 after git showed each tree identical to its release's
source commit. The engine pages `archive/0.2/`–`archive/0.4/` exist only in
the published tree.

**An engine that accepts only `figdown 0.1`** — including
[`archive/0.1/figdown.html`](../archive/0.1/figdown.html) — rejects a `figdown
0.4` document by name (`unsupported version "0.4" (expected 0.1)`) rather than
guessing, and an engine that stops at `0.2` or `0.3` names its own ceiling the
same way. That is core §13.0.1's `Y` < `y` branch working as specified. The
mirror image is stated in the `0.3` entry above and is unchanged here: `CLASS-CHANNEL-REACH`'s
generalisation and the group-band refusal are **not** version-gated, so a newer
engine reading an older header applies both, and an archived engine is the only
place the older behaviour still runs.

**`v0.4.1` — a `Z` release under this language version (2026-08-18).** The
language does not move: `figdown` stays `0.4`, no `.fd` gains or loses a
spelling, no conformance golden changes, and `read/0.4/` is reused
byte-for-byte as the frozen reading contract this release does NOT rewrite
(core §13.7.3). What ships is the repair line 0.4 → 0.4,
every state of it entered below. **Two of its changes act on documents that do
not move their header**, and they are the sentences to read first, because
neither is version-gated. A `pin` whose box covers another node **completely**
is refused at geometry time when at least one of the two boxes sits at a
coordinate the author never wrote; a cover both of whose boxes are pinned is an
author statement in the one paint order the language has and is still drawn,
and **partial** overlap stays an advisory and never becomes an error. And
`sequence`'s no-restatement check is now **operand-scoped**, which only
legalises: a `state` restated in a *sibling* operand of the same fragment was
refused and is now accepted, because at most one operand of a fragment occurs.
Both are the `0.4` entry below. **A `Z` carries no
archive obligation of its own**: the runnable page and the manifest rows are
indexed by **language** version, are listed in this section's table, and are
owed at the `0.4` publish — a `Z` adds no second page beside the first.

## 0.5  (2026-08-20, releasing as `v0.5.0`)

The fifth released language version, and the project's **fourth `Y`**. It
adds **one option key** — `id=`, on the four scene connectors (`edge`,
`flowline`, `transition`, `message`), gated at `figdown 0.5` — and at the
language surface it removes nothing: §10's option-key registry gains one row
and no keyword is renamed or retired, `GENRES_BY_VERSION['0.5']` is a copy of
`0.4`'s (this `Y` adds a key rather than a genre token, the first time that
has been true), and every `figdown 0.1`–`0.4` document parses to the same
model under this release as it did under `v0.4.1`.

**Two things nevertheless act on documents that do not move their header**,
and they are the sentences to read first, because neither is version-gated: a
second carried class that binds a paint channel a first carried class already
claimed is now a line error on **every** element (`CLASS-CHANNEL-COLLISION`), and a
`bundle`'s lasso that would enclose a node its own source never gave it is
now refused at geometry time rather than drawn (`LASSO-ENCLOSURE-TRUTH`). Each was
measured against the whole shipped corpus before it landed and found **zero**
instances — five multi-class sites for the first, four lassos over four
figures for the second — so neither moves a byte of what is already
published. The full account, and the only list an author can act on, is the
`0.4 → 0.5` entry below.

**The reading contract.** [`read/0.5/`](../read/0.5/reading.md) is the
reading contract for `figdown 0.5` and is the **live** one from this release
on: `read/0.4/` is frozen at the bytes `v0.4.1` shipped and is never edited
again, on the same terms as `read/0.1/`–`read/0.3/`. `read/0.5/` carries the
`id=` handle's reading rule — an id's spelling carries no meaning of its own
(core §12.7) — plus everything `read/0.4/` already said.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | `v0.5.0` — created by the release act |
| **runnable page** | `archive/0.5/figdown.html` — written at **publish**, from the published engine stamped `0.5.0` |

Both are **owed at the release act and not before**, for the reason `0.1`'s
entry states: the archived page is the engine *as users ran it*, and that
artifact does not exist until `publish.py` stamps it — the source engine at
this point in the tree stamps 0.5 (§13.0.4) and is therefore the
wrong bytes by definition. `node tools/archive-check.js --write 0.5` then
appends the `0.5` rows — covering `archive/0.5/figdown.html` and every file
under `read/0.5/` — to
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv), after which `gate:archive`
holds them byte-frozen forever on the same terms as `0.1`. `archive/MANIFEST.tsv`
still holds `0.1` rows only, for the reason `0.4`'s entry above recorded: the
debt is inherited, not settled, by this release too. *(Corrected 2026-10-14:
see the correction under `0.4` — the published manifest has held every
release's rows since its own publish.)*

**An engine that accepts only `figdown 0.1`** — including
[`archive/0.1/figdown.html`](../archive/0.1/figdown.html) — rejects a
`figdown 0.5` document by name (`unsupported version "0.5" (expected 0.1)`)
rather than guessing, and an engine that stops at `0.2`, `0.3` or `0.4` names
its own ceiling the same way. That is core §13.0.1's `Y` < `y` branch working
as specified. The mirror image is stated in the `0.3` and `0.4` entries above
and is unchanged here: `CLASS-CHANNEL-COLLISION`'s channel-collision check and `LASSO-ENCLOSURE-TRUTH`'s lasso-truth
check are **not** version-gated, so a newer engine reading an older header
applies both, and an archived engine is the only place the older, silent
behaviour still runs.

**`v0.5.1` — a `Z` release under this language version (2026-08-29),
recorded here late.** The language did not move and no document needed a
rewrite. It shipped every table header tier carrying `data-cell`, the named
diagnostic for the reserved `x-` prefix (`RESERVED-PREFIX-ENFORCEMENT`), the legend swatch that draws
the channel a class paints (`LEGEND-SWATCH-SHAPE`), and the group band an edge
crosses rather than terminates on (`GROUP-BOUNDARY-OBSTACLE`). It also shipped the
host, manifest and accessibility profiles and ten gates. Nineteen published
figures changed their drawing.

**`v0.5.2` — a `Z` release under this language version (2026-10-21).** The
language does not move: `figdown` stays `0.5`, no `.fd` gains or loses a
spelling, no existing conformance golden changes (six are added), and `read/0.5/` is reused
byte-for-byte (core §13.7.3). What ships is a repair line: the
group-separation repair, eight further engine fixes, nine editor repairs and
corrections to the specification text. **Three of its changes act on
documents that do not move their header.** They are the sentences to read
first, because none is version-gated.

1. **In the experimental `sequence` genre, a `lifeline`, or a `message`'s
   `id=`, that reuses the id of an EARLIER `fragment` or `operand` is now
   refused** (`duplicate id`). Before, only the opposite order was refused.
   Such a document already broke core §1 (ids are unique per section), but
   `v0.5.1` drew it, and it now needs one of the two renamed. This is the
   one change in this release that makes an accepted document need a
   rewrite. A `Z` may carry it for two reasons: the genre is experimental, so
   experimental §E7 owes it no migration, and the `v0.4.1` paragraph above
   is the precedent for shipping a refusal that is not version-gated and
   disclosing it. The shipped corpus has no instance.
2. **The group-separation push no longer moves a node off the canvas or
   onto another drawn node** (`GROUP-SEPARATION-PLACEMENT`). Figures with groups may
   re-render. No shipped figure changes a drawing byte. On random group
   figures the repair removes every off-canvas drawing, halves the
   refusals and newly refuses none. **Its residue:** of 6,000 random
   figures (four seeds of 1,500), 2 that `v0.5.1` refused and 1 it drew off
   the canvas are now drawn with one partial node overlap. The two that were
   refused are the case where neither push direction is clear.
3. **An artifact whose source contains `$$`, `$&`, `` $` `` or `$'` now
   embeds that source exactly.** `v0.5.1` expanded those pairs as
   replacement patterns, so the embedded source did not match its own
   `data-sha256`. Rebuild any such artifact. The shipped corpus has none.

Everything else moves no accepted document. Some documents that were
already refused get a more accurate error set: a `node` line refused for its
arity no longer claims its id, so the corrected line loses a false
`duplicate id`, and an edge to it reports `unknown endpoint`. Diagnostics
name the right token, file line and node. An input of about 130,000 lines
that overflowed the stack now renders. The editor's repairs change no
engine byte.

**Specification text corrected.** Core §12.4 rule 7 said that `cell`
coordinates keep their sign and any fraction. The engine refused both at
`v0.5.1` and still does, and the rule now says they are 1-based unsigned
integers. Further corrections fix citations, counts, table rows and
quoted diagnostics; none of them changes a rule. One open question is
added, `FLOWCHART-CONNECTOR-READING`: `flowchart` never states what its connector means. It ships
open, and no rule moves. [`ERRATA.md`](ERRATA.md) gains **E2**:
`read/0.5/experimental/statechart.md` lines 79–80 give `box` as `state`'s
default shape, while the engine derives `rounded`. The text was wrong on the
day it shipped, and frozen bytes are corrected only there.

**A `Z` adds no page under `archive/`** (`RELEASE-ARCHIVE-GRANULARITY`). That is now ruled; it
replaces this log's unruled "a `Z` adds no second page" in the `v0.4.1`
paragraph. `archive/0.5/figdown.html` is `v0.5.0`'s page. `v0.5.2`'s
immutable page is the `editor/figdown.html` that its own tag carries, which
the release's archival deposit also holds. A reader who needs `v0.5.1`'s
exact output for a figure that `GROUP-SEPARATION-PLACEMENT` redraws runs `v0.5.1`'s tagged page.
Each engine and editor change above is entered in full, with its
measurements, in the source
repository's development entries dated 2026-10-15 and 2026-10-21. This
paragraph is the summary that ships.

**`v0.5.3` — a `Z` release under this language version (2026-10-31).** The
language does not move: `figdown` stays `0.5`, no `.fd` gains or loses a
spelling, no existing conformance golden changes (six are added), and
`read/0.5/` is reused byte-for-byte (core §13.7.3). What ships is layout
room for labelled links, two table inputs that were silently wrong and are
now refused, engine robustness fixes, three editor repairs and hardened
tools. **Three of its changes act on documents that do not move their
header**, and none is version-gated.

1. **A table `cell <r> highlight` line that carries `fill=`, `stroke=` or
   `class=` is now refused.** The keys were accepted and dropped: they never
   reached the model and nothing drew them. Drop the key, or paint a cell
   (`cell (r,c) fill=…`). The shipped corpus has no instance.
2. **A table `width` of zero (`0`, `0.0`, `0%`, `0px`) is now refused.** It
   drew a zero-width column, while `pin width=0` was already refused. Give
   a positive width. The shipped corpus has no instance.
3. **Labelled links get room for their labels, so some figures re-render.**
   Two nodes in one `rank` joined by a labelled edge get a gap that holds
   the label, instead of a label written over both boxes. Under vertical
   flow, the seam between two ranks holds the labels of a pair's parallel
   labelled links, and three or more such links each get their own slot
   along the run. Two shipped figures change their drawing:
   `examples/evpn-fabric` and `examples/statechart/bfd-session`. The fix
   trades a little edit locality, as `BOUNDED-GROWTH-ACCOMMODATION` allows: removing the labelled
   leaf-to-leaf edge from `examples/evpn-fabric.fd` moves one node back
   53.5 px, because the gap it widened is no longer needed.

Everything else moves no accepted document. An id, class name, option value
or keyword spelled `constructor`, `toString`, `valueOf`, `hasOwnProperty`
or `__proto__` crashed the engine or drew garbage, and now behaves like any
other word. Edge routing is about 13× faster on large figures, with the same
bytes. An `x-` option key on a timing `signal` line gets the RESERVED
diagnostic. The editor's repairs change no engine byte. Every gate tool now
refuses an unknown option instead of ignoring it.

**Specification text corrected.** `syntax-style.md` rule 2.2 states what the
engine accepts unquoted; `block`'s single-percent band is stated as
shorthand for `0..<pct>%`; `migrate.md` states the migrator's exit codes;
counts and rows in core §15.7 and experimental E0.1 are recounted. None of
these changes a rule. Each engine and editor change is entered in full,
with its measurements, in the development entries below. This paragraph is the summary that ships.

**`v0.5.4` — a `Z` release under this language version (2026-11-10).** The
language does not move: `figdown` stays `0.5`, no `.fd` gains or loses a
spelling, every existing conformance golden passes (eight cases are added),
and `read/0.5/` is reused byte-for-byte (core §13.7.3). What ships is a set of
refusals for inputs that were accepted and mis-drawn, drawing fixes for labels
and groups, the `sequence` and `timing` profiles, editor repairs, and a larger,
stricter gate set. **Four groups of changes act on documents that do not move
their header**, and none is version-gated.

1. **Refusals.** A second `cell (<r>,<c>)` line for one cell; a text with no
   header line; a quote inside an id, a quoted keyword or a quote in an enum
   position; a plain decimal too long to be a finite number (at any numeric
   position, and so a chart over a cell that holds one); a bare carriage
   return (a CRLF source is embedded as LF); `[tail]` and `[head]` on a
   `sequence` message; an empty `bundle` member. The shipped corpus has no
   instance of any of them.
2. **A chart over a non-finite number is refused.** Fix the cell.
3. **Some figures re-render.** Three or more labelled links between two nodes
   of one rank under horizontal flow; a group push that used to land two nodes
   on each other (some figures once refused for it now draw); a label that
   used to be clipped at the top or left edge; a `sequence` with line-counted
   boxes, a long `state`, a `note=` or a self `<->`, and a narrower canvas when
   the last column ends in a self-message label; a `timing` cell edge; `bar3d`
   ticks.
4. **Every drawn `sequence` message shaft gains `data-edge`, every scene SVG
   loses its unused arrow `<marker>`, and every artifact's version stamp
   changes.** Nothing a figure draws moves for these three reasons.

Everything else moves no accepted document. Each engine and editor change is
entered in full, with its measurements, in the development entries below. This paragraph is the summary that ships.

## 0.6  (2026-12-02, releasing as `v0.6.0`)

The sixth released language version, and the project's **fifth `Y`**. It adds
**four spellings**, every one gated at `figdown 0.6`: `<<` for a table cell
that merges into the cell on its left, `mark=highlight` for a table row mark,
`class=` on a timing `signal`, and `description=` on the block, topology,
flowchart and statechart node directives. It removes nothing from the language
a document that declares `figdown 0.1`–`0.5` can write: every document legal
at `v0.5.4` still parses, to the same model, under this release. Two spellings
that `0.5` accepted change meaning only for a document that **raises its header
to `figdown 0.6`**: an empty table segment (`||`) and the bare word
`highlight` become line errors there, each with the one-step fix named in the
message, and `node tools/migrate-figdown.js --write --to-0.6` rewrites a file
to the new spellings. Nothing makes a document raise its header.

**Four changes act on documents that do not move their header**, and none is
version-gated. They are the sentences to read first.

1. **A spelling withdrawn at `0.3` parses again under a `figdown 0.2` or older
   header**. The version gate engaged on adding and renaming a
   spelling and not on withdrawing one, so the header did not determine the
   language. This refuses less: a document that declared `figdown 0.3` or
   later behaves as before.
2. **A table column with an explicit width wraps its text to that width, and a
   node with an explicit width wraps its label**. A
   cell or label that used to run out of its box now breaks at the spaces
   inside it. Two shipped figures changed their drawing:
   `figures/census-summary` (one more line, 296 → 309 px high) and
   `examples/reference/experimental/flowchart` (two labels at 13 px, the canvas
   946 → 962 px high). To keep a cell on one line, give its column `auto`; to
   keep a label on one line, lengthen or drop the `width=`.
3. **A `block` of five or more nodes with no edge, group, rank, pin, external
   or bundle is dealt into a grid**. It used to draw every node
   in one lane. Two tracked sources change their drawing, both to a squarer
   figure; add a `rank` line to keep a list in one lane.
4. **Two overlapping node boxes now print a warning**. The
   figure is drawn exactly as before; the build prints `warning: Line N: …` and
   the library returns a `warnings` list beside `errors`.

Everything else refuses less or moves nothing: in `sequence` a `state` is
compared only with the previous `state` of the same container, so a real
transition back out of a fragment is no longer refused as a restatement; a diagnostic about an unresolved name may end ` — did you mean
"x"?` (advisory text outside the conformance contract); three
diagnostics name the fix they used to hide, a chain of about 6,000 nodes draws
instead of overflowing the stack, and detour routing on a figure with one hub
and N leaves is several times faster with the same bytes; one fault reports one error.

**The reading contract.** [`read/0.6/`](../read/0.6/reading.md) is the reading
contract for `figdown 0.6` and is the **live** one from this release on:
`read/0.5/` is frozen at the bytes `v0.5.4` shipped and is never edited again,
on the same terms as `read/0.1/`–`read/0.4/`.

**The editor.** The GUI editor ships with this release as a layout tool: every
layout expectation a currently supported `.fd` can state (position and size,
group membership and origin, rank, flow, pins and unpinning, table merges,
tiers, rows and columns, sequence fragments and ordering, timing signals and
gaps, annotations, bundles, regions and charts) can be set from the page, and
each control writes ordinary source text through one transaction that
re-parses the result and refuses an invalid one. [`EDITOR-LAYOUT.md`](../EDITOR-LAYOUT.md)
is the how-to, and `gate:editor-sweep` applies the controls to every example,
figure and conformance source. The header's version and genre and the `---`
section boundaries stay typed in the source by decision: they are not layout.
The editor changes no engine byte.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | `v0.6.0` — created by the release act |
| **runnable page** | `archive/0.6/figdown.html` — the published engine stamped `0.6.0` |

`node tools/archive-check.js --write 0.6` appends the `0.6` rows to
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv), after which `gate:archive`
holds them byte-frozen. An engine that stops at `0.5` rejects a `figdown 0.6`
document by name (`unsupported version "0.6"`), which is core §13.0.1's `Y` < `y`
branch working as specified. Each change above is entered in full, with its
measurements, in the development entries below. This paragraph is the summary
that ships.

## 0.7  (2026-12-18, releasing as `v0.7.0`)

The seventh released language version, and the project's **sixth `Y`**. It
adds **two things, both gated at `figdown 0.7`**: in `block` and `topology` an
`edge` may name a **group** as an endpoint (one relation with the group as a
unit, drawn ending on its band), and a `class` may set **line weight**,
`weight=thin|normal|thick`, which every member's outline or line and the
legend sample take. It removes nothing a document that declares
`figdown 0.1`–`0.6` can write, and adds no keyword and no genre. The group
endpoint is the first language number moved for a meaning rather than a new
spelling (core §13.7.2a records the exception). Nothing makes a document
raise its header.

**Three changes act on documents that do not move their header**, and none is
version-gated. They are the sentences to read first.

1. **A quoted `=` is text, and an option key carries no quotes**. A compact field `"C=0":1` is now the field
   `C=0`; a token whose key or `=` is inside quotes (`"fill"=red`,
   `fil"l=r"ed`) is no longer read as an option and is the line error
   `unexpected argument`. Write the key bare: `fill=red`. Parse over the 662
   tracked sources changed no model and no error set.
2. **Two line-drawing fixes**. The two edges of
   one node pair are no longer sent to a margin corridor as if they were one
   line drawn twice; and a straight line between two **pinned** nodes that
   face each other runs square across the gap when that line is clean.
   Seven shipped figures changed their drawing: `examples/quic` (below) and
   `examples/hash-chaining`, `examples/patterns/erd-a`,
   `examples/pvlan-flows`, `examples/showcase/tcp-state-machine`,
   `examples/srl-evpn-irb`, `examples/statechart/dhcp-client`, each by one to
   three lines becoming exactly vertical or horizontal. Move a pin to get the
   old slant back.
3. **A `bitfield` continuation box names its field**: the
   second box of a wrapped field reads `NAME (cont.)`, cut to a prefix and
   `…` when it does not fit. `examples/quic` is the shipped figure that
   changes.

Everything else refuses nothing new: under a header older than `0.7`, an edge
to a group and a `weight=` are line errors that name `figdown 0.7` and the
one-step fix; one fault under a too-old header reports one error; a "did you
mean" never suggests a key the header lacks; a group named in `rank` or a
`bundle` member is reported as a group.

**Known limit.** An edge to a group that skips a rank is routed round obstacles
rather than through the corridor router, so another long edge can cross its
arrowhead. Keep the other end in the next rank (`rank`, `pin`).

**Not in this release.** The rest of the endpoint model — an edge to a table,
row, cell or field (stage 2) and to an edge (stage 3) — moves to `figdown 0.8`
by owner decision (2026-12-18).

**The reading contract.** [`read/0.7/`](../read/0.7/reading.md) is the reading
contract for `figdown 0.7` and is the **live** one from this release on:
`read/0.6/` is frozen at the bytes `v0.6.0` shipped and is never edited again,
on the same terms as `read/0.1/`–`read/0.5/`.

**The archive (§13.5).**

| | |
|---|---|
| **tag** | `v0.7.0` — created by the release act |
| **runnable page** | `archive/0.7/figdown.html` — the published engine stamped `0.7.0` |

`node tools/archive-check.js --write 0.7` appends the `0.7` rows to
[`archive/MANIFEST.tsv`](../archive/MANIFEST.tsv), after which `gate:archive`
holds them byte-frozen. An engine that stops at `0.6` rejects a `figdown 0.7`
document by name (`unsupported version "0.7"`), which is core §13.0.1's `Y` < `y`
branch working as specified. Each change above is entered in full, with its
measurements, in the development entries below. This paragraph is the summary
that ships.

**`v0.7.1` — a `Z` release under this language version (2026-12-19).** The
language does not move: `figdown` stays `0.7`, no `.fd` gains or loses a meaning,
and nothing makes a document raise its header. **Fifteen changes alter how a figure
is drawn, how a library is used, or what a tool reports**; each is entered in full,
with its measurements, in the development entries below. Sixty-three of the sixty-three
shipped figures change their bytes (canvas, margins and number format), and the
list names every one whose drawing changes beyond that.

1. **Numbers in the drawing are written with at most two decimals**: `height="41.800000000000004"` is now `height="41.8"`. No
   mark moves by more than 0.005 px; 50 of the 63 shipped figures change
   bytes only in this way. Nothing in a document changes.
2. **Every figure's canvas and margins change**. The canvas is
   the ink plus 16 px on all four sides (it was 18, 8, 6 and 4), so every
   figure is drawn at a slightly different size and offset; the nine group
   outlines that touched the top edge are inside it. Parts of one figure and
   sections of one document sit a fixed distance apart, ink to ink. The
   unused `<pattern id="hatch">` is no longer written (61 of 63 shipped
   artifacts drop it), and a table's column widths and a timing diagram's
   name column are whole pixels. No node, edge or label moves relative to
   its neighbours and no pin changes; nothing in a document changes.
3. **A fillet no longer runs into an arrowhead**. A corner next
   to a line's last leg is rounded less when the rounding would leave less
   straight run behind the arrowhead than the head is long. Five lines in two
   shipped figures change their drawing: four in `examples/patterns/state-b`
   (the `reset` lines into `IDLE`) and one in `examples/statechart/dhcp-client`;
   the head now sits on a straight run. Nothing in a document changes.
4. **A line's end lands on the drawn outline**. A `rounded` node's
   corner is an arc, and a line that leaves or meets the node through that
   corner now ends on the arc, not on the bounding box a few pixels outside it;
   the two lines of a same-pair fan, a straight line shifted into a corner and
   the legs of a merge bus or a side channel end where the *shifted* line
   meets the node's real outline, on a box side, a rounded corner, an ellipse,
   a circle or a diamond alike. Eighteen shipped figures change their drawing,
   by up to about 5 px at an end (the list is in the entry below); a port
   square on a rounded corner is centred on the line's end. No node moves, no
   pin changes, and nothing in a document changes.
5. **A label keeps clear of a bundle ring, a group name, a threshold or band
   caption and another node's text, and is nudged off a group border**. The label pass used to see node boxes, arrowheads, port
   squares and the labels already placed; it now also prices a bundle's ring
   outline, a group's name, the fixed-position threshold labels and band
   captions, the text of other nodes and (lightly) a group's border line, so a
   label that sat on one of them may take another place beside its own line.
   One shipped figure changes its drawing, by one port name
   (`examples/reference/experimental/topology`); no node, line or pin moves,
   and nothing in a document changes.
6. **The gap beside a lane reads the labels of both neighbours**.
   The spacing between two adjacent members of a lane made room for the
   beside-label of the earlier one only; it now does so for the later one too,
   against its own size. Two shipped figures change their drawing
   (`examples/statechart/bfd-session`, `examples/patterns/flowchart-b`): a long
   back-edge's corridor runs 39 px and 5.5 px further out; no drawn node and no
   pin moves, and nothing in a document changes.
7. **A `flow left` or `flow up` figure has no leading margin the forward figure
    lacks**. The mirror of the main axis counted the last rank's
    trailing gap, so a mirrored figure began one gap in from the edge where the
    same figure under `flow right` or `flow down` begins at the edge. A figure with
    a node or group placed by `pin` keeps the old extent, because the
    shift would move its auto-placed nodes against the pinned ones and could add or
    remove a pin-geometry diagnostic. One shipped figure changes its drawing
    (`examples/telemetry-export`). No pin moves, and nothing in a document changes.
8. **A table's text has one ink**. Table titles and single-line cells
    were drawn in pure black and multi-line cells in `#1d1d1b`; every table cell
    and the title now use `#1d1d1b` (white on a dark cell fill). Sixteen shipped
    figures change, and each changes only the `fill` attribute of its table text:
    no position, size or canvas moves, and nothing in a document changes.
9. **A timing waveform is joined at its corners**. A signal's wave
    was drawn as separate one-cycle strokes, so each corner was two butt ends with a
    small notch missing on the outside; each unbroken run of `0`, `1`, `p` and `n`
    cells is now one connected stroke. Four shipped figures change their drawing
    (`examples/patterns/timing-a`, `examples/patterns/timing-b`,
    `examples/reference/experimental/timing`, and the timing block inside
    `examples/reference/experimental/block-experimental`): the notch at each corner
    is filled, the same colour and width as before. No position, size or canvas
    moves, and nothing in a document changes.
10. **A band inside a rounded group follows the group's corner**. A
    `band` aimed at a group and meeting the group's edge was drawn as a plain
    rectangle, so its square corners showed outside the group's rounded corner.
    The corners on the edge it meets are now rounded with radius
    `min(10, band thickness)`; a band that touches no edge of the group is still a
    rectangle. One shipped figure changes its drawing (`examples/partition-map`):
    the two square corners at the foot of the group are gone. No position, size or
    canvas moves, and nothing in a document changes.
11. **A sequence guard sits clear of the separator above it**. The
    dashed rule that opens an operand and the guard under it were 9 px apart,
    which left about 1.5 px between the rule and the capitals of the guard. The
    guard now sits 6 px lower in every operand, the first included, and each
    operand's header is 6 px taller so the first message keeps its distance.
    Three shipped figures change their drawing (`examples/sequence/dhcp-lease`,
    `examples/sequence/fragment-operators`,
    `examples/reference/experimental/sequence`): every guard moves down, and the
    rows below an operand move down 6 px per operand above them, so those
    canvases grow in height (`dhcp-lease` by 30 px, `fragment-operators` by 54,
    `reference/experimental/sequence` by 12). No width changes, and nothing
    in a document changes.
12. **Three arrows into one box are one trunk when the boxes are pinned, too**. The merge bus (three or more arrows with one label and one
    style arriving at one box, drawn as one trunk with one arrowhead) used to
    refuse any arrow with a pinned end, and one fan-in that could not be merged
    kept every other fan-in of the figure from merging. A pin now places a box
    and nothing else, and a fan-in that cannot be merged is drawn as it was
    while the others merge. No shipped figure changes. A figure of yours with
    a fan-in of three or more between pinned boxes may be drawn with a trunk
    when it is rebuilt; `build-svg.js --check` names each one. Nothing in a
    document changes.
13. **Two long lines that end on one side of a box no longer share a point**. A line routed round the figure in a margin corridor took the
    middle of the side it ended on, so two of them left a box as one line, or
    arrived in one arrowhead. They now end side by side, 14 px apart. No shipped
    figure changes. A figure of yours with two such lines on one side may be
    drawn with the ends apart when it is rebuilt; `build-svg.js --check` names
    each one. Nothing in a document changes.
14. **A long edge no longer grazes the node beside it**. An edge
    that spans two ranks is first drawn through a waypoint on every rank and then
    pruned to a straight line when that line clears every node. When only the two
    ends were left, each end moved to the border point facing the other and was
    checked against the other's old place, so the pair could move together until the
    line sank 2 px into a neighbouring node's corner. The two-point line is now
    judged against boxes grown by 4 px and keeps its earlier ends when it fails. No
    shipped figure changes; 12 of 865 private figures do, with fewer ends close
    together. Nothing in a document changes.
15. **The library exports its style tokens**. `dist/figdown.js` and
    `dist/figdown.mjs` export `tokens`, the engine's frozen table of default inks,
    sizes, stroke widths and radii, as read-only data for tools that check a
    drawing. It is not an option and changes no output.

**Known limits of the canvas change (item 2).** A figure whose nodes are placed by
`pin`, and some `statechart` and shape layouts, keep an empty band of about 20 px
above the ink on top of the 16 px margin, so the top margin is larger than the
other three there (22 of 253 figures measured). The merge bus of item 12 leaves the
lane width of the lanes it replaces as empty canvas on one prototype. In a
`flow left` or `flow up` figure a pair of nodes with several labelled links and
no node beyond them can draw two labels over each other, because the label pass
keeps a label off the left edge of the canvas; `flow right` already did so.
None of these is a change in meaning; all are recorded for a later release.

**`v0.7.2` — a `Z` release under this language version (2026-12-25).** The
language does not move: `figdown` stays `0.7`, no `.fd` gains, loses or changes a
meaning, no check is added, no error text changes, and nothing makes a document
raise its header. **Twenty changes alter how a figure is drawn, how the library
is used, or what a tool reports, one is a rule of the specification, and one
corrects the canonical model.** All
sixty-three shipped figures change, and the canvas size changes in 52.

**Text is now measured, so an existing check can give another answer.** Boxes
differ by a few pixels, and a figure close to a layout check (a pin on or inside
another node or group, a group that would enclose a non-member) can cross it in
either direction. None of the shipped figures or conformance cases changes verdict.
Of 1,211 figures of a larger private set that `v0.7.1` drew, 2 (copies of one
figure) are refused, and one that was refused is drawn. Repair: move the pin the
message names.

1. **Every figure has an opaque white ground**, a rectangle the size
   of the canvas under everything else. Dark fills chosen to suit a dark page now
   sit on a white card.
2. **Text is measured and the font is named**. Boxes, labels, legend
   entries and table columns are sized from a table of glyph widths of the
   Helvetica/Arial class, not from a count of characters, and the root
   `font-family` lists five families with those widths. The canvas size changes in
   52 figures, and its width by more than 8 % in 21; boxes with capitals grow, most
   tables shrink.
3. **Text fits by whole sizes**. The distance between lines is a
   whole number of pixels, so a node of several lines is 1 px taller per added
   line. Text too wide for a stated extent steps down a fixed ladder, to 8 px in a
   node and 7 px in a bit field; what still does not fit is drawn at that size with
   no warning. A pinned diamond keeps the width and height it states. Seventeen
   figures change.
4. **The legend is a key in columns**: two to four, or one entry per
   row. It is no wider than the drawing (or 420 px), and a long entry wraps.
   Sixteen figures change.
5. **Arrowheads are smaller and follow the line's weight**: 8.5 × 6.5 px
   at the width of item 6, where every head was 10.1 × 11.2. The shaft ends inside
   the head, and parallel lines of one pair are 12 px apart (they were 7) where the
   nodes have room. Thirty-three figures change.
6. **Node outlines are heavier and darker, lines lighter, type sizes
   whole**. An outline is 1.25 px `#6b6a66` (it was 1 px `#8a8880`, 1.8 px on
   a `rounded` node), a line 1.3 px (it was 1.6), and text 15, 13, 12, 11, 10 or
   9 px. Sixty figures change.
7. **Sequence guards and labels of long messages keep clear of
   lifelines** where the row has room. Three figures change.
8. **A label that a line still crosses has a translucent ground**, so
   the line can be followed through it: 6 labels in 5 figures.
9. **A label's outline has the colour of its ground**, not always
   white: 27 labels in 7 figures. A label across two grounds keeps the white one.
10. **A cylinder is drawn as a cylinder, corners are smaller, and the legend's line
    sample is longer**. Groups, line bends and `rounded` nodes of
    several lines have an 8 px radius (they were 10, 10 and 14); the sample is
    24 px (it was 16). Thirty-seven figures change, two of them with a cylinder.
11. **A bit field's coloured cell has one outline, and the ruler has
    ticks**. Thirteen figures change.
12. **A table's header rule is stronger, and its inner vertical rules are lighter**
    in tables of four columns or fewer. Fifteen figures change.
13. **A timing diagram has a time grid, a gap mark in each lane, and one box per run
    of unknown cycles**. Four figures change.
14. **Return lines that end on one side of a box take slots 14 px
    apart**, and no longer share a point. No shipped figure changes; one of
    yours may, and `build-svg.js --check` names it.
15. **A nearly straight line is straight**: ends on opposite sides at
    most 6 px out of line take one coordinate. Four figures change.
16. **A port name keeps off its node's text** where a clean place
    exists. Four figures change; names closer than 2 px fall from 25 to 4. The
    source of `examples/srl-evpn-irb` changes too: its bridge domains are 82 px high.
17. **Two labels on one text line keep a word gap, and the legend's line sample has
    the width of the line it stands for**. Five figures change: two by
    a label, three by the sample.
18. **A line break is drawn as one, a wide pill stays on the canvas, and every line of
    a merge bus ends inside the head**. A `\n` in a class
    label, a title, a field name or a bit field's `present=` gives lines, and in a
    place that holds one line (a group name, a signal name) a space; the two words
    used to be glued together and could be cut. Five figures change, by the bus. A label on a dark ground keeps its white
    outline where its ink has too little contrast with the ground (a correction to
    item 9). Where white would not help, as with yellow on a mid grey, the outline is a
    darker shade of the ground; and a group's title on a mid-tone fill is drawn in the
    text colour, not in the muted grey. No shipped figure changes by these two.
19. **Names in equal boxes of one bit-field row share a size** when they must
    shrink: the eight flags of `examples/showcase/tcp-header` are all 8 px,
    where they were 7, 8 and 10. One figure changes.
20. **The library's style tokens and the tools change.** `tokens` loses
    `swNodeRounded`, `rCylinder`, `arrowLen`, `arrowHalf` and `seq.rPill` and gains
    names for the new marks. `build-svg.js --check` uses the render options each
    `.svg` records and exits 2 when the paths hold no `.fd`. `npm test` runs through
    `tools/run-gates.js`.
21. **Core §13.7.2c rules when an input that was drawn wrongly may be refused.** It is
    honoured where it can be. If it cannot, and the old drawing misstated the
    source, it is refused under every declared version before `v1.0.0`, and from
    `v1.0.0` only from the language version that introduces the refusal. Core §13.0
    and §13.0.5 name it as their one exception. Nothing in this release uses the rule.
22. **The canonical model carries a node's `description=`** (core §12.2). The option
    has been legal since `figdown 0.6`, but the model and its schema left it out, so
    `tools/figdown-diff.js` called a change to it `comment-only`. It is now reported
    as a change of meaning. The key appears only where the source writes it. A
    program with its own copy of the model schema takes the new one.

**Known limits of this release.** On a host with none of the five font families,
text can be wider than its box (about 12 % with DejaVu Sans). Six labels in five
shipped figures are still crossed by a line, and four port names in three stand
within 2 px of their node's text. A `sequence` document may carry options that are
accepted and not drawn: an undeclared `class=`, `style=` on an operand, `stroke=`
and `class=` on a first operand, `in=` on a lifeline; and a class's `style=` and
`weight=` do not reach a `timing` waveform. A `flow down` figure in which
a group holds every second of many unconnected nodes is far too wide. A very dense
scene with many labels can take up to about three times as long to draw. The limits
listed under `v0.7.1` remain. None of these is a change in meaning.

## Entry format

```
## <from> → <to>  (<date>, <decision ref>)
Change:  what changed, semantically
Rule:    the mechanical rewrite (regex/algorithm); mark NON-MECHANICAL
         steps explicitly if any
Example: before → after
```

`<decision ref>` cites a decision ID defined in
[`decisions/registry.md`](../decisions/registry.md).

## 0.1 → 0.2  (2026-08-12, what a document must change to declare `figdown 0.2`)
Change:  **NOTHING IS FORCED. A `figdown 0.1` document does not have to
         move.** Every document that was legal at `v0.1.8` parses to the
         same model under this release — `figdown 0.1 flowchart` writing
         `edge` included, and deliberately so. That is `core.md` §13.0
         keeping its first real test: only a MAJOR version may remove, so
         **no `0.x` release may drop it**. It is supported until v1.0,
         where removing it would be a scheduled act with its own entry in
         this log and a named diagnostic. Nothing in this entry is owed by
         a document that stays where it is.

         The rest of this entry answers one question: **what must change
         in a document whose header you want to read `figdown 0.2`?**

         **One word, in one genre.** Under `flowchart`, `figdown 0.2`
         spells the connector `flowline`, so a section that raises its
         header rewrites its connector lines with it. The two move
         together or the section does not parse, and each version accepts
         exactly one spelling: `edge` under `figdown 0.2 flowchart` is a
         line error naming the word to write, and `flowline` under
         `figdown 0.1 flowchart` is a line error naming the version that
         carries it.

         | genre | under `figdown 0.1` | under `figdown 0.2` |
         |---|---|---|
         | `block`, `topology` | `edge` | `edge` |
         | `flowchart` | `edge` | `flowline` |
         | `statechart` | the genre requires `figdown 0.2` | `transition` |

         **`block` and `topology` keep `edge` at every version, and
         `node` is unchanged in every genre that has it.** The rename is
         per genre, not language-wide, and `edge` is not retired: a
         `figdown 0.2 block` or `figdown 0.2 topology` section writes
         `edge` exactly as it did before, and writing `flowline` there is
         a line error of its own. Do not migrate them by analogy — one
         genre's connector word moved, and only at `figdown 0.2`.

         **`statechart` becomes available, and it is a capability rather
         than an obligation.** `figdown 0.2` adds an EXPERIMENTAL genre
         for state machines
         ([`genres/experimental/statechart.md`](genres/experimental/statechart.md)),
         reachable only from `figdown 0.2` — `figdown 0.1 statechart` is
         a line error naming the version. No existing document has to
         become one, and moving a document to `figdown 0.2` does not
         start the question. Reclassifying is an AUTHOR judgement and
         never a mechanical one: do it when the nodes are modes the
         machine is IN rather than steps it performs, and not because the
         figure has cycles or self-loops, neither of which identifies a
         state machine. A figure that does move writes `state` and
         `transition` where it wrote `node` and `edge`, and
         `tools/migrate-figdown.js` rewrites those two words once the
         header names the genre; the reverse costs the same.

         **Nothing else changes.** The declared version reaches exactly
         two decisions in the engine — which genres a header may name,
         and which word `flowchart` spells its connector with. Every
         other keyword, option key, default, diagnostic and model field
         is identical under `figdown 0.1` and `figdown 0.2`.

Rule:    **MECHANICAL, scoped BY GENRE and BY VERSION, and the header
         moves with the keyword.** `tools/migrate-figdown.js` performs
         all of it. Read the genre and the version from each
         `figdown <ver> <genre>` header, then, on **line-initial keyword
         position only** (never inside a label, a comment or an option
         value):

           genre `flowchart`, section declaring 0.1, section writes a
           connector:      ^(\s*)figdown(\s+)0\.1(\s)  → $1figdown$20.2$3
                           ^(\s*)edge\b                → $1flowline
           genre `block`, `topology`, any non-scene genre, or a
           `flowchart` section writing no connector:      NO CHANGE
           before the first header (genre unknown):       NO CHANGE

         **The bump is per SECTION and happens only where a connector
         actually appears.** In a multi-section file each `figdown` header
         re-scopes the rule for the lines that follow it, so a
         `figdown 0.1 flowchart` section carrying connector lines comes
         out `figdown 0.2 flowchart` while a `figdown 0.1 block` section
         in the same file keeps its version AND keeps `edge`. Declaring
         the LOWEST version that carries what the section needs is the
         rule: a higher declaration narrows the set of engines that will
         read it and buys nothing. A `flowchart` section that draws no
         connector needs no `0.2` vocabulary and is left where it is.

         Idempotent by construction — no output spelling appears in a
         source position of the table, and a section already declaring
         `figdown 0.2` is left alone. A document that an earlier run
         rewrote to `flowline` and left at `figdown 0.1` has its header
         raised on the next run, which is the corpus case fixture 122
         pins; fixture 123 asserts that a `block` + `topology` document
         comes out byte-identical.

Example: `figdown 0.1 flowchart` → `figdown 0.2 flowchart`
         `edge acl -[deny]-> fwd` → `flowline acl -[deny]-> fwd`
         (`tools/migrate-fixtures/121-flowchart-edge-to-flowline.fd`; the
         drawing is unchanged)

Classification: COMPATIBLE — `figdown 0.2` ADDS and removes nothing.
         Every `figdown 0.1` document parses to the same model as it did
         at `v0.1.8`, every `figdown 0.1` conformance golden passes
         unmodified, and nothing becomes UNAVAILABLE:
         [`archive/0.1/figdown.html`](../archive/0.1/figdown.html) and
         [`read/0.1/`](../read/0.1/reading.md) are byte-untouched and
         `gate:archive` holds them so.

Ruling:  `STATECHART-GENRE-SCOPE`, `GENRE-CONNECTOR-SPELLING`, `GENRE-NODE-SPELLING`, `KEYWORD-RENAME-SCOPE`.

## 0.2 → 0.3  (2026-08-13, what a document must change to declare `figdown 0.3`)
Change:  **SOMETHING IS FORCED THIS TIME, AND IT IS NOT THE HEADER.** A
         `figdown 0.2` document parses unchanged under this release only
         if it used **none** of the spellings withdrawn below. Those
         withdrawals do not read the declared version, so **staying at
         `figdown 0.2` does not escape them**: a document that wrote one
         of these words stops parsing against this engine whatever its
         header says, and the fix is to the document, not to the number.
         That is the sentence to act on first. Everything else in this
         release is a capability rather than an obligation, and `note=`
         is the only reason a header ever has to move.

         **Superseded at 0.5 (owner decision 2026-11-13).** The
         withdrawals below DO read the declared version now: a `figdown 0.2`
         document that writes one of them parses and draws as it did under
         `v0.2`, and "staying at `figdown 0.2` does not escape them" is no
         longer true (core §13.7.2b). The list is still the list of what a
         document must give up to declare `figdown 0.3`. Everything below
         describes `v0.3.0` through `v0.5.4`.

         **1. THE WITHDRAWALS — what a `figdown 0.2` document may have
         written that a `figdown 0.3` document may not.** Subject
         vocabulary is now declared PER GENRE: a spelling accepted by
         several genres was several independent declarations, never one
         inherited, and a common word can already carry a precise and
         different meaning inside a genre's own domain. Each genre kept
         only the words its domain can defend.

         | genre | withdrawn from it | what an author writes instead |
         |---|---|---|
         | `block` | `bundle`, `plane` | a link bundle is a `topology` figure — author that section as `topology`; otherwise delete the line and let the parallel edges stand |
         | `topology` | `threshold`, `band`, `plane` | `block` is the only genre that still declares the two markers — author that section as `block` |
         | `flowchart` | `group`, `threshold`, `band`, `bundle`, `plane`, and the option key `in=` | `class=` for what `group`/`in=` expressed; delete `threshold`, `band` and `bundle` outright |
         | `statechart` | `group`, `external`, `threshold`, `band`, `bundle`, `plane`, and the option key `in=` | `class=` for what `group`/`in=` expressed; the genre declares no subject vocabulary at all, so an out-of-figure endpoint is either part of the machine — a `state` — or it is prose |

         **`block` and `topology` keep `group`, `external` and `in=`, and
         `topology` keeps `bundle`.** The withdrawal is per genre and per
         word; do not migrate a genre by analogy with its neighbour.

         **`plane` is withdrawn from the LANGUAGE, not from a genre**, and
         the `plane=` and `z-index=` option keys go with it — `z-index=`
         was legal on `plane` and nowhere else, and with no way to declare
         a plane, `plane=` had one legal value left. There is **no
         replacement spelling**. Delete the line and delete every `plane=`
         that referenced it: paint order is document order, so the drawing
         is unchanged unless the planes were written out of document
         order — check the result. Where the layer was a claim about the
         SUBJECT — an overlay, a control plane, a management network —
         that meaning is a `class` whose LABEL states it (core §5).
         **`class` carries what `plane` never did**: the keyword's one
         authored use in the corpus was measured **inert** — stripping it
         and its references left the drawn markup the same byte count,
         one edge index apart, because `class=overlay` was already
         carrying the overlay's whole visual identity.

         **`group` and `in=` are one item read twice.** Both stated
         MEMBERSHIP, and once `flowchart` and `statechart` stopped
         declaring a `group` every value of `in=` in those genres was a
         dead end no spelling could satisfy, so the key was withdrawn
         with the keyword rather than left pointing at nothing. `class=`
         is what expresses membership there now: declare a `class` whose
         label names the phase or the category and write `class=` on each
         member — it earns a legend entry and applies to every member at
         once. In `statechart` the spelling is additionally **reserved**:
         `in=` is expected back with a `state`-id domain if composite
         states are earned, so writing it today would teach the wrong
         model in the exact spelling kept for the right one.

         **2. `note=` — the one construct that requires raising the
         header.** `figdown 0.3` adds the DRAWN annotation, and it is
         gated: under `figdown 0.1` or `figdown 0.2`, `note=` is a line
         error naming the version and the one-step fix. The gate's reason
         is **specific to this key**, not the generic "a new key needs
         one": `note=` has a PRIOR MEANING on the record. It was the
         retired spelling of `description=`, and that retirement's own
         diagnostic told authors to write `description=` for a tooltip
         that is never drawn. An engine that accepted `note=` under a
         `figdown 0.2` header would repaint that author's tooltip as
         **ink on the page** — core §13.0.1's named hazard, *a figure
         that looks right and means something else*. A key that had never
         been spelled before would carry no such risk and would need no
         gate.

         A document that wants a drawn annotation therefore raises the
         section header to `figdown 0.3` and writes `note="…"` on the
         annotated element's own line: `node` and its role siblings
         `process` / `decision` / `terminator`, `state`, `group`, the
         connector under each of its three spellings, and `title` —
         which gains its first option key. Attachment is by syntactic
         position and the author does not place the box. **A document
         that wants none of this is untouched**, and declaring the
         LOWEST version that carries what the section needs is still the
         rule.

         **`field` refuses `note=` at every version**, and the refusal
         states the AUDIENCE division rather than naming a replacement:
         `description=` reaches the machine and draws no ink beyond a
         tooltip, `note=` reaches the human and always draws. Neither is
         a fallback for the other, and writing both on one element is
         legal and meaningful.

         **3. `in=` on `threshold` and `band` resolves a REGION id, and
         owes nothing.** `threshold "Max" in=q offset=50%` over a `table
         q` used to answer `unknown target "q"`; it now resolves. This is
         a widening of the value domain, not a new sense and not a new
         spelling, and it is **ungated** — it parses under `figdown 0.1`
         and `figdown 0.2` exactly as under `figdown 0.3`. No previously
         valid document changes meaning and none becomes invalid: the
         only documents affected are ones that produced no figure at all.
         **A widening that makes a previously erroring document parse
         creates no migration obligation**, which is precisely the
         discriminator against `note=` above — that key had a prior
         meaning, this has no prior anything.

         **4. What is NOT in this entry, and why.** The release also
         corrected one diagnostic's WORDING: the `flowchart` connector
         message claimed `flowline` was ISO 5807's spelling, and the
         standard's own name for that symbol is *Line*. The keyword, its
         `figdown 0.2` gate and the advice the message gives are all
         unchanged, no document that parsed stops parsing, and no
         rendered figure changes — **no author acts on it**, so it is not
         a migration item. (If you quoted the old sentence in your own
         documentation, its claim about ISO 5807 was wrong.) The
         retirement messages for `layer`, `layer=` and `z=` were
         rewritten in the same release to end in the withdrawal rather
         than at a spelling that is gone; those three were already
         retired before `figdown 0.1` shipped, so no `figdown 0.2`
         document can contain one and nothing is owed there either.

Rule:    **NON-MECHANICAL for every withdrawal, and
         `tools/migrate-figdown.js` deliberately rewrites none of them.**
         It REPORTS them — `withdrawn-from-genre` for a keyword,
         `withdrawn-opt-from-genre` for `in=`, `withdrawn-plane` for the
         `plane` family — because the fix is a decision about the figure
         that no tool may make unattended, and a rewrite whose output no
         longer parses is worse than none. Four author actions cover the
         whole entry:

           DELETE            `plane`, every `plane=` that referenced it,
                             and `z-index=`; and `threshold` / `band` /
                             `bundle` in a genre that no longer declares
                             them when the figure has nowhere to move to.
           RE-GENRE          `threshold` / `band` become a `block`
                             section; `bundle` becomes a `topology`
                             section. A multi-section file may hold both,
                             so this costs a header, not a document.
           RE-EXPRESS        `group` and `in=` under `flowchart` or
                             `statechart` become a `class` declaration
                             whose label names the phase or category,
                             plus `class=` on each member.
           RAISE THE HEADER  only for `note=`, and only in the section
                             that writes it.

         **The header does not move for any withdrawal.** Raising a
         section to `figdown 0.3` neither causes nor cures one, and
         leaving it at `figdown 0.2` does not defer one. `block` and
         `topology` documents that used none of the withdrawn words are
         unaffected in every respect and need no run of the tool.

         One tool behaviour is worth knowing before you run it: the old
         `note=` → `description=` rewrite was line-agnostic and is now
         narrowed to `field` lines, which is the only directive where
         `note=` was ever legal. Running the tool on a document with a
         drawn note no longer converts that note into a tooltip.

Example: `figdown 0.2 topology` … `plane overlay "VXLAN tunnels" z-index=2`
                                   → DELETE the line, and delete every
                                     `plane=` that referenced it; the
                                     drawing is unchanged
         `figdown 0.2 topology` … `threshold "Max" in=leaf1 offset=50%`
                                   → error naming the withdrawal; author
                                     that section as `block`
         `figdown 0.2 flowchart` … `process a "A" in=g`
                                   → error naming the withdrawal; write
                                     `class ingress "Ingress phase"` and
                                     `process a "A" class=ingress`
         `figdown 0.2 statechart` … `bundle b "pair" a--b,c--d`
                                   → error; the genre declares no subject
                                     vocabulary, and two transitions
                                     between one pair of states are two
                                     different triggers
         `node a "A" note="valid only while the port is up"`
                                   → legal under `figdown 0.3`; under
                                     `figdown 0.2` it is a line error
                                     naming the version
         `threshold "Max" in=q offset=50%`  where `q` is a `table` region
                                   → parses under `figdown 0.2` too;
                                     nothing to migrate

Classification: **ADDITIVE where the compatibility promise reaches,
         BREAKING outside it — and the break is real.** `note=` adds a
         key behind a version gate and removes nothing; the `in=`
         widening removes nothing. The withdrawals are free of the
         promise: `topology`, `flowchart` and `statechart` are
         EXPERIMENTAL, each genre document stating in its own header that
         the genre "is outside the conformance surface and outside the
         compatibility promise" and "may change or be withdrawn in a
         later `0.x` without a migration entry", and in `block` — the one
         NORMATIVE scene genre — both withdrawn words were EXPERIMENTAL
         rows in that document's own keyword-status table. **Free is not
         harmless.** A document that used one of these spellings stops
         parsing, at any declared version, and this entry exists because
         a reader is owed the list rather than a silent change to the
         accepted surface. Nothing becomes UNAVAILABLE:
         [`archive/0.1/figdown.html`](../archive/0.1/figdown.html) and
         [`read/0.1/`](../read/0.1/reading.md) are byte-untouched,
         `read/0.2/` freezes here on the same terms, and `gate:archive`
         holds them so — an archived engine is where a withdrawn spelling
         still runs.

Ruling:  `DRAWN-ANNOTATION-FORM`, `MARKER-TARGET-KINDS`, `SUBJECT-VOCABULARY-SCOPE`, `SCENE-KEYWORD-MEMBERSHIP`, `PAINT-ORDER-CONSTRUCT`, `RESERVED-SPELLINGS`, `MEMBERSHIP-KEY-ACCEPTANCE`.

---

## 0.3 → 0.4  (2026-08-17, what a document must change to declare `figdown 0.4`)
Change:  **NOTHING IS FORCED BY THE HEADER, AND TWO THINGS ARE FORCED
         WITHOUT IT.** A `figdown 0.3` document does not have to move: every
         document legal at `v0.3.2` parses to the same model under this
         release, no keyword is renamed or retired, and `figdown 0.4` buys
         exactly one thing — the `sequence` genre. But **two changes in this
         release do not read the declared version at all**, so staying at
         `figdown 0.3` does not escape them. Those are items 1 and 2, and
         they are the only sentences here an author may have to act on.

         **1. A `class` must not declare paint that cannot reach the member
         that joins it — and that check now runs over ALL TEN collections
         that accept `class=`** (`CLASS-CHANNEL-REACH`). The rule is `INTERIOR-LESS-ELEMENT-PAINT`'s and its shape is unchanged; until this release the loop
         ran over `edge`s only, so a class joined by a `message`, a
         `fragment`, an `operand`, a `field` or a `cell` was never checked.
         The channel sets are derived from what each renderer actually
         READS — a key the drawing never consults is not a channel the
         member has:

         | member | channels it has |
         |---|---|
         | `node` `group` `lifeline` `state` | `fill` `stroke` `style` |
         | `edge` `message` | `stroke` `style` — no interior |
         | `fragment` `operand` | `stroke` `style` — a frame over its members |
         | `field` `cell` | `fill` `stroke` — `style=` left both at 0.1 (`STYLE-KEY-SCOPE`) |

         Two forms are line errors, both of them declared paint that cannot
         arrive: `fill=` with no `stroke=` on a class an interior-less member
         joins, and — new here — a class **all** of whose channels the member
         lacks, reachable today as a `style=`-only class on a `field` or a
         `cell`. A member with all three channels can never fail either form.
         **Measured over all 524 `.fd` in the repository, this finds zero
         instances**; you are only affected if your own figure joins a
         paint-declaring class from one of the five newly-reached
         collections. Both messages name the key to add.

         **RETIRED IN THE SAME RULING, and it only ever legalises: a class
         that declares NO paint at all is no longer a line error anywhere.**
         From 0.1 to 0.4, `CLASS-PAINT-REQUIREMENT`'s second half made `class p
         "Path"` plus `edge a -> b class=p` an error. `CLASS-CHANNEL-REACH` withdraws it: the
         harm `CLASS-PAINT-REQUIREMENT` named was "shows nothing in the legend", and `CLASS-PAINT-REQUIREMENT`'s own
         release made the derived legend draw the meaning with no swatch, so
         the rule had already been paid off by its own increment. A
         meaning-only `class` is now legal on every collection, as it has
         always been on `field`. **No document is invalidated by the
         retirement and none needs a rewrite for it.**

         **2. A `group` band that would enclose a non-member is refused
         rather than drawn**. A `group` renders as a band and the
         reader's rule is *inside the box is in the group*; of the 34
         published figures declaring a `group`, **2** drew a band around a
         node their own source never put in it, with no diagnostic. Who
         chose the position decides what happens now: if **auto-layout**
         chose it, the engine places the members contiguously and moves the
         intruder clear — silent, no author action, no syntax. If **a `pin`**
         chose it, the freedom is gone and the renderer reports a
         GEOMETRY-TIME error naming the `pin` line and the enclosed node, and
         **renders nothing**. This is a new error class raised by the
         RENDERER rather than the parser, because `parse` cannot see a
         coordinate; core §2.2 states the containment guarantee normatively
         and §8 opens the class. **A caller that writes `.svg` files MUST
         treat a non-empty render-diagnostic list exactly as it treats a
         non-empty parse-error list** — if you have your own build script,
         that is the one integration change this release asks for.

         **3. `sequence` — the one capability that requires raising the
         header.** `figdown 0.4 sequence` is a new EXPERIMENTAL genre for
         interaction diagrams
         ([`genres/experimental/sequence.md`](genres/experimental/sequence.md)),
         reachable only from `figdown 0.4`. Its source standard is OMG UML
         2.5.1 clause 17, on ISO ground because ISO/IEC 19505-2 publishes the
         same clause (`SEQUENCE-SOURCE-STANDARD`). It declares five keywords — `lifeline`,
         `message`, `state`, `fragment`, `operand` — and **no new option
         key**; §10's registry is byte-unchanged, which is why this `Y` adds
         a genre token and nothing else. Message order is TOTAL, and the
         divergence from both source standards is declared rather than
         hidden (`SEQUENCE-ORDER-MODEL`). Three spellings a reader might expect are REFUSED by
         name: `gap` (`SEQUENCE-TIME-GAP`), `group` (`SEQUENCE-PARTICIPANT-GROUPING`) and `lost=` (`UNDELIVERED-MESSAGE-MARKING`) — under
         `sequence`, `class` is what carries the meaning those would have
         carried, and a meaning-only `class` is that genre's designed idiom,
         which item 1's retirement is what makes legal.

         `figdown 0.3 sequence` answers `genre "sequence" requires figdown
         0.4 (this document declares 0.3) — write: figdown 0.4 sequence`. It
         is not `unknown genre`, which would send an author hunting a typo,
         and it is never a silent promotion to `0.4`, which core §13.7
         forbids. **A document that wants none of this is untouched**, and
         declaring the LOWEST version that carries what the section needs is
         still the rule — the showcase's own ARP figure stays `figdown 0.1`
         deliberately, for exactly that reason.

         **4. What is NOT in this entry, and why.** The release also corrects
         one diagnostic's WORDING: the retired-`boundary` message attributed
         «boundary» to UML, and the stereotype occurs zero times in OMG UML
         2.5.1 and zero times in ISO/IEC 19505-2 — it belongs to the
         Entity-Control-Boundary analysis pattern. The keyword is still
         retired, `external` is still what replaces it, the advice is
         unchanged, no document that parsed stops parsing and no figure
         changes, so **no author acts on it** and it is not a migration item.
         (If you quoted the old sentence in your own documentation, its claim
         about UML was wrong.) Likewise not migration items: the editor's
         direct-manipulation half no longer authors line errors under
         `sequence` — a GUI fix writes text you
         could always have written by hand — and `gate:standards`, which now
         requires a register row behind every claim this project makes about
         an external standard. Both change what the project ships, neither
         changes what a document must say.

Rule:    **NOTHING TO REWRITE, and `tools/migrate-figdown.js` gains no rule.**
         Nothing was renamed, retired or moved, so there is no document the
         tool could correctly change — the third `Y` in a row for which that
         is the honest answer. Three author actions cover the whole entry,
         and the first two apply only if a check fires against your own
         figure:

           ADD THE MISSING KEY   a class a `message` / `fragment` /
                                 `operand` / `field` / `cell` joins that
                                 declares only channels the member lacks:
                                   class k "K" fill=#eee
                                 →  class k "K" fill=#eee stroke=#333
                                 Keep `fill=` on the same class when members
                                 that HAVE an interior also join it — one
                                 class carries one meaning for heterogeneous
                                 members, which is why the test is per
                                 channel.
           MOVE THE PIN          `pin puts "<id>" inside the band of group
                                 "<g>"` means the drawing was already saying
                                 `<id>` is a member of `<g>`. Move the `pin`
                                 clear of the group's extent, or say what the
                                 drawing says and write `in=<g>`.
           RAISE THE HEADER      only for `sequence`, and only in the section
                                 that declares it.

         **The header does not move for items 1 or 2.** Raising a section to
         `figdown 0.4` neither causes nor cures either, and leaving it at
         `figdown 0.3` does not defer either. A document that joins no
         paint-declaring class from a newly-reached collection and pins no
         node into a band is unaffected in every respect and needs no run of
         the tool.

         **Rebuild your artifacts.** `data-engine-version=` moves and, for
         one reference figure, two band origins move with it; every other
         drawing in this repository is byte-identical apart from the stamp.

Example: `figdown 0.4 sequence`      → parses; the genre is EXPERIMENTAL
         `figdown 0.3 sequence`      → genre "sequence" requires figdown 0.4
                                       (this document declares 0.3) — write:
                                       figdown 0.4 sequence
         `class k "K" fill=#eee` + `message c -> s "m" class=k`
                                   → line error naming the member and the
                                     key to add; before this release it
                                     parsed clean, painted none of the fill,
                                     and put `k` in the legend anyway
         `class v "Vendor" style=dotted` + `field "Flags":6 class=v`
                                   → line error: every channel the class
                                     declares is one a `field` lacks
         `class dropped "Sent, never delivered"` + `message a -> b class=dropped`
                                   → LEGAL, and newly so under `sequence`;
                                     an unpainted meaning is that genre's
                                     idiom, not an omission
         `group g "Box"` / `node a "A" in=g` / `node m "M"` / `node b "B" in=g`
                                   → `a` and `b` are placed adjacent and `M`
                                     sits outside the band; before, `M` was
                                     drawn inside the box with no diagnostic
         `pin` fixing a non-member inside a group's extent
                                   → geometry-time error naming the `pin`
                                     line and the node; nothing is rendered
                                     and no artifact is written

Classification: **ADDITIVE at the language surface, and one figure becomes
         UNAVAILABLE.** `sequence` adds a genre token behind a version gate
         and removes nothing; every `figdown 0.1`, `0.2` and `0.3` document
         parses to the same model and every golden of all three versions
         passes unmodified. Two goldens moved for the version set and neither
         is a compatibility break — `014-header-bad-version` now uses `0.5` as
         its unsupported-minor example (expect this once per `Y`), and
         `016-header-major-version`'s message text gained the fourth accepted
         version. `CLASS-CHANNEL-REACH` is a widening and a reach in that order of risk, and
         it moves **zero** of the repository's 524 `.fd`. What is genuinely
         lost is one drawing: `examples/layout-compare/srl-evpn-irb-auto.fd`,
         the auto-layout arm of the layout comparison, can no longer be
         rendered — its three leaf groups interleave across ranks and no
         placement the separation pass can reach clears every band, so the
         engine refuses it. That the refusal fires is correct; that it fires
         *there* is a limit of the layout and not of the document
         (`decisions/registry.md` item 32), and the figure returns when
         group-aware rank assignment lands. Its artifact is deleted rather
         than left standing at the engine that last built it. Nothing else
         becomes UNAVAILABLE:
         [`archive/0.1/figdown.html`](../archive/0.1/figdown.html) and
         [`read/0.1/`](../read/0.1/reading.md) are byte-untouched, `read/0.3/`
         freezes here on the same terms as `read/0.2/`, and `gate:archive`
         holds `0.1` so. **`read/0.4/` also discharges erratum E1** — the
         layout zone is ignorable by namespace membership, not by textual
         position — which is the first time the erratum path core §13.7.3
         opened has actually been walked.

Ruling:  `SEQUENCE-GENRE-VOCABULARY` (the `sequence` genre, its vocabulary and its three
         refusals); `STATECHART-GENRE-SCOPE` (the version gate this genre reuses without an
         `n`-th branch); `CLASS-CHANNEL-REACH` (the class-channel generalisation and `CLASS-PAINT-REQUIREMENT`'s
         half-retirement); `INTERIOR-LESS-ELEMENT-PAINT` (the half of the channel rule that stands);
         `GENRE-NAMESPACE`/`FROZEN-CONTRACT-CORRECTION` (E1, discharged in `read/0.4/`); `VOCABULARY-SOURCE-ATTRIBUTION` (the
         retired-`boundary` wording, applied but not a migration item).

---

## 0.4 → 0.5  (2026-08-20, what a document must change to declare `figdown 0.5`)
Change:  **NOTHING IS FORCED BY THE HEADER, AND TWO THINGS ARE FORCED
         WITHOUT IT — the same shape as the last two `Y`s.** A `figdown 0.4`
         document does not have to move: every document legal at `v0.4.1`
         parses to the same model under this release, no keyword is renamed
         or retired, and `figdown 0.5` buys exactly one thing — the `id=`
         option key on the four scene connectors. But **two changes in this
         release do not read the declared version at all**, so staying at
         `figdown 0.4` does not escape them. Those are items 1 and 2, and
         they are the only sentences here an author may have to act on.

         **1. Two carried classes may not bind the same paint channel on one
         element — checked at ALL VERSIONS, not gated on `figdown 0.5`**
         (`CLASS-CHANNEL-COLLISION`). `class=` is multi-valued (core §12.5, §2.7): an
         element may join several classes, and until this release, when two
         carried classes both set the same channel (`fill`/`stroke`/`style`)
         the LAST one won silently — half the author's claim dropped with
         nothing said about it. The check is per element, per channel the
         member actually has (core §2.7's channel table): the first carried
         class to set a channel claims it, and a second carried class setting
         a claimed channel is now a line error naming both classes and the
         channel:

         ```
         Line N: classes "tagged" and "untagged" both set stroke= on this
         element — one channel, one class: move one class's paint to a
         different channel (fill=/style=), or carry only one of them
         ```

         Element-direct `fill=`/`stroke=`/`style=` is untouched — it already
         overrides every class (`LAYOUT-STABILITY`) and is not a second class SOURCE.
         **Measured over the corpus's five existing multi-class sites, all
         five already partition their classes' channels with no overlap**, so
         the rule closes a hole nothing legitimate was using; the one
         conflicting attempt on record (the UNH-IOL validation exercise, fig
         02, backlog item 68) produced a figure that silently dropped half
         its claim.

         **2. A `bundle`'s lasso may not enclose a non-member — checked at
         ALL VERSIONS, not gated on `figdown 0.5`** (`LASSO-ENCLOSURE-TRUTH`). A
         `bundle`'s ring is the drawn extent of its member links, and until
         this release nothing checked that a device drawn wholly inside it is
         actually one of them. The rule is the `group` band's own principle,
         one construct over: **whoever chose the position bears the
         responsibility.** If auto-layout chose the bystander's coordinate,
         the separation pass moves it clear of the lasso, silently, at no
         cost to the author. If a `pin` chose it, or no free room exists to
         move into, the engine reports a GEOMETRY-TIME error naming the
         `bundle` and the enclosed node and **renders nothing** — the same
         refusal voice the group-band enclosure check and the complete-cover
         check (backlog 47b) already use. A one-member bundle
         draws no ellipse and is never subject to the rule; edges are not
         tested, because a lasso exists to be crossed by lines. New output
         attribute `data-lasso` names the bundle a ring and its enclosed
         nodes belong to (`gate:safesvg`'s enumeration moves from sixty
         attributes to sixty-one), and `tools/layout-lint.js` gains a `lasso`
         axis reading it — measured at **0 over the whole shipped corpus**
         (4 lassos over 4 figures) before it landed.

         **3. `id=` — the one capability that requires raising the header.**
         `id=` becomes legal on the four scene connectors — `edge`,
         `flowline`, `transition`, `message` — trailing, keyword-only,
         OPTIONAL, unique within the section, joining the section's existing
         id namespace (`CONNECTOR-IDENTITY-KEY`). `figdown 0.4 … id=e1` is a line
         error naming the version and offering the one-step fix: raise the
         header, or delete the key — an anonymous connector stays legal and
         claims nothing less. `figdown 0.5` adds NO genre:
         `GENRES_BY_VERSION['0.5']` is a copy of `0.4`'s. One consumer lands
         with the handle: a `bundle` member may now be a connector id as well
         as an `a--b` pair (`EDGE-IDENTITY-CONSUMERS`), told apart by lexis (`--` cannot occur
         inside an id) — a LAG of N > 1 parallel links between one pair of
         devices is expressible for the first time, and item 2 above names
         the id-member route as the way to make an honest, narrow lasso.
         `data-edge` changes its VALUE, not its name: it carries the authored
         id where the connector has one and the 1-based source line where it
         does not.

         **4. What is NOT in this entry, and why.** Three further batches
         landed in the 0.5 line and none of them is a migration item,
         because none touches what a `.fd` construct means: the editor gained
         a genre-aware property inspector and closed a label-corruption class
         in its GUI edit path; every typed-block renderer
         (`bitfield`/`table`/`chart`/`timing`) now sizes its section's canvas
         from the UNION of its data extent and its own title's width, so a
         title that used to run off the right edge is now fully drawn — this
         changed zero shipped artifacts, measured over the whole corpus
         (`TYPED-BLOCK-TITLE-CANVAS`); and the table and bitfield gained parametric
         GUIs, multi-select, align/distribute/duplicate, and a source pane
         with registry-driven syntax highlighting. All three
         are editor- or renderer-only: the parser, the model and every
         renderer's semantics are byte-unchanged, and no `.fd` in the tree
         changes what it parses to.

Rule:    **NOTHING TO REWRITE for items 1 and 2 — both are author decisions
         about MEANING, not spellings, so `tools/migrate-figdown.js`
         deliberately gains no rule for either.** If either check fires
         against your own figure:

           REPARTITION THE CLASS PAIR   move one class's paint to a channel
                                 the other does not use, or drop one of the
                                 two classes from the element.
           FIX THE LASSO         move the pin that stretches the ring over
                                 the bystander, add the bystander's link to
                                 the bundle's membership, or narrow the
                                 lasso by naming id members instead of pairs
                                 (item 3 above).
           RAISE THE HEADER      only for `id=`, and only in the section
                                 that writes it.

         **The header does not move for items 1 or 2.** Raising a section to
         `figdown 0.5` neither causes nor cures either, and leaving it at
         `figdown 0.4` does not defer either — both are engine behaviour, not
         a version gate. A document with no colliding class pair and no
         lasso enclosing a bystander is unaffected in every respect and needs
         no run of the tool for either.

         **One tool behaviour for item 3.** `tools/migrate-figdown.js` gains
         one PRE-PASS and no rename rule: a section that already writes
         `id=` on a connector and declares a version below `0.5` has its
         HEADER raised to `figdown 0.5`, per section, only where the key is
         actually present — the same shape `KEYWORD-RENAME-SCOPE`'s flowchart header bump has,
         and for the same reason (a tool that emits a document which does
         not parse is worse than one that emits nothing). Fixture
         `tools/migrate-fixtures/126-connector-id-header-bump`: a first
         section writing `id=` under a `figdown 0.4` header is bumped to
         `0.5`; a second section writing no `id=` keeps its own version
         (`figdown 0.3`, untouched); a third section already at `figdown
         0.5` is left alone — the pre-pass does not fire twice, and running
         the tool over its own output changes nothing.

         **Rebuild your artifacts.** `data-engine-version=` moves for every
         artifact and no drawing in the corpus changes, because no published
         `.fd` writes `id=` except the one figure added with `CONNECTOR-IDENTITY-KEY`, and no
         shipped figure has a colliding class pair or an enclosing lasso.

Example: `figdown 0.5 topology` … `edge sw1 -- sw2 id=lag1a`
                                   → parses; `id=` is new vocabulary
         `figdown 0.4 topology` … `edge sw1 -- sw2 id=lag1a`
                                   → `id= requires figdown 0.5 (this document
                                     declares 0.4)` — raise the header, or
                                     delete the key
         `class tagged "…" stroke=#c00` + `class untagged "…" stroke=#333`
         on one `node … class=tagged,untagged`, under **any** declared
         version
                                   → line error naming both classes and
                                     `stroke=`; before this release the
                                     second class won silently
         a `bundle`'s lasso enclosing a node its own source never gave it,
         under **any** declared version
                                   → auto-layout: the bystander moves clear,
                                     silently; a `pin` chose the coordinate:
                                     geometry-time error, nothing rendered

Classification: **ADDITIVE at the language surface, and two behaviour
         hardenings that are free of the version gate.** `id=` adds a key
         behind a version gate and removes nothing; every `figdown 0.1`,
         `0.2`, `0.3` and `0.4` document parses to the same model and every
         golden of all four versions passes unmodified. Two goldens moved
         for the version set, the same two every `Y` moves:
         `014-header-bad-version` now uses `0.6` as its unsupported-minor
         example (same subject, same name, same citation — expect this once
         per `Y` for as long as the fixture exists), and
         `016-header-major-version`'s message text gained the fifth accepted
         version. The class-channel collision check (`CLASS-CHANNEL-COLLISION`) and the lasso
         truth check (`LASSO-ENCLOSURE-TRUTH`) are BREAKING outside the promise in the same
         sense the `0.3 → 0.4` group-band refusal was: each is measured at
         **zero** instances over the shipped corpus (five multi-class sites
         for `CLASS-CHANNEL-COLLISION`, four lassos over four figures for `LASSO-ENCLOSURE-TRUTH`), so nothing
         shipped becomes UNAVAILABLE by them. Nothing else becomes
         UNAVAILABLE either:
         [`archive/0.1/figdown.html`](../archive/0.1/figdown.html) and
         [`read/0.1/`](../read/0.1/reading.md) are byte-untouched,
         `read/0.4/` freezes here on the same terms as `read/0.1/`–`read/0.3/`,
         and `gate:archive` holds `0.1` so. `read/0.5/` carries `read/0.4/`
         plus the `id=` handle's reading rule.

Ruling:  `CONNECTOR-IDENTITY-KEY` (the `id=` key, the gate, and the restated discriminator —
         core §13.7.2a); `EDGE-IDENTITY-CONSUMERS` (the `bundle` id-member widening and
         `data-edge`); `MEMBER-LIST-DUPLICATION` (the duplicate rule that survives the widening
         unchanged); `CLASS-CHANNEL-COLLISION` (the class-channel collision, ungated); `LASSO-ENCLOSURE-TRUTH` (the
         lasso truth check, ungated); backlog items 68 and 69 (the UNH-IOL
         validation-exercise findings that ruled `CLASS-CHANNEL-COLLISION` and `LASSO-ENCLOSURE-TRUTH`); `DRAWN-ANNOTATION-FORM`, `MARKER-TARGET-KINDS`,
         `STATECHART-GENRE-SCOPE`, `KEYWORD-RENAME-SCOPE`, `SEQUENCE-GENRE-VOCABULARY` (the gating precedents `id=` joins and the
         diagnostic device it reuses); `LINK-OPERATOR-IN-IDS`/`QUOTED-IDS` (the id lexis); `CLASS-EMPTY-MEANING` (a handle
         is not a category); `DOMAIN-CONVENTION-DIRECTIVES` (the engine owns the ring, the author owns
         what it collects); `LAYOUT-STABILITY` (element-direct paint stays overriding, out
         of `CLASS-CHANNEL-COLLISION`'s scope); `TYPED-BLOCK-TITLE-CANVAS` (the typed-block title fix, 0.5, not
         a migration item); core §13.0 (a new key is a `Y`), §13.0.4 (`N`
         never resets), §13.5 (the archive promise), §13.7, §13.7.2,
         §13.7.2a and §13.7.5.

## 0.5 → 0.6  (2026-12-02, what a document must change to declare `figdown 0.6`)
Change:  **NOTHING IS FORCED BY THE HEADER, AND FOUR CHANGES ACT WITHOUT IT.** A
         `figdown 0.5` document does not have to move: every document legal at
         `v0.5.4` parses to the same model under this release. `figdown 0.6`
         buys four spellings and takes two away (items 1–4 below are
         the ones that need a header of `figdown 0.6`; items 5–8 do not read the
         header, so staying at `figdown 0.5` does not escape them).

         **1. `<<` — a table cell that merges into the cell on its left**. Under `figdown 0.6` a pipe-row cell whose whole content
         is `<<` is the left merge, an empty segment (`||`) is a line error
         naming the fix, and a cell that is literally `<<` is written `\<<`.
         Under `figdown 0.5` or earlier `||` merges and `<<` is text, as
         before.
         **2. `mark=highlight` — a table row mark**. Under
         `figdown 0.6` a row is highlighted by `cell <row> mark=highlight` and
         the bare word `highlight` is a line error naming the fix.
         **3. `class=` on a timing `signal`**. The class's
         `stroke=` paints the wave and its `fill=` the data boxes; under an
         earlier header the line stays an error that names `0.6`.
         **4. `description=` on `node`, `state`, `process`, `decision` and
         `terminator`**. Drawn as an SVG `<title>`; quoted;
         under an earlier header an error that names `0.6`.
         **5. Withdrawn spellings are accepted again under `figdown 0.2` or an
         older header**; a document at `0.3` or later behaves as
         before.
         **6. An explicit table column width, or an explicit node width, wraps
         the text**: `figures/census-summary` and
         `examples/reference/experimental/flowchart` are the two shipped
         figures whose drawing moved.
         **7. A `block` of five or more nodes with nothing to place them is
         drawn as a grid**.
         **8. A `sequence` `state` is compared only inside its own container**: a document that was refused as a restatement may now be
         accepted; none that was accepted is refused.

         Also new, advisory, and not part of the conformance contract: an
         overlap warning, `— did you mean "x"?` after an
         unresolved name, and `build-svg.js --version`.

Rewrite: Nothing is forced. To move a table section to the new spellings:
         `node tools/migrate-figdown.js --write --to-0.6 <file|dir>`, or by
         hand: raise the header to `figdown 0.6`, replace each empty segment in
         a pipe row with ` << `, write a cell that was exactly `<<` as `\<<`,
         and write each `cell <row> highlight` as `cell <row> mark=highlight`.

Example: `figdown 0.5 table` … `| Route || Forwarding || |` and `cell 2 highlight`
         → `figdown 0.6 table` … `| Route | << | Forwarding | << |` and
         `cell 2 mark=highlight`.

Ruling:  core §13.0 (a new spelling is a `Y`), §13.7.2a, §13.7.2b, §13.7.6; the
         development entries 0.5 … 0.6 below carry each
         ruling and its corpus measurement.

---

## 0.6 → 0.7  (2026-12-18, what a document must change to declare `figdown 0.7`)
Change:  **NOTHING IS FORCED BY THE HEADER, AND THREE CHANGES ACT WITHOUT IT.**
         A `figdown 0.6` document does not have to move: every document legal
         at `v0.6.0` parses to the same model under this release, except a
         token that put quotes round an option key or its `=` (item 3).
         `figdown 0.7` buys two things and takes nothing away (items 1–2 need
         a header of `figdown 0.7`; items 3–5 do not read the header).

         **1. An `edge` may end on a group**, in `block` and
         `topology`: one relation with the group as a unit. A group and its
         own member, a group and itself, and a group with no members are line
         errors. The model's `a`/`b` may now hold a group id; a consumer must
         not expand it into members.
         **2. `weight=thin|normal|thick` on a `class`**: half,
         equal to or twice the default line, on every member and in the
         legend. On an element it is a line error naming the class form; a
         `field`, `cell` or `signal` takes no weight.
         **3. Quoted keys and a quoted `=` are not options**: `"C=0":1` is the field `C=0`; `"fill"=red` is the
         error `unexpected argument`.
         **4. A line between two pinned nodes runs square when clean, and the
         two edges of one pair are not a corridor conflict**.
         **5. A `bitfield` continuation box reads `NAME (cont.)`**.

Rewrite: Nothing is forced. To move a document up, change the header to
         `figdown 0.7`; nothing else in it changes meaning. Whatever the
         header, write an option key bare: `"fill"=red` → `fill=red`.

Example: `figdown 0.6 block` … `edge mgmt -> cp1` (a member, standing in for
         the group) → `figdown 0.7 block` … `edge mgmt -> cp` (the group);
         `class main "Primary link" weight=thick` + `class=main`.

Ruling:  core §2.7, §5, §13.7.2a, §13.7.7; `genres/block.md` §"A group as an
         endpoint"; the development entries 0.6 … 0.7 below
         carry each ruling and its corpus measurement.

---
