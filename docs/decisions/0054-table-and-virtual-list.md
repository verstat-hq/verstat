---
type: decision
description: The table and the virtual list of the kit, Table and VirtualList, are the lowest layer of showing records — they draw the ready rows and groups given by their props, know no collection or data, and report what a person does by events — on one core over @tanstack/react-virtual behind a narrow interface, with the sequence of groups and rows, the sticky stack of groups, the anchor and the keyboard; each scrolls in an area of its own where its header, totals, pinned columns and groups stick, and the list, at the consumer's choice, with the page instead, so that the bars of a phone's browser collapse; with the height of a row known before it is drawn, groups as ready ranges, columns that fit or scroll and are virtualized like the rows, and a scroll that holds in pixels when the rows change. Read before changing Table, VirtualList or their core, or choosing how a screen shows many records.
status: accepted
date: 2026-10-15
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0052-shell-and-switchers.md, docs/decisions/0053-floating-toolbar.md, docs/decisions/0056-framework-site.md, packages/ui/docs/components/table.md, packages/ui/docs/components/virtual-list.md]
---

# 0054. The table and the virtual list are the lowest layer of showing records, on one core over TanStack Virtual

## Context

In the repository the framework came from, the collection of the UI by model — the component that filters, sorts and groups the records of a screen and shows them — had its filters, its search and its manager written, but drew no records yet: in their place it showed a card of raw JSON for each. The maintainer called drawing the list its most important piece, and set the task to make it as fast as possible, with AG Grid as the reference.

The volume, set by the maintainer on 2026-10-13: 20,000 rows and 80 columns, the whole set in memory, and no loading while the list scrolls — the data comes once, and everything after that is done on the client. On a desktop the records are shown by a table; on a phone, by a list whose row the consumer draws.

The boundary was already drawn by a decision of that repository on 2026-10-09: each way of showing data is a component of its own, assembled from shared pieces, and a shared piece knows nothing of what assembles it. The collection filters, sorts and groups; whatever draws the records gets them ready.

The kit had no table. Each screen drew its own `<table>`, some thirty files across the applications, none of them virtualized, and the screens of lists were to move onto the collection. The only virtualization in the kit was that of `Select`, on `@tanstack/react-virtual`.

A piece of research made in that repository on 2026-10-12, from public sources and with no measurements of its own, read how AG Grid 36 and the libraries of React virtualize, what is cheap and what is dear for the browser and for React, what a variable height costs, and what accessibility needs. The options below rest on it.

## Options

The decision was made fork by fork: for each, what was considered.

### A ready grid, or components of the kit's own

- **AG Grid, MUI X Data Grid, react-data-grid, Glide and the like.** A grid owns the model of its columns and the pipeline of its data: it filters, sorts and groups by itself. The collection had both of its own — the description of its fields, the projection of its data, its local filters — and the boundary drawn on 2026-10-09 doesn't let a piece that draws do that work.
- **Components of the kit's own, on a headless virtualizer.** AG Grid stays a reference of techniques, not a dependency.

### What counts the window of rows

- **A core of our own, on arithmetic,** as the main path. It gives control and testability, not speed: by the research, on 10 to 20 thousand rows the core doesn't decide the speed, and the cost of a frame is decided by the row and the cell. Most of the code — the groups, the sticky headers, keeping the place — is written with any core.
- **`@tanstack/react-virtual`.** It was in the kit already, under `Select`; it gives the measuring of a height for the list, and a ready horizontal virtualization if one is needed.
- **virtua, react-window, react-virtuoso.** They give nothing new, and a library is in the kit already.

### Where the component scrolls

- **With `main`, in the common scroll of the screen.** The component would have to know its offset in a scroll of someone else's, and what sticks on top of it: a correction to every count.
- **An area of its own.** The component knows only its own area. The collection takes the height of `main`, draws its own parts, and gives the rest to the content.
- **An area of its own by default, and for the list a second mode, in which it scrolls with the page.** Considered on 2026-12-23, when the page began to scroll on a phone ([0052](0052-shell-and-switchers.md)): a list with an area of its own keeps the bars of the browser in their place, on the very screens where records are read. The correction to every count is made once: one object answers for the place of the list, from its rectangle on the screen and what covers the page, in the same terms as an element that scrolls, and what counts the window, the groups and the direction doesn't change. The table can't have it: it scrolls sideways too, and a wrapper that scrolls sideways takes over what sticks.
- **For that mode, the virtualizer of a window from the same library,** `useWindowVirtualizer`. It counts from the start of the page, so the place of the list in the page has to be measured and kept up to date by hand, and it moves the page when it is mounted.

