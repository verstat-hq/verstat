---
type: component
description: Table, a table on the virtualization of rows and columns — tens of thousands of rows and tens of columns in one scroll area — that gets ready rows and groups and reports what a person does; its columns, groups, totals, density, keyboard, methods and behavior. Read before showing records in a table, or before changing what a table gets.
---

# Table

A table on the virtualization of rows and columns: tens of thousands of rows and tens of columns in one scroll area. A dumb primitive that **knows nothing of the collection**: it gets ready rows and groups, draws them, and reports what a person does. It doesn't filter, sort or group, and doesn't keep a selection.

It shares its core of virtualization and its types of the input with `VirtualList`: `node_modules/@verstat/ui/docs/components/virtual-list.md`.

## Examples

```tsx
import { Table, type TableColumn, type TableHandle } from "@verstat/ui";

// The columns as a stable reference: a new reference rerenders all the visible rows
const columns: TableColumn<Order>[] = [
	{ key: "customer", header: "Customer", width: 220, grow: 1.3, minWidth: 140, pinned: "start", sortable: true },
	{ key: "total", header: "Total", width: 130, align: "end", format: (row) => money.format(row.total) },
	{
		key: "items",
		header: "Items",
		width: 280,
		grow: 1.7,
		minWidth: 180,
		lines: (row) => Math.min(3, row.items.length),
		format: (row) => row.items.join(", "),
		render: (row) => <ItemList items={row.items} />,
	},
];

<Table
	aria-label={title}
	rows={visible}
	rowKey="id"
	columns={columns}
	sort={sort}
	onSortRequest={(column, { additive }) => toggleSort(column, additive)}
	onRowClick={(row) => preview.open(row.id)}
	rowMenu={(row) => ({
		label: row.customer,
		items: [
			{ label: "Open", onSelect: () => preview.open(row.id) },
			{ items: [{ label: "Delete", danger: true, onSelect: () => remove(row) }] },
		],
	})}
	activeKey={preview.openId}
	loading={isLoading}
	empty={<EmptyState icon={SearchX} title={t("notFound")} action={{ label: t("clear"), onClick: clear }} />}
	handleRef={tableRef}
/>

// Groups as ranges over the same flat `rows`; the consumer keeps what is collapsed
<Table
	rows={visible}
	rowKey="id"
	columns={columns}
	groups={groups}
	renderGroupHeader={(group) => <GroupLabel header={group.header} />}
	collapsedGroupKeys={collapsed}
	onGroupToggle={toggleGroup}
/>

// The methods: when the list is entirely new, or a link leads to a record
tableRef.current?.scrollToTop();
const result = tableRef.current?.scrollToKey(id); // shown · absent · collapsed with groupKeys
tableRef.current?.scrollToKey(id, { highlight: true }); // reached by a link: highlight the row for a moment
```

