---
type: guide
description: The checklist of manual testing of Toast on its stand — the line that shows the time left and stands with it, a press on a toast over an open window, its place above the toolbar, the navigation, a sheet and the keyboard of a phone, the swipe of a finger, and a screen reader. Read before changing packages/ui/src/primitives/feedback/Toast/, or when checking a toast by hand.
---

# Toast — the checklist of manual testing

The component: [Toast](../../../packages/ui/docs/components/toast.md). Why it is as it is: [0069](../../decisions/0069-toast-and-menu.md).

**The stand:** the framework's site, the page `/kit/overlays/toast`. The place of a toast is checked in the demo, on the orders.

| # | What we do | What should happen |
|---|---|---|
| 1 | Show a toast with `timer`, and look at its line | It shrinks evenly, and comes to its end as the toast goes |
| 2 | Put the pointer on the toast for a while, then take it away | The line stands, and goes on from the same place |
| 3 | Show one and go to another tab for a minute | On the way back it is there, with the time it had |
| 4 | «Поверх вікна» (Over a window): show a toast from the window, press its button; then `F6`, `F6` again, `F6` and `Esc` | The window stays all the time; the focus goes to the toast and back into the window, and `Esc` closes the toast alone |
| 5 | «Чотири поспіль» (Four in a row), on a wide screen and on a phone | Three, one above another; on a phone the last one covers the others, and each shows as the one before it goes |
| 6 | The demo, on a wide screen and on a phone: delete an order | The toast stands above the toolbar, and on a phone above it and the navigation |
| 7 | A phone: sweep a toast aside, then down, then move it a little and let go | It goes, it goes, it comes back; the page doesn't scroll |
| 8 | A phone: show a toast with the keyboard open, and one over a sheet with buttons | It stands above the keyboard, and above the buttons |
| 9 | VoiceOver, on the page and over an open window: show a toast, then an error | The first is read in its turn, the error at once; neither twice |
| 10 | Less motion in the settings of the system | A toast appears and goes without a move; the line still shrinks |

## Where the cases came from

- **Cases 1 and 2:** the line is an animation of the browser, and the closing a timer: they are two clocks, kept together by hand. The unit tests hold what is asked of the animation, not what is seen.
- **Case 4:** a window of Radix takes a press on a toast for one outside, and brings the focus back into itself.
- **Case 8:** a bar at the bottom reports itself to the toast; one that doesn't is covered by it.

Cases 1, 2, 4, 6 and 7 were passed on 2026-12-26 in Chrome on a Mac, by the events of a real mouse and keyboard and in the emulation of a phone. Not on a real phone, and case 9 not at all.