### How the header, the totals and the pinned columns are held

- **Separate containers, whose scroll a script keeps in step.** AG Grid had them until its version 36, which moved to one native area and named a visible lag on complex grids as the reason.
- **One scroll area and `position: sticky`.** The browser moves what sticks outside the main thread, and no script takes part in the sideways scroll.

### The markup

- **A native `<table>`.** In all three engines of browsers, the borders of `border-collapse` don't follow the cells that stick; containment doesn't act on the rows of a table; and the layout of a table isn't made for rows positioned each on its own.
- **`div`s with roles, and a CSS grid in a row.** The prototype of the look of the collection was built the same way. The roles and the `aria-*` attributes are set by hand.

### The height of a row

- **Measure every row after it is drawn,** as the default. The thumb of the scrollbar floats while the estimates are replaced by measurements; going to a distant record is approximate; a change of the width voids all the measurements; and on iOS, writing the position of the scroll during the inertia breaks the inertia.
- **Know the height before drawing.** The text is clipped to a given number of lines, and the height of a row follows from its record. Measuring stays for the list, for a card whose height can't be counted.

### How the grouping comes

- **A function that gives the key of the group of a row,** by which the component puts the headers itself. It needs an array already ordered by the groups, and makes the collection count the list of groups a second time, though the collection needs that list itself, for its counts and aggregates.
- **Ready ranges over the flat array of rows, with the number of a level.** The component computes nothing, and how many levels there are is not its question.

### All the columns, or a window of them

The first iteration left this to a measurement on 20,000 rows and 80 columns.

- **Draw all the columns,** as the first iteration did. With 80 columns the ordinary scroll was smooth, but whatever changes the window of rows entirely — dragging the thumb, going to a record, a sort, the density — cost the table about 33 ms a window, about 24 frames a second while the thumb was dragged. The cost grew with the number of cells: 2,720 in the markup.
- **A window of columns, on the same virtualizer.** The measurement after it is under "Why the columns are virtualized".

### The active row

- **A store with a subscription by row,** as planned for a selection: only the rows concerned hear of a change.
- **A prop of the row.** Simpler. When `activeKey` changes, two rows are rerendered, though the table itself renders again over the whole visible window.

### Where the table and the list are developed and checked

- **A page of the kit's sandbox,** by the common rule of the components of the kit. The sandbox shows a component by a few examples with switches of its props; the table needs thousands of rows, tens of columns, groups and the actions of a consumer — sorting, expanding groups, going to a record, changing the rows — and a switch for each prop shows none of it.
- **A stand of their own, independent of the collection,** with its own data and buttons that stand for the actions of the collection. The components are developed and checked on it, and the speed is measured on its production build.

## Decision

The maintainer chose components of the kit's own on `@tanstack/react-virtual`, each in an area of its own, on 2026-10-13, and accepted the decision on 2026-10-15, at the acceptance of the first iteration: with the window of columns after the measurement, the active row as a prop, and a stand in place of a page of the sandbox.

1. **Two components of `@verstat/ui`: the table, `Table`, and the virtual list, `VirtualList`.** They know nothing of the collection, nor of any data: they get ready rows and groups through their props, draw them, and report what a person does by events ([0043](0043-package-boundaries.md)). The state — the sort, the collapsed groups, the density, and a selection when it comes — comes in by props, and a person's request to change it goes out by an event, such as `onSortRequest` and `onGroupToggle`; where the state is kept is not the component's business. The consumer chooses the table or the list.
2. **All the virtualization is on `@tanstack/react-virtual`, behind a narrow interface of the kit's own:** the range, the total size, the moves. The library was brought up to its latest version then, and is pinned to an exact one. The heights, the groups, keeping the place, the focus and the widths of the columns are counted by pure functions of the kit's own, not by code inside the wrapper; those of the groups, the anchor, the focus and the columns have tests. A core of the kit's own is the fallback, if a check shows the library in the profile. The two components share this core, as "The core of both" says below.
3. **Each component has a scroll area of its own,** and takes the whole rectangle its parent gives it. The consumer says how much of the area it covers with its own elements at the top and at the bottom, `insets`; the component leaves that space before the first row and after the last, and reports the direction of the scroll and whether it is at the start, `onScrollStateChange`, by which the consumer shows and hides what lies on top. What is shown and hidden lies on top of the content, and doesn't push the layout.
   **The list has a second mode, `scroll="page"`** (the maintainer, 2026-12-23), chosen by the consumer: it has no area, takes the height of all its rows, and scrolls with the page it stands in, on a phone the page itself, so the bars of the browser collapse. The maintainer asked for it on the condition that the virtual scroll keeps working right. The list takes the heights of the shell's panels from the shell; the consumer names only the height of what it has stuck under the header itself, `pinnedTop`. Every other prop, the methods and the events mean the same. The start of the list is where its top meets what covers the page. The list never moves the page by itself: not when it is mounted, and `scrollToTop()` doesn't pull the page down to a list that begins lower. An area of its own stays the default, for a list in a card, a sheet or a dialog.
