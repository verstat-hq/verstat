---
type: decision
description: The shell of an application, AppShell, draws no level with a single item, so that one workspace has neither a switcher nor a header; it switches workspaces on a phone only in its system menu, with the label of the section in the header, draws no search and no switcher of a context of its own, which an application puts into the slots of the shell, and draws the items of navigation it is given, which no role or permission adds or removes; on a phone the page scrolls, under a header and a navigation fixed to the window, which hides while the keyboard is open, and keeps clear of the safe areas; and a screen may scroll itself, in a column as high as the screen, and ask for a bottom without padding, in that mode or in the ordinary one. Read before changing the shell, its panels, its switchers, its slots or a search in it, or giving a screen a scroll of its own.
status: accepted
date: 2026-09-19
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0046-navigation.md, docs/decisions/0047-environment-and-device.md, docs/decisions/0048-input-and-gestures.md, docs/decisions/0053-floating-toolbar.md, docs/decisions/0054-table-and-virtual-list.md, docs/decisions/0056-framework-site.md, docs/kit/manual-tests/app-shell.md, packages/ui/docs/components/app-shell.md]
---

# 0052. The shell: no level with a single item, the switcher of workspaces only in the system menu, a search only from the application, and the page scrolls on a phone

## Context

The shell of the kit, `AppShell`, draws three levels of navigation — the workspace, the module and the tab ([0046](0046-navigation.md)) — by the layout mode of the device, which the kit computes, so an application declares no structure of its own for a phone and for a wide screen ([0047](0047-environment-and-device.md)). In the repository the framework came from, the level of the workspace was shown in three places: as a switcher in the header of a phone, a button with the name of the workspace and a dropdown; as a grid in the system menu; and as the header of an accordion in the side panel of a wide screen.

Four applications used that level in different ways. Two had one workspace, and both had it written in their code as final: they would have no workstations. The shell drew them a switcher with a single item, a control with nothing to switch. The other two had two workspaces each.

One of these two was rebuilding its navigation into two workstations. No package of the framework had a notion of a workstation, so a workstation was to lie on the level of the workspace, and the shell needed no new level. It needed something else: that the level not get in the way where it is degenerate, and that its switcher stand in one place, not two.

The search of the shell was dead. The magnifier in the header of a phone was always drawn, and without a handler it opened the same system menu, as a second button of the menu. The search line of the system menu was always drawn, took input and passed it nowhere. None of the four applications gave a handler: `AppShell` had no prop for one.

Later, the layout raised three more questions.

- **The document scrolled on a phone.** The header and the tabs of the module stuck to the top, by `sticky`; the bottom navigation was fixed to the window over the content, by `fixed`; and `main` kept away from it by a padding written by hand, `pb-28`. That gave two defects. Whatever sticks to the bottom of the screen ended up under the navigation, the floating toolbar among it, and the decision on the toolbar had rejected teaching it the height of the navigation ([0053](0053-floating-toolbar.md)). And with the keyboard of iOS open, the fixed navigation rose into the middle of the screen, over the content.
- **A table needs an area of its own that scrolls on both axes:** its header, its first column and the headers of its groups stick only inside it ([0054](0054-table-and-virtual-list.md)). Inside a `main` that scrolls, a wrapper that scrolls sideways takes the sticking over, and the sideways scrollbar ends up under the last of hundreds of rows. A decision on collections in the repository the framework came from required the shell, not a screen, to give such a mode.
- **The list of a collection on a phone had to reach the navigation** through the bottom padding of `main`, since its floating toolbar lies over the bottom of the list. Its frame measured the computed padding of its parent and undid it by a negative `margin-bottom`: a screen knew the inner layout of `AppShell` and corrected it from outside.

