---
type: decision
description: The look of the kit, @verstat/ui, is its own and no longer after Material Design 3 — a page on a ground tinted by the one color a product gives, from which the kit derives the greys, the borders, the selection and the dark theme; panels lighter than the ground; three shadows by meaning; six roles of text; sizes of a control that follow the hand, a finger or a mouse; rows of 36 px on a desktop; five tones of a status; one outline of the focus; what is disabled still readable; one panel for every menu; three durations and two curves; the font Onest in three weights — with where one looks for what these rules don't answer. Read before changing a token, a size, a color, a shadow, the motion or the font of the kit, or the look of any component.
status: accepted
date: 2026-12-25
related: [docs/research/look-of-the-kit.md, docs/research/kit-audit.md, docs/decisions/0045-design-system.md, docs/decisions/0051-palette-of-a-product.md, docs/decisions/0047-environment-and-device.md, docs/decisions/0060-answer-to-a-press.md, docs/kit/making-a-component.md, packages/ui/docs/ui.md, work/2026-12-24-refresh-of-the-kit/README.md]
---

# 0072. The look of the kit is its own: a tinted ground, one color of a product, three shadows, sizes by the hand, and the font Onest

## Context

The kit took its look from Material Design 3 in July 2026 ([0045](0045-design-system.md)). On 2026-12-24 the maintainer opened its refresh, and leaned towards a denser, neutral look that shows more on a screen, without losing what felt modern in Material Design 3.

An analysis held the recorded decisions against the code ([the look of the kit](../research/look-of-the-kit.md)). The base held: a kit of its own on roles, two themes, the shell, the answer to a press. The look didn't. The page and what lies on it were one color, so a card showed only by its border. A product that gave its main color got nothing else from it. Five shadows had three meanings. Ten sizes of text had no names. Controls were as high under a finger as under a mouse. Focus, menus, segments and numbers were each drawn in several ways.

The proposed look was laid over the kit's own components on a page, a finding at a time, "now" beside "proposed". The maintainer went through its 16 sections on 2026-12-25, tried them on a phone and on a desktop, and approved each, some with changes.

## Options

- **Stay with Material Design 3, and mend the code towards it.** It has no page on data tables, takes a dense screen for an exception, and Google's components for the web are in maintenance. For the applications the kit is for, tables and dense screens are the main thing.
- **Take the look of another system whole.** Each of those studied answers some questions well and leaves others ([the research](../research/design-systems/README.md)); none fits a phone and a dense desktop alike.
- **A look of the kit's own, with a source named for each open question.** More to write down, since no guide outside says it for us. Chosen.

