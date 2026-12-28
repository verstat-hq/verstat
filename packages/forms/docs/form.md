---
type: guide
description: A form of a record from opening to closing — useEntityForm with its options and what it gives, EntityFormShell with its buttons, what stands in it while the record is read, how a screen opens a form and reads its list again, a creation that goes on as a change, what is sent, leaving without saving, by a button, Esc, a press outside or a swipe, and the question before it, a form next to a preview, a form on a page without the window, and the values of a form from the code. Read before you write or open a form of a record.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/fields.md, node_modules/@verstat/forms/docs/layout.md, node_modules/@verstat/forms/docs/server.md, node_modules/@verstat/forms/docs/errors.md, node_modules/@verstat/ui/docs/components/form-shell.md, node_modules/@verstat/ui/docs/components/preview-shell.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# A form and its window

A form is two things: `useEntityForm`, which holds the values, the errors and the saving, and `EntityFormShell`, the window with its buttons. The layout inside the window is the project's.

**Take `EntityFormShell`, and don't put a form together from `FormShell` of the kit by hand.** It has what every form needs and what is easily forgotten: "Save" and "Cancel", the waiting, the refusal of the server above the buttons, the question before what was entered is lost, and "Try again" when the record couldn't be read.

## Opening it from a screen

A form is mounted when it is opened, and unmounted when its window has gone. `useOverlayState` of the kit does it:

```tsx
import { Button, useOverlayState } from "@verstat/ui";
import { useEffect } from "react";
import { useServices } from "../entities/service/data";
import { ServiceForm } from "../entities/service/ServiceForm";

export function ServicesScreen() {
	const { items, getList } = useServices();
	const form = useOverlayState<{ serviceId: string | null }>();

	useEffect(() => void getList(), [getList]);

	function finish() {
		form.close();
		void getList();
	}

	return (
		<>
			<Button onClick={() => form.open({ serviceId: null })}>New service</Button>
			<ServicesTable services={items} onEdit={(serviceId) => form.open({ serviceId })} />
			{form.canRender && (
				<ServiceForm
					serviceId={form.data?.serviceId}
					open={form.isActive}
					onExited={form.onExited}
					onSaved={finish}
					onClose={(changed) => (changed ? finish() : form.close())}
				/>
			)}
		</>
	);
}
```

- **The screen reads its list again, and not the form.** The form knows nothing of who shows the record.
- **`onClose(changed)` is as good a reason to read as `onSaved`.** `changed` is `true` when something was changed inside a form that was closed without saving: a customer created by a "+" is there even if the order was given up.
- **A form reads its record itself,** by `entityId`. Don't give it the record of a list: a row may be old, or not whole.

## The options of `useEntityForm`

| Option | Type | Meaning |
|---|---|---|
| `model` | a model, or `FormSchemaSource` | The fields and their rules, by `createSchema` |
| `attributes` | `EntityAttributes<typeof model>` | The labels and what else the model can't tell. **Keep its reference** by `useMemo`: the fields are put together again when it changes |
| `entity` | the hook of an entity | The way to the data: `useServices()` of the project |
| `port` | `FormDataPort` | Another way, in place of `entity`: `node_modules/@verstat/forms/docs/server.md`. One of the two is given, and never both |
| `entityId` | `string \| null` | Given: a change of that record. Not given: a creation |
| `defaults` | `FormValues` | What the place that opens the form knows: a date of a calendar, a customer of their own card. They go over the defaults of the model, and only into a creation |
| `editAfterCreate` | `boolean` | After a creation go on with a change of what was created |
| `onSaved` | `(saved) => void` | The record is saved. With `entity` it is typed as the record of the model, with `port` as what its `submit` returns |
| `onClose` | `(changed: boolean) => void` | The form is closed without saving |

**`editAfterCreate`** is for a record that has child records: before it exists there is nowhere to put them. The form stays open, reads what it created, and shows the tab for them; `form.mode` tells the layout which of the two it is. `onSaved` isn't called at that creation. The screen learns of the record at the closing, by `onClose(true)`.

## What it gives

`EntityFormApi`, which goes to `EntityFormShell` or to `FormProvider`, and is there for a layout of your own:

| | |
|---|---|
| What it is | `mode`, `"create"` or `"edit"`; `fields`, each a `ResolvedField`; `values` |
| Reading | `isLoading`, `isLoaded`, `loadFailed`, `reload()` |
| Saving | `submit()`, `isSubmitting`, `canSubmit`, `submitError`, `failedSaves` |
| Leaving | `isDirty`, `hasChanges`, `close()`, `notifyNestedChange()` |
| The values from the code | `setValue(name, value, { byUser })`, `isUserEdited(name)` |
| For a layout | `register`, `bind`, `errorCountByLocation` |

- `isDirty` — a person has entered something that isn't saved. What the code put in with `byUser: false` doesn't count.
- `hasChanges` — something was changed in the data while the form was open, by its own saving or inside it. It is what `onClose` gives.
- `notifyNestedChange()` — call it from a list of child records that stands in the form, when one of them was saved or deleted.
- `failedSaves` grows with every saving that didn't pass: an event for a layout of your own that opens the place of an error.
- `bind(name)` gives a `FieldBinding`, all that `<Field>` draws with. Take it only for a control that can't be a `<Field>`.

