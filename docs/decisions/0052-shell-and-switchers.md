---
type: decision
description: The shell of an application, AppShell, draws no level with a single item, so that one workspace has neither a switcher nor a header; it switches workspaces on a phone only in its system menu, with the label of the section in the header, draws no search and no switcher of a context of its own, which an application puts into the slots of the shell, and draws the items of navigation it is given, which no role or permission adds or removes; on a phone it is a column as high as the screen in which only main scrolls, and a screen may scroll itself and ask for a bottom without padding. Read before changing the shell, its panels, its switchers, its slots or a search in it, or giving a screen a scroll of its own.
status: accepted
date: 2026-09-19
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0046-navigation.md, docs/decisions/0047-environment-and-device.md, docs/decisions/0048-input-and-gestures.md, docs/decisions/0053-floating-toolbar.md, docs/decisions/0054-table-and-virtual-list.md, docs/decisions/0056-framework-site.md, docs/kit/manual-tests/app-shell.md, packages/ui/docs/components/app-shell.md]
---

# 0052. The shell: no level with a single item, the switcher of workspaces only in the system menu, a search only from the application, and only the working area scrolls

## Context

The shell of the kit, `AppShell`, draws three levels of navigation — the workspace, the module and the tab ([0046](0046-navigation.md)) — by the layout mode of the device, which the kit computes, so an application declares no structure of its own for a phone and for a wide screen ([0047](0047-environment-and-device.md)). In the repository the framework came from, the level of the workspace was shown in three places: as a switcher in the header of a phone, a button with the name of the workspace and a dropdown; as a grid in the system menu; and as the header of an accordion in the side panel of a wide screen.

Four applications used that level in different ways. Two had one workspace, and both had it written in their code as final: they would have no workstations. The shell drew them a switcher with a single item, a control with nothing to switch. The other two had two workspaces each.

One of these two was rebuilding its navigation into two workstations. No package of the framework had a notion of a workstation, so a workstation was to lie on the level of the workspace, and the shell needed no new level. It needed something else: that the level not get in the way where it is degenerate, and that its switcher stand in one place, not two.

The search of the shell was dead. The magnifier in the header of a phone was always drawn, and without a handler it opened the same system menu, as a second button of the menu. The search line of the system menu was always drawn, took input and passed it nowhere. None of the four applications gave a handler: `AppShell` had no prop for one.

Later, the layout raised three more questions.

- **The document scrolled on a phone.** The header and the tabs of the module stuck to the top, by `sticky`; the bottom navigation was fixed to the window over the content, by `fixed`; and `main` kept away from it by a padding written by hand, `pb-28`. That gave two defects. Whatever sticks to the bottom of the screen ended up under the navigation, the floating toolbar among it, and the decision on the toolbar had rejected teaching it the height of the navigation ([0053](0053-floating-toolbar.md)). And with the keyboard of iOS open, the fixed navigation rose into the middle of the screen, over the content.
- **A table needs an area of its own that scrolls on both axes:** its header, its first column and the headers of its groups stick only inside it ([0054](0054-table-and-virtual-list.md)). Inside a `main` that scrolls, a wrapper that scrolls sideways takes the sticking over, and the sideways scrollbar ends up under the last of hundreds of rows. A decision on collections in the repository the framework came from required the shell, not a screen, to give such a mode.
- **The list of a collection on a phone had to reach the navigation** through the bottom padding of `main`, since its floating toolbar lies over the bottom of the list. Its frame measured the computed padding of its parent and undid it by a negative `margin-bottom`: a screen knew the inner layout of `AppShell` and corrected it from outside.

## Options

### The level of a workspace, its switcher, the search, a workstation

- **The level of a single workspace** could stay drawn, as a switcher of one item in three places, or go, with the modules in its place, as the bar of the tabs of a phone already went with a single tab.
- **The switcher of workspaces** could stay in the header of a phone and in the system menu, or stay only in the menu and leave the header to show where the user is.
- **The search** could stay drawn always, the magnifier opening the menu and the line searching nothing, or be drawn only when the application gives a handler.
- **A workstation** could get a level of its own in the shell, above the workspaces, or be a workspace, with no new level and no change of the scheme of addresses.

### What scrolls on a phone

- **The document, with the panels fixed to the window,** as it was. Whatever sticks to the bottom of the screen goes under the navigation, and the keyboard of iOS lifts the navigation into the middle of the screen.
- **A registry of panels, with the padding of `main` in variables,** as in Vuetify (`--v-layout-*`). Vuetify needs it because its panels are any components anywhere in the tree. Here the shell draws every panel itself, and the flow does the same work without a registry.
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

The maintainer decided the level of a workspace, its switcher, the search and the workstations on 2026-09-19, and the layout of a phone on 2026-10-07. The agent proposed a screen's own scroll, which the maintainer accepted on 2026-10-15, and recommended its bottom without padding, which the maintainer accepted on 2026-10-18. On 2026-11-25 the maintainer decided that navigation is not built dynamically, and on 2026-12-22 that the search and the switchers of a context are the application's, in the slots of the shell.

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

