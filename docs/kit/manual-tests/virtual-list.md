---
type: guide
description: The checklist of manual testing of VirtualList on its stand — above all the list that scrolls with the page on a phone, with its fast flings, the bars of Safari, going to a record in the middle and at the very end, the sticky headers of groups after a jump and after the keyboard, a sheet, the way back and a turn of the phone — and the list with an area of its own. Read before changing VirtualList or the core it shares with Table, or when checking it by hand.
---

# VirtualList — the checklist of manual testing

The component: [VirtualList](../../../packages/ui/docs/components/virtual-list.md).

**The stand:** the framework's site, the page `/kit/display/virtual-list`, in iOS Safari. Cases 1 to 5 are in its last block, «Прокрутка разом зі сторінкою» (Scrolling with the page) → «Показати список на сторінці» (Show the list on the page). Cases 6 to 8 need a screen of a product, or one made for the check, laid out as the document of the component shows: a summary stuck under the header, chips on top of the list, a floating toolbar with a search, and a preview in a sheet.

| # | What we do | What should happen |
|---|---|---|
| 1 | Fling the list hard, several times in a row, down and up | The bars of Safari collapse; no empty places stay; the headers of the groups of both levels stick under the bar of the stand, one under another |
| 2 | Press the button with the key of a record: at the top of the page, then in the middle of the list | The record stands in the middle of what is seen, highlighted for a moment, with the headers of its groups at the top |
| 3 | Rows: 100000. Go to the last records by the button and a few flings | The last record is above the navigation, not under it; the headers of its groups are seen; the page doesn't bounce at its end |
| 4 | `scrollToTop` from far down; then at the very top of the page, where the list begins lower | The list goes to its first row, right under the bar; from the top of the page nothing moves |
| 5 | In the middle of the list, turn the phone and turn it back | The same records are on the screen, and nothing is empty |
| 6 | At the top of the page, open the search of the toolbar, type, close the keyboard, touching nothing after | The list narrows; the summary, the headers of the groups and the toolbar are in their places |
| 7 | In the middle of the list, open a preview of a record, and close it; then open another section and press "back" of the browser | The page is where it was, under the sheet, after it and on the way back |
| 8 | Unfold a block that stands above the list, with the list scrolled | The rows are drawn in every place, and the chips neither hide nor show by it |
| 9 | The other blocks of the page, with an area of the list's own: scroll, go to a record, the bar on top | As in cases 1, 2 and 4, inside the frame of the list; the page stays |
| 10 | With a finger, slowly, bring the header of the next group of the upper level to the bar, and past it, down the list and back | The header is seen whole all the way: it pushes both stuck headers out, the lower one under the upper one, and then stands in the place of the first one |

## Where the cases came from

Cases 1 to 7 were passed on 2026-12-23 in the simulator of an iPhone 17 with iOS 26.5, when the list got its second mode, on an application made for the check, with 20,000 and 100,000 records. Case 8 was passed in Chrome, where the browser itself moves the page by the height of the block; the unit tests hold what Safari does. Of case 9, only going to a record was looked at that day. Not on a real phone, nor on Android.

- **Case 1:** the browser scrolls by itself, and the rows are drawn after it: how far it runs ahead of them is seen only on a device.
- **Case 2:** the stack of the groups was counted at a scroll only, and the chips hide after the scroll of a jump is over: the headers were missing until the next scroll.
- **Case 3** is two finds in Safari. Asked for a place past the end, it took the page there and bounced it back, and the list reported a scroll up. And with `overflow-x: clip` on the root of the list, the headers of the groups, laid out right, weren't drawn beyond a million pixels or so; at 20,000 records the middle was fine, and the end wasn't.
- **Case 4:** the library of the virtualization scrolls to the start of the list by itself when it is mounted, which on a page would move the page.
- **Case 6:** the border with the platform: [AppShell](app-shell.md), case 3.
- **Case 7:** the shell takes the page to the top at a change of the section, and the browser puts it back on the way back: [AppShell](app-shell.md), case 8.
- **Case 9:** both modes stand on one core.
- **Case 10:** the header went under the stuck header of the second level, then under the chips, and stuck only when it was gone whole: cut on 102 px of its way, 48 of them under the chips. After the fix, on 2026-12-24, it was measured px by px in Chrome and in the simulator of an iPhone 17 Pro with iOS 26.5, scrolled by a script, and is never cut; and on a page of 6.4 million pixels the stuck headers are drawn. `Table`, on the same core, was measured the same way.
