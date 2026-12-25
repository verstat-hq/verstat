---
type: research
description: The recorded decisions about the look of the kit, @verstat/ui, held against its code at 0.2.0 on 2026-12-25 — what of them to keep, what is outdated, what to change and what is proposed instead, one finding after another, with the evidence for each, the contradictions in the records, and what a sketch of the proposed look on the kit's own components showed. Read before deciding on the look of the kit, or before changing its tokens, its sizes, its shadows or its palette.
date: 2026-12-25
related: [work/2026-12-24-refresh-of-the-kit/README.md, docs/research/kit-audit.md, docs/research/design-systems/README.md, docs/decisions/0045-design-system.md, docs/decisions/0051-palette-of-a-product.md]
---

# The look of the kit: its decisions against its code, 2026-12-25

An AI agent read the decisions about the kit and its look, and compared them with the code of 0.2.0. [0045](../decisions/0045-design-system.md) was read whole; of [0035](../decisions/0035-kit-before-its-first-release.md), 0046 to 0049, 0051 to 0055 and [0060](../decisions/0060-answer-to-a-press.md), the parts that decide something. Counts are occurrences in `packages/ui/src` without tests. Nothing here is decided: what the maintainer chooses becomes a decision that changes 0045 and 0051.

**In short.** The base holds: a kit of its own, styled by roles, in two themes, with the shell and the answer to a press. The look is outdated: the ground, the shadows, the sizes, the density. Material Design 3 stays the source of the roles of color, and stops being the model of the look.

## Keep

- A kit of its own on Tailwind CSS 4, Radix UI and cva (0045). A ready-made one would limit the look and the phone.
- Colors, radii and shadows only by their roles (0045). This is what makes a new look possible in one place.
- The roles of color of Material Design 3, in pairs of a color and the text on it. `surface-dim` and `surface-bright` have no use in the kit.
- A light and a dark theme from the start, and a product that may take one.
- Different values by `data-layout-mode`, with one class in the component (0045). The way is right, and only one value uses it.
- The shell, the levels of navigation, the gestures, the floating toolbar (0046, 0048, 0052, 0053): their behavior stays, only the look changes.
- The answer to a press (0060), the icons of Lucide (0049), the anatomy of components after Vuetify.

## Change, or outdated

