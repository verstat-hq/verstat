---
type: decision
description: The navigation of an application is a tree of workspaces, their modules and the tabs of a module, over the views of records — a collection, a preview, a passport and a card; on a phone, the five places of the bottom navigation go to the modules of the active workspace, a rule for a project that the shell recalls in development, and the switcher of workspaces goes into one system menu, a bottom sheet opened by ☰ in the header and by a swipe up on the bottom navigation; on a wide screen, a side panel holds the whole tree; the kit draws the frame of the navigation and the tree, and what else stands in it — the switchers of a context, the settings, the account — the application puts into slots named by their places; and the actions of a screen are in the toolbar of the component that needs them, not in the navigation. Read before changing the navigation of an application or its system menu, filling the slots of the shell, adding a workspace or a module, or giving a screen its actions.
status: accepted
date: 2026-07-21
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0047-environment-and-device.md, docs/decisions/0048-input-and-gestures.md, docs/decisions/0052-shell-and-switchers.md, docs/decisions/0053-floating-toolbar.md, docs/decisions/0054-table-and-virtual-list.md, packages/ui/docs/components/app-shell.md, packages/ui/docs/components/desktop-sidebar.md, packages/ui/docs/components/system-menu-sheet.md, docs/kit/manual-tests/app-shell.md]
---

# 0046. Navigation by workspaces, modules and tabs, with five modules at the bottom of a phone and one system menu

## Context

The products built on Verstat are web applications of many tenants: single-page applications, which install as a PWA, used on phones and on desktops and tablets alike. On a phone, a person works on their feet, with one hand and the thumb: they need a quick look, a quick search and a quick entry, and targets that a finger doesn't miss. On a desktop or a tablet, with a mouse, a keyboard or a touchpad, a person needs a wide context: a calendar of a week or a month, tables, reports, settings.

The decision was made for one product, whose kinds of records had passed thirty. Its navigation had to stay simple on a phone at any number of them, use the room of a desktop, and keep one routing for both. It needed one structure for every screen, with words for its levels; one place for what concerns the whole application rather than one screen — the search, the switchers of workspaces and of tenants, the settings, the profile; and a place for the actions of a screen.

## Options

### A menu behind the button ☰ alone

- It holds any number of items, in a hierarchy of any depth.
- Its button sits in the top left corner, the hardest place for the thumb to reach.
- Out of sight, out of mind: what is behind it is used far less.
- Every move takes at least two taps.

### A bottom navigation of sections, with a central "+" and "More"

The first proposal: three sections, a central button that creates a record, and "More", which opened a bottom sheet with the other sections, the settings, the profile and the exit.

- The bottom navigation is in the zone of the thumb, and its sections are one tap away: the pattern of the tab bar of iOS and of the navigation bar of Material Design 3, familiar from native applications.
- Creating, the most frequent action, stands out and is one tap away.
- "+" and "More" take two of the five places from the sections.
- "+" is fixed: one action for every screen, while what a screen creates depends on the screen.
- The sections behind "More" are two taps away, as behind ☰.

### Domains, with a hub of each on a phone

The second proposal: every kind of record in one of five domains of the business. On a phone, "More" led to the hub of a domain, a screen with a short state of the domain, the tiles of its sections and the last records opened; the header got a search of commands, and the bottom navigation four sections that a person pins.

- A new kind of record doesn't break the phone: it takes its place in the hub of its domain.
- The groups of the side panel and the hubs of a phone are the same.
- A section of a domain is three taps from the bottom navigation: "More", the domain, its tile.
- The "+" and "More" of the first proposal stay at the bottom.

### Workspaces of five modules, one system menu, and the actions of a screen in its toolbar

The application is divided into workspaces, each with its modules and their tabs. All five places of the bottom navigation go to the modules of the active workspace; what concerns the whole application goes into one system menu; the actions of a screen go into a floating toolbar, not into the navigation.

- All five places go to the modules of the work at hand, and a phone shows only the tools of that work.
- One entry to the system: ☰ in the header and a swipe up on the bottom navigation open the same sheet.
- Nothing of the current work hides in the menu: it holds only what concerns the whole application.
- The actions are those of the screen, not one "+" for every screen.
- A strict vocabulary: a workspace, a module, a tab, and the views of records under them.
- A workspace has room for five modules on a phone, and no more.
- The bottom navigation takes height from the screen.

### Separate routes for a phone and a desktop

- Each kind of device gets screens of its own.
- The code of the screens is duplicated, and both copies have to be kept.

## Decision

