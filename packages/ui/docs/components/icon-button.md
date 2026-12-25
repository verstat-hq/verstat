---
type: component
description: IconButton — a button without a caption, an icon as an action of its own, such as the ✕ of an overlay or the … of an action bar, with a required label, the five accents of Button plus its own standard, and an area of a press of 44 px. Read before you put a button of an icon alone into a layout, or wonder why a button inside a field is not one.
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

## Decisions the code doesn't show

**Why a component of its own, not a mode of `Button`.** The main reason is that **the label is required**. In `IconButton` the types show it (`label: string`), and it can't be forgotten; in `Button` the caption is `children`, and making it required in one mode only takes a discriminated union, which would split the signature of the most used button of an application for the sake of a single case. The second reason is the geometry: `Button` is built around horizontal padding and grows with its content, `IconButton` around a square.

**Why the variants are shared.** A button of an icon must stand **in one row** with an ordinary one: the same height, the same rounding, the same set of variants — otherwise a toolbar reads as two buttons from different systems. So the classes of the accents live in `ACCENT_VARIANTS` and go into both cva configurations. Copying them would be simpler, but that is exactly how six hand-made copies of the ✕ button drifted apart, the copies this component replaced.

**Why there is a sixth variant, `standard`.** The five variants of `Button` describe a button **with a container** — with a background, a border or an accent color. The ✕ of an overlay and the «…» are different: utility buttons of the color `on-surface-variant`. The closest, `text`, doesn't fit, because it is `primary`, and the ✕ isn't an action on a record.

**Why there is no circle.** A round button next to a rectangular one is exactly those "two buttons from different systems". One rounding serves all: `rounded-control`, the same token as in `Button`, `Input` and `Select`. That is why the ✕ of the overlays and the arrows of the calendar are not round: a consequence of the rule, not an oversight.

**Why the area of a press is larger than the button.** The visible size belongs to the design and must match the height of `Button` in a row, while the requirement of 44×44 is about the finger, not about the pixels of the picture. So the size stays 32, 40 or 48, and a pseudo-element out of the flow, `before:size-11`, extends the area of a click: it doesn't move the layout. `lg`, 48, needs nothing added.

**Why `icon` is a `LucideIcon`, not a `ReactNode`**, unlike in `Button`. The size of the icon belongs to the button: 16, 20 or 24 by the size. With a `ReactNode`, every author would set `className="h-4 w-4"` by hand — exactly the drift this component was made to stop.

**Why there is no `asChild`.** Radix `Slot` hands the content over to the child element, and the content here belongs to the component: the icon simply wouldn't be drawn. It is no obstacle to `Popover.Trigger asChild`: there `asChild` belongs to **the trigger**, and `IconButton` stays an ordinary button that takes the props through the spread.

## The boundary: what doesn't belong here

A button **inside a control** — clearing a field in `Input`, showing a password, the `−`/`+` steps of `NumberInput` — is built differently, on purpose: it is out of the order of Tab (`tabIndex={-1}`), smaller than 44 by construction, and named by `title`, because the field already has a name.

The rule: **`IconButton` is an action of its own in a layout; a button inside a control belongs to the control.**
