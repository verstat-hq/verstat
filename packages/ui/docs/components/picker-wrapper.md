---
type: component
description: PickerWrapper — the adaptive container of the pickers of dates, times and periods, a Radix popover by the trigger on a desktop and a bottom sheet on a phone, with one bar of "Reset" and "Apply", the opening by the trigger, a disabled state and Esc that closes only the panel inside a form. Read before you write a picker of your own, or change how the pickers open.
---

# PickerWrapper

The adaptive container of every picker of a date, a time and a period. The kit's pickers open their panels through it; a picker of a product's own can too.

- **It adapts by itself,** by the layout mode of the environment, `useLayoutMode()`, by which `AppShell` draws its navigation too: in the layout of a desktop it draws a Radix `Popover` by the trigger; in that of a phone, a `BottomSheet`: `node_modules/@verstat/ui/docs/components/bottom-sheet.md`. So the wrapper, and every picker on it, needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.
- **One bar of actions:** "Reset" brings the draft back to the value the panel was opened with and closes the panel; "Apply" calls `onApply` and closes the panel. A button is drawn only when its handler is given.
- **Closing by a click outside:** a click on the backdrop or outside the popover closes the panel, `onOpenChange(false)`.
- **The trigger opens it:** the wrapper opens the panel itself on a press on the trigger, so the trigger needs no `onClick` of its own. A field is pressed anywhere: on its text, on its icon and on its arrow; a button inside it, such as a cross that clears it, stays a button of its own.
- **The keyboard opens it:** on a read-only field, `Enter`, `Space` and the arrow down open the panel, and `Enter` doesn't send the form around it. A trigger that is a button is pressed by its own keys, and a field that is typed into keeps them for its text.

## Examples

```tsx
import { PickerWrapper } from "@verstat/ui";
import { useState } from "react";

export function CustomPicker() {
  const [open, setOpen] = useState(false);

  return (
    <PickerWrapper
      open={open}
      onOpenChange={setOpen}
      // The trigger needs no onClick of its own: the wrapper leads the opening.
      // A second owner of the state cancels the first, and the panel opens on the second press.
      trigger={<button type="button">Open the picker</button>}
      title="Choose a value"
      onApply={() => console.log("Applied")}
      onRevert={() => console.log("Reset")}
    >
      <div>The content of the picker</div>
    </PickerWrapper>
  );
}
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Whether the panel is open |
| `onOpenChange` | `(open: boolean) => void` | required | Called when the panel opens or closes |
| `trigger` | `ReactNode` | required | The trigger, such as a read-only field |
| `children` | `ReactNode` | required | The content of the panel |
| `title` | `string` | — | The title of the panel |
| `onApply` | `() => void` | — | Called on "Apply"; without it there is no "Apply" button |
| `onRevert` | `() => void` | — | Called on "Reset"; without it there is no "Reset" button |
| `applyLabel` | `string` | `ui:picker.apply` | The text of the button that applies |
| `revertLabel` | `string` | `ui:picker.revert` | The text of the button that resets |
| `applyDisabled` | `boolean` | `false` | Turns the "Apply" button off |
| `disabled` | `boolean` | `false` | The control is disabled: the panel doesn't open |
| `className` | `string` | — | More classes of the panel of the popover; they don't act on the sheet |

`ui:` names a key of the kit's dictionary.

## Behavior

- `disabled` acts in both branches, the sheet and the popover: neither a press on the trigger nor a key opens the panel. A panel opened before the wrapper was disabled can still be closed. How a disabled trigger looks is the trigger's own business: give `disabled` to it as well.
- **`Esc` closes the panel, and only the panel.** A picker lives inside a form, and `FormShell` is `persistent` on purpose: the form swallows `Esc`, so as not to close by accident with what was entered. The popover closes on `Esc` itself and stops the event, so that the form doesn't answer with its shake animation an attempt to close a nested layer.
- On a desktop the popover is drawn next to its trigger, not in a portal: inside a modal dialog the panel stays inside the dialog, and scrolls with the wheel.
