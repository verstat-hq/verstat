---
type: component
description: UpdatePromptModal — the window that tells a person a new version of the application is ready, and offers to reload now or later; the product decides when it opens and what the reload does, and the kit only draws it, with its texts from the kit's dictionary. Read before you show the update of an application, or connect the kit to the product's service worker.
---

# UpdatePromptModal

A window over the screen that says a new version of the application is ready, with a button to reload now and, if the product gives one, a button to put it off.

**The kit only shows the window.** When a new version is ready, and what the reload does — activating the waiting service worker, reloading the page — are the product's: it opens the window by `open`, and passes its reload in `onReload`.

## Examples

```tsx
import { UpdatePromptModal } from "@verstat/ui";

// The product's state of an update: a new version is waiting, and the person hasn't put it off
<UpdatePromptModal
  open={updateReady}
  onReload={applyUpdate}             // the product's: activates the new version and reloads
  onLater={() => setUpdateReady(false)}
/>

// Its own words instead of the kit's
<UpdatePromptModal
  open={updateReady}
  onReload={applyUpdate}
  title="New version"
  description="Reload to get the latest changes."
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Whether the window is drawn |
| `onReload` | `() => void` | required | The product's reload, called by the button "Reload now" |
| `onLater` | `() => void` | — | The product's postponing. Without it, the window has no button "Later" |
| `title` | `string` | `ui:pwa.updateAvailable` | The title of the window |
| `description` | `string` | `ui:pwa.updateDescription`, or without a name of the brand `ui:pwa.updateDescriptionWithoutBrand` | Its text; the kit's names the product by the `name` of `configureBrand`, and while the product has set no name, it is a text that names none |
| `reloadLabel` | `string` | `ui:pwa.reloadNow` | The text of the reload button |
| `laterLabel` | `string` | `ui:pwa.later` | The text of the button that postpones |

`ui:` names a key of the kit's dictionary.

## Behavior

- The kit's text names the product by the `name` of `configureBrand`: "A new version of Acme is ready." Until the product sets a name, the name is empty, and the text is one of its own that names no product: "A new version is ready." It used to keep the place of the name, and read "A new version of  is ready", with a gap.
- A press on "Reload now" calls `onReload` once and disables both buttons, with the icon of the reload spinning: a second press doesn't start a second reload. When the window closes, it forgets the press, so a window opened again after a reload that didn't happen has its buttons enabled.
- On a phone the window stands at the bottom of the screen, and from the width `sm`, 640 px, in its middle, over a dimmed background, `bg-scrim`.
- It is a dialog for a screen reader, `role="dialog"` with `aria-modal`, named by its title; the title has an id of its own, so two windows on a page don't name each other.

## Limits

It is not a Radix `Dialog`, as `Modal` is: it doesn't trap the focus, doesn't close by Escape or by a press on the dimmed background, and doesn't lock the scroll of the page. It closes only when the product sets `open` to `false`.
