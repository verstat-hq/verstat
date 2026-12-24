---
type: guide
description: The checklist of manual testing of the answer to a press — the three effects and the three strengths, a scroll that lights nothing, a card with buttons of its own, a row of the table with pinned columns and a row of an ordinary table, the keyboard with the ring of a card in a list, reduced motion, and a phone in a hand — on its stand and on the stands of the components. Read before changing packages/ui/src/press/ or the styles of data-press, or when checking the answer by hand.
---

# The answer to a press — the checklist of manual testing

The document: [the answer to a press](../../../packages/ui/docs/press.md). Why it is as it is: [0060](../../decisions/0060-answer-to-a-press.md).

**The stand:** the framework's site, the page `/kit/foundations/press`. Every case with a finger, on a phone, unless it says otherwise, in Safari and in Chrome.

| # | What we do | What should happen |
|---|---|---|
| 1 | Touch each element of the first example shortly, as a button is pressed without thinking of it | Every one answers before the finger is off the glass, from the place it was touched, to the edges and no further than the rounded corners |
| 2 | Choose `fill`, then `squeeze`, and press the same | `fill`: the whole element at once, with no wave. `squeeze`: the same, and the buttons and the card shrink slightly; the segments, the chip, the switch and the rows keep their size |
| 3 | Choose `soft`, `medium` and `strong` | Each is more visible than the one before, in the light and in the dark theme |
| 4 | Scroll the list by a slow and by a fast swipe that starts on a row | No row lights up, neither while it scrolls nor when it stops |
| 5 | Touch a row of the list shortly, and hold another | The short touch is answered when the finger leaves, and the row is chosen; the held one answers almost at once, and keeps the answer while it is held |
| 6 | Hold a row, then pull the list | The answer goes as the list starts to move, and the row isn't chosen |
| 7 | Press the card on its picture, its title and its empty place | The whole card answers, over the picture too, and «Натиснуто востаннє» (Pressed last) says it was the card |
| 8 | Press each button on the card, the three dots among them | Only that button answers, and only it is named: the card doesn't answer and isn't pressed |
| 9 | With a keyboard, go over the card by `Tab`, and press `Enter` and `Space` | The card takes the focus first, with a ring around the whole of it, then each button on it; each press goes to what has the focus |
| 10 | With VoiceOver, go over the card | The card is announced as a button by its title, and each button on it by its own name |
| 11 | Turn on the setting of reduced motion in the system, and press | Every effect is an even fill, with no wave and no shrink |
| 12 | On the stand of `Table`, with a mouse and columns pinned at both ends, press a row, then a button in its cell, then drag across the text of a row | The answer lies over the whole row, the pinned cells too; the button answers alone; a drag selects the text and the answer goes |
| 13 | On the stand of `AppShell`, press the tabs and the modules of the bottom navigation, and swipe up from it | Each answers; the swipe leaves no light behind |
| 14 | Double-tap a button quickly | Two answers one after another; the page isn't zoomed, and no text is selected |
| 15 | With a mouse, double-click a button, a segment, the label of a field, the value of `Select` and the head of a column of `Table`; then drag from a heading of the page across the buttons under it | No word of theirs is marked, and the drag marks the text around them only |
| 16 | With a mouse, double-click a word on the card, then drag across it, then click on the marked text | The word is marked, the drag doesn't press the card, and the click does |
| 17 | Hold a finger on the card, on a button of the card and on a row for two seconds | Nothing is marked, and no menu of the system comes |
| 18 | In «Рядки таблиці» (Rows of a table), press a row on its first cell and on another one, shortly, then for two seconds; on a phone, scroll the table sideways and press again. In Safari before 27 too | The whole row answers, the pinned cell too, as long as it is held, and nothing outside of it; no column moves, neither during the press nor after it |
| 19 | On the stand of `Card`, with a keyboard, go over «Клікабельні картки у списку» (Clickable cards in a list) by `Tab`, in the light and in the dark theme | The ring is seen whole on every card, on all four sides |

What a test in code holds — when the answer comes and goes, which element gives it, the setting — is in `packages/ui/src/press/press.test.tsx`, and that every button of the kit has it, in `packages/ui/test/press.test.ts`.

## Where the cases came from

- **Cases 1 and 5:** before the mechanism, the states of the kit came by a transition of 200 ms, longer than a short touch lasts, so a button that did answer wasn't seen to.
- **Case 4** holds for a swipe of an ordinary speed. In Safari, a finger that crawls lights the row for the moment before the list starts to move: for 0.3 s at about 70 px a second, for 0.14 s at 180. The wait of 80 ms is over before the browser takes the touch for a scroll.
- **Case 5:** a list that moved by a pixel under the finger cancelled the wait, and a real press was left without an answer; the answer comes with the click then.
- **Case 7 to 9:** the card was a button around its content: a press of a button on it pressed the card too, and `Enter` on that button pressed only the card.
- **Case 9:** the page that scrolled to the focused card cut the answer short: a scroll doesn't end a press from the keyboard.
- **Case 13:** the wave was counted from the tab, while the layer of an underlined tab is wider than it, and the wave didn't reach its right edge.
- **Case 18:** the layer stood in the `<tr>` itself, and a browser put a cell around it: the columns moved at every press, and in Safari some stayed moved after it. In Safari 26.5 the layer also covered the box around the table instead of the row. Once it covered the row, it still went under the pinned cell of a row that was held, as soon as the wave was over: measuring its place doesn't tell it, only the picture does.
- **Case 19:** the ring went around the card, and the row of the list cut it: only its corners were seen.

Passed on 2026-12-24 on the build of the site, not yet on a phone in a hand:

- in Safari of iOS 27.0 on the simulator: cases 4, 5, 7 and 17, case 1 on a button, case 8 on the three dots and one more button, all with the wave;
- in Chrome with the emulation of a phone and of a mouse: cases 1, 2 on a button, 4, 5, 7–9, 11, 12, 15 and 16, the button in a cell of case 12 left out, and the tabs and the modules of case 13;
- not run: cases 3, 6, 10 and 14, and the swipe of case 13; the strengths of case 3 are held by a test in code;
- cases 18 and 19, later on that day: on the stands in Chrome, at 1280 and 375 px, by a mouse, a touch and `Tab`; and on a page made for the check, in Chrome and in Safari of iOS 26.5 and 27.0 on the simulator. There 22 tables were measured before, during and after a press — scrolled sideways, pinned at both ends, with borders of the rows and of the cells, with every cell positioned or cut — and the ring was looked at in both themes, on cards in a list and out of it, with pictures at their edges, a positioned one too;
- cases 1, 4, 5, 7, 8 and 12 once more, after the layer of a row moved into its cell: all six in Chrome, with a button put into a cell for case 12; and all but case 12, which needs a mouse, in Safari of iOS 26.5 and 27.0 on the simulator, by touches, with a journal of every answer on the page; of case 4 on 26.5, the fast swipe only. A held row of `Table` with columns pinned at both ends was looked at there too.

In the same emulation every kind of pressed element on the stands was pressed and compared with itself at rest: 85 of 98 changed visibly within 50 to 100 ms, against 33 of 95 within 200 ms before. The other 13 are fields, labels of fields, plain links, and options whose panel had closed before their turn.
