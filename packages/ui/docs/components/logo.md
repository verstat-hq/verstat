---
type: component
description: Logo, the logo of the product for the header of an application, the sidebar and the navigation — the product's own logo that configureBrand takes, shown as it is, in a full and a compact form with a picture for each theme, or, for a product without one, a one-color mark on a plate with the name beside it; the kit has no logo of its own. Read before showing the product's logo, giving the kit a logo or a mark, or when the logo draws only the name or nothing.
---

# Logo

The logo of the product, for the header of an application, the sidebar and the navigation. It comes from `configureBrand`: the framework has no brand of its own.

## Examples

### A logo of the product's own

```tsx
import { configureBrand, Logo } from "@verstat/ui";
import logo from "./acme-logo.svg";
import logoDark from "./acme-logo-dark.svg";
import icon from "./acme-icon.png";

// Once, when the application starts
configureBrand({
  name: "Acme",
  logo: {
    full: { light: logo, dark: logoDark },
    // For the collapsed side panel
    compact: { light: icon, dark: icon },
  },
  storagePrefix: "acme",
});

// The full form, as in an expanded sidebar
<Logo />

// The compact form, as in a navigation rail
<Logo collapsed />
```

Give the pictures as the product has them: any format, any proportions. A picture is the address of an image, or a component. A component is for an inline `<svg>`, such as one that follows the theme by `currentColor`; it needs a `viewBox`, as any inline SVG that changes its size.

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
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The height: the product's own logo is 20, 28 or 36 px high in a box of 36, 44 or 52 px, the plate of a mark is as high as the box |
| `name` | `string` | the `name` of `configureBrand` | The name of the product. Given here, it composes the logo of the mark and this name |
| `suffix` | `string` | the `suffix` of `configureBrand` | The accented tail of the name, such as `.io`, in the color `primary`. Given here, it composes the logo too |
| `className` | `string` | — | Extra classes of the root |

The other props are the native attributes of the root `<div>`.

### `logo` of `configureBrand`

| Field | Type | Meaning |
|---|---|---|
| `full` | `BrandDrawings` | The full form, with the name of the product in it |
| `compact` | `BrandDrawings` | The compact form, for a place with no room for the name: the rail of a collapsed panel |

`BrandDrawings` is `{ light: BrandDrawing; dark: BrandDrawing }`: a picture for each theme. A logo that is the same in both themes is given twice. `BrandDrawing` is `string | ComponentType`.

## Behavior

- **A logo of the product's own is shown as it is:** whole, in its own proportions and colors, with no plate and no text of the kit. The kit fits it into its place by itself: the height comes from `size`, the width follows, and a picture too wide for its place gets smaller. In the side panel there are 223 px for the full form and 47 px for the compact one.
- **The theme is chosen by the class `dark`** on `<html>`, as for the roles. Both pictures of a form are in the document, and one is hidden: inline `<svg>` with gradients or masks need ids that differ between the two.
- **The name for a screen reader** is `name` with `suffix` of `configureBrand`: the letters of a picture are not text. The `alt` of an `<img>` in a component stays empty.
- **A `name` or a `suffix` in the props** composes the logo of the brand's `mark` and that text, even when the brand has a `logo`: the letters of a picture can't change.
- **The mark** is a one-color SVG component (`BrandMark`). It takes its color from `currentColor`; `Logo` itself draws the plate under it and its tone, with the tokens `primary-container`.
- **The kit has no logo and no mark of its own.** Without either, the logo is the name alone, and a collapsed one draws nothing; with no name too, it draws nothing at all: an unconfigured kit has an empty name and pretends to be no product.
