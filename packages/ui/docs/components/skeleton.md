---
type: component
description: Skeleton, SkeletonGroup and LoadingBar — the places of what hasn't come yet, in its shape, which come after 200 ms and breathe, gleam or stand still by configureSkeleton, and the line over records that are read again; what Table, VirtualList and PreviewShell draw by themselves, how to make the skeleton of a screen of your own as high as what comes, and what not to use a skeleton for. Read before you show that something is being read, or choose how skeletons move.
related: [node_modules/@verstat/ui/docs/components/empty-state.md, node_modules/@verstat/ui/docs/components/table.md, node_modules/@verstat/ui/docs/components/virtual-list.md, node_modules/@verstat/ui/docs/components/preview-shell.md]
---

# Skeleton

The places of what hasn't come yet, in its shape. A person sees what will be there, and nothing jumps when it comes.

| What is going on | What to show |
|---|---|
| The first reading of a table, a list or a preview | Nothing to make: `loading` of `Table` and `VirtualList`, `isLoading` of `PreviewShell` |
| The first reading of a screen with a layout of its own | `Skeleton` in a `SkeletonGroup` |
| Records that are read again | The records, and a line over them: `loading` of `Table` and `VirtualList`, `isRefreshing` of `PreviewShell`, `LoadingBar` elsewhere |
| A button that was pressed | `loading` of the button |
| A long work, such as an export | A toast with `loading`: `node_modules/@verstat/ui/docs/components/toast.md` |

## Examples

A card of a client, and its skeleton: the same boxes with the same classes of text, and a `Skeleton` in place of each text.

```tsx
import { Card, Skeleton, SkeletonGroup } from "@verstat/ui";

function ClientsSkeleton() {
	return (
		<SkeletonGroup className="grid grid-cols-3 gap-3">
			{[0, 1, 2, 3, 4, 5].map((index) => (
				<Card key={index}>
					<div className="flex items-center gap-3">
						<Skeleton shape="circle" />
						<div className="min-w-0 flex-1">
							<div className="text-card-title">
								<Skeleton className="w-3/5" />
							</div>
							<div className="text-body">
								<Skeleton className="w-2/5" />
							</div>
						</div>
					</div>
				</Card>
			))}
		</SkeletonGroup>
	);
}
```

The row of a list, by `renderSkeleton` of `VirtualList`, without a group: the list has one.

```tsx
<VirtualList
	rows={rows}
	rowKey="id"
	rowHeight={68}
	loading={isLoading}
	renderSkeleton={(index) => <ClientRowSkeleton index={index} />}
	renderRow={(row) => <ClientRow client={row} />}
/>
```

Records of your own layout that are read again:

```tsx
<div className="relative" aria-busy={isReading || undefined}>
	{isReading && <LoadingBar className="absolute inset-x-0 top-0" />}
	<Report data={data} />
</div>
```

## How it moves

One setting for the whole application, optional, once at the start, beside `configureBrand`:

```tsx
import { configureSkeleton } from "@verstat/ui";

configureSkeleton({ motion: "gleam" });
```

| `motion` | What it does |
|---|---|
| `"breathe"` | The default. The whole of it grows paler and comes back, slowly |
| `"gleam"` | A light runs over it. On a dense table it draws the eye more than the others |
| `"still"` | It stands |

The setting is that of `Table`, `VirtualList` and `PreviewShell` too. A second call replaces it, and the next skeleton goes by it. A person who asks the system for less motion sees it still, whatever is set.

## Properties

### `Skeleton`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `shape` | `"text" \| "circle" \| "block"` | `"text"` | `"text"`: a line as high as the text it stands in, so give its box the class of that text. `"circle"`: an avatar, 40 px, or as its classes say. `"block"`: anything else, with a height by its classes |

Its width is given by a class, such as `w-3/5`. Give the lines of a list different widths, by turns: the values of records aren't of one length.

### `SkeletonGroup`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | the kit's "Loading..." | What a screen reader says once, in place of the blocks |
| `motion` | `SkeletonMotion` | as `configureSkeleton` sets | How this one moves |
| `fade` | `boolean` | `false` | Paler downwards, for a list: how many records will come isn't known |

Its children lie in its own layout: a grid or a column is set by its classes. Lay them out by `gap`, as `space-y-*` doesn't reach them. A screen reader doesn't read what stands in it.

### `LoadingBar`

It has no properties of its own. It is 2 px high, as wide as its place, and where it stands is said by its classes.

All three pass the native attributes and the `ref` to their root.

## Behavior

- **It comes after 200 ms.** A quicker answer shows nothing, and the group says nothing. Don't delay it yourself, and don't hold the records back so that it is seen longer.
- **One group for a screen or a part of it.** A `Skeleton` outside of a group neither waits nor moves.
- **What is known stays real, and outside of the group:** the title of the page, the header of a table, the filters.
- **Change it with the screen.** Nothing holds the two together: after a change of a card look at its skeleton too, and compare their heights.
- **It isn't for a failure.** When the reading fails, `EmptyState` with `tone="error"` takes its place: `node_modules/@verstat/ui/docs/components/empty-state.md`.