From 2026-10-07 the shell of a phone was a column as high as the screen, in which only `main` scrolled. On 2026-12-23, before the first release of the kit, the maintainer tried the site of the framework on their own phone, and found what that costs: "in Safari, when I begin to scroll, the bottom bar of the browser doesn't go away", "at some moment I want to scroll the page up, and a refresh of the page opens instead", and "we should look at how the big ones do it right; I like, for example, how the frame of an application is made in Vuetify". And of an application installed on the home screen: "we don't use the safe area: I try to open the menu by a swipe over the bottom navigation, and the application begins to minimize".

## Options

### The level of a workspace, its switcher, the search, a workstation

- **The level of a single workspace** could stay drawn, as a switcher of one item in three places, or go, with the modules in its place, as the bar of the tabs of a phone already went with a single tab.
- **The switcher of workspaces** could stay in the header of a phone and in the system menu, or stay only in the menu and leave the header to show where the user is.
- **The search** could stay drawn always, the magnifier opening the menu and the line searching nothing, or be drawn only when the application gives a handler.
- **A workstation** could get a level of its own in the shell, above the workspaces, or be a workspace, with no new level and no change of the scheme of addresses.

### What scrolls on a phone

- **The document, with the panels fixed to the window and a padding written by hand,** as it was until 2026-10-07. Whatever sticks to the bottom of the screen goes under the navigation, and the keyboard of iOS lifts the navigation into the middle of the screen.
- **The document, with the panels fixed to the window and their measured heights given to whoever needs them.** Both defects have a cure: the shell measures its panels, pads `main` by them and gives their heights in variables, which what sticks to the page takes for its offset; and while the keyboard is open the navigation hides, as the bar of tabs of Ionic does. Everything that a browser does only with the scroll of the document works. The cost is that what sticks to the page has to know of the variables, where in a column it stood right by itself.
- **A registry of panels, with the padding of `main` in variables,** as in Vuetify (`--v-layout-*`). Vuetify needs it because its panels are any components anywhere in the tree. Here the shell draws every panel itself, and measures them without a registry.
- **A column as high as the screen, in which only `main` scrolls.** Whatever sticks to the bottom of `main` stands above the navigation by itself. What works only when the document scrolls is lost: a tap on the status bar of iOS, the collapse of the bars of Safari, and, by the known behavior of Chrome, a pull to refresh on Android.

### How a screen gets a scroll of its own

- **A flag of the route,** by `handle` and `useMatches`. The applications declared their routes in JSX under a `BrowserRouter`: without a move to a data router of React Router, a route had no metadata that the shell could read.
- **The screen stretches itself inside a `main` that scrolls,** by `h-full`. Then the screen decides the mode, not the shell: any wrapper above it, or a change of the padding of `main`, breaks it silently.
- **A hook of the shell, `useScreenOwnsScroll()`.** The screen that needs the mode asks for it, and the shell gives it; no other screen changes.

### A bottom without padding

- **The screen measures the padding of `main` and undoes it,** by a negative margin, as the frame of a collection did. The screen knows the inner layout of the shell and corrects it from outside.
- **The padding of `main` in a variable of CSS, which the screen subtracts itself.** The measuring goes, but the screen still undoes a padding that isn't its own.
- **No bottom padding for any screen that scrolls itself.** Then the screen of a table on a wide screen would have to set a padding at its bottom itself.
- **The screen asks, and the shell removes the padding,** by `useScreenOwnsScroll({ bottom: "edge" })`.

## Decision

The maintainer decided the level of a workspace, its switcher, the search and the workstations on 2026-09-19, and the layout of a phone on 2026-10-07. The agent proposed a screen's own scroll, which the maintainer accepted on 2026-10-15, and recommended its bottom without padding, which the maintainer accepted on 2026-10-18. On 2026-11-25 the maintainer decided that navigation is not built dynamically, on 2026-12-22 that the search and the switchers of a context are the application's, in the slots of the shell, and on 2026-12-23 that the page scrolls on a phone.

### The level of a workspace

