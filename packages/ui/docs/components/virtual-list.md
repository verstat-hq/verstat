---
type: component
description: VirtualList, a virtual list of cards that the consumer draws — tens of thousands of rows that scroll in an area of the list's own or with the page, with groups, sticky headers, insets and going to a record — on the same core as Table; and the layout of a screen of a phone whose list scrolls with the page. Read before showing records as a list of cards, such as on a phone.
---

# VirtualList

A virtual list of cards that the consumer draws: tens of thousands of rows in one scroll area, its own or that of the page. A dumb primitive that **knows nothing of the collection**: it gets ready rows and groups, draws them with a slot, and reports the scroll. It doesn't filter, sort or group, and doesn't keep a selection. A collection can show its records with it on a phone, and with `Table` on a desktop: `node_modules/@verstat/ui/docs/components/table.md`.

## Examples

```tsx
import { VirtualList, type VirtualListHandle } from "@verstat/ui";

// The height of a card is known before rendering: a number, or a function of the record
const cardHeight = (row: Order): number => (row.items.length > 3 ? 96 : 76);

<VirtualList
	aria-label={title}
	rows={visible}
	rowKey="id"
	renderRow={(row) => <OrderCard order={row} onOpen={preview.open} />}
	rowHeight={cardHeight}
	gap={8}
	insets={{ top: chipsHeight, bottom: toolbarHeight }}
	isTopCovered={chipsShown}
	onScrollStateChange={(state) => setChipsShown(state.atStart || state.direction === "up")}
	loading={isLoading}
	empty={<EmptyState icon={SearchX} title={t("notFound")} action={{ label: t("clear"), onClick: clear }} />}
	renderSkeleton={(index) => <OrderCardSkeleton index={index} />}
	handleRef={listRef}
/>

// Groups as in the table: ranges over the same flat `rows`
<VirtualList
	rows={visible}
	rowKey="id"
	renderRow={(row) => <OrderCard order={row} />}
	rowHeight={76}
	groups={groups}
	renderGroupHeader={(group) => <GroupLabel header={group.header} />}
	collapsedGroupKeys={collapsed}
	onGroupToggle={toggleGroup}
/>
```

By default the list takes the whole rectangle it is given and scrolls inside it: the parent gives it its height.

## Scrolling with the page

With `scroll="page"` the list has no scroll area: it is as tall as all its rows, and the page scrolls. On a phone the bars of the browser then collapse while a person reads the records, and a tap on the status bar goes to the top. A screen of `AppShell` with such a list:

```tsx
import { cn, FloatingToolbar, useScreenReachesBottom, VirtualList } from "@verstat/ui";

function OrdersScreen() {
	useScreenReachesBottom(); // `main` is a column without its bottom padding, and the page still scrolls
	return (
		<div className="flex flex-1 flex-col">
			{/* Stuck under the header of the shell: its height is `pinnedTop` */}
			<div ref={summaryRef} className="sticky top-[var(--app-shell-top,0px)] z-20 bg-surface">
				<FilterSummary />
			</div>
			{/* On top of the list: sticks as well, and takes no room. Its height is `insets.top`, and
			    stays the same while it is hidden */}
			<div
				className="sticky z-20 h-0"
				style={{ top: `calc(var(--app-shell-top, 0px) + ${summaryHeight}px)` }}
			>
				<div ref={chipsRef} className={cn("absolute inset-x-0 top-0", !chipsShown && "invisible")}>
					<Chips />
				</div>
			</div>
			<VirtualList
				scroll="page"
				className="flex-1"
				pinnedTop={summaryHeight}
				insets={{ top: chipsHeight, bottom: toolbarHeight }}
				isTopCovered={chipsShown}
				onScrollStateChange={(state) => setChipsShown(state.atStart || state.direction === "up")}
				rows={visible}
				rowKey="id"
				renderRow={renderOrder}
				rowHeight={cardHeight}
			/>
			{/* Over the bottom of the list, above the navigation. Its height is `insets.bottom` */}
			<div className="pointer-events-none sticky bottom-[var(--app-shell-bottom,0px)] z-30 h-0">
				<div ref={toolbarRef} className="absolute inset-x-0 bottom-0">
					<FloatingToolbar onSearch={setQuery} searchValue={query} />
				</div>
			</div>
		</div>
	);
}
```

