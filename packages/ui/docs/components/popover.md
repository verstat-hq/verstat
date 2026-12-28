---
type: component
description: Popover — a popup panel at an activator, which opens next to an element and closes on a press outside or on Escape; only a shell, with the state, the content and the size left to the caller, and not modal. Read before you open a panel next to a button or a field.
---

# Popover

A popup panel at an activator: a surface that opens next to an element and closes on a press outside or on Escape.

Only a shell. What is inside, how much room it takes and when it is open is decided by the caller. A list of actions is a `Menu`, with its keyboard and its sheet on a phone: `node_modules/@verstat/ui/docs/components/menu.md`.

## Examples

```tsx
import { Popover } from "@verstat/ui";

const [open, setOpen] = useState(false);

<Popover
	open={open}
	onOpenChange={setOpen}
	label={t("addFilter")}
	trigger={<Button variant="outlined">{t("filter")}</Button>}
	maxHeight={420}
	className="flex w-80 flex-col"
>
	<h2 className="shrink-0 p-3 font-title text-card-title">{t("filter")}</h2>
	<div className="min-h-0 flex-1 overflow-y-auto px-3">{options}</div>
	<div className="shrink-0 p-3">{buttons}</div>
</Popover>
```

The title and the buttons stay, and the middle scrolls when there is little room.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Whether the panel is open. The caller holds the state |
| `onOpenChange` | `(open: boolean) => void` | required | The panel asks to open or to close: a press on the activator, a press outside the panel, Escape |
| `trigger` | `React.ReactElement` | required | The activator. It must take a `ref` and the props of a button: a press on it toggles the panel. Nothing is put around it: its place and its width are by its own classes, `w-full` for a whole row |
| `label` | `string` | required | The accessible name of the panel. The caller gives the text |
| `children` | `React.ReactNode` | required | The content of the panel |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Which edge of the panel is aligned with the activator |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | On which side of the activator the panel opens |
| `sideOffset` | `number` | `6` | The gap between the activator and the panel, px |
| `maxHeight` | `number` | — | How high the panel may grow, px. Without it, as high as what is inside |
| `className` | `string` | — | Classes of the panel: its width and its inner padding. No `max-h-*` here: it would take the place of the bound that keeps the panel in the window, and `maxHeight` keeps both |

## Behavior

- **The panel isn't modal.** The page under it stays alive: the focus isn't trapped, the background isn't dimmed. For a choice that blocks everything else, there are `Modal` and `BottomSheet`.
- **It has no size and no padding of its own:** give them by `className`.
- **It fits into the window.** The panel is never higher than the room between its activator and the edge of the window, and scrolls when what is inside is higher. Where there are a title or buttons that have to stay in sight, make the panel a column, `flex flex-col`, and let the middle scroll, `min-h-0 flex-1 overflow-y-auto`, as in the example.
- **Opened from a window or a sheet, it is drawn inside it,** so that it scrolls with the wheel there. A panel of your own on Radix, drawn in `body`, doesn't scroll over a window of the kit: take `Popover`. The window leaves Esc and a press outside to a panel of the kit that is open in it.
- **The caller holds the state,** so a panel with two views inside can close and switch by events from outside.

## What the component doesn't do

- **It doesn't turn into a sheet on a phone.** How to show the content on a narrow screen is the caller's decision: the pickers have the adaptive pair "a popup or a sheet", `PickerWrapper`, `node_modules/@verstat/ui/docs/components/picker-wrapper.md`.
- **It doesn't draw a title or buttons.** They are the content.
