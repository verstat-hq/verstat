---
type: component
description: ConfirmProvider and useConfirm — the confirmation of an action, the question "sure?" asked from a handler, which resolves true only on the agreement; one provider per application draws the question on a modal or a sheet, with a red button for a destructive action. Read before you ask a person to confirm something they won't be able to undo.
---

# Confirm

The confirmation of an action: the question "sure?" before something the person won't be able to undo. What can be undone is done at once instead, with an undo in a toast: `node_modules/@verstat/ui/docs/components/toast.md`.

It consists of a provider, which holds the question and draws it, and a hook, which asks it. There is no component to put next to a button, on purpose: see "Why a hook, not a component".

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

## Why a hook, not a component

A confirmation is needed **in the middle of a handler**: "delete?" → delete or not. A component lives in the markup, so every place would have to keep its own `pending` state, its own overlay, and remember that the action goes on after the answer.

That is exactly how it was before this primitive: one shell alone could ask for a confirmation, `PreviewShell`, and lists deleted records without asking. The hook removes the choice between "ask" and "forget": asking takes one line.

## Why the provider chooses the surface

The caller doesn't know how it will be answered, and that is the main property: the look of the confirmation changes in one place for the whole application, without touching a single call. The point of `surface` is mobile, where the center of the screen is out of the thumb's reach, and a sheet comes to where the hand is.

**There is no popover at the element.** It needs an anchor node, and the question is asked from a handler, where the DOM node of the button is no longer at hand. It comes as an optional anchor in `ConfirmOptions` — an extension, not a rework: calls without an anchor keep working.

## One question at a time

While a question is open, the interface under it is blocked: a second question has nowhere to come from, and a queue would be a mechanism without a consumer. If a second one comes anyway, from code, the first one is closed with a refusal: two can't be shown at once, and losing the new one is worse than cancelling the old one, which hasn't been answered yet.
