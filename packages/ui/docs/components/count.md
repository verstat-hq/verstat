---
type: component
description: Count, the quiet number by a label — how many records an option has, how many items a section holds — in the digit groups of the interface's language, which the components of choice put by their options through itemCount. Read before showing a number by a label, or a number of an option in a component of choice.
---

# Count

A number by a label, a quiet figure: how many records an option has, how many items a section holds.

**One part for the whole kit.** The components of choice don't each draw the number in their own way: they put `Count`, each in its own place. The look of the number, its digit groups and its separation from the label are set here once.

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

## Decisions

**Quiet:** grey (`text-on-surface-variant`), 12 px and without a ground, whatever the label next to it: a chosen option becomes heavier, the number doesn't. The counters of `Tabs` and of the tabs of a phone look the same.

**Figures of one width** (`tabular-nums`), **digit groups by the language of the interface:** `58 831` in Ukrainian, `58,831` in English. The numbers in a column of options stand digit under digit and don't twitch when a value changes.

**A space goes before the number, and `Count` puts it itself.** The number stands inside the label of an option and is part of its name for a screen reader: without the space, "Paid" and "17" would merge into "Paid17". In a row with gaps the space isn't seen; in a line of text it separates the number from the word.

**In `Select`, the check mark stands in its own column by the right edge, and the number to the left of it.** The place of the check mark is kept in a row that is not chosen too: the number doesn't move when the choice changes, and the check marks and the numbers stand in two even columns. With the number last and the check mark to the left of it, the place of the check mark would depend on the width of the number, and the check marks would zigzag.

**One function of the kit reads the field with the number**, so all the components of choice decide "does the option have a number" in the same way. When the field holds no number, such as `NaN` or a string, there is none.

## What there is not yet

- **A number on an icon,** as on a module of the bottom navigation and on a button of a toolbar: there it has a ground, since there is no name to stand by. Those components draw it themselves, by one part of the kit, which isn't exported.
