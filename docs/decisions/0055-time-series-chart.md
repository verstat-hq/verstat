---
type: decision
description: Charts of time series in the kit are drawn by uPlot, on a canvas, inside TimeSeriesChart, which a product uses without seeing the library — hundreds of thousands of points with no thinning of our own, a cursor shared by a key, zoom by dragging and gaps; the colors are the kit's roles chart-1 to chart-6 and chart-band-*, read when the chart draws and again when the theme changes; the scales of different units have their axes side by side on the left; the styles of uPlot come with the kit's CSS. Read before changing TimeSeriesChart or its library, or adding another kind of chart.
status: accepted
date: 2026-11-14
related: [docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0043-package-boundaries.md, packages/ui/docs/components/time-series-chart.md, packages/ui/docs/ui.md]
---

# 0055. Charts of time series are drawn by uPlot inside the kit, with the axes of several scales side by side on the left

## Context

The kit, `@verstat/ui`, had no charts. The first screen that needed them, in a product of the repository the framework came from, drew series over time from raw records: about 17 thousand points a day for each quantity, and hundreds of thousands over a period, which its server, at first, gave as they were. It needed several lines of one unit, a band from the minimum to the maximum, a background behind the lines, such as the periods of a state, a cursor shared by several charts, zoom by dragging, gaps where data is missing, and the light and the dark theme on the kit's tokens.

The same day, the maintainer asked to bring two values of that screen, of different units, into one chart. In time a chart may hold three or four scales, and the maintainer wanted the whole legend on one side, as heavy charting tools have it. How several scales are laid out was looked at in LightningChart, SciChart, Highcharts and Grafana.

## Options

### A chart of our own on SVG

- Everything is under our control, with no dependency; the prototype of the first screen was drawn so.
- SVG grows heavy on tens of thousands of points, and the thinning and the interactions would be ours to write and keep.

### uPlot

- MIT, at version 1.6.32. It draws on a canvas, and is made for long time series.
- A shared cursor (`cursor.sync`), zoom by dragging, gaps at `null`, a fill between series (`bands`) and the hooks of drawing for a background are its own.
- A new dependency of the kit, and a canvas: what uPlot doesn't draw, such as the tooltip, is the component's markup over it, and a screen reader doesn't read the drawing.

### ECharts or Recharts

- ECharts can do everything, but it is many times heavier, and is styled in a language of its own.
- Recharts draws SVG, and on such volumes slows down as an SVG of our own would.

### A second axis on the right

- It doesn't stretch to three or four scales.

### Lanes one under another

- As SciChart has them, and LightningChart 5.2 by its Stacked Axes: the lines don't cross, and the width doesn't grow with the number of scales.
- With N scales, each line gets 1/N of the height.

### The axes of all the scales side by side on the left

- The whole legend is on one side, for three or four scales as for two, and uPlot itself lays out the axes of one side so.
- Every axis takes its width from the chart.

## Decision

uPlot, inside the kit's component `TimeSeriesChart` (the maintainer, 2026-11-14).

- **The library is a dependency of `@verstat/ui` alone.** A product neither sees uPlot nor imports it. The component takes the moments, the lines, the background bands and the labels through its props, in the kit's own types, as every component of the kit takes its data ([0043](0043-package-boundaries.md)); uPlot lives inside. Its styles come with the kit's CSS, which a product imports anyway ([0042](0042-the-kit-in-a-product.md)).
- **The colors are roles of the kit.** A line takes a place in the categorical palette `chart-1`–`chart-6`, which the screen gives it (`color: 1…6`), so that one meaning keeps its color on every chart of the screen; a background band takes a tone of `chart-band-*`, a scale from bad to above the norm. uPlot doesn't read CSS variables itself, so the component reads the values of the roles when it draws, and draws again when the theme changes. It gives the canvas a role as the palette writes it, and makes a band translucent by the canvas's own transparency, so a role may be any color of CSS that a canvas draws. A product's palette sets these roles as it sets the others ([0051](0051-palette-of-a-product.md)).
- **A shared cursor by the key of a group,** `syncKey`: the charts of a screen with one key show the crosshair at the same moment.