The table takes the whole rectangle it is given and scrolls inside it on both axes: the parent gives it its height and width.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `rows` | `readonly TRow[]` | — | **Required.** Ready rows, in the order to show them. One record may stand several times — as the same object, in different groups |
| `rowKey` | the name of a string field of `TRow` | — | **Required.** The field with the key of the record. Unique within a group of the lowest level, and without grouping, within `rows` |
| `columns` | `readonly TableColumn<TRow>[]` | — | **Required.** The columns, described under Column below. Keep them a stable reference |
| `density` | `"standard"` · `"compact"` | by the hand | The preset of density: the paddings and the heights; the font doesn't change. Not given, it is `"compact"` under a mouse, rows of 36 px, and `"standard"` under a finger, rows of 48. A change keeps the place: the first record under the header |
| `sort` | `readonly TableSort[]` | — | What the arrows in the header show; the order is the priority of the keys. The number of the priority shows when there is more than one key |
| `onSortRequest` | `(column, { additive }) => void` | — | A press on the header of a column with `sortable`; `additive`: the press was with Shift. The consumer counts the next state |
| `rowMenu` | `(row: TRow) => MenuContent` | — | What can be done with a row, as the items of a menu: `node_modules/@verstat/ui/docs/components/menu.md`. It opens by a right click on the row, and by `⋯`, which the table draws in a column of its own, stuck to the right edge; in the layout of a phone, as a sheet. It is asked only for the row whose menu is open, so it needs no stable reference. `Tab` goes from the current row to its `⋯` |
| `onRowClick` | `(row: TRow) => void` | — | A click on a row, or Enter on it. It doesn't fire for the click that ends a selection of text with the mouse; a click on text selected before does. A press on a button, a link or a field in a cell is theirs alone: they need no `stopPropagation` |
| `activeKey` | `string \| null` | — | The key of the record to highlight, such as the one whose preview is open. All its rows are highlighted |
| `insets` | `{ top?, bottom? }` | — | How much of the area the consumer covers with its own elements on top of it, px: chips at the top, a toolbar at the bottom. The space is left before the first row and after the last one; with `totals`, the row of totals stands above the covered bottom, and its ground goes on under it to the edge |
| `isTopCovered` | `boolean` | `insets.top > 0` | Whether the top is covered now. The header and the sticky headers of groups stand under the covered top |
| `onScrollStateChange` | `(state: ScrollState) => void` | — | The direction of scrolling changed, or the scroll came to the start or left it. Not on every frame |
| `groups` | `readonly RowGroup<THeader>[]` | — | The groups in the order they appear, a parent before the nested ones. Without the prop, there is no grouping |
| `renderGroupHeader` | `(group) => ReactNode` | — | The content of the header of a group. Required together with `groups` |
| `collapsedGroupKeys` | `ReadonlySet<string>` | — | The collapsed groups: their rows and nested groups are not drawn |
| `onGroupToggle` | `(key: string) => void` | — | A press on the header of a group, Enter or the arrows on it; a press on a button in the header is the button's alone. Without the prop, the groups don't collapse, and the header has no arrow |
| `groupDisplay` | `"rows"` · `"column"` | `"rows"` | Where the label of a group stands when there are totals. `"rows"`: a header of two floors — the label across the whole width, and under it the row of totals on the grid of the columns (without `groupTotals`, one floor). `"column"`: a column of the group of its own, the first, stuck to the left — the label in it, the totals in the same row; in the rows of data the column is empty, and it exists only with groups. Both are regular: the consumer chooses which one to show |
| `groupColumnHeader` | `string` | — | The header of the column of the group with `"column"` |
| `groupColumnWidth` | `number` | `280` | The width of the column of the group with `"column"`, px |
| `groupTotals` | `(group) => TableTotals` | — | The totals of a group, as ready text by the key of a column. The consumer counts them; the table puts them under the columns. Without the function, groups have no totals |
| `totals` | `TableTotals` | — | The bottom row of totals, stuck to the bottom of the area and pressed to the bottom even when there are few rows. Its label is in the first column, if there is no total under it, and with `"column"`, in the column of the group |
| `totalsLabel` | `string` | `t("records.totals")` | The label of the bottom row of totals |
| `loading` | `boolean` | `false` | The data is being read. Over the rows, a thin line at the top; without rows, their skeleton |
| `empty` | `ReactNode` | — | What stands in place of the rows when there are none, an `EmptyState`: nothing found, or an error of reading. The consumer knows why it is empty: `node_modules/@verstat/ui/docs/components/empty-state.md` |
| `emptyText` | `string` | `t("records.empty")` | A line of text in its place, where there is nothing to do about it |
| `handleRef` | `Ref<TableHandle>` | — | The methods `scrollToTop` and `scrollToKey`, described under Methods below |
| `ref` | `Ref<HTMLDivElement>` | — | The root of the table, which is also its scroll area. A prop, not through `forwardRef`: that loses the type parameter of the row |

The other props are the native attributes of the root. The name of the table is `aria-label`.

### Column

A column has one of three forms, and the type keeps them from mixing:

| Form | `key` | What is in the cell |
|---|---|---|
| a field | the name of a field of the record holding a string or a number | the value of the field as it is; empty means an empty cell |
| `format` | any name, unique in the table | the text `format(row)` returned |
| `render` | any name, unique in the table | the markup `render(row)`; `format` optionally, as the text of the tooltip |

| Property | Type | Meaning |
|---|---|---|
| `header` | `string` | The header, as ready text |
| `width` | `number` | The width, px. Of a fixed column always, of a flexible one when the table scrolls sideways |
| `grow` | `number` | The share in which a flexible column divides the space left after the fixed ones. Without it, the column is fixed |
| `minWidth` | `number` | A flexible column shrinks no narrower than this. Without it, it gets no narrower than its `width` |
| `align` | `"start"` · `"center"` · `"end"` | The alignment of the header and the content. In a column with `"end"`, that of sums, the digits are of one width |
| `pinned` | `"start"` · `"end"` | It sticks to the left or the right edge when scrolling sideways |
| `lines` | `(row) => number` | How many lines of text the cell takes for this record; one by default. Pure and cheap: it is called for every new record |
| `sortable` | `boolean` | The header can be pressed |

`format` and `render` are called only for the visible rows: when a row comes into the window, and when its object changes. Don't create `Intl` formatters inside them: get them once, where the columns are made.

