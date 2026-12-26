---
type: component
description: IconButton — a button without a caption, an icon as an action of its own, such as the ✕ of an overlay or the … of an action bar, with a required label, the five accents of Button plus its own standard, and an area of a press of 44 px. Read before you put a button of an icon alone into a layout.
---

# IconButton

A button without a caption — an icon as an action of its own: the ✕ of an overlay, the «…» of an action bar, the arrows of a calendar, an action in the row of a toolbar.

Its neighbor is `Button`, `node_modules/@verstat/ui/docs/components/button.md`; the map of the accents they share is `ACCENT_VARIANTS`.

## Examples

```tsx
import * as Popover from "@radix-ui/react-popover";
import { Button, IconButton } from "@verstat/ui";
import { MoreHorizontal, Plus, X } from "@verstat/ui/icons";

// A utility button: the look by default
<IconButton label={t("close")} icon={X} size="sm" onClick={onClose} />

// In a row with an ordinary button: the same height and the same rounding
<div className="flex items-center gap-2">
  <Button variant="filled">Save</Button>
  <IconButton label="Add" icon={Plus} variant="filled" />
</div>

// The trigger of a Radix popover: `asChild` hands the props inside
<Popover.Trigger asChild>
  <IconButton label={t("more")} icon={MoreHorizontal} />
</Popover.Trigger>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | required | The accessible name: it goes into `aria-label` and into `title` |
| `icon` | `LucideIcon` | required | The component of the icon, not a node: the button sets its size |
| `variant` | `"filled" \| "tonal" \| "elevated" \| "outlined" \| "text" \| "standard"` | `"standard"` | The five accents of `Button` plus its own `standard` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The side: 28, 36 or 44 px under a mouse, 36, 44 or 52 under a finger, by itself: the same scale, `ControlSize`, as in `Button` |
| `loading` | `boolean` | `false` | A spinner instead of the icon; the click is blocked |
| `tooltip` | `string` | — | The text of a hint, when more must be said than the name of the button. Works on a disabled button too: the kit's `Tooltip` shows it, `node_modules/@verstat/ui/docs/components/tooltip.md`, and the native `title` is removed. Without it, `title` holds the name of the button |

The other properties are the native attributes of `<button>`, and `ref` leads to it too.

## Behavior

- **The label is required,** as nothing on the button says what it does.
- **Its variants are those of `Button`,** so that the two stand in one row, and one of its own, `standard`: for utility buttons, such as the ✕ of an overlay and the «…», in the color `on-surface-variant`.
- **It is never round:** its corners are `rounded-control`, as those of `Button`, `Input` and `Select`. A round button next to a rectangular one reads as a button of another system.
- **Under a finger it is pressed in an area of 44 px or more,** whatever its `size`.
- **`icon` is a component, not an element,** unlike in `Button`: the button sets the size of the icon.
- **There is no `asChild`.** It is the trigger of a `Popover` or of a `Menu` as it is: `trigger={<IconButton … />}`.

## What it isn't for

A button inside a control, such as the cross of `Input` or the steps of `NumberInput`, belongs to the control, which draws it itself. `IconButton` is an action of its own in a layout.
