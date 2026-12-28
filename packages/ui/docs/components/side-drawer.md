---
type: component
description: SideDrawer — the panel that slides in from the right, the desktop shell of a preview, which shows a record without interrupting the work, with its title, content and actions, and no persistent mode. Read before you show a record next to a list on a desktop.
---

# SideDrawer

The panel that slides in from the right: the desktop shell of a preview.

## Examples

```tsx
import { SideDrawer, useOverlayState } from "@verstat/ui";

const preview = useOverlayState<string>();

{preview.canRender && (
  <SideDrawer
    open={preview.isActive}
    onClose={preview.close}
    onExited={preview.onExited}
    title={record.name}
    header={<ActionsRow />}
    footer={<a href={passportHref}>{t("passport")}</a>}
  >
    <Attributes />
  </SideDrawer>
)}
```

## Anatomy

The panel is a container of three parts, one under another. A part that isn't given takes no place.

1. **Title** — `title`, with the ✕ in its row and `header`, a row of your own, under it. It is shown whole: a long one wraps, and a word longer than the line, such as a link in a name, breaks.
2. **Content** — `children`. The only part that scrolls, and its padding scrolls with it: below the same as at the sides, 24 px, with actions and without. The content needs no bottom padding of its own.
3. **Actions** — `footer`, at the bottom of the panel, under a line.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open, logically |
| `onClose` | `() => void` | required | Closing: the ✕, a click on the backdrop, Esc |
| `title` | `string` | — | The title |
| `header` | `ReactNode` | — | A row under the title: the controls of a record, a meta line. It stays in place with the title |
| `footer` | `ReactNode` | — | The actions. A preview has only the way to the passport there |
| `onExited` | `() => void` | — | After the closing animation: `useOverlayState` unmounts the content with it |
| `children` | `ReactNode` | required | The content |

The ✕ is shown with `pointer: fine`, with a mouse or a trackpad.

## Accessibility

- A trap of the focus: Tab doesn't leave the panel
- The focus returns, on closing, to the element that had it when the panel opened

## When to take it

- **A panel shows, a modal interrupts.** The list behind the panel stays visible, and the person goes through the records without losing the context. A form with unsaved data goes into a window that interrupts, `Modal`.
- **It always closes** on a click on the backdrop and on Esc: there is no `persistent`. With a panel of the kit open in it, such as a menu, only the panel closes first.
- **It has no form of a phone.** `PreviewShell` takes a sheet there in its place, `node_modules/@verstat/ui/docs/components/preview-shell.md`.
