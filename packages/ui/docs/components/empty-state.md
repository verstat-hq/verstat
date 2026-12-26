---
type: component
description: EmptyState — what stands in place of records when there are none, with a title, a line about why, one action and an icon in a circle; how nothing yet, nothing found, a failure and no access differ; its two sizes, its place in Table, VirtualList and on a screen of your own, and where the focus goes when its button disappears. Read before you show a list, a table or a screen that may have nothing in it, or an error of reading.
related: [node_modules/@verstat/ui/docs/components/skeleton.md, node_modules/@verstat/ui/docs/components/table.md, node_modules/@verstat/ui/docs/components/alert.md]
---

# EmptyState

What stands in place of records when there are none: what isn't here, why, and what to do about it.

## Examples

Nothing yet: nothing to filter either, so it stands in place of the whole list, and its button is that of the screen, by the same words:

```tsx
import { EmptyState } from "@verstat/ui";
import { ClipboardList, Plus } from "@verstat/ui/icons";

<EmptyState
	icon={ClipboardList}
	title={t("noneTitle")}
	description={t("noneText")}
	action={{ label: t("create"), icon: Plus, onClick: openForm }}
/>
```

Nothing found, and couldn't be read: under the header of the table, with the search and the filters where they were:

```tsx
<Table
	rows={visible}
	rowKey="id"
	columns={columns}
	loading={isLoading}
	empty={
		error ? (
			<EmptyState
				tone="error"
				title={t("failedTitle")}
				description={t("failedText")}
				action={{ label: t("retry"), onClick: read }}
			/>
		) : (
			<EmptyState
				icon={SearchX}
				title={t("notFoundTitle")}
				description={t("notFoundText", { query })}
				action={{ label: t("clearFilters"), onClick: clearFilters }}
			/>
		)
	}
/>
```

## Which case it is

| The case | Where it stands | What it says and offers |
|---|---|---|
| Nothing yet | In place of the list with its filters | What will be here, and the button that makes the first one |
| Nothing found | In place of the rows; the search and the filters stay | By what it was looked for, and a button that clears it |
| Couldn't be read | The same, with `tone="error"` | That it is a failure, and a button to try again. Never let it look as if there were nothing |
| No access | In place of the screen | Whom to ask. No button, if there is nothing to press |
| Everything is done | In place of the rows | Good news. A button isn't needed |

An error of reading again isn't an empty state: the records are still there, so keep them and say it by a toast, `node_modules/@verstat/ui/docs/components/toast.md`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | required | What isn't here, or what is wrong. In a small place it is enough by itself |
| `description` | `ReactNode` | — | Why it is so, or what to do about it: a line or two |
| `icon` | `LucideIcon` | — | The icon of what would be here, in a circle. With `tone="error"`, a warning sign by default |
| `action` | `EmptyStateAction` | — | The one thing to do about it |
| `secondaryAction` | `EmptyStateAction` | — | A quieter way out beside it |
| `tone` | `"neutral" \| "error"` | `"neutral"` | `"error"`: it couldn't be shown. It is red, and a screen reader says it at once |
| `size` | `"sm" \| "md"` | `"md"` | `"md"` in place of a list or a screen; `"sm"` in a card, a panel or a popover |

`EmptyStateAction` is `{ label: string; icon?: LucideIcon; onClick: () => void; loading?: boolean }`. The other props are the native attributes of the root.

The texts are the product's: the kit doesn't know why there is nothing.

## Behavior

- **Its button is `tonal`, and the second one is a text.** The filled button of the screen stays the only one.
- **It takes the width of its place,** with its text in the middle, in lines of up to 448 px. By height the place puts it: a list, a table and a preview do it themselves; on a screen of your own, a box around it, `flex min-h-[60dvh] items-center justify-center`. In a column that has a height, such as `main` of `AppShell` with `useScreenReachesBottom()`, `flex-1` in place of `min-h-[60dvh]`.
- **The focus isn't lost when it goes.** "Try again" disappears by being pressed. A focus that was in it goes to the nearest box that stays, and `Tab` leads on from there; while the button is `loading`, the block itself holds it. To choose the box, mark it with the attribute `data-focus-home`; the areas of `Table` and `VirtualList` are marked.
- **A screen reader.** `Table` and `VirtualList` tell of what has come in place of the rows. On a screen of your own, put it into a box that is always there, with `aria-live="polite"`: what comes together with its box may not be read out. An error is read by itself.
- **In a list of choices,** such as that of `Select`, a line of text is enough: `emptyText`.