| | Decided | In the code | Proposed |
| --- | --- | --- | --- |
| 1. Ground | One role, `surface`, is the page and what lies on it; the containers are darker (0045) | `bg-surface` is the page of `AppShell`, and also `Table`, the outlined `Card` and `Popover`. A card shows only by its border; the elevated card is darker than the page | A role of its own for the ground, tinted by the main color; panels are always lighter than it |
| 2. Palette | The kit declares the roles, a product gives the values it needs (0051) | Palettes in use set 24 roles by hand in both themes, the surfaces among them. New values of the kit don't reach such a product | A product gives the main color; the ground, the greys, the borders and the soft tones are derived from it. Any role can still be set by hand |
| 3. Shadows (outdated) | Five levels of Material Design 3 (0045) | Uses of the levels: 23, 13, 8, 4, 0. Panels of one meaning take the second and the third | Three levels by meaning: a panel, a menu, a window. A hairline and a soft shadow downwards. On a dark ground a shadow is hardly seen, so there a menu is also lighter than the panel under it. Under the pointer the color changes, not the level: `hover:shadow-elevation-2`, which buttons and clickable cards have now, would give them the shadow of a menu |
| 4. Text | 0045 takes the scale as a principle, and says further on that there is none | 10 sizes from 9 to 24 px, written in 12 ways; no role for the title of a page | Six roles with names: the title of a page 24 px, of a window 18, of a card 16, the text 14, the caption 13, the counter 12. On a phone the title of a page is 28, and a field 16, or iOS zooms in. What is read, a status or the header of a table, has 13 px or more; 12 is for what is noticed and not read, a number on an icon or a tab, and for the names in the bottom navigation of a phone |
| 5. Touch | Sizes may differ by the layout (0045) | Only the radius of a container does. `Button` and the fields are 40 px, segments 36, rows of choices 30; the kit's own rule asks for 44 | Heights by the same way. The three sizes of a control are 36, 44 and 52 px on a phone, 28, 36 and 44 on a desktop, against 32, 40 and 48 everywhere now. On a phone a small control keeps its 36 and answers in 44; a day of a calendar grows from 36 to 44, a row with a checkbox from 30 to 44, a button of bare text, such as "Today", takes 44 in height. The sizes have to go by the hand, not by the layout mode: a tablet on its side has the layout of a desktop ([0047](../decisions/0047-environment-and-device.md)), and by the layout alone it would get the sizes for a mouse |
| 6. Rows | Two densities, `standard` by default, 48 px, marked provisional in `density.ts` (0054) | At 1280 × 800 the kit shows 10 whole rows, the sketch 14 | 36 px by default on a desktop; `standard` stays as a choice, and is the default on a tablet, where a finger presses. On a phone a list takes the place of the table, as 0054 has it |
| 7. Statuses | `error`, `success` and `warning` are roles (0045) | `success` has no container. `Badge` takes a class of a color, `Alert` has no success and no warning, and no component of the kit uses either role. A status with no role of its own takes the color of the product: with a brick one, "new" looks almost like "trouble". In the dark theme `error` is pink, and so is a number of notifications | Five tones, each a pair of a text and a ground, shared by `Badge` and `Alert`: `info`, `warning`, `error`, `success` and `neutral`, the grey one. Three of the names are the roles the kit has already. A tone is named by what it means, never by a status: green is `success`, all is well, and "ready" or "paid" are statuses a product gives it to. They don't follow the color of a product. The number on an icon has a red of its own, the same in both themes, with a white text |
| 8. Side panel (outdated) | The levels of navigation (0046, 0052) | The active module is filled like the main button; its text is 12 px; a tab inside gets a second fill, and the header of the workspace a third. In the collapsed panel the header of a workspace without an icon is an empty button, and folds nothing there. No item of the navigation, on a desktop or on a phone, has `aria-current`, so a screen reader can't tell the active one. Over an item the cursor stays an arrow, and not only here: measured in Chrome on the stands of 0.2.0, or read in the code for the menu of the system, it is so in `DesktopSidebar`, `MobileTopHeader`, `MobileBottomNav`, `MobileSubTabBar`, `SystemMenuSheet`, `ThemeToggle`, `LanguageToggle`, the steppers of `NumberInput` and `Slider`, the code of a country in `PhoneInput`, the clickable rows of `Table` and `TimeSeriesChart`, which zooms by dragging. `useDragOrder` and `RangeSlider` show `grab`, and never `grabbing` | The panel lies on the ground without a border; the active item is raised, and in the dark theme lighter, as a menu is; the color stays on its icon and on a stroke beside the active tab. The header of a workspace is a quiet label, and a hairline in the collapsed panel. Modules 14 px, tabs and headers 13. The active item has `aria-current`. The cursor says what will happen, everywhere in the kit, by [the rule](../kit/making-a-component.md#the-prohibitions) |
| 9. Focus | One outline, 2 px with an offset of 2 px (`docs/kit/making-a-component.md`) | Five looks, and the frame of the browser where the kit has none, as on the items of the side panel. None at all on `Switch`, `Checkbox`, `Radio`, the code of a country in `PhoneInput` and the handle of the bottom navigation: compared on the stands of 0.2.0 by shots with the focus and without. `Checkbox` and `Radio` have a ring in the code, by `peer-focus-visible`, but it can't work: the box is inside a wrapper, and isn't a sibling of the field | One outline, 2 px of the main color, and only its place differs: with a gap of 2 px around what stands by itself, on the border of a field, inwards in rows, segments and items, whose neighbors are close. In a field with an error it is red |
| 10. Disabled | Opacity .38 (0045) | .38, .4 and .5. A group and its items fade twice, to .2. The data fades with the control: the value of a disabled field has a contrast of 2.4 to its ground, of a `Textarea` 3.2, the words of a disabled group 1.3, where a text needs 4.5. A checked `Checkbox` or `Radio` that is disabled looks empty: its fill goes, and the white mark lies on a light box. The cursor over it is an arrow in some components and `not-allowed` in others | What is pressed fades, to .45 and once: a button, a segment, the box of a checkbox, the track of a switch. Words and values are read, and stay readable, with 4.5 or more: the value of a field is grey on a grey ground without a border, and the labels keep their color. What is checked stays checked. The cursor is `not-allowed` everywhere |
| 11. Floating panels | Nothing | Four grounds, two shadows, three kinds of a border; three menus open with no animation | One panel for all of them |
| 12. Repeats | Each component draws its parts (0045) | Segments in three components with two shapes, six counters, hand-made buttons in the windows | One track of segments, one counter, `Button` in the windows |
| 13. Motion (outdated) | Six curves of Material Design 3, no durations (0045) | No component takes a curve. Two of them stand in `--animate-bottom-sheet-in` and `-out`, which no component names either. Only `press.ts` follows reduced motion | Two curves, in and out, three durations, reduced motion everywhere |
| 14. Font (outdated) | Nunito Sans by default; a product sets its own (0035, 0051) | It was chosen for the look of the first product, and has a character that a neutral kit doesn't need. It is also narrower than its rivals, so a row holds more text | Inter is recommended. This is taste, not a defect |
| 15. The model (outdated) | Material Design 3 for color, text, shadows, shape and motion (0045) | It has no page on data tables, its expressive version isn't in Google's components for the web, and a dense screen is an exception in it | Keep its roles of color and its rules between a phone and a desktop; compare tables, density and forms with Cloudscape, Fiori and GOV.UK |

