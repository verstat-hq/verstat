# @verstat/forms

Forms for a React application on the [Verstat](https://github.com/verstat-hq/verstat) framework: a person creates or changes a record, and sees its fields. What is required, the bounds, the defaults and the kind of a control come from the model that the server checks by, so a form never repeats them.

- The engine, `useEntityForm`: the values, the check, what was changed and what is sent, the errors of the server at their fields.
- The window, `EntityFormShell`: "Save" and "Cancel", the waiting, a refusal, the question before what was entered is lost.
- The fields, `Field`: each draws the control that its type asks for, on `@verstat/ui`, or one of the project's own.
- Tabs that show how many errors they have, and a linked record created without leaving the form.
- The fields of a record shown to be read, `Value`, with the same labels and units.
- Any server behind it: a hook of `@verstat/api-client`, or two functions of the project's own.

The words come in Ukrainian, English and Russian.

```tsx
import { EntityFormShell, Field, useEntityForm } from "@verstat/forms";
import { FormSection } from "@verstat/ui";

export function ServiceForm({ serviceId, onSaved, onClose }: ServiceFormProps) {
	const form = useEntityForm({
		model: serviceModel,
		attributes: useServiceAttributes(),
		entity: useServices(),
		entityId: serviceId,
		onSaved,
		onClose,
	});

	return (
		<EntityFormShell form={form} title="Service">
			<FormSection columns={2}>
				<Field name="name" />
				<Field name="price" />
				<Field name="duration" />
			</FormSection>
		</EntityFormShell>
	);
}
```

It edits one record at a time, and describes no layout by data. A check of several fields together is run by the server, and not in the browser.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the forms of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. The application needs React 19, Tailwind CSS 4 and zod 4, and four packages of Verstat: `@verstat/ui`, `@verstat/i18n`, `@verstat/api-client` and `@verstat/contract`.

## Contents

- `dist/` — the code, ES modules with their types.
- `styles/` — the line for Tailwind CSS that finds the classes of the forms.
- `docs/forms.md` — what the package gives, and every public name; `docs/form.md` — a form from opening to closing; `docs/fields.md` — the fields and their controls; `docs/layout.md` — sections, tabs, several records; `docs/server.md` — a server of your own; `docs/errors.md` — the errors; `docs/selects.md` — linked records; `docs/values.md` — showing the values of a record; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.
- `AGENTS.md` — the digest of its rules, which a project imports into every session of its agent.

## License

[MIT](LICENSE)