## `EntityFormShell`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `form` | `EntityFormApi` | required | The form |
| `title` | `string` | — | The title of the window |
| `open` | `boolean` | `true` | Whether the window is open |
| `onExited` | `() => void` | — | The animation of the closing is over |
| `saveLabel` | `string` | "Create" or "Save" | The main button |
| `modalSize` | `ModalSize` | `"md"` | The width of the window on a desktop |
| `children` | `ReactNode` | required | The layout. The window puts the space between the sections itself |

It is a window in the middle on a wide screen and a sheet on a phone, as `FormShell` is. It needs `EnvironmentProvider` and `ConfirmProvider` of the kit above it, and throws without them.

**While the record is read** every field has a skeleton in place of its control, under its own label and as high as it is, so nothing moves when the values come, and nobody takes the form for one of an empty record. A select of records reads its list meanwhile. Then the focus goes into the first field; on a phone it doesn't, since the keyboard would cover the form before it has been looked at. The skeletons are drawn by `Field`, so a form on a page has them too, and the focus there is the page's.

A record that couldn't be read is told about in place of the fields, with "Try again", and there is no "Save": there is nothing to save. An empty answer is the same failure, and not an empty record.

## What is sent

- **A creation** sends the fields of the layout that are filled in. An optional field that nobody touched isn't sent, and the server puts the default of the model; one that was filled in and erased goes as `null`, where the model takes it.
- **A change** sends only the fields that differ from the record as it was read. What another person has changed in the meantime isn't written over.
- **With nothing changed** "Save" sends no request, and calls `onSaved` with the record as it was read.
- A field of the model that isn't in the layout is never sent.
- **An erased field** of a change goes as `null`. Where the model takes no `null`, the form says "fill in this field": there is no way to tell a server "erase it", and to be silent would lose the change.
- A switch and a slider are never empty: what a person sees is sent, though they didn't touch it. Only where the field is optional "not said" stays unsaid.

## Leaving

"Cancel" of the window asks before what was entered is lost, and closes at once when there is nothing to lose. Esc, a press outside of the window and a swipe down on a phone do the same, and "Back to the form" leaves everything as it was. With a list or a calendar open in the form, Esc and a press outside close only that, and the form stays. While the form is being sent none of them does anything: what is sent can't be called back.

A form that has a "Cancel" of its own takes the same from `useLeaveForm(form)`. `form.close()` closes without a question.

A form that was taken off the page before it could close itself, because "Back" has closed the overlay by its address, calls `onClose(true)` by itself when something was changed inside. A saving that has come through `onSaved` isn't told of twice.

**"Back" of the browser and a link of the menu ask nothing.** The router holds the navigation, and `form.isDirty` tells it whether to stop: in React Router that is `useBlocker`.

## Next to a preview, and not inside it

Open a form of a change beside `PreviewShell`, and not among its children. A form unmounts with what it stands in: inside the preview it goes, with everything entered, when the preview is closed or shows another record.

```tsx
<>
	<PreviewShell open={open} onClose={onClose} onExited={onExited} title={item?.name ?? ""} actions={actions}>
		…
	</PreviewShell>
	{form.canRender && <ServiceForm serviceId={entityId} open={form.isActive} … />}
</>
```

## On a page, without the window

`FormProvider` gives the form to everything under it, and the buttons are the page's:

```tsx
export function ServicePage({ serviceId }: { serviceId: string }) {
	const { t } = useTranslation("services");
	const form = useEntityForm({
		model: serviceModel,
		attributes: useServiceAttributes(),
		entity: useServices(),
		entityId: serviceId,
		onSaved: showSaved,
	});

	if (form.loadFailed) return <LoadingFailed onRetry={form.reload} />;

	return (
		<FormProvider form={form}>
			<ServiceFields />
			{form.submitError && <Alert variant="error">{t("form.notSaved")}</Alert>}
			<Button onClick={() => void form.submit()} loading={form.isSubmitting} disabled={!form.canSubmit}>
				{t("common:save")}
			</Button>
		</FormProvider>
	);
}
```

What the window does, the page does itself: `loadFailed`, `submitError`, and leaving. Don't disable "Save" because something isn't filled in: let it be pressed, and the form shows what is wrong and puts the focus there.

## Values from the code

A value that follows from another field is counted in the layout, and written by `setValue` with `byUser: false`:

```tsx
/** The price of an order: that of the service, until somebody writes another one. */
function useServicePrice(form: EntityFormApi, services: Service[]): void {
	const { mode, values, setValue, isUserEdited } = form;
	const { serviceId } = values;

	useEffect(() => {
		// The saved price stays until a person picks another service.
		if (mode === "edit" && !isUserEdited("serviceId")) return;
		// A price written by hand isn't touched.
		if (isUserEdited("price")) return;

		const service = services.find((it) => it.id === serviceId);
		if (service) setValue("price", service.price, { byUser: false });
	}, [mode, serviceId, services, setValue, isUserEdited]);
}
```

- **Without `byUser: false`** the first value put in by the code would pass for one entered by a person, and no other would ever come.
- **Without the first condition** a form of a change counts the price anew as soon as the record is read, over the one that was saved, and nobody sees it.

A part of a layout that has no `form` at hand takes it from `useEntityFormContext()`.
