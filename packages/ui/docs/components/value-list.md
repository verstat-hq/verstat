---
type: component
description: ValueList and ValueRow — a list of names and their values in two columns, for a set of attributes in a preview or on the page of a record, and in a compact density, with rows of a known height, for a card in a list; what it is for, and what it isn't. Read before you show the fields of a record as pairs, or write a dl of your own.
---

# ValueList

A list of names and their values in two columns: the names on the left, as wide as they need, and the values on the right, pressed to the edge.

**It shows a set of attributes, and it isn't the look of a preview or of a card.** A preview is built around the questions a person opens it with: what is owed, what is being done, whom to call. What answers them is drawn on its own, large and first, and the attributes go under it, in a section of theirs. A card of a list is the same: it shows what the record is found by in that very list. Take this list for the rest, and for a start.

## Examples

```tsx
import { PreviewSection, ValueList, ValueRow } from "@verstat/ui";

<PreviewSection title={t("details")}>
	<ValueList>
		<ValueRow label={t("number")}>{order.number}</ValueRow>
		<ValueRow label={t("status")}>
			<Badge label={t("inProgress")} tone="info" />
		</ValueRow>
		<ValueRow label={t("comment")}>{order.comment ?? EMPTY_MARK}</ValueRow>
	</ValueList>
</PreviewSection>
```

`EMPTY_MARK`, the dash of an empty value, is in `@verstat/values`. Draw it in `text-on-surface-variant`, as quiet as a name.

### In a card of a list

```tsx
<ValueList density="compact">
	<ValueRow label={t("client")}>{order.client}</ValueRow>
	<ValueRow label={t("due")}>{date.format(order.due)}</ValueRow>
</ValueList>
```

A list that draws only what is seen has to know the height of a card before it draws it. A row of the compact list is as high as `COMPACT_VALUE_LIST` says, 20 px for a line and 4 px between the rows, whatever the font: `rows * line + (rows - 1) * gap`. A name that doesn't fit is cut off. A value may take more than one line, and then count its lines; whatever isn't text, such as a `Badge`, has to fit into the line, `className="h-5"`.

## Properties

### `ValueList`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `density` | `"standard" \| "compact"` | `"standard"` | `"standard"` for a preview and a page; `"compact"` for a card in a list, with rows of a known height |

The other props are the native attributes of the `<dl>`, and `ref` leads to it. A list without a title over it takes an `aria-label`.

### `ValueRow`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | required | The name |
| `children` | `ReactNode` | required | The value |

`ValueRow` has no `ref` and no other props: it is two cells of the grid of the list, and has no element of its own. It stands right inside a `ValueList`.

## With `@verstat/forms`

Where the fields of a record are described by attributes, `Value` of `@verstat/forms` is a row of this list: it takes the name and the value from the description, and formats it. Rows written by hand and by `Value` stand in one list.
