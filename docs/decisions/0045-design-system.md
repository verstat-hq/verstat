---
type: decision
description: The kit, @verstat/ui, is a design system of its own — its components written in the kit, in the manner of shadcn/ui, on Radix UI and Tailwind CSS 4, rather than taken from MUI — styled only by semantic roles over a primitive scale, colors in pairs with their on- roles, a scrim, radii, shadows, sizes of text and of a control, and motion, whose values are the look of the kit, decided apart — in a light and a dark theme under the class dark, with the color of a product in its own CSS; its components have the parts, the names and the paddings that Vuetify gives them, unless a departure is explained, are built of the parts the kit has rather than of copies of them, and are grouped by their function, each with its document, and shown on stands of the framework's site rather than in Storybook. Read before adding or changing a token, a role or a theme of the kit, or how its components are styled, grouped, described or shown.
status: accepted
date: 2026-07-19
related: [docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0051-palette-of-a-product.md, docs/decisions/0055-time-series-chart.md, docs/decisions/0056-framework-site.md, docs/decisions/0060-answer-to-a-press.md, docs/decisions/0072-look-of-the-kit.md, docs/kit/making-a-component.md, docs/kit/stands.md, docs/packaging.md, packages/ui/docs/ui.md]
---

# 0045. The kit is a design system of its own, on Tailwind CSS 4, styled only by semantic roles

## Context

On 2026-07-19 the first product of the repository the framework came from was moving from its skeleton to its interface, and its components needed a design system: an approach and a visual language, the tokens and their layers, how the components are organized, the tools and the structure of the kit, and a place where the components could be seen. The rules of that repository had already fixed the stack — shadcn/ui, Radix UI and Tailwind CSS 4 — so what was to be decided was how to build on it.

## Options

### MUI or Chakra UI

- Material Design out of the box, in MUI, with a large ecosystem of documentation and examples.
- A heavy bundle at run time: about 80–150 KB gzipped for MUI.
- A design of their own, too specific: a theme changes it with limited control.
- They conflict with Tailwind CSS, which the stack already had, and tie the components to their API and their cycle of releases.

### CSS Modules or plain CSS

- Styles are slower to write, and no system of design and tokens comes with them.

### Tailwind CSS 3

- Harder work with the variables of CSS, no `@theme` built in, and a slower build than that of version 4, which builds on Lightning CSS.

### A system of our own after Material Design 3, on shadcn/ui, Radix UI and Tailwind CSS 4

- Full control of the code of the components: shadcn/ui copies it into the project, rather than being a dependency.
- Native integration with Tailwind CSS 4.
- A minimal bundle: utility CSS, and tree-shaking.
- Accessibility out of the box from Radix UI: ARIA, and the keyboard.
- No dependence on the cycle of releases of MUI.
- Portable: the components are tied to no particular library.
- The styling after Material Design 3 is ours to do, which is more work at the start.
- No ready components of Material Design 3, such as a floating action button or a navigation rail.

### Storybook for the components

- The de facto standard, with an ecosystem of addons.
- A heavy dependency, about 50 MB of `node_modules`.
- A context apart: the components live outside the real application.
- A complex configuration, and a long cold start.

### Pages of our own, inside a real application

- The components in their real context: the languages, the theme, the routing.
- No extra dependency.
- An instant start, as a part of the development server of Vite.
- The switch between light and dark right on the page.
- No ecosystem of addons, for accessibility, viewports or controls.
- The markup of the sections is written by hand.

## Decision

A design system of our own, and stands of our own instead of Storybook. It began after Material Design 3; since 2026-12-25 its look is its own ([0072](0072-look-of-the-kit.md)), and what stays here is how the system is built: the layers of tokens, the roles, the themes, the components and the stands.

The kit is made in the manner of shadcn/ui: the code of every component lives in the kit, on Radix UI, Tailwind CSS 4 and class-variance-authority, with `cn`, which joins classes by clsx and tailwind-merge. It is made of these parts, whose values are in [the look of the kit](0072-look-of-the-kit.md):