4. **The header, the totals, the pinned columns and the headers of groups stick by `position: sticky`, in that one area.** The table is `div`s with roles, a `treegrid`, since its focus lives on a row and the headers of its groups expand; a row is a CSS grid, and the template of its columns is one CSS variable on the root. The rows are positioned by `top`, not by `transform`, since cells stick inside a row. The list is `ul` and `li`.
5. **The height of a row is known before it is drawn.** In the table, a column says how many lines of text its cell takes for a record, `lines`, one by default, and the height of a row is counted from the largest number of lines among its cells, by the preset of density. The density comes as the name of a preset, `"standard"` or `"compact"`, and the presets are in the kit, `TABLE_DENSITY`, with provisional numbers. The list takes the height of a row in pixels, `rowHeight`, a number or a function of the record; measuring an unknown height is a second iteration.
6. **Groups come as ready ranges over the flat array of rows, with the number of a level:** `RowGroup`, with a key, `depth`, `start`, `count`, and the data of its header. A record may stand in several groups; the key of a row is unique within a group of the lowest level, and the component makes the full key of a row itself, with its group.
7. **The columns fit into the area while their minimums fit, and scroll sideways when they don't.** Columns may be pinned at both edges, and what is pinned doesn't eat the area: the scrolling part keeps no less than the widest unpinned column, and the extra columns are unpinned one by one. **The columns are virtualized like the rows:** a horizontal virtualizer of the same library counts their window, on the same scroll area and behind the same kind of narrow interface. The pinned columns are always drawn, outside the count; a cell goes into its column of the grid explicitly, so the template of a row and the widths don't change when the window moves, and the rows are rerendered only when a new column comes into the window. While the width of the area is unknown — before its first measurement, or outside the layout — all the columns are drawn, or the header would be empty, as the tests of the collection found.
8. **What concerns many rows goes past the props of a row:** the hover is CSS, and the widths of the columns and the paddings of the density are CSS variables on the root. The active row is a prop of the row: when `activeKey` changes, two rows are rerendered, though the table renders again over the whole visible window. A selection, when it comes, is still planned as a store with a subscription by row. A row is rerendered only when what it depends on changes — its record, the columns, the window of columns, the pinning, its position or its highlight — and the scroll rerenders only the rows that come into the window.
9. **When the rows change, the scroll stays where it was in pixels,** cut to the new length when the list got shorter. The component doesn't know why a new array came, and shouldn't. It goes back to the top, or to a record, only by the methods the consumer calls: `scrollToTop()`, and `scrollToKey()`, which answers whether the record is shown, absent, or inside collapsed groups, and may highlight its row for a moment.
10. **The table and the list are developed and checked on their stands, independent of any collection:** the pages `/kit/display/table` and `/kit/display/virtual-list` of the framework's site. A stand is not a sandbox with a switch for each prop. The stand of the table has data of the needed volume — up to 20,000 rows and 80 columns, with groups — and buttons that stand for the actions of a collection: a search, a sort, a grouping, the density, going to a record, reading the same records again, editing one; it shows the list too, in an area 390 px wide. The stand of the list is made of ready scenarios: the volume and the groups, going to a record, a bar on top of the list. The speed is measured on a production build of a stand. Until the site moves into this repository, right after the first release of the kit, the stands are on it in the repository the framework came from ([0056](0056-framework-site.md)).

