---
type: component
description: Logo, the logo of the product for the header of an application, the sidebar and the navigation — the mark and the name that the product sets with configureBrand, expanded or collapsed to the mark; the kit has no mark of its own. Read before showing the product's logo, or when the logo draws only the name or nothing.
---

# Logo

The logo of the product, for the header of an application, the sidebar and the navigation. The name, its accented tail and the mark come from `configureBrand`: the framework has no brand of its own.

## Examples

```tsx
import { configureBrand, Logo } from "@verstat/ui";

// Once, when the application starts
configureBrand({ name: "Acme", suffix: ".io", mark: AcmeMark, storagePrefix: "acme" });

// The full logo, as in an expanded sidebar
<Logo size="md" />

// The collapsed logo, as in a navigation rail: the mark only
<Logo size="md" collapsed />
```

`AcmeMark` here is the product's own one-color SVG component.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `collapsed` | `boolean` | `false` | Collapsed: the mark only. Expanded: the mark and the name |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The size of the mark and of the name |
| `name` | `string` | the `name` of `configureBrand` | The name of the product |
| `suffix` | `string` | the `suffix` of `configureBrand` | The accented tail of the name, such as `.io`, in the color `primary` |
| `className` | `string` | — | Extra classes of the root |

The other props are the native attributes of the root `<div>`.

## Behavior

- **The mark comes from the brand.** `configureBrand({ mark })` takes a one-color SVG component (`BrandMark`). It takes its color from `currentColor`; `Logo` itself draws the box under it and its tone, with the tokens `primary-container`.
- **The kit has no mark of its own.** Without a `mark`, the logo is the name alone, without the box of the mark. A collapsed logo shows only the mark, so without a mark it draws nothing; with neither a name nor a mark, it draws nothing either.
- **The name is hidden** when the logo is collapsed and when the name is empty: an unconfigured kit has an empty name and pretends to be no product.
- **Themes:** the colors are tokens, so the logo follows the light and the dark theme.
