---
type: component
description: ConfirmProvider and useConfirm — the confirmation of an action, the question "sure?" asked from a handler, which resolves true only on the agreement; one provider per application draws the question on a modal or a sheet, with a red button for a destructive action. Read before you ask a person to confirm something they won't be able to undo.
---

# Confirm

The confirmation of an action: the question "sure?" before something the person won't be able to undo. What can be undone is done at once instead, with an undo in a toast: `node_modules/@verstat/ui/docs/components/toast.md`.

It consists of a provider, which holds the question and draws it, and a hook, which asks it. There is no component to put next to a button: a question is asked in the middle of a handler, and the handler goes on by the answer.

## Examples

```tsx
import { ConfirmProvider, useConfirm } from "@verstat/ui";
```

The provider is put **once**, above the whole application, next to the other providers, inside `I18nextProvider`: the default texts of the buttons come from the kit's dictionary. It stands inside `EnvironmentProvider` too, and throws without it: it chooses between a dialog and a sheet by the layout mode of the environment, `node_modules/@verstat/ui/docs/environment.md`.

```tsx
<ConfirmProvider>
	<App />
</ConfirmProvider>
```

A question is asked from a handler:

```tsx
const confirm = useConfirm();

async function handleRemove(id: string): Promise<void> {
	const agreed = await confirm({
		title: t("deleteConfirm", { name }),
		description: t("deleteConfirmHint"),
		confirmLabel: tCommon("delete"),
	});

	if (!agreed) return;
	await remove(id);
}
```

It resolves `true` only on the agreement. A refusal, `Esc` and a click outside give `false`: the caller has no reason to tell them apart, as all of them mean "don't do it".

`useConfirm` throws when there is no `ConfirmProvider` above the tree: a silent `false` would turn every confirmation into a refusal without a single message.

## Properties

### `ConfirmProvider`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `surface` | `"modal" \| "sheet" \| "auto"` | `"modal"` | The surface of the question for the whole application. `auto` is a sheet in the layout of a phone and a dialog in that of a desktop, by the layout mode of the environment, as `AppShell` goes |
| `children` | `React.ReactNode` | required | The tree of the application |

### The question, `ConfirmOptions`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | required | The question itself |
| `description` | `string` | — | A detail: a consequence that isn't obvious from the title |
| `confirmLabel` | `string` | `ui:confirm.agree` | The label of the agreement. A meaningful verb ("Delete") is better than "OK" |
| `cancelLabel` | `string` | `ui:cancel` | The label of the refusal |
| `tone` | `"danger" \| "neutral"` | `"danger"` | A red button of the agreement, or an ordinary one |

`ui:` names a key of the kit's dictionary.

## The surface

`surface` is set once, at the provider, for the whole application: a call doesn't say how its question is asked. With `"auto"` a phone gets a sheet, within reach of the thumb. There is no question in a popover at the element that was pressed.

## One question at a time

While a question is open, the interface under it is blocked. If the code asks a second one meanwhile, the first is closed with a refusal, and the second is shown.
