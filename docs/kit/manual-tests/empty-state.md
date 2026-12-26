---
type: guide
description: The checklist of manual testing of EmptyState on its stand and in the demo — the focus after a button that disappears, a word that can't be broken, a screen reader, and its place in a table, a list and a preview on a phone. Read before changing packages/ui/src/primitives/display/EmptyState/, or when checking an empty state by hand.
---

# EmptyState — the checklist of manual testing

The component: [EmptyState](../../../packages/ui/docs/components/empty-state.md). Why it is as it is: [0075](../../decisions/0075-empty-state-and-skeleton.md).

**The stand:** the framework's site, the page `/kit/display/empty-state`. Cases 3 to 6 are in the demo, where «Дані» (Data) in the bar above the application holds the records at a state.

| # | What we do | What should happen |
|---|---|---|
| 1 | «Випадки» (The cases): look at each at the width of a phone, in both themes | The long word breaks inside its box; nothing is wider than the screen |
| 2 | «Фокус після натискання» (The focus after a press): from the keyboard press the button, wait until it goes, then `Tab` | An outline around the block all the while, then the button in it, not the top of the page |
| 3 | The demo, the orders, «Не завантажилися» (Couldn't load): from the keyboard press the button | The outline is around the table while the orders are read; `Tab` leads into its header, then to its rows |
| 4 | The demo: search the orders for what isn't there | The header, the search and the filters stay; the button brings the orders back and clears the search |
| 5 | The demo, each screen at «Ще нічого немає» (Nothing yet), on a wide screen and on a phone | The empty state stands in the middle, above the toolbar and the navigation |
| 6 | The demo, a phone: a preview at «Не завантажилися» (Couldn't load) | The sheet is as high as its content, and its button works |
| 7 | VoiceOver, in the demo: search for what isn't there; then a failure | Each is read once, the failure at once |

Cases 1 to 4 were passed on 2026-12-26 in Chrome on a Mac, by the events of a real keyboard and in the emulation of a phone; case 5 on the orders and the clients, and case 6 by its look alone. Not in Safari, nor on a real phone, and case 7 not at all.

## Where the cases came from

- **Cases 2 and 3:** a pressed button that leaves the document gives the focus to `body`, and a person with a keyboard starts from the top of the page.
- **Case 7:** a live region that comes together with its words is not read out by some screen readers, so the table and the list hold one from the start.
