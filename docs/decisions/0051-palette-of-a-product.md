---
type: decision
description: The kit declares the roles of color and their link to Tailwind, and a product brings one color, --md-brand, in its own CSS after the kit's, from which the kit derives the roles of both themes, any of which a product may still set by hand, with its font by --font-sans; the kit's own values are a neutral default, blue and grey, in which no product is recognized and which an application without a color of its own shows. Read before changing the kit's default values or its roles, or giving a product its color or its font.
status: accepted
date: 2026-08-30
related: [docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0067-look-of-the-kit.md, docs/package-boundaries.md, packages/ui/docs/ui.md]
---

# 0051. The palette comes from the product, and the kit's values are a neutral default

## Context

The kit, `@verstat/ui`, declares the semantic roles of color, such as `--md-primary` and `--md-surface`, and links them to the colors of Tailwind. Their values lay next to them in its CSS, on `:root` and on the dark theme, and in the repository the framework came from they were the colors of the first product built on the framework.

So a package of the framework held the brand of one of the products. A decision of that repository, on 2026-08-06, had ruled that out in so many words: the framework has no brand; the kit declares the shape of a brand, and a product brings its values from its composition root, by `configureBrand`. The logo of one product in the dialog of an update of another, it said, is as much a leak as an enumeration of a product's domain in the core of the framework. The rule held for the name and the prefix of the keys in `localStorage`, but not for color.

The question became practical on 2026-08-30, when a second product appeared. Its palette was held by an override in the cascade: the application imported its own CSS after the kit's and redefined the same variables. It worked, but it was not a mechanism: it was a workaround that one had to know about.

Along the way a discrepancy came to light, which alone would have been reason enough for a decision. The values were written twice: in the kit's CSS, which applied them, and in the constants of `tokens/colors.ts`, which the sandbox of the components showed. Nothing compared the two, and the dark theme had drifted apart: the sandbox drew one color of the primary role and the screen another, and the surface differed as well. It could be seen only by comparing the two files by eye.

## Options

### Keep the first product's palette in the kit, and let the others override it

- Nothing to do.
- A package of the framework holds the brand of a product, against the rule that the framework has no brand.
- A third product would again start from another product's palette, and override it.
- An application without a palette of its own looks like the first product without being it.

### The kit declares the roles only, with no values

- The strictest boundary: the values are wholly the product's.
- An application that sets nothing isn't drawn: a role without a value gives no color, so the backgrounds become transparent and the text falls back to the browser's default.
- Every new application has to bring a full palette, every role in both themes, before it shows anything.

### A neutral default in the kit, and the values from the product

- The package holds nobody's brand, and an application is drawn at once.
- A product overrides as much as it wants: the first product left the red of the error and the green of the success to the default, as they are there to make a signal recognized, not a matter of taste.
- The same means as the empty name of `configureBrand`: a framework that isn't configured looks faceless, rather than passing for another product.
- The kit still keeps its values twice, in its CSS and in its constants, and the two have to match.

## Decision

The kit declares the roles, and the product brings their values; the kit's own values are a neutral default. The product's CSS imports Tailwind, then the kit's CSS, then its palette ([0042](0042-the-kit-in-a-product.md)):

```css
@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "./palette.css";
```

