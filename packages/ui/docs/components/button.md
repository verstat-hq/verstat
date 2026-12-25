---
type: component
description: Button — the main element of an action, with five variants of accent, three sizes, loading, an icon, a hint that works on a disabled button too, and a link in its place with asChild. Read before you put a button with a caption into an interface.
---

# Button

The main element of an action. Five variants by the level of accent, after Material Design 3.

## Examples

```tsx
import { Button } from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";

// The main action
<Button variant="filled">Save</Button>

// With an icon
<Button variant="tonal" icon={<Plus className="size-4" />}>Add a record</Button>

// Loading
<Button loading>Saving…</Button>

// As a link (asChild)
<Button variant="text" asChild>
  <Link to="/records">To the records</Link>
</Button>

// Across the full width
<Button fullWidth>Sign in</Button>

// A hint is plain text; it works on a disabled button too
<Button disabled tooltip="Not available yet">Replace</Button>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"filled" \| "tonal" \| "elevated" \| "outlined" \| "text"` | `"filled"` | The visual variant |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The height of the button: 28, 36 or 44 px under a mouse, 36, 44 or 52 under a finger, by itself; the small one answers a finger in 44 px too |
| `loading` | `boolean` | `false` | Shows a spinner and blocks the click |
| `icon` | `ReactNode` | — | An icon |
| `iconPosition` | `"start" \| "end"` | `"start"` | Where the icon stands, before the text or after it |
| `fullWidth` | `boolean` | `false` | Stretches the button to the full width |
| `tooltip` | `string` | — | The text of a hint on hover and on focus. Works on a disabled button too |
| `asChild` | `boolean` | `false` | Renders the child element in place of the button |
| `disabled` | `boolean` | `false` | Disables the button |

It also takes every standard attribute of `ButtonHTMLAttributes<HTMLButtonElement>`.

With `asChild`, the attribute `disabled` isn't set, as it is invalid on an `<a>` and the like: `aria-disabled` is used instead, and the clicks are blocked by `pointer-events-none`.

## The hint

A hint is **plain text**, `tooltip="…"`. There is no need to wrap the button in `Tooltip` yourself, `node_modules/@verstat/ui/docs/components/tooltip.md`: the button does it.

The main case is **a disabled button**: the hint explains why the action is unavailable. A native `disabled` swallows the events of the mouse and the focus, so a hint on the button itself would never open, and the native `title` isn't shown for the same reason. So on a disabled button the hint is held by a wrapper: it catches the hover, takes a place in the order of Tab, and on a phone opens the hint on a tap. The caller doesn't need to know about it: `disabled` and `tooltip` are enough.

## Variants

| Variant | Accent | When to use |
|---|---|---|
| `filled` | High | The main action (Save, Create) |
| `tonal` | Medium-high | Important, but not the main one (Add a record) |
| `elevated` | Medium | On a flat background, where the button needs to stand out |
| `outlined` | Medium-low | An alternative action (Cancel) |
| `text` | Low | A tertiary action (More, Skip) |

The five accents are shared with `IconButton`, `node_modules/@verstat/ui/docs/components/icon-button.md`, through `ACCENT_VARIANTS`, so that the two buttons stand in one row.
