---
type: guide
description: The fields of a record shown to be read — ValueProvider with the model, the attributes and the record, ValueList and Value, how each kind of a field is shown, what stands for an empty value and for "no", the title of a linked record, a value of a control of the project's own, and ValueRow for a line the model doesn't have. Read before you show the fields of a record in a preview or on its page.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/fields.md, node_modules/@verstat/ui/docs/components/preview-shell.md, node_modules/@verstat/ui/docs/components/preview-section.md, node_modules/@verstat/values/docs/values.md]
---

# Showing the values of a record

A preview and a page of a record show the same fields as its form, with the same labels, units and options: they come from the same model and the same attributes.

```tsx
import { Value, ValueList, ValueProvider } from "@verstat/forms";
import { PreviewSection, PreviewShell } from "@verstat/ui";
import { orderModel } from "@acme/domain";

export function OrderPreview({ entityId, open, onClose, onExited }: OrderPreviewProps) {
	const { t } = useTranslation("orders");
	const { item, getItem, isLoadingItem, isLoadedItem, error } = useOrders();
	const { itemsById: customers, getList: getCustomers } = useCustomers();
	const attributes = useOrderAttributes();

	useEffect(() => void getItem(entityId), [getItem, entityId]);
	useEffect(() => void getCustomers(), [getCustomers]);

	// The hook may still hold the record that was open before this one.
	const order = item?.id === entityId ? item : null;

	return (
		<PreviewShell
			open={open}
			onClose={onClose}
			onExited={onExited}
			title={order?.number ?? ""}
			isLoading={isLoadingItem && !order}
			isRefreshing={isLoadingItem}
			error={order ? null : error}
			notFound={isLoadedItem && !item}
		>
			<ValueProvider model={orderModel} attributes={attributes} entity={order}>
				<PreviewSection title={t("preview.main")}>
					<ValueList>
						<Value name="status" />
						<Value name="customerId">{customers.get(order?.customerId ?? "")?.name}</Value>
						<Value name="weight" />
						<Value name="comment" />
					</ValueList>
				</PreviewSection>
			</ValueProvider>
		</PreviewShell>
	);
}
```

`ValueList` is the grid: the labels at the left, the values pressed to the right edge. A `Value` gives two cells of it, so it stands right in the list, and not in a wrapper of its own.

## How a value is shown

| The field | What is shown |
|---|---|
| A text | as it is; of many lines, under its label, across the list |
| A number | as the language writes it, with the unit of the attribute; the thousands are apart from ten thousand on |
| Money | with the currency of `MoneyFormatterProvider` of the kit |
| A date, a moment | in the language and the time zone of the application |
| A duration | "1 hr, 30 min", in the language |
| A yes or a no | a word: "No" is an answer |
| One of a list of values | a badge, with the label, the icon, and the tone or the color of its option |
| An email, a phone | a link. A phone in E.164 is shown in groups, `+380 50 123 4567`, by `formatPhone` of the kit, and the link calls the number as it is stored |
| A color | a dot and its code |
| A link to a record | what you give inside |

**An empty value is a dash,** `EMPTY_MARK`, and the line stays: without it nobody could tell "not filled in" from "hidden from me".

## A linked record

A record holds the identifier, and its title is known by the screen: give it inside, `<Value name="customerId">{customer?.name}</Value>`. While there is none, the line has a dash. A `Value` of a link with nothing inside is an error, so that no raw identifier gets onto a screen.

The same goes for a field with a control of your own: a text or a number of it is shown as it is, and for a list or an object give inside what to show.

What is given inside replaces the value of any field, and the label stays.

## A line of your own

`ValueRow` is a line that the model doesn't have: a managed field, a sum that was counted, something from another record. It has the look of the others:

```tsx
<ValueList>
	<Value name="price" />
	<ValueRow label={t("fields.createdAt")}>{item ? formatDateTime(item.createdAt) : EMPTY_MARK}</ValueRow>
</ValueList>
```

A managed field in a `Value` is an error: it isn't among the fields of a form, and has no attribute.
