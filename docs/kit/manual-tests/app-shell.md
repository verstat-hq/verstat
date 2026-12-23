---
type: guide
description: The checklist of manual testing of AppShell on its stand — the page that scrolls on a phone under its fixed panels, with the bars of Safari, the pull to refresh and the way back; a floating toolbar above the bottom navigation; the keyboard of iOS; a sheet with a field on a scrolled page; a screen that scrolls itself; the safe areas in an application on the home screen and on a phone turned sideways; and the text typed on a screen when a tablet is turned. Read before changing AppShell or its panels, or when checking it by hand.
---

# AppShell — the checklist of manual testing

The component: [AppShell](../../../packages/ui/docs/components/app-shell.md).

**The front ends of products stand on it.** A change of the shell or of its panels needs a run of the whole checklist.

**The stand:** the framework's site, whose own frame is the shell, at the width of a phone (375 px), and the iOS simulator (Safari). The shell on the page `/kit/overlays/app-shell` stands inside the site's: it is a column in its window, and its own `main` scrolls. Cases 4, 5 and 9 need a screen of a product, or one made for the check, since the site has none such; their rows say what it needs.

| # | What we do | What should happen |
|---|---|---|
| 1 | The framework's site, `/kit/input/floating-toolbar`, the block «На всю сторінку» (the whole page) → «Показати тулбар сторінки» (show the toolbar of the page), scroll the page to its end | The page scrolls under the header and the navigation, which stay; the toolbar holds above the navigation, not under it, and the last row ends above both |
| 2 | Scroll the page down, switch the tab of the module | The new tab opens from the top |
| 3 | iOS Safari: put the cursor into a field on an ordinary screen (the framework's site, `/kit/input/input`), then close the keyboard. Again with the search field of the toolbar of case 1, at the top of the page, with the bars of Safari expanded, touching nothing after the keyboard has closed | With the keyboard open, the field is visible, and the navigation is hidden, not in the middle of the screen; the toolbar stands above the keyboard. After it closes, the header, the navigation and the toolbar are in their places |
| 4 | A screen of a module with tabs, with a grid whose height is fitted to the shell (`calc(100dvh - var(--app-shell-top) - var(--app-shell-bottom) - 2rem)`) and whose table has a header that sticks; scroll the page to the end | The whole grid is visible between the tabs and the navigation, and the header of the table sticks inside the grid |
| 5 | iOS Safari, a page scrolled down: a form in a bottom sheet, with fields down to the bottom of the sheet; put the cursor into the lowest field, then close the sheet | The sheet is above the keyboard; the field and the buttons are visible; the page under the sheet is where it was |
| 6 | An iPad, or a window of a desktop narrowed below 768 px and widened again: on a page with fields (the framework's site, `/kit/input/input`), scroll down, type into a field, turn the tablet and turn it back | The navigation changes from the bottom to the side; the text stays in the field with the cursor in it, and the page doesn't jump to the top |
| 7 | iOS Safari: scroll a long page down, pull it down from the middle, then tap the status bar, twice if the bars are collapsed | The bars of Safari collapse; the pull scrolls the page up and doesn't refresh it; the tap takes the page to the top |
| 8 | Scroll a page down, open another section from it, and press "back" of the browser. Again from a long page to a short one, and to a screen that scrolls itself | The other section opens from the top, and "back" returns to the place where the first one was left |
| 9 | iOS Safari, a screen that calls `useScreenOwnsScroll()` and shows a `VirtualList` or a `Table`: at the top of the list, pull it down | The table stays, and the page isn't refreshed; the header and the navigation don't move |
| 10 | An iPhone: add the site to the home screen, open it from there, and swipe up over the bottom navigation, with the page at rest: while it moves by inertia, the swipe scrolls it further, as Safari gives no touch then | The system menu opens, and the application isn't minimized; the labels of the navigation stand above the line of the system gesture |
| 11 | An iPhone turned sideways, with the camera on the left | ☰, the content and the first item of the navigation stand beside the camera, not under it |

## Where the cases came from

Cases 1 to 5 were first passed on 2026-10-07, when the shell of a phone began to scroll `main` (cases 3 and 5 on an iPhone 17, iOS 26.5). On 2026-12-23 the page began to scroll instead ([0052](../../decisions/0052-shell-and-switchers.md)), which added cases 7 to 11, and the list was gone through on an iPhone 17 and an iPad (A16) with iOS 26.5, in simulators: on the site, and on an application made for the check, with long pages, a sheet with a field at its bottom and a list that scrolls itself. Case 4 wasn't: it needs a screen of a product.

- **Case 1** is why the shell was rebuilt in October: while the document scrolled and the navigation was fixed to the window, a toolbar stuck to the bottom ended up under the navigation. It is so again, and the toolbar holds by the height that the shell measures. The border between the shell and the toolbar.
- **Case 2:** what scrolls has changed twice, and a reset aimed at the wrong element silently does nothing.
- **Case 3:** the border with the platform. With the navigation fixed to the window, the keyboard of iOS lifted it into the middle of the screen, over the content, so the shell hides it; Safari moves the page to show a field, and gives heights that can't be derived from the code. After the keyboard it left the toolbar in the middle of the screen until the next touch, and only when the keyboard had been opened with its bars expanded; a page that redraws itself all the time, such as one with a counter of sizes over it, doesn't show it.
- **Case 4:** the heights of a product's grids were fitted to the shell by a number (`calc(100dvh-13rem)`): if the height of the panels changes, such a grid falls apart. The variables hold it.
- **Case 5:** the sheet keeps itself above the keyboard by measuring it, and undoes the scroll of `window` that Safari adds; a change of what scrolls could break that.
- **Case 6:** the shell made `main` anew at every change of the layout, and a tablet turned in the middle of typing erased the text. The unit tests hold that `main` stays; the keyboard of a real tablet, which is open while it is turned, they don't see. The place is carried from the page to `main` and back, since another element scrolls.
- **Cases 7 and 10** are what the maintainer found on their own phone, and why the page scrolls now. Case 10 needs `viewport-fit=cover` in the page: without it the safe areas are zero.
- **Case 8:** the browser puts the page back itself, after the shell has opened the section from the top. The shell did so twice, the second time by a timer, and whether the timer came before the browser or after it depended on the sections: between two pages of the site the place was kept, and in an application with sections drawn at once it was lost. It does it once now.
- **Case 9:** the pull at the top of an area that scrolls goes on to the page, and refreshes it.
- **Case 11:** before 2026-12-23 the camera covered ☰ and the beginning of the lines.