- **On a phone the shell is a column exactly as high as the screen,** `h-dvh`: the header, the tabs of the module, `main` and the bottom navigation. `dvh`, not `vh`: on iOS, `100vh` is higher than the visible area while the bars of Safari are expanded.
- **The panels stand in the flow,** with no `sticky` and no `fixed`. The bottom navigation keeps the safe area of the screen, and its swipe up that opens the system menu ([0046](0046-navigation.md), [0048](0048-input-and-gestures.md)).
- **Only `main` scrolls,** as on a wide screen, whose layout was already so and didn't change. Whatever sticks to the bottom of `main` stands above the navigation by itself; no padding for the panels is written by hand.
- **A change of the section scrolls back only `main`.**
- **A change of the layout keeps the screen** (the maintainer, 2026-12-23). The two layouts are one tree, in which the panels come and go around the same `main`, so what a person typed stays when they turn a tablet, with the state of the screen, its focus and its scroll. The shell returned a tree of its own for each layout, and React made `main` anew with everything in it.
- **The panels don't react to the scroll:** the header and the navigation are always in their places, as the toolbar is.
- **The shell takes no floating toolbar:** `AppShell` has no prop for one, and the component that needs a toolbar draws it ([0053](0053-floating-toolbar.md)).

What was taken from Vuetify is the idea of its mode `v-main scrollable`, not its mechanism.

### A screen that scrolls itself

- **`AppShell` gives the hook `useScreenOwnsScroll()`.** While the component that called it is mounted, `main` doesn't scroll: it becomes a column with the same padding and gives the screen its height, and the screen stretches to it and scrolls its own areas.
- **The other screens don't change:** without the call, `main` scrolls, as before.
- **The mode is set by the screen that needs it,** such as the frame of a collection, and every collection gets it with no change in the application. Outside the shell, the hook does nothing.
- **A bottom without padding is asked for by the screen and removed by the shell.** With `useScreenOwnsScroll({ bottom: "edge" })`, `AppShell` removes the bottom padding of `main` while such a screen is mounted. Without the request the padding stays: the screen of a table on a wide screen doesn't ask, and its frame doesn't reach the edge.

How the components behave, with their props: [AppShell](../../packages/ui/docs/components/app-shell.md), [MobileTopHeader](../../packages/ui/docs/components/mobile-top-header.md), [SystemMenuSheet](../../packages/ui/docs/components/system-menu-sheet.md) and [DesktopSidebar](../../packages/ui/docs/components/desktop-sidebar.md).

## Consequences

- An application with one workspace shows no switcher of one item: not in the system menu, not in the header and not in the side panel.
- The switcher of workspaces is in one place instead of two, and it is the place that the decision on navigation named the single system menu ([0046](0046-navigation.md)).
- The dead search went out of all four applications. Its code stayed in the shell, waiting for a product with something to search, until the search left the shell for its slots on 2026-12-22.
- The two workstations of a product came with no new level of the shell and no change of the scheme of addresses.
- On a phone, an application with several workspaces switches them only in the system menu, two taps more than from the header. One product had two then, the second of them the sandbox of the kit, and has had one since 2026-12-01, when the sandbox moved to the framework's site ([0056](0056-framework-site.md)); the site itself has several.
- The header of a phone is nearly empty: until an application puts something into its right part, it holds the button of the menu and the label of the section, and a spacer as wide as the button of the menu stands on the right, so that the label stays in the middle.
- The layout of a phone was checked on 2026-10-07 in the simulator of an iPhone 17 with iOS 26.5, and in four front ends at a width of 375 px, by the checklist of the shell, [AppShell](../kit/manual-tests/app-shell.md):
  - the toolbar of a long list holds above the bottom navigation, and the limit that the decision on the toolbar had written down is lifted ([0053](0053-floating-toolbar.md));
  - with the keyboard of iOS open, the navigation goes behind the keyboard instead of rising into the middle of the screen. To show a field, Safari moves the page for that time, and the header goes up; when the keyboard closes, everything is back in its place;
  - a bottom sheet with a field stays above the keyboard: the fix that made it do so still holds;
  - a tap on the status bar of iOS no longer brings a screen of the shell to the top, since it scrolls only the document. A control page that scrolls the document showed it: there it works, in the shell it doesn't;
  - the bars of Safari don't collapse when a screen of the shell scrolls: only the scroll of the document collapses them. An installed PWA has no bars of Safari.
- A pull to refresh in Chrome on Android starts from the scroll of the document, by the known behavior of Chrome, and so stops working with a `main` that scrolls. It was not checked: there was no Android device at hand.
- On a screen that scrolls itself, the reset of the scroll on a change of the section does nothing: there is nothing to scroll in `main`, and the screen keeps its own areas.
- The users of the mode are in the UI by model of the repository the framework came from: the screen of a collection on a wide screen, with its table, and on a phone, with its virtual list under the floating toolbar, which asks for the bottom without padding.
- No test holds the hidden level of a single workspace, so a regression of it is caught only by eye. The tests of the shell hold the mode of a screen's own scroll, the labels of the side panel, the counters of zero in the navigation, the slots in either layout, the error for a workspace of more than five modules, that a change of the layout keeps the screen, and that the frame draws no search and no switch of its own.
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