1. **Color:** the roles and their names after Material Design 3 — primary, secondary and tertiary, each with its `on-` role, its container and the `on-` role of its container — and the roles of the statuses, of the page with what lies on it, and of the outlines.
2. **Typography:** six sizes of text by their use, and three weights.
3. **Elevation:** three shadows by meaning, and a lighter surface for what floats.
4. **Shape:** radii by their roles, over a primitive scale.
5. **Motion:** three durations and two curves.
6. **Spacing:** a grid of 4 px, and three heights of a control, which go by the hand.
7. **The states:** hover is the component's own, a change of its color. The focus, the cursor and the look of a disabled field come from the base layer of the kit's CSS, one for everything on the page. A press is answered by one mechanism for the whole kit, a layer of the element's own color of text whose look a product chooses, and no component draws a pressed state of its own ([0060](0060-answer-to-a-press.md)).

### Three layers of tokens

The tokens are in three layers, as Material Design 3 has them:

1. **Primitives:** scales with no context of use. In the kit's CSS, the scale of radii: `--radius-xs` 4 px, `sm` 8, `md` 12, `lg` 16, `xl` 28 and `full`.
2. **Semantic roles:** what an element is for in the interface. The kit's CSS declares them in `@theme`, so that Tailwind CSS 4 makes utilities of each: `--color-primary` gives `bg-primary`, `text-primary`, `border-primary` and the others, and `--radius-control` gives `rounded-control`. A role of color, of radius or of shadow takes its value from a variable of the kit, such as `--md-primary`, `--md-radius-control` or `--md-shadow-panel`, which a product may override. Most roles of color are counted from one of them, the color of a product, `--md-brand`; each of these is registered as a color, in `packages/ui/src/roles.css`, so that a script reads a color and not a formula.
3. **The tokens of one component:** only where the proportions of a complex component have to be held apart. The kit's CSS has none now.

The components speak the roles, not raw colors or sizes in pixels: the palette of a product and the dark theme reach a component only through its roles, and a value written by hand would stay as it is.

### The roles

