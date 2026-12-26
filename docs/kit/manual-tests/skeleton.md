---
type: guide
description: The checklist of manual testing of Skeleton, SkeletonGroup and LoadingBar on their stand and in the demo — how each motion looks, less motion, a quick answer that shows nothing, heights that don't jump, the line over records that are read again, and the edge of a pinned column of Table. Read before changing packages/ui/src/primitives/display/Skeleton/, its styles in globals.css or the edge of a pinned column, or when checking them by hand.
---

# Skeleton — the checklist of manual testing

The component: [Skeleton](../../../packages/ui/docs/components/skeleton.md). Why it is as it is: [0075](../../decisions/0075-empty-state-and-skeleton.md).

**The stand:** the framework's site, the page `/kit/display/skeleton`. Cases 4 to 6 are in the demo, where «Дані» (Data) in the bar above the application holds the records at a state.

| # | What we do | What should happen |
|---|---|---|
| 1 | `SkeletonGroup`: choose each `motion`, with `fade` and without, in both themes | `breathe` grows paler and comes back; `gleam` runs evenly, without a jump at its end, and paints nothing over the ground; `still` stands. With `fade` each is paler downwards |
| 2 | The same with less motion in the settings of the system; then «Прочитати знову» (Read again) of `LoadingBar` | All three stand; the line is whole and breathes |
| 3 | «Таблиця в кожному стані» (A table in every state): from «Перше завантаження» (First load) to «Записи» (Records) and back | The rows come exactly in place of the blocks, and the table doesn't scroll by the skeleton |
| 4 | The demo: open each screen for the first time | The skeleton gives way to the records, and nothing jumps |
| 5 | The demo, the orders: refresh by the toolbar, and press a row meanwhile | The rows stay bright, a line runs at the top, and the order opens |
| 6 | The demo, the settings of the look: choose another motion, then hold the records at «Завантажуються» (Loading) | Every screen moves in that way |
| 7 | The table of the stand: scroll it sideways, to the end and back | A shade and a hairline at the edge of the pinned column while something lies under it, even from the top to the bottom; none at the start |
| 8 | The table of the stand at «Перше завантаження» (First load): scroll it sideways | The blocks of the pinned column stay under its header, and the others pass under them |
| 9 | A phone: cases 1, 3 and 4 upright, 7 and 8 on its side | The same. Upright, the table of the stand is too narrow to hold a pinned column, and lets it go |
| 10 | VoiceOver: open a screen of the demo that is being read | "Loading" once, whatever the number of blocks |

Cases 1 to 8 were passed on 2026-12-26 in Chrome on a Mac, by the events of a real mouse and keyboard and in the emulation of a phone. In Safari, in the simulator of an iPhone: the gleam with the fade, and case 8 with the shade of case 7. Not on a real phone, and case 10 not at all.

## Where the cases came from

- **Case 1:** the gleam was first a light layer, which painted the ground between the blocks too. It is a mask now, and Safari joins two masks by rules of its own.
- **Case 7:** a shadow of each cell alone made a spot in every row.
- **Case 8:** in a table that had been scrolled sideways, the blocks went away from under their headers.
