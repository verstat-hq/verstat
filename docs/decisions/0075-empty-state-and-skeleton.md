---
type: decision
description: The kit has an empty state and a skeleton of its own. The empty state says what isn't here, why, and what to do, with an icon in a circle and one tonal action, and tells nothing yet from nothing found and from a failure. The skeleton comes after 200 ms in the shape of what it stands for, and breathes, gleams or stands by a setting of the application. Records that are read again stay bright under a thin line, and a shade stands at the edge of a pinned column while something lies under it. Read before changing EmptyState, Skeleton, LoadingBar, or how Table, VirtualList and PreviewShell look while they are loading or empty.
status: accepted
date: 2026-12-26
related: [docs/decisions/0054-table-and-virtual-list.md, docs/decisions/0072-look-of-the-kit.md, docs/decisions/0060-answer-to-a-press.md, docs/decisions/0074-toast-and-menu.md, docs/kit/making-a-component.md, work/2026-12-24-refresh-of-the-kit/README.md]
---

# 0075. What stands in place of the records: an empty state, a skeleton, and a line while they are read again

## Context

A table or a list without records showed a line of grey text, the same for "there is nothing yet", "nothing was found" and "it couldn't be read". The first load showed three bars in every row, whatever the columns; records that were read again faded to .55; and a preview said "Loading…" by a line of text. [0054](0054-table-and-virtual-list.md) says that this look came from a prototype and was never confirmed. A project had nothing to build such states of, and drew its own.

On 2026-12-26 the maintainer asked for a sketch of an empty state and a skeleton, for now without a selection of rows. The sketch stood in a copy of the demo, where the records of each screen could be arriving, read again, absent or failed, with four choices to switch. Beside them it showed the edge of a pinned column: without one, a number half covered by the column reads as another number.

The maintainer approved it with one change: how the skeleton moves is to be a parameter, with all three of the ways shown, "but by default I agree, let it breathe". The icon stands in a circle, and the rest is as it was proposed.

What others do was read first: Cloudscape, Carbon, Primer and Atlassian on empty states; Carbon, Cloudscape, Fluent, Primer, Atlassian, Nielsen Norman Group and Vercel on loading.

## Options

**Where an empty state stands.** Carbon takes the table away, Cloudscape keeps its header. Each fits a case of its own: there is nothing to filter while there is nothing at all, but a search that found nothing has to stay where it can be changed.

**The icon:** in a circle, by itself, or none. By itself it looks like a leftover of the list; in a circle the place looks meant.

**How a skeleton moves:** the whole of it breathes by its opacity, a gleam runs over it, or it stands still. A gleam over a dense table draws the eye from everything else. A still one doesn't say that something is going on. Tastes differ here more than reasons do, so a product chooses.

**A setting or a prop.** Only a prop would have to go through `Table`, `VirtualList` and `PreviewShell`, and be given on every screen; skeletons that move differently in one product look like a mistake. Only a setting couldn't show the ways side by side.

**Records that are read again:** faded, as before, or as they are. Faded ones look as if they couldn't be used, and they can. No system that was read fades them.

**How long a skeleton stays.** Some give it a least time, so that it doesn't flash. It makes a person wait for records that are here.

**The edge of a pinned column:** a line that is always there, a shade that is always there, or both only while something lies under the column. What is always there says nothing.

## Decision

### The empty state, `EmptyState`

- **It says what isn't here, why, and what to do:** a title, a line or two, one action and at most a quieter second one, and an icon of what would be here, in a circle.
- **The cases aren't alike.** Nothing yet: it stands in place of the whole list with its filters, and its button is that of the screen, by the same words. Nothing found: under the header of the table, with the search in place, and a button that clears it. Failed: `tone="error"`, with a button to try again; it never looks as if there were nothing.
- **Its action is `tonal`:** the filled button of the screen stays the only one.
- **Two sizes:** `md` in place of a list or a screen, `sm` in a card, a panel or a popover. In a list of choices, as in `Select`, a line of text stays.
- **`Table` and `VirtualList` take it by `empty`;** `emptyText` stays for a line. `PreviewShell` draws by it its error and its "not found".
- **When it goes with the focus in it, the focus goes to what held it.** "Try again" and "Clear" disappear by being pressed, and the keyboard would start from the top of the page.

### The skeleton, `Skeleton` in a `SkeletonGroup`

- **It comes after 200 ms,** and a quicker answer shows nothing and says nothing. The records never wait for it.
- **It has the shape of what comes.** In a table each block stands in its column, at its edge, in a row of the same height; a line of it is as high as the line of the text it stands for. What is known stays: the header of the table, the title of a preview.
- **As many rows as the area shows, paler downwards:** how many will come isn't known.
- **How it moves is a setting of the application,** `configureSkeleton({ motion })`: `"breathe"`, the default, `"gleam"` or `"still"`. A group takes its own by `motion`. With less motion asked of the system, all of them stand still.
- **`VirtualList` takes the skeleton of its row by `renderSkeleton`;** a screen of its own layout builds one of its own cards.

### Records that are read again

They stay as they are, bright and pressed as before, and a line runs at the top, `LoadingBar`, after the same 200 ms. If the reading fails, a toast says so, and the records stay.

`PreviewShell` does it by a property of its own, `isRefreshing`, and not by `isLoading`, as `Table` does by `loading`. A table has its rows, and by them knows whether there is something to keep. The shell of a preview knows neither the record nor its identifier: if it kept the content by itself, the next record, opened in the same shell, would stand under the former one's content. A key of the record in place of the two flags would tell them apart too, but the preview has to compare the identifiers anyway, for its title.

### The edge of a pinned column

A hairline and a soft shade stand at the edge of a pinned column only while something lies under it. It adds to the look of the table that [0072](0072-look-of-the-kit.md) describes.

## Consequences

- The kit says "Loading…" to a screen reader by the group, once, whatever the number of blocks.
- A line of text for an empty table is drawn as an empty state with a title alone: it is darker and larger than it was.
- A project that had learned from faded rows that the records are being read sees the line instead; `aria-busy` is as before.
- A skeleton of a screen's own layout has to be changed with the screen: nothing holds them together but the eye.
- The shade is the shadow of a taller box, cut at the edges of the row by `clip-path`: a plain shadow of each cell makes a spot in every row.
- The skeleton of the rows is made by the table itself. A product can't give its own, and hasn't asked to.

## History

- 2026-12-26: made, by the sketch the maintainer approved, with the way a skeleton moves made a parameter, as they asked.
- 2026-12-28: `isRefreshing` of `PreviewShell`. Until then a preview that read its record again, as the example of its document did after every change, put the skeleton in place of the content, and a form open in it vanished with what was typed.
