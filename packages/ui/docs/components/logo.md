---
type: component
description: Logo, the logo of the product for the header of an application, the sidebar and the navigation — the product's own logo that configureBrand takes, shown as it is, in a full and a compact form with a drawing for each theme, or, for a product without one, a one-color mark on a plate with the name beside it; the kit has no logo of its own. Read before showing the product's logo, giving the kit a logo or a mark, or when the logo draws only the name or nothing.
---

# Logo

The logo of the product, for the header of an application, the sidebar and the navigation. It comes from `configureBrand`: the framework has no brand of its own.

## Examples

### A logo of the product's own

```tsx
import { type BrandLogo, configureBrand, Logo } from "@verstat/ui";

const logo: BrandLogo = {
  // With the name of the product in it
  full: { light: AcmeLogo, dark: AcmeLogoDark },
  // For the collapsed side panel: the mark alone
  compact: { light: AcmeMark, dark: AcmeMarkDark },
};

// Once, when the application starts
configureBrand({ name: "Acme", logo, storagePrefix: "acme" });

// The full form, as in an expanded sidebar
<Logo />

// The compact form, as in a navigation rail
<Logo collapsed />
```

Each drawing is a component of the product that puts `className` on its root — an inline `<svg>`, or an `<img>`:

```tsx
import acmeLogo from "./acme-logo.svg";

function AcmeLogo({ className }: { className?: string }) {
  return <img src={acmeLogo} alt="" className={className} />;
}
```

### A mark and the name

For a product that has a one-color mark and no logo of its own:

```tsx
configureBrand({ name: "Acme", suffix: ".io", mark: AcmeIcon, storagePrefix: "acme" });
```

`AcmeIcon` is an SVG component drawn in `currentColor`. `Logo` puts it on a plate, and writes the name beside it in the font of the interface.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `collapsed` | `boolean` | `false` | Collapsed: the compact form, or the mark only. Expanded: the full form, or the mark and the name |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The height: a drawn logo is 20, 28 or 36 px high in a box of 36, 44 or 52 px, the plate of a mark is as high as the box |
| `name` | `string` | the `name` of `configureBrand` | The name of the product. Given here, it composes the logo of the mark and this name |
| `suffix` | `string` | the `suffix` of `configureBrand` | The accented tail of the name, such as `.io`, in the color `primary`. Given here, it composes the logo too |
| `className` | `string` | — | Extra classes of the root |

The other props are the native attributes of the root `<div>`.

### `logo` of `configureBrand`

| Field | Type | Meaning |
|---|---|---|
| `full` | `BrandDrawings` | The full form, with the name of the product in it |
| `compact` | `BrandDrawings` | The compact form, for a place with no room for the name: the rail of a collapsed panel |

`BrandDrawings` is `{ light: BrandDrawing; dark: BrandDrawing }`: a drawing for each theme. A logo that is the same in both themes, or follows the theme by the roles, is given twice. `BrandDrawing` is `ComponentType<{ className?: string }>`.

## Behavior

- **A drawn logo is shown as it is:** with no plate, no color and no text of the kit. The kit sets its height by `size`, and the width follows from its proportions, so the drawing has no empty margins: they would move it off the line it stands on.
- **Both forms are drawn at one height,** and one takes the place of the other when the side panel collapses. So where the mark is a part of the word, the compact form is cut out of the full one, at the same scale and with the same height of the `viewBox`: a mark of other proportions looks stretched there.
- **The theme is chosen by the class `dark`** on `<html>`, as for the roles. Both drawings of a form are in the document, and one is hidden, so the ids inside them — of a gradient, a mask, a clip — have to differ between the two.
- **A drawing wider than its place** is kept within it: an SVG gets smaller and keeps its proportions. An image of another format is squeezed, unless the drawing adds `object-contain` to its classes. In the side panel there are 223 px for the full form, eight times its height, and 47 px for the compact one.
- **The name of a drawn logo** for a screen reader is `name` with `suffix` of `configureBrand`: the letters of a drawing are not text, and the `alt` of an `<img>` in it stays empty.
- **A `name` or a `suffix` in the props** composes the logo of the brand's `mark` and that text, even when the brand has a `logo`: the letters of a drawing can't change.
- **The mark** is a one-color SVG component (`BrandMark`). It takes its color from `currentColor`; `Logo` itself draws the plate under it and its tone, with the tokens `primary-container`.
- **The kit has no logo and no mark of its own.** Without either, the logo is the name alone, and a collapsed one draws nothing; with no name too, it draws nothing at all: an unconfigured kit has an empty name and pretends to be no product.
