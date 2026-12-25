---
"@verstat/ui": minor
---

A new look: a product gives one color and gets a palette in both themes, panels lie on a tinted page, controls are bigger under a finger than under a mouse, and the font is Onest.

**What changes.** Every screen looks different, and nothing in the code of an application breaks by itself: no component, prop or role of the kit is gone.

- **The color.** `--md-brand`, new, is the one color a product gives. The main color, the quieter ones, the page, the greys, the borders and the selection are derived from it, in both themes. A role that a product sets by hand still wins.
- **The page and its panels.** The page has a role of its own, `ground`, and `AppShell` and the `body` take it. `surface`, which was the page, is a panel now: white in the light theme, and a step lighter than the page in the dark one. `surface-container-low` and `surface-container-lowest` are the same white as a panel in the light theme. New: `raised` for what floats, `surface-hover` and `surface-selected` for a row, `track` and `track-chosen`, `info` and `success-container` with their pairs, `signal`.
- **The sizes.** A button and a field were 32, 40 and 48 px high everywhere. Under a mouse they are 28, 36 and 44, and under a finger 36, 44 and 52, by themselves: `h-control-sm`, `h-control` and `h-control-lg`.
- **The font** is Onest instead of Nunito Sans, and `font-medium`, `font-semibold` and `font-bold` are 400, 500 and 600 instead of 500, 600 and 700, in the code of the application too.
- **The radii:** `rounded-control` is 10 px instead of 8, `rounded-compact` 7 instead of 4, `rounded-container` 16 on a phone too; `rounded-menu` is new.
- **The shadows** are three, by meaning: `shadow-panel`, `shadow-menu` and `shadow-window`, each with the edge of the thing in it. `shadow-elevation-1` to `-5` and the six `ease-*` still work, and give the nearest new ones.
- **The focus, the cursor and the disabled look** come from the kit's CSS, for the elements of the application as well: one outline of the focus, a hand over what is pressed, `not-allowed` over what is disabled. A disabled button no longer has `pointer-events: none`.
- **The statuses.** `Badge` takes a `tone`: `info`, `success`, `warning`, `error` or `neutral`, a text on a ground of its own, readable in both themes. `Alert` has the same four as variants. `EnumOption` has a field `tone` for it. `color` of `Badge` still works, for what isn't a status.
- **The table** has rows of 36 px under a mouse and 48 under a finger, where `density` isn't given: it was 48 everywhere.
- **`Select`** shows an icon of an option, by `itemIcon`, and its labels wrap to two lines. **`SegmentedControl`** in a single choice is one stop of `Tab`, and the arrows move the choice.
- **A number of the navigation** on an icon is in the main color, and red only with `badgeTone: "signal"` of the module.
- **The windows** go in 160 ms, a sheet too; an open sheet takes the focus itself. A window with an `elevated` `Card` in it takes the tint of a page, so that the card is seen.
- **The browsers.** The derived colors need Chrome or Edge 122, Safari 18 or Firefox 128. An older browser paints no derived color.

**Where to find it.** Every application with the kit:

1. Its palette: the CSS that sets `--md-*`, imported after `@verstat/ui/globals.css`.
2. Its pages: search the class names for `bg-surface` on what fills the screen, such as a page of a login outside of `AppShell`.
3. Blocks that stood out of a panel by their grey, and rows under the pointer: search for `bg-surface-container-low`, `bg-surface-container-lowest` and `hover:bg-`.
4. Panels with a border and a shadow at once: search for `shadow-elevation-` and for `border` beside it. In the palette, `--md-shadow-elevation-1` to `-5`: nothing reads them any more.
5. Elements of its own as high as a control or a row of the kit: search for `h-8`, `h-10` and `h-12`.
6. States written by hand: search for `focus-visible:`, `focus:ring`, `cursor-pointer` and `disabled:pointer-events-none`.
7. A color of a role read in a script, by `getComputedStyle`.
8. The browsers the application promises to support.
9. Statuses: `<Badge` with `color`, and the dictionaries of statuses, `buildEnumOptions`. Messages: `<Alert`.
10. Tables: `<Table`, those without `density`, and those that lie right on the page.
11. The numbers of modules: `badge` in the items of the navigation.
12. Tests that wait for a window to go, or press `Tab` through segments.

