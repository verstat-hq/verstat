---
type: guide
description: The checklist of manual testing of FloatingToolbar on its stand — the toolbar after the last row of a scrolled list, its ⋯ menu inside a sheet, and its search field above the keyboard of iOS Safari. Read before changing FloatingToolbar, or when checking it by hand.
---

# FloatingToolbar — the checklist of manual testing

The component: [FloatingToolbar](../../../packages/ui/docs/components/floating-toolbar.md).

**The stand:** the framework's site, the page `/kit/input/floating-toolbar`.

| # | What we do | What should happen |
|---|---|---|
| 1 | «Список і мультивибір» (List and multi-selection): scroll the list to its end | The toolbar stands after the last row and doesn't cover it; the gap to the bottom edge of the container is the same as while scrolling |
| 2 | «У шторці» (In a sheet): open the sheet, press ⋯, choose an item | On a wide screen the menu opens above the toolbar inside the sheet, on a phone as a sheet over it; the item works («Остання дія», the last action, changes), the menu closes, the sheet stays open |
| 3 | iOS Safari: in the showcase, press the magnifier | The field expands, the keyboard appears, and the toolbar with the field is visible above it; the field has one cross, inside it, and no system one |
| 4 | On a phone, in the showcase: turn on «Перша дія вимкнена, з причиною» (First action disabled, with a reason), press the faded button | The reason shows over it, and stays until a press elsewhere; nothing else happens |

## Where the cases came from

- **Case 1:** the toolbar failed it at the first check: the gap was set by `bottom` of the sticky position, and at the end of a list the browser lifted the toolbar by the gap over the last row. Fixed by moving the gap into the inner padding of the layer. It doesn't go into a unit test: happy-dom has no layout.
- **Case 2:** the scenario crosses the border between components: a Radix modal blocks the scrolling and the events of everything outside its content, and a menu sent by a portal into `body` would stop working.
- **Case 3:** the border with the platform: on the web, a panel at the bottom edge doesn't rise above the keyboard by itself, and Safari doesn't support `interactive-widget`. Passed on 2026-10-07 in the simulator of an iPhone 17 with iOS 26.5, in a sandbox where the toolbar lives in a scrolling container of its own. The toolbar across the whole page, above the navigation of the shell and above the keyboard, is in cases 1 and 3 of the [checklist of AppShell](app-shell.md).
- **Case 4:** a phone has no hover, so a press is the only way to the reason, and Radix closes a hint on a press by itself. Passed on 2026-12-26 in the simulator of an iPhone 17.