### Several scales: the axes side by side on the left

The maintainer chose the axes side by side on the left on 2026-11-14.

- A scale is made for a unit, in `scales`, and a line refers to it by its key, `scale`; the lines of one unit share a scale. A chart without `scales` has one scale, set by its `includeZero` and `range`.
- Each scale has its own axis. All the axes are on the left, one after another, as uPlot itself lays out the axes of one side: the first scale is next to the chart, and only it draws the grid.
- The unit, `unit`, is written above the axis, and after the value in the tooltip. When there are several scales, a scale with one line has a mark of the color of that line beside its unit. The numbers of an axis and its unit are in the color of a quiet text, `on-surface-variant`: the colors of lines are chosen to be told apart as lines, and as a text two of them were 4.4:1 and 2.8:1.
- Lanes one under another are not made in advance: they come as a mode of the chart, when a screen needs them, without breaking `scales`.

The price is the width: an axis takes 56 px, and four axes take half of a chart on a phone.

## Consequences

- Hundreds of thousands of points are drawn with no thinning of our own.
- The shared cursor, the zoom and the gaps need no code of our own.
- A new dependency of the kit, pinned to its version, whose updates are the framework's to follow. Every project that installs the kit installs uPlot, about 0.5 MB installed, since the kit goes out whole ([0035](0035-kit-before-its-first-release.md)).
- The styles of uPlot reach every product's CSS with the kit's, 1.6 KB, with a chart or without one; in return, the module of the chart imports no CSS, the root of the kit imports in Node, and the Vitest of a product works without configuration ([0042](0042-the-kit-in-a-product.md)). Where there is no canvas, as in the DOM of a test, the chart is not built: its place stays empty, with its label.
- The drawing is a canvas: the labels of the units and the tooltip are the component's markup over it, and the legend is the screen's, drawn with the same roles. A screen reader gets the chart as a picture with the label that the screen gives it, `ariaLabel`, which is required; the drawing itself tells it nothing.
- The time axis is in the time zone the chart is given, `timeZone`, the tenant's ([0036](0036-dates-and-times.md)), and the labels of its ticks are the component's own, `14.11` at midnight and `13:05` otherwise: a format of one market, which opens when another market needs it ([0035](0035-kit-before-its-first-release.md)). The labels are counted by `utcToZonedParts`, not by `uPlot.tzDate`: that one gives the wall clock as a `Date` of the device, which has no hour that the clocks of the device skip, and the label named the hour next to it. The places of the ticks are still uPlot's, by its `tzDate`.
- Other kinds of charts, such as columns and pies, are not covered by this decision: each comes on its own, when it is needed.

## History

- 2026-11-14: made in the repository the framework came from, for the first screen of a product that needed charts, with the lines of one unit on one scale; the module of the chart imported the styles of uPlot itself. The same day, the scales of different units, with their axes side by side on the left.
- 2026-12-21: the kit's CSS imports the styles of uPlot, and `TimeSeriesChart` no longer imports them: the root of the kit imports in Node, and the Vitest of a product works without configuration; a product's CSS grows by 1.6 KB, with a chart or without one ([0042](0042-the-kit-in-a-product.md)).
- 2026-12-22: moved to the framework with the kit.
- 2026-12-22: the bands are translucent in any color of CSS, by the transparency of the canvas, with the findings fixed before the first release of the kit ([0035](0035-kit-before-its-first-release.md)). Until then a band was translucent only when its role was a hexadecimal of six digits, and opaque otherwise.
- 2026-12-23: the labels of the time axis no longer depend on the clocks of the device, with the time zones of the kit ([0035](0035-kit-before-its-first-release.md)).
- 2026-12-25: with the new look of the kit ([0067](0067-look-of-the-kit.md)), whose axis it is is said by a mark beside the unit. Until then the numbers of an axis and its unit were in the color of its line, and some of them couldn't be read.
