---
"@verstat/ui": patch
---

While a list, a calendar or a menu is open in a window, Esc and a press outside close only it, and the window stays.

**What changes.** A press on the backdrop used to close the open list and the window under it at once. Now the first press closes the list, and the next one the window; a `persistent` window doesn't shake at the first one. Esc does the same, also where the project has two copies of the layers of Radix: there it closed the window together with the list. The kit asks for newer versions of Radix, `react-dialog` 1.3.6, `react-popover` 1.4.1 and `react-tooltip` 1.5.1, which share one copy. The palette of `ColorPicker` is drawn inside the window that holds it, as the other panels are. After Esc in a `Menu` in a window, the focus is back at its button, where the window used to take it.

**Where to find it.** `Modal`, `DialogShell`, `FormShell`, `SideDrawer`, `PreviewShell` and `BottomSheet` with a `Select`, a picker, a `ColorPicker`, a `PhoneInput`, a `Menu`, a `Popover` or a `Tooltip` inside. And `@radix-ui/` in the `package.json` of the project.

**What to do.**

1. After the update, see how many versions of `@radix-ui/react-dismissable-layer` are installed: `pnpm why @radix-ui/react-dismissable-layer`, or the same with the project's package manager. With more than one, update the packages of `@radix-ui` that the project itself depends on, and run `pnpm dedupe`. The panels of the kit work with two copies as well; a panel of your own on Radix, open in a window of the kit, needs one, or Esc closes both.
2. Where a test closes a window by a press outside while a list in it is open, add the second press.

**How to check.** Open a form, open a list in it and press Esc: the list closes, and the form stays. Open the list again and press beside the window: the same.