Workspaces of five modules, one system menu, and the actions of a screen in the toolbar of a component, with one routing for a phone and a desktop: the bottom navigation holds only the work at hand, what concerns the whole application has one place, and an action belongs to the screen it acts on.

### Four levels

The screens of a workspace stand in four levels: the workspace, a module of it, a tab of the module, and the view of records that the tab shows. The navigation of the kit draws the first three from the items that the application gives it, `NavWorkspaceItem`, `NavModuleItem` and `NavTabItem` ([DesktopSidebar](../../packages/ui/docs/components/desktop-sidebar.md)): a module has an icon, and a module and a tab may have a counter, of which a `0` is not drawn. The fourth level is the screen in the working area, `main`.

- **The tree is the product's.** Which workspaces, modules and tabs an application has, and which of them a person sees, is decided above the kit: the kit draws the tree it is given, and its items carry no permission ([0043](0043-package-boundaries.md)). In the repository the framework came from, a product composes the tree for its workstations, and a workstation is a workspace of the shell ([0052](0052-shell-and-switchers.md)).
- **A level with one item is not drawn** ([0052](0052-shell-and-switchers.md)). With one workspace, the side panel draws no header of the workspace, and its modules take its place; the system menu draws no switcher of workspaces. On a phone, a module with one tab or none has no bar of tabs.
- **The address is the application's.** The kit knows no router: `AppShell` takes the active workspace, module and tab, and gives the person's choice out through `onSelectWorkspace` and `onSelectModule`; a module is chosen with its first tab. A change of any of the three scrolls `main` back to the top.
- **One routing for both layouts.** `AppShell` draws the navigation of a phone or of a wide screen by the layout mode of the device, `useLayoutMode()`, from the same items and the same active workspace, module and tab. The mode is `mobile` on a phone, on a tablet in portrait, and on a desktop in a window narrower than 768 px ([0047](0047-environment-and-device.md), [the environment](../../packages/ui/docs/environment.md)).
- **A screen outside the workspaces.** For a screen such as the profile or the settings of a tenant, the application gives an empty string as the active workspace: the side panel and the system menu stay, and a phone shows no bottom navigation and no tabs. `hideNavigation` hides the workspaces, the modules and the tabs, for a person with no tenant yet.

### The frame and the slots

The kit draws the frame of the navigation, and the application what stands in it (the maintainer, 2026-12-22). The frame is the logo of the brand at the top of the side panel, the tree of the items, the collapse of the side panel into a rail of icons, the header of a phone with ☰ and the label of the section, the bottom navigation with its handle and its swipe, the system menu and the ways it opens, the buttons of the workspaces in it, and the scroll of `main` alone. What else stands in the navigation — a switcher of a tenant, the tile of the user with its exit, the switches of the theme and of the language, a search, the version — the application puts into four slots of `AppShell`, named by their places, not by what they hold ([AppShell](../../packages/ui/docs/components/app-shell.md)):

| Slot | Where | What it gets |
|---|---|---|
| `sidebarTop` | The top of the side panel, under the logo | The state of the panel, `{ collapsed }` |
| `sidebarBottom` | The bottom of the side panel, above the button that collapses it | The state of the panel, `{ collapsed }` |
| `systemMenuContent` | The content of the system menu, above the buttons of the workspaces | The way to close the menu, `{ close }` |
| `mobileHeaderTrailing` | The right part of the header of a phone | — |

A slot takes a node, or a function of what it gets, for content that changes with it, such as a tile drawn as an icon on a collapsed panel; an empty slot takes no room. `ThemeToggle` and `LanguageToggle` stay in the kit as components of their own, for a product to put where it wants: not every product has a light and a dark theme, and one may have a single theme or many, so the frame draws no switch of themes. Where both stand in a row, the language is shown by its name, over the free width, and the theme by its icon after it; in the rail, both are icons (the maintainer, 2026-12-23). How a project typically fills the slots: [the kit](../../packages/ui/docs/ui.md).

### On a phone

The page scrolls, or a screen in it that scrolls itself. The header with the tabs, and the bottom navigation, are fixed to the window, and `AppShell` keeps the content of the working area, `main`, clear of them ([AppShell](../../packages/ui/docs/components/app-shell.md), [0052](0052-shell-and-switchers.md)). From the top:

| Row | Component | What it holds |
|---|---|---|
| The header | `MobileTopHeader` | The button ☰ of the system menu; the label of the active module, the answer to "where am I", not a switcher; and its right part, a slot of the application, `mobileHeaderTrailing` |
| The tabs | `MobileSubTabBar` | The tabs of the active module, segmented or underlined, which scroll sideways and bring the active one to the middle |
| The working area | `main` | The screen of the tab |
| The bottom navigation | `MobileBottomNav` | A handle, and the first five modules of the active workspace, with no central button of an action |

### The system menu

`SystemMenuSheet`, a bottom sheet, is the one menu of the system on a phone: what concerns the whole application is there, and neither the header nor the bottom navigation switches workspaces ([SystemMenuSheet](../../packages/ui/docs/components/system-menu-sheet.md)). ☰ in the header opens it; so does the bottom navigation, by a tap on its handle or by a swipe up of more than 40 px, which a short vibration confirms where the phone supports it ([0048](0048-input-and-gestures.md)). It holds, from the top:

1. what the application puts into it, `systemMenuContent`: such as the account, the switches of the theme and of the language, a search, and the switcher of tenants, which chooses a tenant and not a location of one;
2. the switcher of workspaces, at the very bottom, within reach of the thumb: the only place where a phone switches workspaces, drawn with two or more; a choice closes the menu.

The kit draws no item of the menu of its own besides the workspaces: the account, the settings of the interface and of a tenant, a search, the version, help and the exit are the application's. The words of the frame — the headings of the menu and of the panels, and the labels of their buttons for a screen reader — come from the kit's own dictionary ([0034](0034-strings-of-the-kit.md)).

### On a wide screen

`DesktopSidebar`, a side panel, stands next to `main`, which scrolls. It holds the logo of the brand, with the slot `sidebarTop` under it; every workspace as an accordion of its modules, with the tabs of the active module under that module; and at its bottom the slot `sidebarBottom`, above the button that collapses the panel. It collapses into a rail of icons, about 72 px wide instead of 256, keeps that state in `localStorage` unless the application controls it, and gives the state to both slots. The header of a workspace only folds and unfolds its modules: a module is chosen together with its workspace, so a wide screen needs no switcher of workspaces.

### The actions of a screen

The navigation holds no action: no central "+", and no "More". The actions of a screen are in a floating toolbar, which the component that needs it — a list, a card, a sheet, a form — plugs in at its own bottom, with what it gives the toolbar ([0053](0053-floating-toolbar.md)). The shell takes no toolbar: it gives the height of its bottom navigation in a variable, and a toolbar stuck to the bottom of the page stands above the navigation by it.

### The views of records

The words of the fourth level, one vocabulary for the code and for the design:

| Term | What it is for | On a wide screen | On a phone |
|---|---|---|---|
| A preview | A quick look at a record, without leaving the page | A panel on the right, `SideDrawer`, which leaves the list behind it visible | A bottom sheet, `BottomSheet` |
| A passport | The full page of a record, at its own address | A page, with tabs | A page, with tabs |
| A card | One record, as a block in a list or on a calendar | A block in a grid or on a calendar | A card or a row, with a target of at least 48 px for a finger |
| A collection | The records of one kind | A table, `Table` | A list of cards or rows, `VirtualList` |

`PreviewShell` gives a preview its frame, which it chooses by the layout mode, as the shell does ([0047](0047-environment-and-device.md)), and its link to the passport, `passportHref` ([PreviewShell](../../packages/ui/docs/components/preview-shell.md)). The kit gives the parts; a collection, which puts them together for the records of a model, belongs to the UI by model, still in the repository the framework came from ([0043](0043-package-boundaries.md), [0054](0054-table-and-virtual-list.md)).

## Consequences

- A phone gives all five places of its bottom navigation to the modules of the work at hand. A workspace holds at most five modules for a phone: the bottom navigation shows the first five, and nothing else on a phone offers the rest, while the side panel of a wide screen shows them all. Five modules are a rule of the kit for a project, among its rules ([the kit](../../packages/ui/docs/ui.md)), and in development the shell writes an error to the console for a workspace with more, in either layout, instead of dropping the sixth on a phone without a word (the maintainer, 2026-12-22). How a project keeps within five is its own decision.
- Five modules can be picked for one kind of work, not for an application of thirty kinds of records: such an application divides its work into workspaces, and a phone switches them only in the system menu.
- The header of a phone holds ☰, the label of the section, and what the application puts into its right part: what concerns the whole application goes into the system menu.
- The shell draws no search: an application that searches puts its control into a slot, and a slot left empty draws nothing, so the shell can't show a control that searches nothing ([0052](0052-shell-and-switchers.md)).
- A product draws what it puts into the slots, and so draws a control twice where it wants it in both layouts: once for the side panel, once for the system menu.
- The swipe up has a visible handle, a hint of the gesture, and a tap on the handle opens the menu too.
- On a phone the page scrolls, so the bars of Safari collapse, and a tap on the status bar of iOS brings a screen back to the top; a screen that scrolls itself has neither ([0052](0052-shell-and-switchers.md)).
- Open: whether the toolbar of a nested screen, such as the page of a record, takes the place of the bottom navigation ([0053](0053-floating-toolbar.md)).
- What a test in code can't hold — a toolbar above the bottom navigation, the reset of the scroll, the keyboard of iOS — the checklist of the shell holds, run on its stand ([the checklist of AppShell](../kit/manual-tests/app-shell.md)).