- **A degenerate level is not shown.** With one workspace, the system menu has no grid of workspaces and the side panel no header of an accordion: the modules rise into their place. The shell already did so with the tabs: the bar of the tabs of a phone is not drawn for a single tab.
- **The segment of the workspace in the address stays.** The control is hidden, not the coordinate: a path shouldn't have three segments at one time and four at another, or the building of links grows conditions. The address is the application's, since the kit doesn't know its router.

### The switchers

- **The switcher of workspaces is only in the system menu of a phone.** The header of a phone has none. A wide screen never had a switcher: the header of a workspace in the side panel folds its accordion and navigates nowhere, and a workspace is chosen together with one of its modules.
- **The header of a phone shows the label of the current section** in place of the switcher: the label of the active module. It is not a control, but the answer to "where am I": on a phone the place is otherwise shown only by the highlight in the bottom navigation, and the bar of the tabs is gone where a module has a single tab.
- **A switcher of a context is the application's** (the maintainer, 2026-12-22), such as that of the tenant of a product or of the version of a site: the shell draws none, and the application puts it into the slots of the shell it chooses — at the top of the side panel, into the content of the system menu, or into the right part of the header of a phone ([0046](0046-navigation.md)).

### The search

- **The shell draws no search** (the maintainer, 2026-12-22). An application that searches puts its control into a slot of the shell: its button into the right part of the header of a phone, its line into the content of the system menu or at the top of the side panel ([0046](0046-navigation.md)). A control that looks working and does nothing is worse than none, as it promises a function that isn't there, and a slot left empty draws nothing.

### Workstations, roles and permissions

The kit knows no roles and no permissions: it draws the workspaces, modules and tabs it is given through its props, and its items of navigation have no field of a permission ([0043](0043-package-boundaries.md)). In the repository the framework came from, the decision also settled how a product composes those items:

- **A workstation of a product is a workspace of the shell,** and "workstation" is the product's word. No package has a notion of it, and the shell has no level for it.
- **A workstation doesn't correspond to a role one to one.** A role gives a workstation, but one workstation may serve several roles, and the workstations of a member of a tenant are the union of the workstations of all their roles. A workstation is still no entity of its own, and a personal permission doesn't create one.
- **A permission creates no item of the menu.** A permission guards data, not navigation: a member may be allowed to read an entity because its names are needed on another screen — in a schedule, in a filter, in a card — and still have no section of it in any of their workstations.
- **Nor do permissions cut the menu.** When a workstation includes a section and a member has no permission for it, the section stays visible, its page refuses in words, and the data is closed by the permission on the backend. The workstation sets what the menu holds; permissions guard only the data.

### The layout

