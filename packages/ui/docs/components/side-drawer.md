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

## Decisions the code doesn't show

**It differs from `Modal` not in its position but in its purpose.** A modal **interrupts**: it is at the center, and while it is open nothing else exists — right for a form with unsaved data. A preview doesn't interrupt but **shows**: the list behind it stays visible, and the person goes through the records without losing the context.

**There is no `persistent` here.** The panel always closes on a click on the backdrop and on Esc: there is nothing to lose.

**The panel has no mobile variant**: there it is a Bottom Sheet, and `PreviewShell` makes the choice, `node_modules/@verstat/ui/docs/components/preview-shell.md`.

**`onExited` comes on a timer, not on `animationend`**: Radix manages to unmount the portal before the event — the same reason and the same solution as in `Modal` and `BottomSheet`.
