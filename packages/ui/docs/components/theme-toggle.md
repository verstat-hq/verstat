---
type: component
description: ThemeToggle — the switch of the theme between light and dark, through ThemeProvider, as an icon or with the name of the theme. Read before you put a switch of the theme on a screen.
---

# ThemeToggle

The switch of the theme, light or dark. It switches the theme of `ThemeProvider`, which sets the class `dark` on `<html>` and keeps the theme in `localStorage` under `<storagePrefix>_theme`, with the prefix that `configureBrand` sets; outside a `ThemeProvider`, it switches the class and the record itself. `DesktopSidebar` and `SystemMenuSheet` draw it themselves.

## Examples

```tsx
import { ThemeProvider, ThemeToggle } from "@verstat/ui";

<ThemeProvider>
  <ThemeToggle />
  <ThemeToggle variant="full" />
</ThemeProvider>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"button" \| "icon" \| "full"` | `"button"` | The look of the button |
| `collapsed` | `boolean` | `false` | The icon alone, for a navigation rail: the same as `variant="icon"` |
| `className` | `string` | — | Classes of the button |

## Variants

- `button` — the icon of the theme and its short name, such as "Light".
- `icon` — the icon alone: a sun in the light theme, a moon in the dark one.
- `full` — the icon and the full name of the theme, such as "Light theme".

## Behavior

- The names and the hint of the button come from the section `theme` of the kit's dictionary; the hint names the theme the button switches to.