- **On a phone the page scrolls** (the maintainer, 2026-12-23), as any site does: the bars of Safari collapse, a tap on the status bar takes the page to the top, and a pull refreshes it at its very top only.
- **The header with the tabs, and the bottom navigation, are `fixed` to the window.** The shell measures them, and `main` keeps the content clear of them by those heights. `fixed` rather than `sticky`, so that they stay in the window whatever happens to the page under them, such as a library that fixes the `body` while its dialog is open. The kit's own sheets don't: vaul fixes the `body` only for a sheet opened by its own trigger, and the kit opens its sheets by `open`.
- **What sticks to the page takes the heights of the panels from the shell,** in `--app-shell-top` and `--app-shell-bottom`, which are zero wherever nothing covers the page: on a wide screen, under the open keyboard, for a screen that scrolls itself and in a shell inside another one. `FloatingToolbar` does so ([0053](0053-floating-toolbar.md)). The browser gets the heights too, as the `scroll-padding` of the page, so that a field it brings into view isn't left under a panel, and `useDragOrder` reads them there. The code of the kit that counts places in the page itself gets the same heights as numbers, by a context, `usePageInsets`, which isn't exported.
- **While the on-screen keyboard is open, the navigation hides,** and what stood above it goes down to its place; the room for it in `main` stays, so that the content doesn't jump. The keyboard is open when a field has the focus and the visible area is lower than `clientHeight` of the document by more than 120 px. Not than `innerHeight`, which Safari on iOS may make lower with the keyboard; and not by the height alone: a phone turned while the keyboard closes leaves Safari with its height until the next one, and the navigation would be lost.
- **When the keyboard closes, the shell moves the page by a pixel and back.** Safari on iOS leaves what is `sticky` in the page drawn where it stood over the keyboard until the next scroll: a floating toolbar hung in the middle of the screen, and a summary stuck to the top was gone. What is `fixed` stands right. Besides this, the shell moves the page only at a change of the section or of the layout.
- **A change of the section opens it from the top; "back" of the browser returns to the place** where the section was left, as the browser puts the page back itself. So the shell goes to the top once, at the change, and not again later, when the browser has already put the page back: a second time, by a timer, took the page to the top on the way back too, in one order of the events and not in another. The first draw moves nothing, for the same reason: a page loaded again opens where it was.
- **On a wide screen `main` scrolls,** beside the side panel, as before. So it does in a shell inside another shell, such as its own stand: that one is a column in its frame, with nothing fixed to the window.
- **The safe areas of the screen are the shell's business:** the bottom navigation stays above the line of the system gesture, so that its swipe up opens the system menu ([0046](0046-navigation.md), [0048](0048-input-and-gestures.md)) instead of minimizing the application, and the panels and `main` keep clear of the camera at the side of a phone turned sideways. The browser gives those areas only to a page with `viewport-fit=cover` in its `<meta name="viewport">`, which is the product's: the installation of the kit asks for it.
- **A change of the layout keeps the screen** (the maintainer, 2026-12-23). The two layouts are one tree, in which the panels come and go around the same `main`, so what a person typed stays when they turn a tablet, with the state of the screen, its focus and its place: the shell carries the place from the page to `main` and back, since another element scrolls. The shell returned a tree of its own for each layout, and React made `main` anew with everything in it.
- **The panels don't react to the scroll:** the header and the navigation are always in their places, as the toolbar is.
- **The shell takes no floating toolbar:** `AppShell` has no prop for one, and the component that needs a toolbar draws it ([0053](0053-floating-toolbar.md)).

What was taken from Vuetify is its layout: a page that scrolls under fixed panels, whose sizes are given in variables. Its registry of panels wasn't: the shell knows its two.

### A screen that scrolls itself

- **`AppShell` gives the hook `useScreenOwnsScroll()`.** While the component that called it is mounted, neither the page nor `main` scrolls: `main` becomes a column with the same padding and gives the screen its height, and the screen stretches to it and scrolls its own areas.
- **On a phone the shell is then a column exactly as high as the screen,** `h-dvh`, with its panels in the flow, as it was for every screen before 2026-12-23. `dvh`, not `vh`: on iOS, `100vh` is higher than the visible area while the bars of Safari are expanded. The bars don't collapse there, and a tap on the status bar does nothing.
- **A pull at the top of an area of such a screen doesn't refresh the page:** `VirtualList` and `Table` keep it in themselves there, by `overscroll-behavior: contain`. An area of a product does the same for itself.
- **The other screens don't change:** without the call, the shell scrolls them.
- **The mode is set by the screen that needs it,** such as the frame of a collection, and every collection gets it with no change in the application. Outside the shell, the hook does nothing.
- **A bottom without padding is asked for by the screen and removed by the shell.** With `useScreenOwnsScroll({ bottom: "edge" })`, `AppShell` removes the bottom padding of `main` while such a screen is mounted. Without the request the padding stays: the screen of a table on a wide screen doesn't ask, and its frame doesn't reach the edge.
- **A screen that the shell scrolls asks for the same by a hook of its own, `useScreenReachesBottom()`** (2026-12-23), for a list that scrolls with the page under a floating toolbar ([0054](0054-table-and-virtual-list.md)). `main` then has no bottom padding, and is a column at least as high as the screen, for the screen to stretch in. A hook of its own, not an option of `useScreenOwnsScroll`, whose name says the opposite.

