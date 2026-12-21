---
type: component
description: VirtualList, a virtual list of cards that the consumer draws — tens of thousands of rows in one scroll area, with groups, sticky headers, insets and going to a record — on the same core as Table. Read before showing records as a list of cards, such as on a phone.
---

# VirtualList

A virtual list of cards that the consumer draws: tens of thousands of rows in one scroll area. A dumb primitive that **knows nothing of the collection**: it gets ready rows and groups, draws them with a slot, and reports the scroll. It doesn't filter, sort or group, and doesn't keep a selection. A collection can show its records with it on a phone, and with `Table` on a desktop: `node_modules/@verstat/ui/docs/components/table.md`.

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
	emptyText={emptyText}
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

The list takes the whole rectangle it is given and scrolls inside it: the parent gives it its height.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `rows` | `readonly TRow[]` | — | **Required.** Ready rows, in the order to show them. One record may stand several times — as the same object, in different groups |
| `rowKey` | the name of a string field of `TRow` | — | **Required.** The field with the key of the record. Unique within a group of the lowest level, and without grouping, within `rows` |
| `renderRow` | `(row: TRow) => ReactNode` | — | **Required.** The slot: what draws a row. Presses are the slot's business. The root of the slot has no outer margins |
| `rowHeight` | `number \| (row: TRow) => number` | — | **Required.** The height of a row, px. A promise: nothing is measured, and what doesn't fit is clipped. A function as a stable reference |
| `gap` | `number` | `0` | The distance between the rows, px |
| `insets` | `{ top?, bottom? }` | — | How much of the area the consumer covers with its own elements on top of it, px: chips at the top, a toolbar at the bottom. The space is left before the first row and after the last one |
| `isTopCovered` | `boolean` | `insets.top > 0` | Whether the top is covered now. The sticky headers of groups stand under the covered top |
| `onScrollStateChange` | `(state: ScrollState) => void` | — | The direction of scrolling changed, or the scroll came to the start or left it. Not on every frame |
| `groups` | `readonly RowGroup<THeader>[]` | — | The groups in the order they appear, a parent before the nested ones. Without the prop, there is no grouping |
| `renderGroupHeader` | `(group) => ReactNode` | — | The content of the header of a group. Required together with `groups` |
| `collapsedGroupKeys` | `ReadonlySet<string>` | — | The collapsed groups: their rows and nested groups are not drawn |
| `onGroupToggle` | `(key: string) => void` | — | A press on the header of a group. Without the prop, the groups don't collapse, and there is no arrow |
| `loading` | `boolean` | `false` | The data is being read. A thin bar at the top and muting; without rows, placeholder cards |
| `emptyText` | `string` | `t("records.empty")` | The text of an empty set. The consumer knows why it is empty |
| `handleRef` | `Ref<VirtualListHandle>` | — | The methods `scrollToTop` and `scrollToKey`: the same as the table's, described in its section Methods |
| `ref` | `Ref<HTMLDivElement>` | — | The root of the list, which is also its scroll area. A prop, as in `Table` |

The other props are the native attributes of the root. The name of the list is `aria-label`. The types of the input (`RowGroup`, `ScrollState`, `ContentInsets`, `ScrollToKeyResult`) are shared with the table and described in its section Types of the input.

## Behavior

Everything the list shares with the table behaves the same, as the table's section Behavior describes: when the rows change, the scroll holds in pixels, and back to the top only by `scrollToTop()`; a change of `insets.top` doesn't move the rows on the screen; the headers of the current groups stand under the covered top as a stack; a violation of the contract of groups goes to the console as a warning, always.

Its own:

- **The height is in pixels, not in lines of text:** a card doesn't stand on a grid, and the density doesn't apply to the list.
- **The slot draws everything itself**, the areas to press included; the list has no events of rows. A row is a frame of the height `rowHeight` that clips: a card taller than promised doesn't run over the next one.
- **The highlight of a row by `scrollToKey(key, { highlight: true })`** is as in the table: the primary color, transparent, over the row holds and fades in 1.8 s. The slot draws the card, so the layer is rounded like a container.
- **The header of a group:** the list gives the frame (the indent by level, the arrow), the consumer gives the content. A header that collapses is a button with `aria-expanded`: the list has no keyboard by rows of its own, and a group can be expanded by tabbing.
- **The markup is `ul` and `li`**, with `aria-setsize` and `aria-posinset` for the whole set: the markup holds only the visible window.

## Decisions the code doesn't show

**Why the core is shared with the table.** The sequence of groups and rows, the window on TanStack, the sticky stack, the event of scrolling and the check of the input work the same in both components: a collection connects them the same way, and their behavior doesn't drift apart.

**Why `rowHeight` is required.** Measuring an unknown height is a second iteration: its price is a floating scrollbar thumb, an approximate jump to a distant record, and a new measurement when the width changes. While the height is known, the positions are exact, and going to a record lands precisely.

**Why the height of the header of a group comes from the kit.** The table takes it from its preset of density; the list has no density. It is 40 px now: a provisional number, as the look of the header is settled on a prototype.

**Speed.** Measured on a production build of a stand, with 20,000 cards, a width of 390 px and a 120 Hz screen: scrolling by 100 and by 500 px a frame, and jumping to a random place every frame, gave not one slow frame, up to 2.8 ms of work per scroll event, and 31 elements in the markup.

## Not verified

- A real phone, Safari and Firefox.
- A screen reader.

## What there is not yet

- **Measuring an unknown height** (`estimatedRowHeight`): a second iteration.
- **A keyboard by rows**, and keeping the focus: when the card with the focus leaves the window, the focus leaves the page.
- **Tiles:** cards in several columns.