Markup of `render` in several lines fits into `lines` by the height of a line of text of the table, the CSS variable `--vt-line` on the root: it is the same height by which the table counts the height of a row, and it changes with the preset. This is how a collection puts the elements of an array one per line.

### Types of the input

```ts
interface RowGroup<THeader> {
	key: string; // unique together with the parents; it may coincide with the keys of rows
	depth: number; // 0 is the top level
	start: number; // the index of the group's first row in rows
	count: number; // how many rows of rows it covers, the nested ones included
	header: THeader; // the data of the header: anything the consumer needs
}

// The ready text of totals by the key of a column; a column without a total is absent, or has null.
type TableTotals = Readonly<Record<string, string | null | undefined>>;

interface TableSort { column: string; direction: "asc" | "desc" }
interface ScrollState { direction: "up" | "down"; atStart: boolean }
```

`ContentInsets`, `RowGroup`, `ScrollState`, `ScrollToKeyOptions` and `ScrollToKeyResult` are exported from `@verstat/ui`.

### Methods

| Method | What it does |
|---|---|
| `scrollToTop()` | Scrolls back to the start. The table never does it by itself: the consumer calls it when it considers the list entirely new |
| `scrollToKey(key, options?)` | Shows the row of a record. When it is visible already, nothing moves; otherwise it is put in the middle of the visible area, taking the header, the sticky groups and `insets` into account. The answer: `shown`; `absent`, the record is not in `rows`; `collapsed` with `groupKeys`, the row is in collapsed groups — the consumer expands them and calls the method again. A record in several groups: to its first row. `{ highlight: true }`: the rows of the record are highlighted for a moment — the primary color, transparent, over the row holds and fades in 1.8 s. The layer is above the pinned columns and under the sticky headers and the header; it doesn't touch the color of the row or the hover |

## Behavior

- **It has the ground of a panel, and no corners or edge of its own.** On the page, put it into a panel with a height, `<div className="h-full overflow-hidden rounded-container bg-surface shadow-panel">`: right on the page it is a white block with sharp corners.
- **When the rows change, the scroll stays the same in pixels**; when the list got shorter, it is cut to the new length. The table doesn't know why the rows changed and shouldn't; back to the top only by `scrollToTop()`.
- **When the heights change with the same data** — the density, or `lines` — the first record under the header and the stack of groups stays, with the same share of its height under the edge.
- **When `insets.top` changes:** at the very start, the rows move and make room; away from the start, the scroll moves by the same amount, and the rows stay in place on the screen. A change of `insets.bottom` moves nothing.
- **The widths of the columns: fit in, or scroll.** While the minimums fit, there is no sideways scroll: the fixed columns stand at their `width`, the flexible ones share the rest in the proportions of `grow`. When they don't fit, the table scrolls sideways, and every column stands at its `width`. When the columns without `grow` are narrower than the area, the space on the right is empty, and the background and the dividers stretch over the whole width.
- **What is pinned doesn't eat the area:** the scrolling part keeps no less than the widest unpinned column. When it isn't enough, the columns are unpinned one by one: first the right ones, then the left ones, in each group from the one nearest to the middle.
- **The columns are virtualized like the rows:** a row and the header draw the pinned columns and those visible at the current sideways scroll, plus two in reserve on each side. With 80 columns in an area about 1,200 px wide, that is 11 to 16 cells in a row instead of 80, as measured on a stand. When all the columns fit, all are drawn. The cells have `aria-colindex`, and the table has `aria-colcount` for all the columns.
- **Groups:** the headers of all the groups the top of the visible area is inside stand under the header as a stack, from the outer to the inner. The header of the next group is seen whole all its way up: it pushes out the stuck ones it meets, and sticks when it comes to its place. The label of a header sticks to the left edge when scrolling sideways. The row of a header lies on the grid of the columns: the totals of a group stand under their columns — as the second floor, or in the same row, by `groupDisplay`. The second floor is part of the height of the header, and the stack of sticky groups grows with it.
- **While it is loading** without rows, the header stands, and the blocks of the skeleton lie in the columns, at the edge of each, in rows as high as a row of one line. With rows, they stay as they are and can be pressed: only a line runs at the top. Both come after 200 ms: `node_modules/@verstat/ui/docs/components/skeleton.md`.
- **The edge of a pinned column** has a hairline and a soft shade while something lies under it: a number half covered by the column would read as another number.
- **The row of totals** sticks to the bottom and covers the rows under it: going to a row and the keyboard take this into account. At the end of the scroll it stands after the last row and covers nothing.
- **Text is always clipped:** as many lines as `lines` returned, the rest with an ellipsis; the header of a column takes one line. The full text of a clipped cell is shown by one tooltip for the whole table, after 400 ms of hovering with the mouse; the text is `format`, or the text of the cell.
- **The keyboard goes by rows:** the table is one tab stop; the up and down arrows, Home, End, PageUp, PageDown; Enter does the same as a click; the right and left arrows expand and collapse a group. The focus holds to a record: after a search, a sort or a change of grouping, it is on the same record. The focused row stays in the markup even when it has left the window.
- **The direction of scrolling** changes after 8 px of travel, and the bounce past an edge doesn't count as a direction; the event fires only when the state changes.
- **The check of the input.** A violation of the contract — a group outside `rows`, broken nesting, rows outside the groups of the lowest level or groups that overlap, a record repeated within a group — goes to the console as a warning. The check is always on: the kit doesn't know the mode of the build, and the check costs about a millisecond for 20 to 45 thousand rows.

