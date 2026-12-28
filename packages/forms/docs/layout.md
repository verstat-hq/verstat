---
type: guide
description: The layout of a form — sections and Field in JSX, what being mounted means for a field, tabs that show the number of errors and open the one with an error, areas of your own such as steps, two layouts of one entity for a creation and a change, child records in a form, and several records on one screen saved together. Read before you lay a form out, split it into tabs, or put more than one record on a screen.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/form.md, node_modules/@verstat/forms/docs/fields.md, node_modules/@verstat/ui/docs/components/form-section.md, node_modules/@verstat/ui/docs/components/tab-view.md, node_modules/@verstat/ui/docs/choosing.md]
---

# The layout

A layout says where a field stands, in JSX: `<Field name="price" />` inside the sections of the kit. The rest a field takes itself.

```tsx
<EntityFormShell form={form} title={t("form.title")}>
	<FormSection columns={2}>
		<Field name="number" />
		<Field name="status" />
		<FormSection.FullWidth>
			<Field name="customerId" />
		</FormSection.FullWidth>
	</FormSection>
	<FormSection title={t("form.more")} collapsible>
		<Field name="comment" />
	</FormSection>
</EntityFormShell>
```

## A field takes part while it is mounted

What is mounted is checked and sent, and what isn't, isn't.

- **A closed tab and a collapsed section are mounted:** their fields take part, wherever a person looks.
- **A field under a condition,** `{isCompany && <Field name="taxNumber" />}`, leaves the request when the condition does. Its value stays in the form, and comes back with the field.
- **A field that isn't asked for at a creation** has `inCreate: false` in its attribute, and stands in the layout without a condition.
- A name that isn't in the model is an error, with that name.

## Tabs

`FormTabs` with a `FormTabPanel` for each tab:

```tsx
<FormTabs
	items={[
		{ id: "main", label: t("form.tabs.main") },
		{ id: "delivery", label: t("form.tabs.delivery") },
	]}
>
	<FormTabPanel id="main" className="space-y-6">
		<Field name="number" />
		<Field name="comment" />
	</FormTabPanel>
	<FormTabPanel id="delivery" className="space-y-6">
		<Field name="address" />
		<Field name="deliveredAt" />
	</FormTabPanel>
</FormTabs>
```

Unlike `TabView` of the kit, they know of the errors: a tab shows how many it has, and "Save" that didn't pass opens the first tab with one. While a person types, no tab is opened by itself.

| Property | Of | Meaning |
|---|---|---|
| `items` | `FormTabs` | The tabs, `TabItem` of the kit. The number of errors goes over a `badge` of their own |
| `defaultTab` | `FormTabs` | The tab that is open at first; the first one, without it |
| `id` | `FormTabPanel` | The `id` of its tab |
| `mount` | `FormTabPanel` | `"lazy"` puts the content off until the tab is opened. **For a list of child records with a request of its own, and never for fields:** a field of a tab nobody opened isn't checked and isn't sent |
| `className` | `FormTabPanel` | The space between the parts of the tab, `space-y-6` as in the window: the window puts it between its own children, and not inside a tab |

**Steps or an accordion of your own:** put `<FormArea id="…">` around the fields of each part, and take the number of errors from `form.errorCountByLocation`, a map in the order of the layout. Its first key is the part to open when `form.failedSaves` has grown.

## A creation and a change

They are two layouts, and not one with conditions in it: a creation asks for the little it takes to begin, and a change shows everything. The choice is made once, at the top:

```tsx
{form.mode === "create" ? (
	<CustomerMain />
) : (
	<FormTabs items={tabs}>
		<FormTabPanel id="main">
			<CustomerMain />
		</FormTabPanel>
		<FormTabPanel id="contacts" mount="lazy">
			<ContactsList customerId={customerId} onChanged={form.notifyNestedChange} />
		</FormTabPanel>
	</FormTabs>
)}
```

What the two share is a component with a section in it, such as `CustomerMain`.

## Child records

A list of child records is no field: it has requests of its own, and each record its own form. It stands in the form of the parent when the parent exists, that is, in a change. A creation gets there by `editAfterCreate`: `node_modules/@verstat/forms/docs/form.md`.

When a child was saved or deleted, the list calls `form.notifyNestedChange()`. Closed without saving, the form then says `onClose(true)`, and the screen reads the parent again.

## Several records on one screen

A customer with their address and their first order, saved by one press, are three forms: a `useEntityForm` for each record, with its own model and attributes, and a `FormProvider` around its fields. Don't make one model out of three: it is a second description of the same fields, and parts from the first.

The package has no part that saves them together, and the project writes it:

- each form has a `port`, whose `submit` gives its body to whoever puts the request together;
- the errors of the answer are given back to each form by the address the server put before the field, such as `addresses[0].city`: the port of that form throws an `ApiError` with the details of its own fields, without the prefix;
- one request and one transaction on the server: then a refusal means that nothing was created, and a second press makes no doubles.

After a saving that failed the focus goes into the first field with an error on the screen, whichever form it is in.
