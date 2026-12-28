---
type: guide
description: A field that links to another record — the select of an entity that the project writes on Select of the kit, FormsProvider with the select of every collection, a select outside a form with a query of its own, creating a linked record without leaving the form by useQuickCreate and what its form has to take, a choice that depends on another field, and what to do about a record that isn't in the list. Read before you write a select of an entity or link a field to a collection.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/fields.md, node_modules/@verstat/forms/docs/form.md, node_modules/@verstat/ui/docs/components/select.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# Linked records

A field that links to a record of another collection is drawn by the select of that collection. The package has none: it knows no entity. The project writes one select for a collection, and every form and every filter takes it.

## The select of an entity

It reads its list itself, by the hook of the entity, and leaves the look to `Select` of the kit:

```tsx
// entities/customer/CustomerSelect.tsx
import type { InferEntity, InferQuery } from "@verstat/api-client";
import { type EntitySelectProps, useQuickCreate } from "@verstat/forms";
import { Select } from "@verstat/ui";
import type { customerModel } from "@acme/domain";
import { lazy, useEffect } from "react";
import { useCustomers } from "./data";

type Customer = InferEntity<typeof customerModel>;
export type CustomerSelectProps = EntitySelectProps<InferQuery<typeof customerModel>>;

// Its code is loaded when somebody presses "+".
const CustomerForm = lazy(() => import("./CustomerForm"));

export function CustomerSelect({
	query,
	creatable = false,
	value,
	onChange,
	multiple,
	...props
}: CustomerSelectProps) {
	const { items, getList, isLoadingList } = useCustomers();

	useEffect(() => {
		void getList(query);
	}, [getList, query]);

	const { action, formNode } = useQuickCreate<Customer>({
		enabled: creatable,
		Form: CustomerForm,
		reload: () => getList(query),
		value,
		multiple,
		onChange,
	});

	return (
		<>
			<Select
				{...props}
				value={value}
				onChange={onChange}
				multiple={multiple}
				items={items}
				itemValue="id"
				itemLabel="name"
				itemCaption="phone"
				loading={isLoadingList}
				action={action}
			/>
			{formNode}
		</>
	);
}
```

- `EntitySelectProps<Query>` is all that `Select` takes but its data, with `query` and `creatable`.
- **Pass the rest of the props on to `Select`,** as `{...props}` does here. By them come the label, the error, and `containerClassName`, by which a form hides the select under a skeleton while its record is read.
- `query` is given by a screen, such as a panel of filters. Keep its reference by `useMemo`: the list is read again when it changes.
- **Outside a form** a screen holds the value itself, and names its type: `onChange={(value) => setCustomerId(value as string | null)}`. A select of an entity doesn't infer it, as one component serves a choice of one and of several.
- A list of a few fixed values, such as a status, is no entity: it is a `source` of the kind `enum`, `node_modules/@verstat/forms/docs/fields.md`.

## `FormsProvider`

The attribute of a field names a collection, and `FormsProvider` says which select that is. It stands once, at the root of the application, with the other providers:

```tsx
const selects: EntitySelectRegistry = {
	customers: CustomerSelect,
	services: ServiceSelect,
};

<FormsProvider selects={selects}>
	<App />
</FormsProvider>
```

- Declare `selects` outside a component.
- **A collection without a select is an error at the first form that links to it,** with the name of the collection. The compiler doesn't see it, as not every collection is linked to: keep a test that every link has its select.
- An application with no links needs no `FormsProvider`.
- The names of the collections are plain strings, those of `name` of the models.

## Creating a record on the way

`creatable: true` in the attribute puts a "+" next to the field:

```tsx
customerId: {
	label: t("fields.customer"),
	source: { kind: "entity", collection: "customers" },
	creatable: true,
},
```

What follows is the same in every select, and `useQuickCreate` does it:

1. The form of a customer opens over the form of an order. What was entered in the order stays.
2. The customer is saved. The select reads its list again, and chooses the new record; in a choice of several it is added to those that are chosen.
3. The form of the order knows that something was changed inside. Closed without saving, it says `onClose(true)`: the customer is there.

`Form` is an ordinary form of the entity, the one a screen opens, and takes `QuickCreateFormProps`: `onSaved(saved)`, `onClose(changed)`, `open` and `onExited`. Nobody gives it an identifier here, so it creates. For `lazy()` it has to be the default export of its module.

`useQuickCreate` works outside a form too, where there is nobody to tell of the change.

## A choice that depends on another field

The vehicles of the chosen customer: such a select needs a `query` or a parent, and a form gives none. Make a control of it, and read the other field from the form:

```tsx
export function CustomerVehicleSelect(props: FieldControlProps) {
	const { values } = useEntityFormContext();
	const customerId = values.customerId as string | undefined;

	return customerId ? <VehicleSelect customerId={customerId} {...props} /> : <Select items={[]} itemValue="id" itemLabel="name" {...props} disabled />;
}
```

```tsx
vehicleId: { label: t("fields.vehicle"), control: CustomerVehicleSelect, disabledWhen: (values) => !values.customerId },
```

When the customer is changed, the vehicle of the former one is still in the form: clear it from the layout, by `setValue("vehicleId", null)`, or let the server refuse the pair.

## A record that isn't in the list

A link to a record that was deleted, or that the list doesn't give, leaves the field looking empty while its value is still there, and a saving doesn't touch it. A list for a select has to have what records link to: give deleted records out with a mark, or read the linked one beside the list.
