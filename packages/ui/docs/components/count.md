---
type: component
description: Count, the quiet number by a label — how many records an option has, how many items a section holds — in the digit groups of the interface's language, which the components of choice put by their options through itemCount. Read before showing a number by a label, or a number of an option in a component of choice.
---

# Count

A number by a label, a quiet figure: how many records an option has, how many items a section holds.

## Examples

`Count` is rarely needed directly: in the components of choice it is enough to name the field with the number.

```tsx
import { CheckboxGroup, RadioGroup, SegmentedControl, Select } from "@verstat/ui";

const statuses = [
	{ key: "new", label: "New", count: 3 },
	{ key: "paid", label: "Paid", count: 1284 },
];

<CheckboxGroup items={statuses} itemValue="key" itemLabel="label" itemCount="count" />
<RadioGroup items={statuses} itemValue="key" itemLabel="label" itemCount="count" />
<SegmentedControl items={statuses} itemValue="key" itemLabel="label" itemCount="count" />
<Select items={statuses} itemValue="key" itemLabel="label" itemCount="count" />
```

A single `Checkbox` or `Radio` takes the number in its `count` prop:

```tsx
<Checkbox label="Paid" count={1284} checked={isPaid} onChange={toggle} />
```

A component of your own puts the number itself:

```tsx
import { Count } from "@verstat/ui";

<span className="flex items-baseline gap-2">
	<span className="min-w-0 flex-1">{label}</span>
	<Count value={count} />
</span>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `number` | — | The number to show. Zero is a number too |
| `className` | `string` | — | The classes of the root element, such as a color on a highlighted row |
| `...props` | `HTMLAttributes<HTMLSpanElement>` | — | The native attributes and `ref` go to the root `<span>` |

## Where the components of choice put the number

| Component | Prop | Where the number stands |
|---|---|---|
| `CheckboxGroup` · `Checkbox` | `itemCount` · `count` | at the end of the row, by the right edge |
| `RadioGroup` · `Radio` | `itemCount` · `count` | at the end of the row, by the right edge |
| `SegmentedControl` | `itemCount` | in the segment, after the label |
| `Select` | `itemCount` | at the end of the row of the list, to the left of the column of the check mark |

Without `itemCount` there is no number, even if the record of the option holds a field `count`: a number is shown only where it was asked for.

## Behavior

**Quiet:** grey (`text-on-surface-variant`), 12 px and without a ground, whatever the label next to it: a chosen option becomes heavier, the number doesn't. The counters of `Tabs` and of the tabs of a phone look the same.

**Figures of one width** (`tabular-nums`), **digit groups by the language of the interface:** `58 831` in Ukrainian, `58,831` in English. The numbers in a column of options stand digit under digit and don't twitch when a value changes.

**A space goes before the number, and `Count` puts it itself:** don't add one. The number is part of the name of an option for a screen reader, "Paid 17".

**In `Select`, the number stands to the left of the check mark,** whose place is kept in a row that is not chosen too: the numbers stand in one column, and don't move when the choice changes.

**When the field holds no number,** such as `NaN` or a string, none is shown, in every component of choice alike.

## What it isn't for

- **A number on an icon,** as on a module of the bottom navigation and on a button of a toolbar: those components draw it themselves, by `badge`.