**What to do.**

1. Show the user a screen of the application before and after, and settle with them three things: whether the browsers above are enough; the one color of the product; and whether it takes Onest or keeps its font.
2. In the palette, set `--md-brand` to the main color of the product, on `:root`. Remove the roles that are now derived: `--md-primary`, `--md-secondary`, their pairs and containers, `--md-surface*`, `--md-on-surface*` and `--md-outline*`, in both themes. Keep what the brand asks for by its own value, and what doesn't follow the color: `--md-tertiary*` and the tones of a status. A palette left as it was keeps its colors, and its page stays the kit's `ground`, tinted by its `--md-primary`.
3. To keep Nunito Sans: install `@fontsource-variable/nunito-sans`, import it, set `--font-sans: "Nunito Sans Variable", system-ui, sans-serif;` on `:root`, and its former weights in `@theme`: `--font-weight-medium: 500`, `--font-weight-semibold: 600`, `--font-weight-bold: 700`. An application with a font of its own sets the weights too, if its text looks too light.
4. Make the ground of a page `bg-ground`. A card, a table or a form on it stays `bg-surface`. A `Table` right on the page is a white block with sharp corners now: put it into a panel, `<div className="overflow-hidden rounded-container bg-surface shadow-panel">`, with the height the table had.
5. A grey block inside a panel becomes `bg-surface-container`, a row under the pointer `hover:bg-surface-hover`, a chosen one `bg-surface-selected`.
6. Replace `shadow-elevation-1` by `shadow-panel`, `-2` and `-3` by `shadow-menu`, `-4` and `-5` by `shadow-window`, and remove the border beside them. A button of its own takes `shadow-control`, and nothing rises under the pointer: a `hover:shadow-*` goes. A palette that sets the shadows of its own sets `--md-shadow-panel`, `--md-shadow-menu` and `--md-shadow-window` in place of `--md-shadow-elevation-*`, or drops them; each begins with the edge of the thing, `0 0 0 1px var(--md-outline-variant)`, for the border beside it is gone.
7. Give what stands in one row with a control of the kit its height, `h-control`, or `h-control-sm` and `h-control-lg`, in place of `h-10`, `h-8` and `h-12`. A row of a list of its own is as high as a row of the kit's table by `h-12 mouse:h-9`.
8. Remove the focus, the cursor and the disabled look written by hand, where the kit's will do. The hand goes with `{...pressable(kind)}`: a button of its own without it has an arrow, so give it that first.
9. A script that reads a derived role gets a color such as `oklch(0.957 0.004 258)`, not a hex: give it to a canvas or to CSS as it is, and don't parse it. One that read `--md-surface` for the color of the page reads `--md-ground`; one that read `--md-surface-container-low` for a grey reads `--md-surface-container`.
10. Give each status its tone by its meaning, in the dictionary, `tone: "warning"` in place of `color: "text-warning"`, and pass it to the badge, `tone={status.tone}`. Which status means what is for the user to say, where the name of the status doesn't: ask once, with a list. A message of success or of a warning takes `variant="success"` or `"warning"`.
11. Where rows of 48 px were chosen for a desktop on purpose, set `density="standard"`.
12. Give `badgeTone: "signal"` to a module whose number calls to look, such as unread notifications.

The roles, the sizes and the rules in full: `node_modules/@verstat/ui/docs/ui.md`.

**How to check.** In the browser, in the light and in the dark theme, on a wide screen and in the emulation of a phone: the page is a shade darker than the panels on it; no text is lost on its ground; the controls in one row are of one height; under the emulation of a phone a button is 44 px high. Go over a screen by `Tab`: each stop has one outline. The tests of the application pass; those that look for a class of the kit, such as `h-10`, are changed.
