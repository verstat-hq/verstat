---
type: component
description: ToastProvider and useToast — a short message about what is done, called from a handler, with one action such as an undo; dark, at the bottom left of a wide screen and across a phone, up to three at once, with a time of its own that stands under the pointer and an optional line that shows how much of it is left. Read before you tell a person that something is done, or ask them to confirm what could be undone instead.
---

# Toast

A short message about what is done: "Order 1042 is deleted", with "Undo" beside it. It comes by itself, takes no focus, stops no work, and leaves by itself.

It consists of a provider, which holds the toasts and draws them, and a hook, which shows one from a handler.

| What is to be said | What to take |
|---|---|
| What is done, and can be undone | A toast with an action |
| Something will be done that can't be undone | `useConfirm`, before it: `node_modules/@verstat/ui/docs/components/confirm.md` |
| What is wrong in a form, or a state of a screen | `Alert`, or the error of the field: they stay where they are read |

## Examples

```tsx
import { ToastProvider, useToast } from "@verstat/ui";
```

The provider is put **once**, above the shell of the application, inside `I18nextProvider` and `EnvironmentProvider`:

```tsx
<ToastProvider>
	<App />
</ToastProvider>
```

What can be undone is done at once, and undone from the toast:

```tsx
const toast = useToast();

function handleRemove(order: Order): void {
	remove(order.id);
	toast({
		text: t("deleted", { id: order.id }),
		action: { label: t("undo"), onSelect: () => restore(order) },
	});
}
```

A string is enough where there is nothing to do about it: `toast(t("addressCopied"))`.

A work that goes on is one toast, which turns into its result:

```tsx
const message = toast({ text: t("preparing"), loading: true });
try {
	const file = await prepare();
	message.update({ text: t("ready"), tone: "success", action: { label: t("download"), onSelect: () => save(file) } });
} catch {
	message.update({ text: t("failed"), tone: "error", action: { label: t("again"), onSelect: start } });
}
```

## Properties

### `ToastProvider`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `timer` | `boolean` | `false` | Every toast that leaves by itself shows how much of its time is left: a line at its bottom edge that shrinks to nothing |
| `children` | `React.ReactNode` | required | The tree of the application |

### The toast, `ToastOptions`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `text` | `string` | required | What is done. Three lines at most |
| `action` | `{ label: string; onSelect: () => void }` | — | One thing to do about it. The toast closes by it |
| `tone` | `"success" \| "error"` | — | A sign of a success or of an error. Without it, it is simply done, as most of the time |
| `loading` | `boolean` | `false` | The work goes on: a spinner, and the toast waits for `update` |
| `duration` | `number` | see below | How long it stays, ms; `Infinity`: until it is closed |
| `timer` | `boolean` | as the provider says | The line of the time, on this toast |

`useToast()` gives a function that stays the same between renders, and throws without a `ToastProvider`. A call returns `{ update, close }`. `update` takes the same as the call and starts the time anew; a toast that has gone by then comes back with it, so the result of a work isn't lost.

## The time

- **5 seconds, and 10 with an action.** An error and a work that goes on stay.
- **The time stands** while the pointer is over a toast, the focus is in one, or the page is hidden; on a phone, for the toasts that others cover. It goes on from the same place, and at least for a second.
- **Less than 5 seconds** is little for a person who reads slowly. An undo needs its 10: if the product can't give it back later, say so by a question before.
- **The line is off by default:** something that moves at the edge of the sight draws the eye from the work. It helps where a person has to hurry, as with an undo: turn it on for those calls, or for the whole application if it is wanted everywhere. A toast that stays has none.

## Behavior

- **Its place is found by itself.** On a wide screen it is the bottom left of the working area of `AppShell`, on a phone the whole width; above `FloatingToolbar`, the bottom navigation, the buttons of a sheet and the keyboard.
- **Up to three at once,** the newest at the bottom. A fourth sends the oldest one away, but not an error or a work while another can go. On a phone the newest covers the others.
- **The keyboard.** `F6` goes to the newest toast and back, `Esc` closes the one with the focus, and the focus returns to where it was.
- **A finger** sweeps it aside or down. The ✕ is there on a wide screen, and on a phone only on a toast that stays.
- **Over a window** a press on a toast isn't a press outside: the window stays.
- **A screen reader** is told of it in its turn, and of an error at once.

## Its color

It is dark in both themes, by the role `toast`, which takes the hue of the product; the text, the action and the signs on it take their colors for that ground by themselves. A product that wants another ground sets `--md-toast` in its palette, and checks the contrast of what stands on it.
