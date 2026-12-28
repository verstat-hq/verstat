---
type: guide
description: How a collection shows the values of a record — the columns of the table and the lines of a card out of one description of the fields, the text by the type of a value, a field shown in its own way as a text or as markup by cells, such as a sum with a currency or a status as a badge, what an own look touches and what it doesn't, lists of links with a line for each element, the place and the width of a column, and a card of your own on a phone with a height that is known before it is drawn. Read when you want a value, a column or a card to look otherwise.
related: [node_modules/@verstat/collection/docs/collection.md, node_modules/@verstat/collection/docs/manager.md, node_modules/@verstat/dataset/docs/fields.md, node_modules/@verstat/ui/docs/components/table.md, node_modules/@verstat/ui/docs/components/virtual-list.md, node_modules/@verstat/ui/docs/components/badge.md]
---

# How a collection shows values

The columns of the table and the lines of a card come from one description, `defineFields`: every described field, in the order of the description, with its label from `fieldLabels`. There is no separate list of columns. A field that is only filtered or searched and shouldn't be seen can't be described today: it would be a column.

## The text by the type

| The field | What is shown |
|---|---|
| a text | as it is |
| a number | with the separators of the language |
| a calendar date | the day: 28.12.2026 in Ukrainian, 12/28/2026 in English |
| a moment | the day and the time in the zone of `DateFormatterProvider` |
| yes or no | in words |
| an enumeration | the label of `valueLabels` |
| a link | the label of the record |
| a list of links | a line for each element; `maxLines` of the field sets the most, and the rest is "+7 more" |

An empty value is an empty cell in the table and a dash in a card. A text never wraps: a long one is cut off, and the table shows it whole by a hint.

The width, the share, the alignment and the pinning of a column are the settings of its field, and so is `hideWhenGrouped`: `node_modules/@verstat/dataset/docs/fields.md`.

## A field shown in its own way

The framework doesn't know your currency, and shows a sum as a number. `cells` of the manager says how to show it, by the names of the fields:

```tsx
import type { CellDisplays } from "@verstat/collection";
import type { ProjectionItem } from "@verstat/dataset";

type OrderListItem = ProjectionItem<
	typeof orderProjection.model,
	typeof orderProjection.from,
	typeof orderProjection.derived
>;

const cells = useMemo<CellDisplays<typeof orderListFields, OrderListItem>>(() => {
	const money = new Intl.NumberFormat(i18n.language, { style: "currency", currency: "EUR" });
	return {
		total: { format: (total) => money.format(total) },
		status: { render: (order) => <Badge label={labels[order.status]} tone={TONES[order.status]} /> },
	};
}, [i18n.language, labels]);
```

- **`format` is the value as a text:** in a cell, in a card, in "Total" and in the totals of the groups. Make the formatter once, as here: it is called for every row that comes into sight.
- **`render` is the value as markup,** one line high. The text stays `format`, or the usual one of the type: the hint of a cell that is cut off reads it.
- **Neither is called for an empty value.**
- **The filters, the groups and the search don't change:** they have the labels of the options.
- A list of links has none, and doesn't compile here: the height of a row is counted by its elements.

## A card of your own on a phone

The common card is the pairs of a label and a value. When a record reads better otherwise, give the shell a `card`:

```tsx
const card = useMemo<CollectionCard<OrderListItem>>(
	() => ({
		height: 44,
		render: (order) => (
			<div className="flex h-11 items-center justify-between gap-3">
				<span className="truncate font-semibold">{order.customer?.name ?? order.number}</span>
				<Badge label={labels[order.status]} tone={TONES[order.status]} />
			</div>
		),
	}),
	[labels],
);

<CollectionShell collection={collection} title={t("orders")} card={card} />
```

- **`height` is the height of the contents, in px, and has to be exact:** the list promises it before the card is drawn, and cuts off what is higher. It is a number, or a function of the record when the cards are of different heights.
- **Draw only the contents.** The panel, the padding, the press that opens the record and `⋯` of `rowMenu` are the shell's.
- **Keep it by `useMemo`,** or as a constant of a module: a new function of the height counts the whole list anew.
- The table of a wide screen doesn't change.