In short; every role, with what it is for, is in [the tokens](../../packages/ui/docs/ui.md#the-tokens) of the kit's document.

- **Colors, 50 roles:** the page, `ground`, with a panel on it, `surface`, and what floats over a panel, `raised`, each with the color of a row under the pointer, and the panel with that of a chosen one; `track` and `track-chosen` of a segmented switch; the text on them, `on-surface` and `on-surface-variant`; `primary`, `secondary` and `tertiary`, each with its `on-` role, its container and the `on-` role of the container; the same four of `error`, `success`, `warning` and `info`, roles of the system, there to be recognized rather than to carry a taste; `signal` for a number that calls for attention; `outline`, the border of a control, and `outline-variant`, the dividers and the default border; the five steps of `surface-container-*` for a block inside a panel; and `scrim`.
- **The scrim,** `scrim`, the dimming under a modal, a sheet or a panel. It is a layer between windows, not a surface: nothing is written on it, so it has no `on-` role and takes no part in the pairs of contrast. Its transparency is in its value, so that its depth is set once for each theme and not in every overlay; it is written `bg-scrim`, with no fraction, as a fraction would set the depth again where it is used. The light theme dims by 0.38 and the dark one by 0.45. Half of black in the dark one left the list behind a preview panel unreadable, though a preview keeps it in sight on purpose ([0046](0046-navigation.md)); there the shadow and the lighter window set it apart.
- **Charts, 12 roles:** the series, `chart-1` to `chart-6`, a categorical palette whose neighbors stay apart for color-blind eyes too, and the bands of a background, `chart-band-*`, a scale from bad to above the norm ([0055](0055-time-series-chart.md)).
- **Paper and ink,** `paper` and `ink`: white and black in both themes, for what leaves the application as a picture or on paper, such as a form, which has to be white whatever the theme of its sender. The palette doesn't set them.
- **Radii, 5 roles:** `rounded-control` for what is entered or pressed, such as `Button`, `Input` and `Select`; `rounded-container` for surfaces and containers, such as `Card`, `Modal`, `BottomSheet` and `Alert`; `rounded-menu` for what goes around controls, such as a menu; `rounded-compact` for small plates, such as `Chip` and `Tooltip`; and `rounded-pill` for circles, dots and pills. The code of a product doesn't use the primitive scale beneath them.
- **Shadows, 5 roles:** `shadow-panel`, `shadow-menu` and `shadow-window` by the height of a thing, and `shadow-control` with `shadow-control-filled`, the edge of a control that stands out.
- **Motion:** the durations `duration-quick`, `duration-near` and `duration-far`, and the curves `ease-enter` and `ease-exit`.
- **Typography:** the font, `--font-sans`, is Onest Variable by default, then the font of the system; the kit's CSS loads it, and a product sets its own and loads it. `--font-title` is the font of titles, the same until a product sets it. Six sizes, `text-page-title` to `text-counter`, each with its line, and its weight where it is a title.
- **Sizes of a control:** `h-control-sm`, `h-control` and `h-control-lg`, by the hand, a finger or a mouse, which `EnvironmentProvider` puts on the root of the document ([0047](0047-environment-and-device.md)).
- **Spacing:** the grid of 4 px, with half steps of 2 px, is the scale of Tailwind itself: its step, `--spacing`, is 4 px by default, and the kit doesn't change it.

The tokens live only in the kit's CSS, and its code keeps no copy of their values (the maintainer, 2026-12-22): code that shows them, such as the stands of the colors and of the type on the framework's site, reads them from the CSS ([0035](0035-kit-before-its-first-release.md)).

### A phone and a desktop

What differs between a phone and a desktop is set in the variables of the kit's CSS: the value of a phone by default, and that of a desktop where the root of the document carries the layout mode of a desktop, which `EnvironmentProvider` puts there ([0047](0047-environment-and-device.md)). A component writes one class, such as `rounded-container`, and doesn't repeat a pair such as `rounded-md md:rounded-xl` in its markup, as dozens of components otherwise would. By the layout differs the title of a page, 28 px in that of a phone and 24 px in that of a desktop; the sizes of a control differ by the hand, since a tablet on its side has the layout of a desktop and a finger.

### Two themes

A light and a dark theme, from the start. The roles take their light values on `:root`, and their dark values on `html.dark` and `.dark`, under the class `dark`, which `ThemeProvider` sets on `<html>`. It starts from the theme a person chose, kept in `localStorage`, or else from the default of the product, if it gives one, or else from the setting of the system, `prefers-color-scheme`; `ThemeToggle` switches it. The variant `dark:` of Tailwind follows the same class, not the setting of the system ([0035](0035-kit-before-its-first-release.md)).

### The values are the product's

The kit's values of the roles are a neutral default, a blue-grey range in which no product is recognized: an application that sets nothing looks faceless rather than passing for another product. A product brings one color, `--md-brand`, in its own CSS, imported after the kit's, from which the roles of both themes are derived; it may override any role there by hand, and sets its font with `--font-sans`. The roles, their names and their link to Tailwind stay in the kit ([0051](0051-palette-of-a-product.md)).

The product's CSS is the root of the build of its styles: it imports Tailwind, then the kit's CSS, then its palette ([0042](0042-the-kit-in-a-product.md)).

```css
@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "./palette.css";
```

Besides its tokens and themes, the kit's CSS brings the font; the styles of uPlot, under its chart; the animations of tw-animate-css, which the classes of its components name, such as `animate-in` and `fade-in`; the line `@source "."`, which tells Tailwind where the kit's classes are; and the default color of a border, `outline-variant`, in the base layer of Tailwind, so that a utility such as `border-primary` wins over it ([0042](0042-the-kit-in-a-product.md)).

### Only the roles, in the kit and in a product

- A component of the kit is styled only by the roles: no color by its value — a hex, `rgb()`, an arbitrary value — no raw palette of Tailwind, such as `bg-neutral-*`, and no radius in pixels, or of the primitive scale, where the element has a role. How a component of the kit is made: [making a component](../kit/making-a-component.md).
- The code of a product holds the same for colors and radii: a color only by a role, such as `bg-primary` or `text-on-surface`, never by its value — no hex, no `rgb()` or `hsl()`, no raw palette of Tailwind, no arbitrary value, no value in a `style` — with the values of colors only in its palette; and a radius only by its role, never by a size. A color written by its value stays the same in the dark theme, and doesn't follow the palette. The digest of the kit brings the rule into every session of a project, and its full text is in [the rules of styling](../../packages/ui/docs/ui.md#the-rules-of-styling) of the kit's document ([0044](0044-rules-a-package-brings.md)).

### The components

The components are grouped by their function into categories — actions, controls, selectors, pickers, display, feedback and navigation — with the shell of an application apart, and each lives in a directory of its own ([making a component](../kit/making-a-component.md)). Each has its document in the package, `packages/ui/docs/components/<name>.md`, of the type `component`, by the template of the method: its purpose, its examples, its properties and its variants ([packaging](../packaging.md)). It is the reference of the component for the agent of a project, so that the agent learns how to use a component without reading its code.

The anatomy of a component — its parts, their names and their paddings — is looked up in Vuetify first, and a departure from it is explained (the maintainer, 2026-12-24). The look is the kit's own ([0072](0072-look-of-the-kit.md)); Vuetify, a ready set of components, has already settled what a component is made of, and the kit takes that from it, not its code or its look. How it is done, and where the windows depart from it: [the anatomy](../kit/making-a-component.md#the-anatomy-after-vuetify).

A component is built of the parts the kit already has, and draws no copy of them. The maintainer, on 2026-12-25: "If a component is made that has the bricks of our big construction set in it, only smaller ones, we must use the ready bricks of the kit, and not write something new for one of them." A copy starts the same and drifts apart: by that day the kit had three kinds of segments, seven of a number and three of a button. How it is done: [rule 12](../kit/making-a-component.md#the-prohibitions).

### The stands

The components are shown on stands of our own, in a real application on the kit's own shell, rather than in Storybook, which shows a component outside the shell it lives in. A stand is a page of the framework's site, `/kit/<module>/<component>`, and most of them are drawn by one template, `ComponentShowcase`: the live component, the controls of its properties and a short description. Until the site moves into the framework's repository, right after the first release of the kit, it is in the repository the framework came from: a component is changed here and its stand there, and the report of a change to a component that has a stand says which stand needs a change ([the stands](../kit/stands.md)). The site, and where it is: [0056](0056-framework-site.md).

## Consequences

- Full control of every component, and a small bundle: utility CSS, and only the components that a product imports.
- One visual language, the kit's own, with no lock to a vendor.
- More styling by hand: there are no ready components, and no guide outside describes the look.
- A product changes the look of every component by its palette and its font, without touching one; and its own code, written in the roles, follows the palette and the dark theme too.
- The stands show the components in a real application, with the controls of their properties, and one template keeps the markup of a stand small; but they are simpler than Storybook, with no addons for accessibility or viewports.
- The components are grouped by categories: easy to find, and to add to.
- The agent of a project learns the API of a component from its document, without reading its code.

## History

- 2026-07-19: made in the repository the framework came from, for its first product: the approach after Material Design 3 on shadcn/ui, Radix UI and Tailwind CSS 4, with radii from extra small to extra large; the palette of that product, in the kit's CSS; the font Nunito Sans, chosen for the product's look from five fonts, Roboto, the font of Material Design 3, among them; the themes by the variables of CSS and `prefers-color-scheme`; a sandbox as a route of the product's front end, where `ComponentShowcase` drew a component with the controls of its properties, its description and its README; and that README next to each component, as its reference for the agent.
- 2026-07-24: the tokens in three layers, the four roles of radius over the primitive scale, and the differences between a phone and a desktop in the variables of the CSS. The record also listed utilities of the type scale, `display-*` to `label-*`, and tokens of durations, `--duration-fast`, `--duration-medium` and `--duration-slow`, which the kit's CSS never had.
- 2026-08-11: the role `scrim`, instead of `bg-black/50` in four overlays.
- 2026-08-22: the choice of the font and the mood of the first product went to a decision of that product's own look: they are how that product looks, not how the design system is built. The kit kept Nunito Sans.
- 2026-08-30: with a second product, the values of the roles left the kit for the product's own CSS, and the kit's became a neutral default ([0051](0051-palette-of-a-product.md)).
- 2026-09-13: the role `warning`, with its container.
- 2026-09-18: `paper` and `ink`, for a sheet that a product prints or sends as a picture.
- 2026-11-14: the roles of charts, with the chart ([0055](0055-time-series-chart.md)).
- 2026-12-01: the sandbox left the product's front end for the framework's site, an application of its own, where a stand shows no README ([0056](0056-framework-site.md)). The record's consequence that the sandbox was only in development had never been true: nothing kept it out of the product's production build.
- 2026-12-18: Nunito Sans stays the kit's default, and a product sets its own with `--font-sans` ([0035](0035-kit-before-its-first-release.md)).
- 2026-12-21: the product's CSS imports Tailwind, then the kit's, which names its classes by `@source "."` and brings the styles of uPlot ([0042](0042-the-kit-in-a-product.md)); and the three defects that 0035 had decided to fix before the first release were fixed: the default color of a border went into the base layer of Tailwind, the variant `dark:` follows the class `dark`, and the animations come from tw-animate-css ([0035](0035-kit-before-its-first-release.md)). The README of each component became its document in the package, `docs/components/<name>.md`.
- 2026-12-22: moved to the framework with the kit. The same day, the rules of styling reached the code of a product, colors and radii only by the roles, through the digest of the kit ([0044](0044-rules-a-package-brings.md)); and the stands stay on the framework's site, which moves into the framework's repository right after the first release of the kit ([0056](0056-framework-site.md)). The utilities of the type scale and the tokens of durations, which the CSS never had, are left out: the record names the type scale and the durations as the constants of the code they are.
- 2026-12-22: the constants of the tokens left the kit's code, by the maintainer's decision ([0035](0035-kit-before-its-first-release.md)): the durations and the type scale of Material Design 3 lived only there, and nothing in the kit read them or the other constants. Until then the record named them, and said the code kept the values of the tokens as constants.
- 2026-12-22: the values of a desktop in the variables of the CSS follow the layout mode on the root of the document, which `EnvironmentProvider` puts there, by the maintainer's decision of one rule of a phone for the kit's code and its styles ([0047](0047-environment-and-device.md)). Until then they came by `@media` from 768 px, so a tablet in portrait of that width or more took the radius of a desktop under the navigation of a phone.
- 2026-12-24: the anatomy of a component is looked up in Vuetify, by the maintainer's word, after they found the content of a window standing right on the line above its buttons. Until then nothing said where the parts of a component, their names and their paddings come from: the padding below the content was there only in a window without buttons, and one part was the "body" in one component and the "content" in another.
- 2026-12-24: the state of a press left the classes of the components for one mechanism ([0060](0060-answer-to-a-press.md)). Until then the record named `active:bg-primary/12`, which only some of the components had: on a phone most of them didn't change at all under a finger.
- 2026-12-25: a component is built of the parts the kit has, by the maintainer's word, after they saw the same parts drawn again in several components, each in its own way. Until then nothing said it, and the components were only grouped by their function. The copies there are stay until the new look reaches the code.
- 2026-12-25: the look became the kit's own ([0072](0072-look-of-the-kit.md)), and its tokens reached the code. Until then the record took the look from Material Design 3: 35 roles of color with no page apart from its panels, five levels of elevation, six curves of motion that no component took, Nunito Sans, four radii with that of a container 12 px on a phone, an opacity of 0.38 for a disabled button, and no sizes of text or of a control. Each component drew its own focus, its cursor and its disabled state.