## History

- 2026-07-21: made in the repository the framework came from, for one product. It had four levels, with the views of records under the tabs, and five modules of the active workspace at the bottom of a phone. Its one system menu, opened by ☰ in the header and by a swipe up on the bottom navigation, held, from its top: a search of commands, which took the focus; the switchers of workspaces and of tenants; the settings and the details of the tenant, the profile and its security, the theme and one of two languages, help and the exit. The header of a phone held a switcher of workspaces as well. Every page, tab and view had a floating toolbar of its own, above the bottom navigation, with a set of four kinds of actions: creating, filters, the view and sorting, and the actions of the screen. A preview on a desktop was a panel on the right or a modal.
- 2026-08-08: a decision of the repository the framework came from on roles and workstations put a level above the workspace, the workstation, which set the whole tree of the navigation and lived in the address: five modules can't be picked for an application of thirty kinds of records, but can for the task of one workstation.
- 2026-08-11: a preview on a desktop became a panel on the right only, when the kit got its shell of a preview: a modal interrupts the work, while a preview leaves the list behind it visible.
- 2026-08-14: the switcher of tenants chooses a tenant, not a location of one: the record had named a location beside the tenant. The decision on several locations of a tenant left open whether a location needs a control of its own.
- 2026-08-22: marked there: the workspaces and the five modules that the record listed were an estimate of one product's composition, not a decision; the levels, the five places, the toolbar and the one system menu stood.
- 2026-09-17: the switch of the language lists the languages that the product declares, with the decision on languages ([0039](0039-languages.md)).
- 2026-09-19: a level with one item is not drawn; the switcher of workspaces left the header of a phone for the system menu alone, and the header got the label of the current section; the search, in the header and in the menu, is drawn only when the application gives a handler; and a workstation became a workspace of the shell, which got no level above the workspace ([0052](0052-shell-and-switchers.md)).
- 2026-10-07: the floating toolbar became a panel of the component that plugs it in, at the bottom of that component, with what the component gives it ([0053](0053-floating-toolbar.md)); the same day the shell of a phone became a column as high as the screen, in which only `main` scrolls, and stopped taking a toolbar ([0052](0052-shell-and-switchers.md)).
- 2026-12-22: moved to the framework with the kit, the day the boundaries of the packages were drawn: the kit draws the tree it is given, and knows no permission ([0043](0043-package-boundaries.md)). The record describes the system menu as the kit has drawn it since 2026-07-22: the account first, then the settings of the interface, the search, the tenants, and the workspaces at the bottom, within reach of the thumb, with no items for the settings of a tenant, help or the exit. It describes the side panel of a wide screen too, which it hadn't. The scheme of a phone is left out, as it showed the model replaced on 2026-10-07, and so are the examples of the first toolbar and the workspaces and the modules of one product.
- 2026-12-22: the maintainer decided that the kit draws the frame of the navigation and the application what stands in it, in four slots named by their places — the top and the bottom of the side panel, the content of the system menu, and the right part of the header of a phone — with the state of the side panel given to its slots. The switches of the theme and of the language, the search of the header and of the menu, the switcher of tenants, the tile of the user and the version left the frame, and the system menu kept of its own only the switcher of workspaces. Five modules became a rule of the kit for a project, with an error in development for more, and `PreviewShell` chooses its frame by the layout mode, where it went by a width of the window of its own ([0047](0047-environment-and-device.md)).
- 2026-12-23: the maintainer decided that the navigation shows the language by its name, as the prototype did, and only the theme by an icon alone. When the navigation was made anew, the site and the typical assembly of the kit had put both there as icons.
- 2026-12-23: the maintainer decided that the page scrolls on a phone, not `main`, under a header and a navigation fixed to the window; the navigation hides while the keyboard is open ([0052](0052-shell-and-switchers.md)).