The inputs and outputs of both components, and the decisions made along the way, are in their documents: [Table](../../packages/ui/docs/components/table.md) and [VirtualList](../../packages/ui/docs/components/virtual-list.md).

Not chosen: a ready grid; a core of our own as the main path, and virtua, react-window and react-virtuoso; scrolling with `main`; containers whose scroll a script keeps in step; a native `<table>`; measuring every row by default; a function of the key of a group; drawing all the columns; a store for the active row; a page of the sandbox.

### The core of both

The table and the list stand on one core, so that a consumer connects them the same way and their behavior doesn't drift apart:

- **The sequence:** what a component draws, in order — the headers of groups mixed with rows — built from the rows, the groups and what is collapsed. It is kept in typed arrays, with no object for an item: 20,000 rows are 20,000 items, rebuilt at every change of the rows, the groups or what is collapsed.
- **The area of the scroll:** what the hooks of the core ask about the place in it. For the table, and for the list by default, it is the element that scrolls; for a list that scrolls with the page, an object that answers in the same terms, from the rectangle of the list and what covers the page. It also says when the place changed with no scroll, as when a block above the list unfolds, which the event of the scroll doesn't take for a direction. The library never moves the page: it would, when mounted.
- **The window:** the narrow interface over `@tanstack/react-virtual`. It gives the items to draw, the total size and the moves; the heights come from the component, and nothing is measured. When the heights change with the same keys, it recounts the positions during the render, so the body already has its new height when the scroll is set.
- **The sticky stack of groups:** the headers of all the groups that the top of the visible area is inside, from the outer to the inner, counted at each event of the scroll and changed only at the border of groups. Each level has its place in the stack, and a header sticks once it has gone above its place; until then it is seen where it stands. A stuck header is drawn inside the section of its group, a box from its header to the next one of its level or above, so the browser itself lets the header that comes push it out, with no count at a scroll. Every number of the stack is a group of the current groups: in the render where the groups shrank, a stack counted before is not given out.
- **The event of the scroll:** the direction changes after 8 px of travel, the bounce past an edge doesn't count, and the event fires only when the state changes.
- **Keeping the place.** When `insets.top` changes, at the very start the rows move and make room, and away from it the scroll moves by the same amount, so the rows stay where they were on the screen. In the table, when the heights change with the same data — the density, or `lines` — the anchor, the first record under the header and the stack of groups, keeps its place, with the same share of its height under the edge.
- **Going to a record:** to its first row that is shown, or, when its rows are all in collapsed groups, the collapsed groups above the first of them, from the outer to the inner, for the consumer to expand.
- **The keyboard by rows,** which only the table uses for now: the table is one stop of Tab; the arrows, Home, End, PageUp and PageDown go through the rows; Enter does what a click does; and the right and left arrows expand and collapse a group. The focus holds to a record, not to a number, through a search, a sort or a change of grouping, and the focused row stays in the markup when it leaves the window. The list has no keyboard by rows yet.
- **The check of the input:** a group outside the rows, broken nesting, rows outside the groups of the lowest level or groups that overlap, and a record repeated within a group go to the console as a warning. The check is always on, not only in development: the kit doesn't know the mode of the build, and the check costs about a millisecond for 20 to 45 thousand rows.

### Why the columns are virtualized

The measurement was made on a production build of the stand, in a browser on Chromium, with a screen of 120 Hz, a table 1,182 px wide, and 20,000 rows of 80 columns. The scroll was programmatic, at every frame, for two seconds; a slow frame is one longer than 16.7 ms, and the work is the time of the scripts for an event of the scroll.

| 80 columns | Before | After |
|---|---|---|
| Cells in the markup | 2,720 | 363–374 |
| A jump to a random place at every frame | a frame of 41.6 ms, about 24 a second; work 32.9 ms | a frame of 8.3 ms, 120 a second; 3 slow of 238; work 6 ms |
| 500 px a frame | 24 slow of 176; work 7.2 ms | no slow frame; work 1.8 ms |
| A sort, a grouping or the density, up to the frame after the action, with the work of the stand | 58–99 ms | 23–66 ms, as with 6 columns |
| Sideways, 50 and 150 px a frame | — | no slow frame; work 2–2.3 ms |
| A jump sideways at every frame | — | 7 slow of 225; work 7.1 ms |