### What causes a rerender

| What changed | What is rerendered |
|---|---|
| the scroll | only the rows that came into the window |
| the sideways scroll | the visible rows and the header, only when a new column came into the window, not on every pixel |
| the object of a row in `rows` | that row |
| `rows`, a new array of the same objects | the positions; the rows that stayed in the window are not touched |
| `columns`, `renderGroupHeader`, `density` | all the visible rows |
| `sort` | the header |
| `groups`, `collapsedGroupKeys` | the headers of groups, and what the window holds |

So `columns` is a constant of the module or a `useMemo`, and the object of a row changes only when the record itself changed.

## Decisions the code doesn't show

**Why `div`s with roles rather than a `<table>`.** The rows stand absolutely in one scroll area, and the header, the pinned columns and the headers of groups stick with `position: sticky`; the browser's layout of a table can't do that. A row is a CSS grid, and the template of the columns is one variable on the root: a change of the widths doesn't rerender the rows.

**Why the role is `treegrid`, not `grid`.** The focus lives on a row, not in a cell, and the headers of groups expand: the rows have `aria-level`, and the table has `aria-rowcount` for the whole set.

**Why the height is in lines of text, not in pixels.** The positions are counted before rendering: going to a record is exact, and there are no observers of the size and no corrections of the scroll. Pixels would break at the first change of the density.

**Why the rows are positioned by `top`, not by `transform`.** The pinned cells stick inside a row, and sticking inside an ancestor with a transform flickered in Safari.

**Why the cells are placed in the grid explicitly.** The template of a row still lists all the columns, and a drawn cell goes into its column through `grid-column-start`. The line of the grid is given as well, `grid-row-start: 1`: the empty filler comes last in the markup but stands before the columns pinned to the end, and the browser would otherwise put it on a second line and take height from the cells. The tracks of the invisible columns are empty but keep their place: no padding on the left and no recount of the widths is needed when the window moves, and the pinned cells stick as before.

**Why TanStack is hidden.** The virtualization is `@tanstack/react-virtual`, at an exact version; the component sees it only through a narrow interface of its own — the range, the total size, the moves — so the core can be replaced without touching the table. The counts of the groups, the anchor, the focus and the columns are pure functions of the kit's own, with tests.

**Why the check of the input is not only in development.** The kit doesn't know the mode of the build, and the price is a millisecond per change of the rows.

**Why the active row is a prop, not a store with a subscription.** It is simpler, and the price is small: when `activeKey` changes, two rows are rerendered, though the table goes through the whole visible window. For a selection, when it comes, a store is still the plan.

**Why a change of the density keeps the place by a share of the height of a row, not by pixels.** A tall row that had almost gone under the header would be hidden entirely in the compact density.

**Why the positions are recounted during rendering when the heights change.** TanStack recounts them at once only for a new key function; `measure()` in an effect would recount them after the body was rendered at its old height, and near the end of the list the return to a record would hit the old limit of the scroll.

## Not verified

- Safari and Firefox: positioning the rows by `top` with sticking cells, the sticky stack of groups, the window of columns.
- Dragging the scrollbars by hand: the measurement was programmatic; scrolling with a trackpad was checked.
- The tooltip of a cell with `render`; keeping the place when the `lines` of the columns change.
- The kit's `Select` on `@tanstack/react-virtual` 3.14.19 in a browser: only its tests pass.
- A screen reader.

## What there is not yet

- **A selection.**
- **A tooltip for a clipped total:** a total is cut with an ellipsis, and its full text can't be shown.
- **A person changing the width of a column**, **the size of a control in a cell** in the preset of density, **keeping the place when the width of the area changes**.