- **The consumer names only what it has stuck itself:** `pinnedTop`, the height of what sticks above the list under the header. The heights of the header and of the navigation the list takes from `AppShell`; without a shell they are zero.
- **Everything else means the same:** `insets`, `isTopCovered`, `onScrollStateChange`, the groups and the methods. The start of the list is where its top meets what is stuck above it, so `atStart` is true while something of the screen is still seen above the list.
- **The list doesn't move the page by itself.** Mounted in the middle of a scrolled page, as on the way back, it draws the rows of that place. `scrollToTop()` goes to the start of the list, and doesn't pull the page down to a list that begins lower on the screen.
- **What stands above the list may change its height** without a scroll, such as a block that unfolds: the list counts its place anew.
- **On a wide screen the list scrolls with `main`,** since that is what scrolls there; when a tablet is turned, the list goes over to it.
- **Nothing between the list and the page may clip it.** An `overflow-hidden` on a box around it makes that box the scroll container: what sticks holds to it, and the list hears no scroll. `overflow-x-clip` doesn't, but in a box taller than about a million pixels Safari on iOS stops drawing what sticks. The list clips nothing itself, except each row.
- **A list in a card, a sheet or a dialog keeps the default,** `scroll="own"`: the page doesn't scroll there. `Table` has no such mode, since it scrolls sideways too.
- `onScroll` of the root says nothing in this mode: the root doesn't scroll. Listen to `onScrollStateChange`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `rows` | `readonly TRow[]` | — | **Required.** Ready rows, in the order to show them. One record may stand several times — as the same object, in different groups |
| `rowKey` | the name of a string field of `TRow` | — | **Required.** The field with the key of the record. Unique within a group of the lowest level, and without grouping, within `rows` |
| `renderRow` | `(row: TRow) => ReactNode` | — | **Required.** The slot: what draws a row. Presses are the slot's business. The root of the slot has no outer margins |
| `rowHeight` | `number \| (row: TRow) => number` | — | **Required.** The height of a row, px. A promise: nothing is measured, and what doesn't fit is clipped. A function as a stable reference |
| `gap` | `number` | `0` | The distance between the rows, px |
| `scroll` | `"own"` · `"page"` | `"own"` | What scrolls: the list itself, in the height its parent gives it, or the page it stands in. The section Scrolling with the page |
| `pinnedTop` | `number` | `0` | With `scroll="page"`: the height of what the consumer has stuck above the list, under the header of the shell, px |
| `insets` | `{ top?, bottom? }` | — | How much of the area the consumer covers with its own elements on top of it, px: chips at the top, a toolbar at the bottom. The space is left before the first row and after the last one |
| `isTopCovered` | `boolean` | `insets.top > 0` | Whether the top is covered now. The sticky headers of groups stand under the covered top |
| `onScrollStateChange` | `(state: ScrollState) => void` | — | The direction of scrolling changed, or the scroll came to the start or left it. Not on every frame |
| `groups` | `readonly RowGroup<THeader>[]` | — | The groups in the order they appear, a parent before the nested ones. Without the prop, there is no grouping |
| `renderGroupHeader` | `(group) => ReactNode` | — | The content of the header of a group. Required together with `groups` |
| `collapsedGroupKeys` | `ReadonlySet<string>` | — | The collapsed groups: their rows and nested groups are not drawn |
| `onGroupToggle` | `(key: string) => void` | — | A press on the header of a group. Without the prop, the groups don't collapse, and there is no arrow |
| `loading` | `boolean` | `false` | The data is being read. Over the rows, a thin line at the top; without rows, their skeleton |
| `renderSkeleton` | `(index: number) => ReactNode` | — | The skeleton of a row, of `Skeleton`s, for the first load; the list gives it the height of a row and puts it into a group. Without it, two lines of text: `node_modules/@verstat/ui/docs/components/skeleton.md` |
| `empty` | `ReactNode` | — | What stands in place of the rows when there are none, an `EmptyState`: nothing found, or an error of reading. The consumer knows why it is empty: `node_modules/@verstat/ui/docs/components/empty-state.md` |
| `emptyText` | `string` | `t("records.empty")` | A line of text in its place, where there is nothing to do about it |
| `handleRef` | `Ref<VirtualListHandle>` | — | The methods `scrollToTop` and `scrollToKey`: the same as the table's, described in its section Methods |
| `ref` | `Ref<HTMLDivElement>` | — | The root of the list; with `scroll="own"`, also its scroll area. A prop, as in `Table` |