## Consequences

- The speed rests on the cost of a row and of a cell, not on the structure: one scroll area with nothing to keep in step, heights without measuring, and only the rows that come into the window rerendered.
- The components don't depend on a collection, and fit any consumer: a board, cards, a table written by hand.
- The core of virtualization can be replaced without touching the components.
- TanStack Virtual changes fast: its version is pinned exactly and updated on purpose, and an update touches `Select`, which is on the same library.
- `useVirtualizer` is incompatible with the React Compiler, which skips a component that calls it entirely. The kit is built by `tsc` alone, without the React Compiler ([0041](0041-packages-built-by-tsc.md)).
- The code of the groups, the sticky headers, keeping the place and the event of the direction is the kit's own, and would be with any core.
- Virtualization takes away what isn't in the markup: a search in the page finds only what is drawn, the navigation of a screen reader through 20,000 rows of a table is not guaranteed, and dragging the thumb shows empty space. Accepted on purpose.
- A list with `scroll="page"` needs the page around it: nothing between them may clip. An `overflow: hidden` on a box around it takes over what sticks, and `overflow-x: clip`, which doesn't, has a limit of its own in Safari on iOS, found on 2026-12-23: in a box 1.56 million pixels tall what sticks isn't drawn, though it is laid out right, and in the same box, scrolled to 0.78 million, it is. The list had it on its root, and has no clipping there now; each row clips itself.
- Safari on iOS takes a page past its end when a script asks, and bounces it back, which counted as a scroll up: the list doesn't ask for more than the end.
- The stack of groups is counted anew when what covers the top comes or goes, not only at a scroll: after a jump the bar over the list hides when the scroll is over, and the stack was left as counted under the bar. It was so in either mode, and in the table.
- The height of a page has the limit of any box: in Chrome, 33,554,432 px, about 430,000 cards of 70 px, the same in either mode. A hundred thousand cards scroll to the last one in both, in Chrome and in Safari on iOS.
- A screen of `AppShell` that shows a table, or a list with an area of its own, gives it the height of `main` by `useScreenOwnsScroll()`, and a list under a floating toolbar asks for `{ bottom: "edge" }`, to reach down to the navigation ([0052](0052-shell-and-switchers.md), [0053](0053-floating-toolbar.md)).
- Known, and left for after 0.1.2: a list with an area of its own, mounted with its rows on a screen that calls `useScreenOwnsScroll()`, draws all of them once. The shell learns of the screen's request after the first draw; until then nothing limits the height of the list, and its window is as tall as the list. Measured in Chrome on 20,000 rows: 20,500 elements, and about a second until it settles, against 18 elements and 76 ms with `scroll="page"`. A screen whose rows come after it is mounted, as those of a collection do, isn't touched. The table wasn't measured; by the same code it should do the same.
- An area of its own scrolls apart from the page, so a tap on the status bar of iOS doesn't bring it back to the top, as it does an ordinary screen of a phone, and the bars of Safari don't collapse. On such a screen a pull at the top of the area stays in it, and doesn't refresh the page ([0052](0052-shell-and-switchers.md)).
- The text in cells and cards is clipped to a given number of lines: it is both the condition of a height known without measuring and a decision of the look.
- The collection of the UI by model connects to the components from above: it builds the columns from its own description of fields, and calls `scrollToTop()` only when the filters that narrow what it reads are applied, not when it reads the records again after an edit or a reload.
- The look of loading, of an empty set and of the edge of a pinned column is decided in [0075](0075-empty-state-and-skeleton.md). Until 2026-12-26 loading was a thin bar over muted rows and placeholder rows that came from a prototype, which the maintainer hadn't confirmed.
- The stands of the table and the list are pages of the framework's site in this repository, and change with the components in the same commit ([0056](0056-framework-site.md)).
- The speed of the list, on a production build of its stand with 20,000 cards, 390 px wide, at 120 Hz: scrolling by 100 and by 500 px a frame, and a jump to a random place at every frame, gave no slow frame, up to 2.8 ms of work for an event of the scroll, and 31 elements in the markup. Both modes were compared in Chrome on 20,000 and 100,000 cards in groups of two levels, at 60 Hz: the same 31 elements, and no place without a row.
- The rows stand by `top`, not by a transform: the pinned cells stick inside a row, and inside an ancestor with a transform they flickered in Safari. The cells are put into the grid by their column and their line, as the empty filler would otherwise take a second line.
- When the density changes, the place is kept by a share of the height of a row, not by pixels: a tall row almost gone under the header would be hidden whole in the compact density.
- The header of a group in the list is 40 px high, a provisional number.
- Not verified, of the table: Safari and Firefox with the rows by `top`, the sticky stack and the window of columns; dragging the scrollbars by hand; the tooltip of a cell with `render`; keeping the place when `lines` of the columns change; `Select` on `@tanstack/react-virtual` 3.14.19 in a browser. Of the list: a real phone, Android and Firefox. Of both: a screen reader.
- Left for later: a selection, for which a store is still the plan; a tooltip for a clipped total; a width of a column that a person changes; the size of a control in a cell by the density; keeping the place when the width of the area changes; measuring an unknown height; a keyboard by rows in the list; tiles.