How the components behave, with their props: [AppShell](../../packages/ui/docs/components/app-shell.md), [MobileTopHeader](../../packages/ui/docs/components/mobile-top-header.md), [SystemMenuSheet](../../packages/ui/docs/components/system-menu-sheet.md) and [DesktopSidebar](../../packages/ui/docs/components/desktop-sidebar.md).

## Consequences

- An application with one workspace shows no switcher of one item: not in the system menu, not in the header and not in the side panel.
- The switcher of workspaces is in one place instead of two, and it is the place that the decision on navigation named the single system menu ([0046](0046-navigation.md)).
- The dead search went out of all four applications. Its code stayed in the shell, waiting for a product with something to search, until the search left the shell for its slots on 2026-12-22.
- The two workstations of a product came with no new level of the shell and no change of the scheme of addresses.
- On a phone, an application with several workspaces switches them only in the system menu, two taps more than from the header. One product had two then, the second of them the sandbox of the kit, and has had one since 2026-12-01, when the sandbox moved to the framework's site ([0056](0056-framework-site.md)); the site itself has several.
- The header of a phone is nearly empty: until an application puts something into its right part, it holds the button of the menu and the label of the section, and a spacer as wide as the button of the menu stands on the right, so that the label stays in the middle.
- The scroll of the page was checked on 2026-12-23 in the simulators of an iPhone 17 and of an iPad (A16) with iOS 26.5, by the checklist of the shell, [AppShell](../kit/manual-tests/app-shell.md), on the site and on an application made for the check:
  - in Safari the bars collapse; a tap on the status bar takes the page to the top, and where the bars are collapsed, the first tap expands them; a pull refreshes the page at its very top, not in the middle, and not at the top of a list that scrolls itself;
  - with the keyboard open the navigation is hidden, and the field is visible, that of a floating toolbar at the bottom of the page too. To show a field, Safari moves the page for that time, and the header goes up; when the keyboard closes, everything is back in its place;
  - a sheet with a field on a scrolled page stays above the keyboard, and the page under it keeps its place;
  - in an application on the home screen, the swipe up over the navigation opens the system menu;
  - a phone turned sideways shows ☰ and the content beside the camera, which covered them before;
  - an iPad turned with the keyboard open, in the middle of typing, keeps the text, the focus and the place, both ways.
- What sticks to the page of a phone has to take its offset from the shell: `sticky top-0` in a screen goes under the header, and `bottom-0` under the navigation. In a column both stood right by themselves.
- Code that scrolled `main` on a phone, or read its scroll, has nothing to do there: the page scrolls.
- Content wider than the screen of a phone moves the page sideways, where `main` hid it in a scroll of its own.
- A pull to refresh in Chrome on Android, and its bar, follow the scroll of the document, by the known behavior of Chrome, and so work with the page again. It was not checked: there was no Android device at hand.
- On a screen that scrolls itself, the reset of the scroll on a change of the section does nothing: there is nothing to scroll in `main`, and the screen keeps its own areas.
- While the page still moves by inertia, a swipe up over the bottom navigation scrolls the page further instead of opening the system menu; once the page has stopped, it opens the menu. Checked on iOS 26.5: during the inertia Safari gives the page no touch event at all, so no code of the navigation can help. When only `main` scrolled, the navigation lay outside of what scrolls, and this wasn't so. The maintainer accepted it as a price of the scroll of the page: not a serious defect, to live with while there is no simple cure that breaks nothing (2026-12-23).
- A list on the screen of a phone, a `VirtualList`, scrolls with the page (the maintainer, 2026-12-23): the bars of the browser go away where records are read too. The mode of a screen's own scroll stays for a table, and for whatever must scroll in an area of its own ([0054](0054-table-and-virtual-list.md)).
- The users of the mode are in the UI by model of the repository the framework came from: the screen of a collection on a wide screen, with its table, and on a phone, until it takes the list that scrolls with the page, with its virtual list under the floating toolbar, which asks for the bottom without padding.
- No test holds the hidden level of a single workspace, so a regression of it is caught only by eye. The tests of the shell hold what scrolls in each layout and what the panels cover, the place in the page, the keyboard, the mode of a screen's own scroll, the labels of the side panel, the counters of zero in the navigation, the slots in either layout, the error for a workspace of more than five modules, that a change of the layout keeps the screen, and that the frame draws no search and no switch of its own.
- The kit has no notion of a workstation: a workstation is a workspace of the top level, and "workstation" is the product's word.
- The labels of the search, `nav.quickSearch` and `systemMenu.searchPlaceholder`, left the kit's dictionary with the search on 2026-12-22, and so did the headings of the menu, `systemMenu.account` and `systemMenu.settings`: the menu holds the application's content under no heading of the kit.

