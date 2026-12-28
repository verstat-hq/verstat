---
type: module
description: What @verstat/forms gives and how a project uses it — a form that creates or changes one record, and the fields of a record shown to be read, both put together from the model of @verstat/contract and the attributes of its fields, on the controls of @verstat/ui, with any server behind it — the boundary of the package, what it doesn't do, the parts a form is made of, the least a project writes, and every public name. Read before you write a form of a record, or show its fields.
related: [node_modules/@verstat/forms/docs/install.md, node_modules/@verstat/forms/docs/form.md, node_modules/@verstat/forms/docs/fields.md, node_modules/@verstat/forms/docs/layout.md, node_modules/@verstat/forms/docs/server.md, node_modules/@verstat/forms/docs/errors.md, node_modules/@verstat/forms/docs/selects.md, node_modules/@verstat/forms/docs/values.md, node_modules/@verstat/contract/docs/models.md, node_modules/@verstat/api-client/docs/reading-and-saving.md]
---

# @verstat/forms

A project takes this package to create and change a record in a form, and to show its fields. What is required, the bounds, the lengths, the defaults and the kind of a control come from the model that the server checks by, so a form doesn't repeat them and can't part from them. The project adds what a model can't tell, the labels above all, and says where the fields stand.

## The boundary of the package

- **It edits one record.** A form is one record and one saving. Several records saved by one request are several forms on one screen, and what puts their bodies together is the project's: `node_modules/@verstat/forms/docs/layout.md`.
- **It knows no entity.** The select of a linked record is a component of the project, given to `FormsProvider`: `node_modules/@verstat/forms/docs/selects.md`.
- **It doesn't care which server stands behind it.** The way to the data is a hook of an entity of `@verstat/api-client`, or two functions of the project's own: `node_modules/@verstat/forms/docs/server.md`.
- **It describes no layout by data.** Where a field stands is written in JSX, with the sections of the kit.
- It draws no control itself: they are those of `@verstat/ui`, or the project's own.

What it doesn't do:

- **A check of several fields together isn't run in the browser.** A form checks the fields one by one, by the schema of each. A check of the whole object, such as "the end is after the start", is run by the server, and its answer stands under the field it names. Give the model such a check, and let the server answer: `node_modules/@verstat/forms/docs/errors.md`.
- **A check that asks a server while a person types** isn't there either: whether a name is taken is known after "Save".
- **A field is known by its name alone.** There are no paths into nested objects, such as `size.width`. An object or a list in one field is entered by a control of the project's own.
- **The button "Back" of the browser asks nothing.** Only the router of the application can hold it: `node_modules/@verstat/forms/docs/form.md`.

## What a form is made of

```
the model          fields, checks, defaults            @verstat/contract, in the domain of the product
   │
the attributes     labels, units, sources of options   the application
   │
the layout         sections, tabs, where a field is    the application, in JSX
   │
the engine         useEntityForm, EntityFormShell,     @verstat/forms
and its window     Field
   │
the controls       Input, Select, FormShell            @verstat/ui
```

A form that is opened goes this way:

1. **The fields are put together** from the JSON Schema of `createSchema` and the attributes: the kind of a control, what is required, the bounds, the default.
2. **The first values.** A creation takes the defaults of the model and what the place that opens the form knows; a change reads the record itself, by its identifier.
3. **Every `<Field>` that is mounted takes part.** What isn't in the layout is neither checked nor sent.
4. **Saving.** A creation sends the fields that are filled in, a change only what was changed. With nothing changed no request is sent.
5. **The end.** The form gives the saved record, or says that it was closed, and whether anything was changed inside.

## The least a project writes

The model is in the domain of the product, next to the one the server uses. The rest is in the application, and is described in the order it is written.