## History

- 2026-10-15: made in the repository the framework came from, as the lowest layer of showing the records of its collection; the maintainer had set the volume and chosen `@tanstack/react-virtual` and an area of its own on 2026-10-13. The columns were not virtualized at first, to be decided after a measurement on 20,000 rows and 80 columns; the active row, like a selection, was to be a store with a subscription by row; and the stand was a page in an application of one of the products, built for development and, by a flag, for a local production build, never deployed, while the kit's sandbox was to get a page of both components by the common rule. The same day, at the acceptance of the first iteration, the measurement brought the window of columns, the active row became a prop, and the maintainer decided that the table needs no page in the sandbox, which is not built for components so complex, and then the same of the list, made that day: the stand took its place. The consequence that the collection needed an area of its own in both shells was met the same day: the shell got a mode for a screen that scrolls its own areas ([0052](0052-shell-and-switchers.md)).
- 2026-12-01: the stand became a page of the framework's site, there in every build, its deployment included ([0056](0056-framework-site.md)). With that, the table and the list have a page like every component of the kit: their own stand, with data of the needed volume, rather than a sandbox of props. On 2026-12-02 the list got a page of its own beside it, made of ready scenarios.
- 2026-12-22: moved to the framework with the kit. The same day, the boundaries of the packages widened "knows nothing of the collection" into a rule of the kit: it knows no data at all, and gets it through props ([0043](0043-package-boundaries.md)). The sticky stack of groups stopped naming groups past their end: it is counted after a render, so, scrolled into one of the last groups, a render with fewer groups got the old stack, and both components threw on drawing it; now such a stack is not given out, and the next one is counted right after that render. It was a defect that came with the kit, fixed before its first release. The framework's site, with the stands, moves into this repository right after the first release of the kit ([0056](0056-framework-site.md)). What the record said of the applications and the screens of the products is retold without them, and the research it rested on stayed in the repository the framework came from.
- 2026-12-23: the list got its second mode, `scroll="page"`, with `pinnedTop`, on the day the page began to scroll on a phone ([0052](0052-shell-and-switchers.md)). The maintainer wanted the bars of the browser to go away on a collection too, and only if the virtual scroll keeps working right; it was tried first on a collection of a product, and then made here. Of the options of October, the scroll of someone else's had been turned down for the correction it needs in every count; it is made in one place now.
- 2026-12-24: the header of the next group is seen whole all its way up, in the list and in the table. The stack was the groups of the item that stood first under it, without the header itself, which was taken for visible in its place. So with groups of two levels the header of the next group of the upper level went under the stuck header of the second level, then under what covers the top, and stuck only when it was gone whole; and as the stack was counted from its own last height, it came and went at every event of the scroll on that way. An application of a product showed it. Now the stack is counted from the places alone, and a stuck header stands in the section of its group. Turned down: only counting the header itself, which would still leave it under the stuck header of the second level on half of the way; and moving the stuck headers by a script, a render at every frame for what the browser does by itself. With it, the up arrow of the table, pressed on the first row under the stack, brings the focus to the header of the group: it was lost on the header's sticky copy.
- 2026-12-26: the look of loading, of an empty set and of the edge of a pinned column became a decision of its own, [0075](0075-empty-state-and-skeleton.md).
- 2026-12-26: the speed of the list, what isn't verified and what is left for later came here from the documents of the package, which a project reads ([0077](0077-small-choices-in-components.md)).
