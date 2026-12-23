---
type: guide
description: The checklist of manual testing of AppShell on its stand — a floating toolbar above the bottom navigation, the reset of the scroll on a change of the tab, the keyboard of iOS, a table fitted to the height of the shell, a form in a bottom sheet above the keyboard, and the text typed on a screen when a tablet is turned. Read before changing AppShell or its panels, or when checking it by hand.
---

# AppShell — the checklist of manual testing

The component: [AppShell](../../../packages/ui/docs/components/app-shell.md).

**The front ends of products stand on it.** A change of the shell or of its panels needs a run of the whole checklist.

**The stand:** the framework's site at the width of a phone (375 px), and the iOS simulator (Safari). Cases 4 and 5 were checked on the screens of a product; their rows say what a screen needs for them.

| # | What we do | What should happen |
|---|---|---|
| 1 | The framework's site, `/kit/input/floating-toolbar`, the block «На всю сторінку» (the whole page) → «Показати тулбар сторінки» (show the toolbar of the page), scroll the page | The toolbar holds above the bottom navigation, not under it; the document doesn't scroll, `main` does |
| 2 | Scroll the page down, switch the tab of the module | The new tab opens from the top |
| 3 | iOS Safari: put the cursor into a field on an ordinary screen (the framework's site, `/kit/input/input`), then close the keyboard | With the keyboard open, the field is visible, and the navigation is behind the keyboard, not in the middle of the screen; after it closes, the header and the navigation are in their places |
| 4 | A screen of a module with tabs, with a grid whose height is fitted to the shell (`calc(100dvh-13rem)`) and whose table has a header that sticks; scroll `main` to the end | The whole grid is visible between the tabs and the navigation, and the header of the table sticks inside the grid |
| 5 | iOS Safari: a form in a bottom sheet, with fields down to the bottom of the sheet; put the cursor into the lowest field | The sheet is above the keyboard; the field and the buttons are visible |
| 6 | An iPad, or a window of a desktop narrowed below 768 px and widened again: on a page with fields (the framework's site, `/kit/input/input`), scroll down, type into a field, turn the tablet and turn it back | The navigation changes from the bottom to the side; the text stays in the field with the cursor in it, and the page doesn't jump to the top |

## Where the cases came from

Cases 1 to 5 were passed on 2026-10-07, when the mobile shell moved to scrolling `main` (cases 3 and 5 on an iPhone 17, iOS 26.5).

- **Case 1** is why the shell was rebuilt: while the document scrolled and the navigation was fixed to the window, a toolbar stuck to the bottom ended up under the navigation. The border between the shell and the toolbar.
- **Case 2:** before the change, the scroll was reset both through `window` and through `main`; now only through `main`, and if the element that scrolls changes again, the reset silently stops working.
- **Case 3:** the border with the platform. With the navigation fixed to the window, the keyboard of iOS lifted it into the middle of the screen, over the content; Safari moves the page to show a field, and that can't be derived from the code.
- **Case 4:** the heights of a product's grids were fitted to the shell (`calc(100dvh-13rem)`): if the height of the panels changes, such a grid falls apart.
- **Case 5:** the sheet keeps itself above the keyboard by measuring it, and undoes the scroll of `window` that Safari adds; a change of what scrolls could break that.
- **Case 6:** the shell made `main` anew at every change of the layout, and a tablet turned in the middle of typing erased the text. The unit tests hold that `main` stays; the keyboard of a real tablet, which is open while it is turned, they don't see.