```tsx
// entities/service/ServiceForm.tsx
import { type EntityAttributes, EntityFormShell, Field, useEntityForm } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { FormSection } from "@verstat/ui";
import { serviceModel } from "@acme/domain";
import { useMemo } from "react";
import { useServices } from "./data";

/** What the model can't tell: the labels, the units, the hints. */
function useServiceAttributes(): EntityAttributes<typeof serviceModel> {
	const { t } = useTranslation("services");

	return useMemo(
		() => ({
			name: { label: t("fields.name") },
			price: { label: t("fields.price"), measure: "€" },
			duration: { label: t("fields.duration") },
			isActive: { label: t("fields.isActive") },
		}),
		[t],
	);
}

export interface ServiceFormProps {
	/** Given: a change of that service. Not given: a new one. */
	serviceId?: string | null;
	onSaved: () => void;
	onClose: (changed: boolean) => void;
	open?: boolean;
	onExited?: () => void;
}

export function ServiceForm({ serviceId, onSaved, onClose, ...shell }: ServiceFormProps) {
	const { t } = useTranslation("services");
	const form = useEntityForm({
		model: serviceModel,
		attributes: useServiceAttributes(),
		entity: useServices(),
		entityId: serviceId,
		onSaved,
		onClose,
	});

	return (
		<EntityFormShell form={form} title={t("form.title")} {...shell}>
			<FormSection columns={2}>
				<Field name="name" />
				<Field name="price" />
				<Field name="duration" />
				<Field name="isActive" />
			</FormSection>
		</EntityFormShell>
	);
}
```

The price has the control of money, the duration that of a duration, and the boolean a switch: nobody has said so, the model has. The screen opens the form, and reads its list again when the form is done: `node_modules/@verstat/forms/docs/form.md`.

## Interface

| What | Names |
|---|---|
| **A form** | `node_modules/@verstat/forms/docs/form.md` |
| The engine | `useEntityForm`, `UseEntityFormOptions`, `UsePortFormOptions`, `EntityFormApi`, `FieldBinding`, `FormValues` |
| Its window | `EntityFormShell`, `EntityFormShellProps`, `useLeaveForm` |
| A form on a page, or in a window of your own | `FormProvider`, `FormProviderProps`, `useEntityFormContext` |
| **The fields** | `node_modules/@verstat/forms/docs/fields.md` |
| A field in a layout | `Field`, `FieldProps` |
| What the model can't tell | `EntityAttributes`, `FormAttributes`, `FieldAttribute`, `FieldSource` |
| What a field is drawn with | `ControlKind`, `FieldControl`, `FieldControlProps` |
| What the form has learned of a field | `ResolvedField`, `FieldConstraints` |
| A form without a model | `FormSchemaSource` |
| **The layout** | `node_modules/@verstat/forms/docs/layout.md` |
| Tabs | `FormTabs`, `FormTabsProps`, `FormTabPanel`, `FormTabPanelProps` |
| An area of your own, such as a step | `FormArea`, `FormAreaProps` |
| **A server of your own** | `FormDataPort`, `FormSubmitContext`: `node_modules/@verstat/forms/docs/server.md` |
| **The errors** | `useFieldErrorText`, `FieldErrorText`, `FieldIssue`: `node_modules/@verstat/forms/docs/errors.md` |
| **Linked records** | `node_modules/@verstat/forms/docs/selects.md` |
| The selects of the application | `FormsProvider`, `FormsProviderProps`, `EntitySelectRegistry` |
| A select of an entity | `EntitySelectProps`, `EntitySelectOwnProps` |
| Creating a record without leaving the form | `useQuickCreate`, `QuickCreateFormProps` |
| **Showing values** | `node_modules/@verstat/forms/docs/values.md` |
| The values of a record | `ValueProvider`, `ValueProviderProps`, `ValueList`, `ValueListProps`, `Value`, `ValueProps` |
| A line written by hand, and the dash of an empty value | `ValueRow`, `ValueRowProps`, `EMPTY_MARK` |
| **The words** | `FORMS_NAMESPACE`, `formsLocales`: `node_modules/@verstat/forms/docs/install.md` |

`EMPTY_MARK` is that of `@verstat/values`. The styles are `@verstat/forms/styles.css`, one line in the CSS of the project.

## Running

There is nothing to run: a project imports the package. It is installed by `node_modules/@verstat/forms/docs/install.md`.

## The tests a project keeps

- **A form as a person uses it:** mount it with a port or a hook of the test's own, fill it in, press "Save", and look at the body that was sent. The rules of the fields need no test in the form: the model has them.
- **A form of a change with nothing changed** sends no request.
- **Every collection that a field links to** has its select in `FormsProvider`: the compiler doesn't see one that was forgotten.
- A test needs a DOM, `EnvironmentProvider` and `ConfirmProvider` of the kit, and the dictionaries `ui` and `forms`.
