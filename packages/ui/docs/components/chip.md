---
type: component
description: Chip, a chosen value as one plate, such as the status New and Paid, with a button that opens what edits it and a cross that removes it, and ChipRow, a row of such plates in one line that scrolls sideways. Read before showing chosen filters or values as chips.
---

# Chip · ChipRow

`Chip` is a chosen value as one plate, "Status: New, Paid", with a cross. `ChipRow` is a row of such plates in one line.

## Examples

```tsx
import { Chip, ChipRow } from "@verstat/ui";

<ChipRow aria-label={t("chosenFilters")}>
	{chosen.map((filter) => (
		<Chip
			key={filter.field}
			label={filter.label}
			value={filter.value}
			onClick={() => open(filter.field)}
			onRemove={() => clear(filter.field)}
			removeLabel={t("removeFilter", { label: filter.label })}
		/>
	))}
</ChipRow>
```

A chip can be the trigger of a popup panel: a press on the value opens it, and the cross doesn't touch the panel.

```tsx
import { Chip, Popover } from "@verstat/ui";

<Popover
	open={open}
	onOpenChange={setOpen}
	label={filter.label}
	trigger={<Chip label={filter.label} value={filter.value} />}
>
	{content}
</Popover>
```

## Properties

### Chip

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | — | What it is: the name of a filter, a field, a property. Shown muted, with a colon; cut with an ellipsis together with a long value |
| `value` | `string` | — | The value. Shown in bold; when it doesn't fit, it is cut with an ellipsis, but never goes away |
| `shape` | `"compact" \| "pill"` | `"compact"` | A plate with the rounding of a small element, or a pill |
| `onRemove` | `() => void` | — | The cross was pressed. When it is given, the chip has a cross |
| `removeLabel` | `string` | — | The accessible name of the cross. **Required together with `onRemove`**: the type checks it |
| `className` | `string` | — | The classes of the chip's root |

The other props are the native attributes of a `<button>`; they and `ref` go to the button with the value.

### ChipRow

| Property | Type | Default | Meaning |
|---|---|---|---|
| `children` | `React.ReactNode` | — | The chips |

The other props are the native attributes of the `<div>`, and `ref` leads to it.

## Behavior

- **A chip has two buttons, for two actions:** a press on the value opens what edits it, and the cross removes the value entirely. What comes of either is the caller's.
- **`ref` and the native props go to the button with the value, not to the root,** so that a chip can be the trigger of a panel.
- **A chip is no wider than its row, and its value is always seen.** In a narrow row the label and the value divide the room: each has up to a half, and what one doesn't need goes to the other, so a short value such as "No" stays whole beside a long label.
- **The row doesn't wrap, it scrolls sideways,** by the wheel of a mouse too. It has one height whatever the number of chips, and the chips fade at an edge beyond which something is hidden.
- **The cross is pressed in an area of 44 px,** though it looks small.

## What the components don't do

- **`Chip` is not selected or toggled:** it is neither a toggle button nor a tag in an input.
- **`ChipRow` doesn't know it holds chips:** the row suits any short plates in one line.