## History

- 2026-09-19: made in the repository the framework came from, for a product that was rebuilding its navigation into two workstations. The level of a single workspace was hidden, the switcher of workspaces left the header of a phone for the system menu and the label of the section took its place, the search was drawn only with a handler, and a workstation became a workspace of the shell. The record also corrected the decision on roles there, by which a workstation corresponded to a role one to one, and held that a permission creates no item of the menu, while a section that a member had no permission for was to disappear from it. The components of the shell had no tests then.
- 2026-10-07: the shell of a phone became a column as high as the screen, with its panels in the flow and only `main` scrolling, and stopped taking a floating toolbar ([0053](0053-floating-toolbar.md)).
- 2026-10-15: a screen may scroll itself, by `useScreenOwnsScroll()`: first for the table of a collection on a wide screen, and the same day for its virtual list on a phone ([0054](0054-table-and-virtual-list.md)).
- 2026-10-18: the bottom without padding, which a screen asks the shell for, took the place of a frame that undid the padding of `main` by a negative margin.
- 2026-11-25: permissions don't cut the menu either. The record had said that a section disappears without a permission, and that what a workstation holds is crossed with the permissions; but no application built its menu by permissions, and the items of navigation had no field for one. The maintainer decided that navigation is not built dynamically, and the record was brought to the code.
- 2026-12-01: the product with two workspaces kept one, as the sandbox of the kit moved to the framework's site ([0056](0056-framework-site.md)).
- 2026-12-22: moved to the framework with the kit. The kit knows no tenants, roles or permissions, and gets the items of navigation through its props ([0043](0043-package-boundaries.md)), so what the record says of workstations and permissions is how a product composes those items, not what the kit knows. What the record said of the documents that were to follow it, and of a warning of the check of translations on the labels of the search, is left out.
- 2026-12-22: the search and the switchers of a context left the shell for the slots of the application ([0046](0046-navigation.md)). The shell draws no magnifier in the header of a phone and no search line in its system menu, and its props `onOpenSearch` and `onSearch` are gone, with the code that waited for a product to search.
- 2026-12-23: a change of the layout keeps the screen, with the findings fixed before the first release of the kit ([0035](0035-kit-before-its-first-release.md)).
- 2026-12-23: the maintainer, having tried the site on their phone, decided to make the scroll of a phone anew: the page scrolls, not `main`. Until then the shell of a phone was a column as high as the screen for every screen, since 2026-10-07, for two defects of a page that scrolled before it: a toolbar under the navigation, and the navigation lifted by the keyboard. The first is cured by the measured heights of the panels, the second by hiding the navigation while the keyboard is open; the column stays for a screen that scrolls itself. The same day the shell began to keep clear of the camera at the side of a phone, and the installation of the kit to ask for `viewport-fit=cover`.
- 2026-12-23: a list of a phone scrolls with the page too, and `useScreenReachesBottom()` gives such a screen the bottom without padding. The way back of the browser, checked between more sections then, turned out to depend on the order of the events, and doesn't any more.