The sources of row 15 are in [the research into design systems](design-systems/README.md).

## Contradictions in the records

- 0045 calls the scale of text a principle, and further on says that the kit has none.
- `docs/kit/making-a-component.md` shows as its sample `disabled:opacity-40` and `hover:bg-primary/90`, against the .38 and the layers of states of 0045.
- `Alert` names a role that the kit doesn't have, `text-foreground`.

## The sketch

The proposed look was laid over the kit's own components by styles alone, without a change of the kit: a working screen with the shell, a table, cards of a phone, a preview and a form, and a pair of "now" and "proposed" for each finding. The pages are outside the repository; the maintainer has the link. What it showed:

- The look changes by the tokens for the most part. What tokens can't reach is what the components write by hand: the fill of the side panel, the segments, the badges, the heights.
- Relative colors of CSS are enough to derive the ground, the greys and the borders from one main color: `oklch(from var(--md-primary) 0.957 calc(c * 0.05) h)`. The family of the main color, for both themes, is derived the same way.
- A main color that is too light has to be darkened, or neither a white text on it nor the color itself as a text can be read. A limit of the lightness of oklch isn't enough: with bright greens and cyans the contrast fell to 3.8:1. A limit of the luminance is: in `color(from … xyz …)`, each of x, y and z times `min(1, 0.15 / y)`. A color that is dark enough stays exactly as given. With 20 main colors, pure primaries, white and black among them, every pair of a text and its ground has 4.5:1 or more in both themes, and the border of a field 3:1.
- What a product gets today when it gives only its main color: the container of the selection stays blue, and a light color keeps a white text on it.
- A nested scope can't change `--md-*` alone: `--color-*`, `--shadow-*` and `--radius-*` are resolved at `:root`, so a scope has to declare them again.
- Measured in Chrome with four main colors in both themes: all the text of the proposed samples, but the disabled ones, has a contrast of 4.5:1 or more, and the border of a field 3.07:1 or more, so it is close to its limit of 3:1 in the light theme.
- Not checked: Safari, a phone in the hand, and the components that the pages don't show, such as the calendar, the pickers and the charts.

## Questions for the maintainer

1. Whether the sketch is the direction of the look. Recommended.
2. Whether a palette is derived from one main color. Recommended: otherwise a new look is carried into each product by hand.
3. Whether a row of a table is 36 px by default on a desktop. Recommended.
4. Which font is the default. Inter is recommended, by taste.
