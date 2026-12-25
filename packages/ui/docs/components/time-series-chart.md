---
type: component
description: TimeSeriesChart, a chart of a time series on uPlot — several lines and scales, bands from the minimum to the maximum, gaps, background bands, a shared cursor, zoom by dragging, a tooltip, the time axis in a given time zone — whose styles come with the kit's globals.css. Read before drawing values over time.
---

# TimeSeriesChart

A chart of a time series, on uPlot. The library lives inside: the consumer gives the moments, the lines and the background bands, and doesn't import uPlot.

## Setup

The styles of uPlot come with the kit's `globals.css`, which a product imports anyway to use the kit: the component's module imports no CSS, and a product doesn't import the styles of uPlot itself.

## What it can do

- **Several lines:** their colors come from the categorical palette `--md-chart-1…6`; the consumer sets the place in the palette (`color: 1…6`), so one meaning keeps its color on all the charts of a screen.
- **Several scales** (`scales`), for lines of different units. A scale is made per unit, a line refers to it by its key (`scale`), and the lines of one unit share a scale. The axes of all the scales stand side by side on the left, the first one next to the chart, and only the first draws the grid; the unit (`unit`) is written above its axis and added to the value in the tooltip, and beside it a scale with one line has a mark of the color of that line. The numbers and the units are in the color of a quiet text: as a text, many a color of a line is too pale. Without `scales` there is one scale, from `includeZero` and `range`.
- **A band from the minimum to the maximum,** for a line with `min` and `max`: when the data is aggregated, the line is the average and the band is the spread within the interval.
- **Gaps:** `null` among the values.
- **Background bands** under the lines (`bands`), in the tones of a scale of quality `--md-chart-band-*`: `critical`, `serious`, `warning`, `good`, `info`, and `muted` for no data.
- **A shared cursor:** the charts with one `syncKey` show the crosshair at the same moment.
- **Zoom by dragging;** a double click brings back the whole series. New data doesn't reset the zoom.
- **A tooltip:** the moment, the values of the lines and the spread; `tooltipRows` adds rows of its own, first.
- **The theme:** the tokens are read again when the class of `<html>` changes, since a canvas doesn't see CSS variables by itself.
- **Any color of CSS in the palette:** the chart gives a role `--md-chart-*` to the canvas as the palette wrote it, and makes the bands translucent by the transparency of the canvas (`globalAlpha`), not by rewriting the color. So a role may be a hexadecimal of three, four, six or eight digits, `rgb()`, `hsl()`, `oklch()`, a name, or any other color that the canvas of the browser draws; a color with a transparency of its own makes its band fainter still.
- **The time axis** is in the time zone `timeZone`, the zone of the tenant.
- **It doesn't crash without a canvas:** where there is no drawing context (a test DOM, a browser with the canvas turned off), the chart is not built; its place stays empty, and the label `ariaLabel` stays.

## Examples

```tsx
import { TimeSeriesChart } from "@verstat/ui";

<TimeSeriesChart
	ariaLabel="Requests over a day"
	time={seconds}
	lines={[
		{ label: "Requests", color: 1, values: avg, min, max },
		{ label: "Errors", color: 2, values: errors },
	]}
	bands={[{ from: gapStart, to: gapEnd, tone: "muted" }]}
	includeZero
	syncKey="service-day"
	timeZone="Europe/Kyiv"
	formatTime={(s) => formatMoment(s)}
	formatValue={(v) => `${Math.round(v)}`}
/>
```

Lines of different units go on their own scales:

```tsx
<TimeSeriesChart
	ariaLabel="The last hour: requests and the load of the processor"
	time={seconds}
	lines={[
		{ label: "Requests", color: 1, values: requests, scale: "rate" },
		{ label: "Processor", color: 3, values: cpu, scale: "cpu" },
	]}
	scales={[
		{ key: "rate", unit: "req/s", includeZero: true },
		{ key: "cpu", unit: "%", range: [0, 100] },
	]}
	timeZone="Europe/Kyiv"
	formatTime={(s) => formatMoment(s)}
/>
```

The consumer draws the legend and the labels of the lines: the keys have the classes `bg-chart-1…6` and `bg-chart-band-*`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `time` | `readonly number[]` | — | **Required.** The moments of the points: Unix seconds, ascending |
| `lines` | `readonly TimeSeriesLine[]` | — | **Required.** The lines: `label`, `color` (1–6), `values` with `null` for a gap; `min` and `max` for a band; `scale`, the key of a scale |
| `bands` | `readonly TimeSeriesBand[]` | `[]` | Background bands under the lines: `from` and `to` in Unix seconds, `tone` |
| `height` | `number` | `200` | The height of the chart's area, px |
| `scales` | `readonly TimeSeriesScale[]` | — | The scales of lines of different units: `key`, `unit`, `formatValue`, `includeZero`, `range` |
| `formatValue` | `(value: number) => string` | `String(value)` | The label of a value on the axis and in the tooltip, for the scales without their own |
| `formatTime` | `(seconds: number) => string` | — | **Required.** The label of a moment in the tooltip |
| `timeZone` | `string` | — | **Required.** The time zone of the labels of the time axis |
| `includeZero` | `boolean` | `false` | Zero is always on the scale, for a chart without `scales` |
| `range` | `readonly [number, number]` | — | A fixed scale, such as 0–100 %, for a chart without `scales` |
| `syncKey` | `string` | — | Charts with one key show the cursor at the same moment |
| `tooltipRows` | `(index: number) => TimeSeriesTooltipRow[]` | — | Extra rows of the tooltip by the number of the point, first; a row has `value`, `label`, and a key `tone` or `color` |
| `ariaLabel` | `string` | — | **Required.** The label for a screen reader: what the chart shows |
| `className` | `string` | — | Extra classes of the root |

The labels of the ticks of the time axis are the component's own: `14.11` at midnight, `13:05` otherwise, in the 24-hour format.

## What it doesn't do

- Columns, pies and other kinds: only lines over time.
- Axes on the right, and lanes stacked one under another: all the scales stand side by side on the left. Lanes will come as a mode, when they are needed.
- Thinning of its own: uPlot draws hundreds of thousands of points itself.
