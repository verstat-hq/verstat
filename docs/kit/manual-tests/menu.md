---
type: guide
description: The checklist of manual testing of Menu, ContextMenu and the menu of a row of Table on their stand — a right click in the browsers of a Mac and of Windows, where the menu of the browser stays, one press from a menu to another, a menu inside a window, and the sheet on a phone. Read before changing packages/ui/src/primitives/menu/, or when checking a menu by hand.
---

# Menu — the checklist of manual testing

The component: [Menu](../../../packages/ui/docs/components/menu.md). Why it is as it is: [0074](../../decisions/0074-toast-and-menu.md).

**The stand:** the framework's site, the page `/kit/overlays/menu`. Cases 2, 3 and 7 are in the demo, on the orders.

| # | What we do | What should happen |
|---|---|---|
| 1 | «За правою кнопкою» (By a right click): press a word of the card with the right button | Our menu opens at the pointer, the word isn't left selected, the card is lit while the menu is open |
| 2 | The demo: select a part of a text in a row with the mouse, and press it with the right button | The menu of the browser, with "Copy" |
| 3 | The demo: open the menu of a row by a right click, then press `⋯` of another row, once | The first menu goes, the second one opens |
| 4 | Press the link of the card with the right button, and then the card with `Shift` | The menu of the browser both times |
| 5 | «Довге меню» (A long menu), on the page and «У вікні» (In a window): scroll it by the wheel | It is no higher than the window of the browser, and scrolls; the page stays |
| 6 | From the keyboard: `Tab` to a button, `Enter`, the arrows, the first letters of an item, `Esc` | Each moves the light as the document says; the focus is back at the button |
| 7 | A phone: `⋯` of an order in the demo, then an item that opens a window; then `⋯` of a preview, which is a sheet itself | The menu is a sheet by the name of the record; the window opens once the sheet has left; a menu over a sheet leaves that sheet open, and the page scrolls after all of them are closed |
| 8 | A phone: hold a finger on a card | No menu of ours |

## Where the cases came from

- **Cases 1 and 2:** a Mac selects the word under a right click by itself, before the event of the menu, and a selection of a person's own looks the same to a script. Which is which is known only by what was selected as the button went down.
- **Case 3:** Radix tells of a press outside after its click, so the first menu closed the second one as soon as it had opened. Found by a real mouse on 2026-12-26; a unit test holds it since.
- **Case 7:** two sheets, one going and one coming, fight for the scroll of the page.

Cases 1 to 3, 6 and 7 were passed on 2026-12-26 in Chrome on a Mac, by the events of a real mouse and keyboard and in the emulation of a phone. Not in Safari, nor in Windows, nor on a real phone.
