---
type: component
description: Tooltip, a short hint for an element that appears on hover and on focus from the keyboard, built on @radix-ui/react-tooltip, which also works for a disabled element through disabledTrigger. Read before giving an element a hint, especially a disabled button that should say why.
---

# Tooltip

A short hint for an element: it appears on hover and on focus from the keyboard. It is built on `@radix-ui/react-tooltip`, the same library as the kit's modals and popup panels.

## Examples

```tsx
import { Badge, Button, Tooltip } from "@verstat/ui";
import { TriangleAlert } from "@verstat/ui/icons";

// A hint for any element
<Tooltip content="The template changed after the record was created">
	<Badge label="Template changed" icon={TriangleAlert} color="text-error" />
</Tooltip>

// A hint for a disabled button: the short way is the `tooltip` prop of Button
<Button disabled tooltip="Not available yet">Replace</Button>

// The same by hand, for any disabled element
<Tooltip content="Not available yet" disabledTrigger>
	<Button disabled>Replace</Button>
</Tooltip>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `content` | `ReactNode` | — | The text of the hint. An empty value means no hint: the element renders as it is |
| `children` | `ReactElement` | — | One element, which takes a `ref` and events |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | The side of the hint; at the edge of the screen it moves over by itself |
| `delay` | `number` | `300` | The delay before showing on hover, ms |
| `disabledTrigger` | `boolean` | `false` | The element is disabled and takes no events: a wrapper holds the hint |
| `triggerClassName` | `string` | — | The classes of the wrapper of a disabled element, such as `flex w-full` |

The other props are the native attributes of the `<div>` of the hint itself, and `ref` leads to it.

## Decisions the code doesn't show

**A disabled element is the main case.** The native `disabled` kills the events of the mouse and the focus, so a hint hung on the button itself would never open — exactly where a person most needs to learn why the action is not available. With `disabledTrigger`, the trigger is a wrapper, `<span tabIndex={0}>`:

- it catches the hover instead of the button;
- it joins the tab order, so the reason can be learned from the keyboard;
- it opens the hint on a press: a phone has no hover, and pressing a disabled button is the only way to ask "why can't I". For an ordinary trigger, Radix does the opposite and closes the hint on a press: there the press performs the action.

**Not `title`.** The browser's own hint doesn't show on a disabled button for the same reason, it can't be seen from the keyboard or on a phone at all, and its look and delay are the browser's.

**Not `aria-disabled` instead of `disabled`.** A button that looks disabled but stays in the focus and in the form has to block the press and the submission of the form by Enter itself; the wrapper solves the same task without changing what `disabled` means for the button.

**Every hint has its own provider.** An application needn't remember a `Tooltip.Provider` at its root; the shared "warm" delay between neighboring hints doesn't work then, and the kit doesn't promise it.

**The portal goes into the content of the nearest modal** (`usePortalContainer`), as for the kit's other panels.

**The colors are the surface turned over, from the same tokens:** the background `bg-on-surface`, the text `text-surface`. The palette has no tokens of an "inverse surface", and there is no point in adding them for one plate. The rounding is `rounded-compact`, as for the other small plates.