The other props are the native attributes of the root. The name of the list is `aria-label`. The types of the input (`RowGroup`, `ScrollState`, `ContentInsets`, `ScrollToKeyResult`) are shared with the table and described in its section Types of the input.

## Behavior

Everything the list shares with the table behaves the same, as the table's section Behavior describes: when the rows change, the scroll holds in pixels, and back to the top only by `scrollToTop()`; a change of `insets.top` doesn't move the rows on the screen; the headers of the current groups stand under the covered top as a stack, and the header of the next group pushes them out; a violation of the contract of groups goes to the console as a warning, always.

Its own:

- **The height is in pixels, not in lines of text:** a card doesn't stand on a grid, and the density doesn't apply to the list.
- **The slot draws everything itself**, the areas to press included; the list has no events of rows. A row is a frame of the height `rowHeight` that clips: a card taller than promised doesn't run over the next one.
- **The highlight of a row by `scrollToKey(key, { highlight: true })`** is as in the table: the primary color, transparent, over the row holds and fades in 1.8 s. The slot draws the card, so the layer is rounded like a container.
- **The header of a group:** the list gives the frame (the indent by level, the arrow), the consumer gives the content, in one line: a longer text ends in an ellipsis. A header that collapses is a button with `aria-expanded`: the list has no keyboard by rows of its own, and a group can be expanded by tabbing.
- **The markup is `ul` and `li`**, with `aria-setsize` and `aria-posinset` for the whole set: the markup holds only the visible window.

## Decisions the code doesn't show

**Why the core is shared with the table.** The sequence of groups and rows, the window on TanStack, the sticky stack, the event of scrolling and the check of the input work the same in both components: a collection connects them the same way, and their behavior doesn't drift apart.

**Why `rowHeight` is required.** Measuring an unknown height is a second iteration: its price is a floating scrollbar thumb, an approximate jump to a distant record, and a new measurement when the width changes. While the height is known, the positions are exact, and going to a record lands precisely.

**Why the height of the header of a group comes from the kit.** The table takes it from its preset of density; the list has no density. It is 40 px now: a provisional number, as the look of the header is settled on a prototype.

**Speed.** Measured on a production build of a stand, with 20,000 cards, a width of 390 px and a 120 Hz screen: scrolling by 100 and by 500 px a frame, and jumping to a random place every frame, gave not one slow frame, up to 2.8 ms of work per scroll event, and 31 elements in the markup. Both modes were compared in Chrome on 20,000 and on 100,000 cards in groups of two levels, at 60 Hz: the same 31 elements, and no place without a row at jumps and at 100 and 500 px a frame.

**How many rows.** A browser limits the height of a box: in Chrome, 33,554,432 px in either mode, about 430,000 cards of 70 px with their gaps, and the rows after that can't be reached. A hundred thousand such cards, 7.8 million pixels, were scrolled to the last one in Chrome and in Safari on iOS, in both modes.

## Not verified

- A real phone, Android and Firefox. The list that scrolls with the page was checked in the simulator of an iPhone 17 with iOS 26.5.
- A screen reader.

## What there is not yet

- **Measuring an unknown height** (`estimatedRowHeight`): a second iteration.
- **A keyboard by rows**, and keeping the focus: when the card with the focus leaves the window, the focus leaves the page.
- **Tiles:** cards in several columns.
