---
type: component
description: Tooltip, a short hint for an element that appears on hover and on focus from the keyboard, which also works for a disabled element through disabledTrigger. Read before giving an element a hint, especially a disabled button that should say why.
---

# Tooltip

A short hint for an element: it appears on hover and on focus from the keyboard.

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

## Behavior

**On a disabled element give `disabledTrigger`.** It is where a person most needs to learn why the action is not available, and a disabled element gets no events of the mouse and of the focus. The trigger is then a wrapper, `<span tabIndex={0}>`:

- it catches the hover in place of the element;
- it joins the tab order, so the reason can be learned from the keyboard;
- it opens the hint on a press, as a phone has no hover. The hint of an ordinary trigger closes on a press: there the press performs the action.

**An element with `aria-disabled`** in place of `disabled` keeps its events, so it needs no `disabledTrigger`: its hint opens on a press as well. Whoever gives `aria-disabled` holds the action off.

**Don't write the native `title` in its place:** the browser doesn't show it on a disabled button, from the keyboard or on a phone.

**No provider is needed** at the root of the application.

**It is dark in the light theme, and light in the dark one.**
