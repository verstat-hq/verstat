---
type: component
description: RangeSlider — a choice of a range of numbers with two thumbs on one track, the fields of exact input "from" and "to", an empty edge for no bound, a linear or compressed scale, quick buttons and a histogram; with isInRange, isOpenRange and countInRange. Read before you let a user choose a range of numbers, such as in a filter.
---

# RangeSlider

A choice of a range of numbers: two thumbs on one track, the fields of exact input "from" and "to", and an empty field for an edge without a bound. Quick buttons and a histogram above the slider, if wanted.

## Examples

```tsx
import { RangeSlider, type RangeValue } from "@verstat/ui";

const [range, setRange] = useState<RangeValue>([60, null]);

<RangeSlider value={range} onChange={setRange} min={0} max={1512} />
```

### A compressed scale, quick buttons, a histogram

```tsx
<RangeSlider
  value={range}
  onChange={setRange}
  min={0}
  max={1512}
  scale="compressed"
  presets={[
    { label: "over 30", value: [30, null] },
    { label: "over 60", value: [60, null] },
  ]}
  distribution={records.map((record) => record.value)}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `RangeValue` — `readonly [number \| null, number \| null]` | — | The range `[from, to]`; `null` is an edge without a bound |
| `onChange` | `(value: RangeValue) => void` | — | The new range |
| `min` · `max` | `number` | — | The bounds of the scale |
| `step` | `number` | `1` | The step of a value |
| `scale` | `"linear"` · `"compressed"` | `"linear"` | The kind of the scale: even, or compressed — the start larger, the tail smaller (a square root) |
| `presets` | `readonly RangePreset[]` — `{ label, value }` | — | Quick buttons above the slider. A press sets the range, a second press removes it |
| `distribution` | `readonly (number \| null \| undefined)[]` | — | The values of the histogram above the slider; empty ones are not counted. None — no histogram |
| `formatValue` | `(value: number) => string` | `String` | The text of a value at the ticks and for a screen reader |
| `aria-label` | `string` | — | What is being chosen, for a screen reader |
| `disabled` | `boolean` | `false` | Disables the thumbs and the fields together |

The helpers: `isInRange(value, range)` — whether a number is in the range, the edges included; `isOpenRange(range)` — a range without bounds on both sides; `countInRange(values, range)` — how many of the values are in the range.

## Decisions the code doesn't show

- **A thumb at the edge of the scale is an edge without a bound.** "From 0" and "from, with no limit" are one and the same; the thumb "to" at the end of the scale has no upper bound. Such a thumb has a dashed outline, and the field under it is empty, with the hint "no limit".
- **The scale is a prop, and both kinds are supported.** On the compressed scale, 60 of 1500 is a fifth of the path, not a twenty-fifth: a thumb can reach the small values. The ticks stand at the quarters of the path, on round numbers, so on the compressed scale they are denser at the start.
- **The thumbs don't pass each other:** "from" stops at "to". A number typed into a field past the other bound pulls that bound along — the range doesn't turn inside out.
- **The thumbs are two native `input[type=range]`** over one track, each with its own label for a screen reader: the keyboard and touch work as with an ordinary slider. On a touch screen the thumbs are larger — 28 px instead of 20 (`pointer-coarse`).
- **The quick buttons are the kit's own `SegmentedControl`**, `node_modules/@verstat/ui/docs/components/segmented-control.md`, not buttons of their own.
- **The component doesn't draw "N left"**: that caption belongs to the code around it, which knows what N counts, such as a panel of filters; `countInRange` gives the number.