- **The roles are the kit's.** Their names and their link to Tailwind stay in its CSS: they are the mechanism, and it is shared. They belong to the design system of the kit, which this decision doesn't change ([0045](0045-design-system.md)). Every role that a palette may set is listed in the document of the kit, in [the tokens](../../packages/ui/docs/ui.md#the-tokens) — the colors, the charts, the shadows, the radii and the sizes.
- **The default is neutral on purpose:** a blue-grey range without character — Neutral Blue for the primary role, Muted Slate for the secondary, Muted Plum for the tertiary, and neutral greys for the surfaces — chosen so that no product is recognized in it. An application that sets nothing looks faceless rather than passing for another product, as `configureBrand` without a name shows no name.
- **A product brings one color, `--md-brand`, in its own CSS, imported after the kit's.** The kit derives from it the main color, the quieter ones, the ground, the greys and the borders, in both themes; one too light to carry a white text is darkened as far as contrast asks ([0067](0067-look-of-the-kit.md)).
- **Any role may be set by hand,** in both themes, where a derived one isn't what a brand asks for. The error, the success, the warning and the information are roles of the system: they make a signal recognized rather than carry a taste, and a palette may leave them to the kit.
- **The font goes with the palette.** Onest is the kit's default ([0067](0067-look-of-the-kit.md)); a product sets its own with `--font-sans`, in the same CSS, and loads it itself ([0035](0035-kit-before-its-first-release.md)).
- **An application without a palette of its own gets the default,** and that is a normal state, not unfinished work. The framework's site has no palette of its own, and shows the kit on its neutral default, as a product gets it before it brings its own ([0056](0056-framework-site.md)).
- **The decision is about color.** The mark of the logo was the same kind of leak, and was settled apart, by the means of the name: a product passes its mark to `configureBrand({ mark })`, and the kit has no mark of its own; without one, `Logo` shows only the name ([0042](0042-the-kit-in-a-product.md)). A logo with colors of its own goes to `configureBrand({ logo })`, and no palette touches it ([0058](0058-own-logo-of-a-product.md)).

## Consequences

- The kit holds the brand of no product, and no value of a product ([the boundaries](../package-boundaries.md)). A product declares its palette rather than working around another's, and a new product starts from the neutral default rather than from the colors of another.
- An application that declares no palette shows the default. When the decision was made, a showcase application of the repository the framework came from, which declared none, changed its look: it got the neutral default instead of the first product's colors. That is the decision, not a defect: an application that wants another look declares its palette, as the others do.
- A palette reaches a screen only through the roles, so a component or a screen writes a color by its role, never by its value: the rule of styling that the kit brings to a project ([0044](0044-rules-a-package-brings.md)).
- The later import wins only between rules of the same specificity, so a palette sets its roles on the kit's own selectors: `:root` for the light theme, and `html.dark, .dark` for the dark one. A rule on `.dark` alone loses to the kit's `html.dark`, whatever the order of the imports, and the dark theme keeps the kit's values; a role set only on `:root` keeps the kit's value in the dark theme too.
- The shadows, the radii and the scrim keep their values in the kit: they are not a brand but the physics of a surface. A shadow takes only the hue of the main color. A product may still set them, as any role.
- The kit keeps its default once, in its CSS (the maintainer, 2026-12-22): code that shows the roles, such as the stand of the colors on the framework's site, reads their values from the CSS ([0035](0035-kit-before-its-first-release.md)).
- A role added, renamed or removed changes the stand of the colors with it, as any change of the kit changes its stand ([0056](0056-framework-site.md)).

## History

- 2026-08-30: made in the repository the framework came from: the kit declares the roles with a neutral default, and an application brings its palette in a file of CSS that its entry module imported right after the kit's CSS. The palette of the first product moved out of the kit into its own application unchanged, checked by the computed values of all 31 roles in both themes before the move and after it. That application kept its values twice, in its CSS and in constants that the sandbox of the components showed, and a test there compared them, since the kit's two copies had drifted apart unseen.
- 2026-09-12: the mark of the logo, left outside this decision, became a parameter, `configureBrand({ mark })`; the mark that the logo had drawn, the first product's, stayed in the kit as its default.
- 2026-12-01: the sandbox of the components left the product for the framework's site ([0056](0056-framework-site.md)), which has no palette of its own and shows the kit on its neutral default; the product's constants of its palette and their test were deleted, as nothing else read them.
- 2026-12-18: the font joined the palette: Nunito Sans stays the kit's default, and a product sets its own with `--font-sans` ([0035](0035-kit-before-its-first-release.md)).
- 2026-12-21: the product's CSS became the root of its styles, importing Tailwind, the kit's CSS and then the palette, in place of the entry module that imported the kit's CSS and the palette; and the kit's mark went back to the product it belonged to, so that without a mark `Logo` shows only the name ([0042](0042-the-kit-in-a-product.md)).
- 2026-12-22: moved to the framework with the kit. The same day the kit gave a project its rule of styling: colors only by roles, and their values only in the product's palette ([0044](0044-rules-a-package-brings.md)).
- 2026-12-22: the constants `LIGHT_COLORS`, `DARK_COLORS` and `TONAL_PALETTES` left the kit, by the maintainer's decision ([0035](0035-kit-before-its-first-release.md)). Until then the kit kept its default twice, in its CSS and in those constants, which held the 31 roles of 2026-08-30 with no test to compare them, and lacked the warning and the colors of charts; an agent that changed a role of the constants named the stand of the colors in its report.
- 2026-12-25: one color of a product, `--md-brand`, instead of a palette role by role, with the new look of the kit ([0067](0067-look-of-the-kit.md)). Until then a product that set its main color got nothing else from it: the containers, the greys and the selection stayed the kit's blue and grey, and the whole palette was set by hand, in both themes. The default font became Onest in place of Nunito Sans.