What was considered within each section, with the measurements, is in the rows of [the analysis](../research/look-of-the-kit.md#change-or-outdated), whose numbers the sections below keep.

## Decision

The names in `code` are the roles of the kit's CSS. Every role is listed in [the tokens](../../packages/ui/docs/ui.md#the-tokens).

### 1. The ground

The page has a role of its own, `ground`, slightly tinted by the main color. What lies on it, a card, a table, a window, is `surface`, and is always lighter than it, in the dark theme too. A panel is set apart by its shadow, which begins with a hairline, and not by a visible border.

### 2. The palette

A product gives one color, `--md-brand`. The kit derives from it the main color with its container, the ground, the greys, the borders, the selection, and all of them for the dark theme.

- A color too light for a white text on it, or for being a text itself, is darkened, so a yellow becomes brown on a button. One that is dark enough stays exactly as given. The measure is the luminance, not the lightness of oklch, which let bright greens through at 3.8:1.
- Any role can still be set by hand. The ground, the greys, the borders and the shadows follow `--md-primary`, also when it is set by hand; its container, the second color and the main color of the dark theme follow `--md-brand`, so a product sets the brand first.
- The tones of a status, the colors of charts, and paper with ink don't follow the color of a product.

### 3. The shadows

Three, by meaning: `shadow-panel` for what lies on the ground, `shadow-menu` for what floats over a panel, `shadow-window` for a window. Each is a hairline and a soft shadow downwards. In the dark theme a shadow is hardly seen, so what floats is also lighter, `raised`. Under the pointer an element changes its color, never its level.

The edge of a control that stands out isn't a level, and has two roles of its own: `shadow-control`, for an outlined button, the chosen segment and the thumb of a slider, and `shadow-control-filled`, for a filled button.

### 4. The text

Six roles, with their sizes in px: `text-page-title` 24, and 28 on a phone; `text-window-title` 18; `text-card-title` 16; `text-body` 14; `text-caption` 13; `text-counter` 12. What is read, a status and the header of a table among it, has 13 or more. 12 is for what is noticed and not read, a number on an icon or a tab, and for the names in the bottom navigation of a phone. The text of a field on a phone is 16, or iOS zooms into it.

### 5. The sizes of a control

Three: `h-control-sm`, `h-control` and `h-control-lg`, 28, 36 and 44 px under a mouse, 36, 44 and 52 under a finger. On a phone a small control keeps its 36 and answers in 44. The days of a calendar, segments and rows with a checkbox are 44 there.

They go by the hand and not by the layout: a tablet on its side has the layout of a desktop and a finger, so it takes the sizes of a finger in both orientations. `EnvironmentProvider` puts the hand on the root of the document, `data-hand`, beside the layout mode.

### 6. The rows of a table

36 px by default on a desktop, 48 on a tablet, and on a phone a list in place of the table, as before. A product can still choose the density `standard`, 48 px, on a desktop.

### 7. The statuses

Five tones, `info`, `warning`, `error`, `success` and `neutral`, shared by a badge and a message. A tone is named by what it means and never by a status: which status takes which tone, the product says. A tone is a pair, a text on its container, such as `on-success-container` on `success-container`. A number on an icon that calls to look has a red of its own, `signal`, the same in both themes, with a white text.

### 8. The side panel

It lies on the ground without a border. The active item is raised, with the color on its icon only; a stroke marks the active tab. The header of a workspace is a quiet label, and a hairline in the collapsed panel. Modules are 14 px, tabs and headers 13. The active item has `aria-current`. The cursor says what will happen, everywhere in the kit: [rule 11](../kit/making-a-component.md#the-prohibitions).

### 9. The focus

One outline for everything: 2 px of the main color. Only its place differs: with a gap of 2 px around what stands by itself, on the border of a field, inwards in rows, segments and items, whose neighbors are close. In a field with an error it is red.

### 10. The disabled

What is pressed fades, to .45 and once: a button, a segment, the box of a checkbox, the track of a switch. Words and values stay readable, with a contrast of 4.5 or more: the value of a field is grey, on a grey ground without a border. What is checked stays checked. The cursor is `not-allowed`.

### 11. The menus

One panel, one row and one way to appear for everything that opens over a panel: a menu, the list of `Select`, a popover. The panel is `raised`, with the shadow of a menu, no border, the radius `rounded-menu` and 4 px around its rows. A row is as high as a control. The chosen one has a check and a heavier text, and no fill. In `Select` the search stands over the rows; a name wraps to two lines, with a caption of one under it; an item may have an icon. On a phone it is a sheet with the same rows ([0048](0048-input-and-gestures.md)).

### 12. The repeats

A component is built of the parts the kit has: [rule 12](../kit/making-a-component.md#the-prohibitions). There is one track of segments, `track`, as high as a control, whose chosen segment, `track-chosen`, is lighter than the track in both themes. A number by a name is 12 px, grey, with no ground. On an icon it has a ground, `signal` where it calls to look and the main color where it only counts. The buttons of windows and pickers are `Button`.

### 13. The motion

Three durations: `duration-quick`, 100 ms, for a color; `duration-near`, 160, for what appears where it stands, a menu, a window, the thumb of a switch; `duration-far`, 240, for what travels from an edge, a panel at the side or a sheet. What goes takes the step below. Two curves: `ease-enter`, `cubic-bezier(0.2, 0, 0, 1)`, and `ease-exit`, `cubic-bezier(0.4, 0, 1, 1)`. A control changes its color and its shadow, never its box, so nothing in the kit has `transition-all`. With the setting of reduced motion everything still appears, by its opacity alone. If the sheet feels abrupt on a real phone, 300 ms is ready for it.

### 14. The font

Onest by default, in the weights 400, 500 and 600, which are `font-medium`, `font-semibold` and `font-bold`: the same number is a thicker stem in Onest than in Nunito Sans, and with 600 and 700 the emphasis came out bold. The titles of a page and of a window take `font-title`, the font of the text by default, which a product may set apart. Digits are of one width only in columns of sums, with their cells. A product sets its font, that of its titles and the weights.

### 15. Where to look for what isn't here

The look is described by this record. For what it doesn't answer, one looks by the question:

| The question | Where |
| --- | --- |
| The roles of color, and the way from a phone to a desktop | Material Design 3 |
| The parts of a component, their names and paddings | Vuetify ([0045](0045-design-system.md#the-components)) |
| Tables, filters, deletion | Cloudscape |
| The errors of a form | GOV.UK |
| A window or a page, hidden or disabled | Carbon |

### 16. What stays

A kit of its own on Radix UI and Tailwind CSS 4; colors, radii and shadows only by their roles; the names of the roles of color, of which only the values change; a light and a dark theme; the differences of a phone and a desktop in the styles; the behavior of the shell, of the levels of navigation, of the gestures and of the floating toolbar; the answer to a press; the icons of Lucide.

## Consequences

- A product gives one color and gets a whole palette in both themes. One that sets its greys and surfaces by hand keeps them, and sees the new look only where it stops setting them.
- What a product draws on `bg-surface` as its page becomes a white panel: its page is `bg-ground` now.
- The derived colors are relative colors of CSS. The kit registers them by `@property`, so that a script that reads a role, as the chart on its canvas does, gets a color and not a formula. By the data of MDN, whole support begins with Chrome 122, Safari 18 and Firefox 128. Tailwind CSS 4 itself asks for Chrome 111, Safari 16.4 and Firefox 128, so the kit now needs newer Chrome and Safari than Tailwind does. Of Safari this was wrong: measured on 2026-12-27, the kit needs 16.4, as Tailwind does ([0078](0078-oldest-safari.md)).
- A nested scope can't change the palette by `--md-brand` alone: `--color-*` are resolved on the root of the document.
- A product that relied on the default font and wants to keep it loads Nunito Sans itself, with its weights.
- The old names of the shadows, `shadow-elevation-1` to `-5`, and of the curves keep working, and give the nearest new value, so that no product loses a shadow without a word.
- The contrast of a field's border is close to its limit in the light theme, 3.07:1 against 3, so `outline` can't get lighter.
- No outside guide describes the look, so a new component is drawn by this record and the kit's own documents, and an open question is settled here.
- Not checked when it was decided: Safari, and most of it on a phone in a hand.
- 2026-12-26: it took the number 0072, as `main` had given 0067 to another decision meanwhile. Two commits of the refresh, made before, call it 0067.
