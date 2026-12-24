---
type: component
description: DialogShell — the adaptive shell of a dialog, a Modal on a desktop and a BottomSheet on a phone, for a choice from a list, a view or a confirmation with details; with useOverlayState, a scrolling content, nesting, and when to take FormShell, useConfirm or PreviewShell instead. Read before you open a dialog that isn't a form.
---

# DialogShell

The adaptive shell of a dialog: `Modal` on a desktop, `BottomSheet` on a phone. It doesn't know its content: a choice from a list, a view, a confirmation with details.

The choice is made by the layout mode of the environment, `useLayoutMode()`, the same rule as of `AppShell` and `Select`: if the shell of the application is that of a phone, and a select on this screen opens a sheet, the dialog opens one too. So the shell needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.

## Examples

```tsx
import { DialogShell, useOverlayState } from "@verstat/ui";
```

### With `useOverlayState`, recommended

```tsx
const picker = useOverlayState<string>();

<Button onClick={() => picker.open(slotId)}>{t("pick")}</Button>

{picker.canRender && (
  <DialogShell
    open={picker.isActive}
    onClose={picker.close}
    onExited={picker.onExited}
    title={t("pickerTitle")}
    modalSize="lg"
  >
    <CandidateList slotId={picker.data!} onPick={handlePick} />
  </DialogShell>
)}
```

### With buttons

```tsx
<DialogShell
  open={isOpen}
  onClose={() => setIsOpen(false)}
  title={t("details")}
  secondaryAction={{ label: t("close"), onClick: () => setIsOpen(false) }}
>
  <Details />
</DialogShell>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open or closed |
| `onClose` | `() => void` | required | Called on closing |
| `title` | `string` | — | The title |
| `persistent` | `boolean` | **`false`** | Blocks closing on Esc, on a click on the backdrop and on a swipe |
| `showCloseButton` | `boolean \| "auto"` | `"auto"` | The ✕: with `"auto"` it is there with a mouse, and hidden on touch and in `persistent` |
| `modalSize` | `ModalSize` | `"md"` | The width of the modal on a desktop: `sm` · `md` · `lg` · `xl` · `xxl`. On a phone the sheet always takes the full width |
| `primaryAction` | `OverlayAction` | — | The primary button (filled) |
| `secondaryAction` | `OverlayAction` | — | The secondary button (text) |
| `actions` | `ReactNode` | — | The actions, whole, of your own; they override the shortcuts |
| `onExited` | `() => void` | — | Called after the exit animation, for `useOverlayState` |
| `children` | `ReactNode` | required | The content. The window pads it itself, below too, with actions and without: it needs no bottom padding of its own |

`ref` leads to the container of the window that is drawn.

## Behavior

- **The layout of a desktop:** `Modal`, at the center of the screen.
- **The layout of a phone:** `BottomSheet`, at the bottom of the screen.
- **The content scrolls; the title and the actions don't.** A search line above a long list is fixed inside the content: `sticky top-0` and the background of the shell's surface, `bg-surface-container-low`.
- **Nesting.** A shell inside a shell works like a form inside a form: a stack of modals on a desktop, and on a phone the sheet learns about its parent from a context. The child shell is declared **inside** the parent one.

## What to take when

| Need | Component |
|---|---|
| A form with a submission | `FormShell`, `node_modules/@verstat/ui/docs/components/form-shell.md`: this same shell, but `persistent` is `true` by default, and there is an alert about a failed submission |
| A choice, a view, a confirmation with details | `DialogShell` |
| A short question, "yes or no" | `useConfirm`, `node_modules/@verstat/ui/docs/components/confirm.md` |
| The preview of a record | `PreviewShell`, `node_modules/@verstat/ui/docs/components/preview-shell.md`: on a desktop a panel on the right, not a modal, so the list behind it stays visible |
