---
type: decision
description: The floating toolbar is plugged in by the component that needs it and sticks to the bottom of that component, not of the screen; it decides nothing and draws what its props give, each place a prop of its own, the primary action and the ⋯ menu among them, and owns only its search and that menu; nothing shrinks across its width, which is the caller's concern; its keyboard follows the Toolbar pattern of WAI-ARIA APG, and its look is the kit's. Read before changing FloatingToolbar, or giving a list, a card, a sheet or a form a panel of actions.
status: accepted
date: 2026-10-07
related: [docs/decisions/0045-design-system.md, docs/decisions/0046-navigation.md, docs/decisions/0052-shell-and-switchers.md, packages/ui/docs/components/floating-toolbar.md, docs/kit/manual-tests/floating-toolbar.md]
---

# 0053. The floating toolbar is a panel of the component that plugs it in, and decides nothing

## Context

The first `FloatingToolbar`, of July 2026, followed the decision on navigation ([0046](0046-navigation.md)): every page, tab or view had a toolbar of its own, floating above the bottom navigation. The component was fixed to the window (`fixed`) and centered on the window rather than on the area of the content, so on a desktop it shifted by half of the side menu; and it stood at an offset picked by hand, `bottom-20`, two pixels from the navigation. Its API was an array of actions with an `id` and a `variant`, and the slots `FloatingToolbar.Button` and `FloatingToolbar.SearchInput`. From 2026-09-25, no application mounted it.

The maintainer needed the toolbar again on 2026-10-06, first of all on a phone: for a list with a search and actions, for multi-selection, for the page of a record. The old component was not taken as a base, and the toolbar was designed anew.

A piece of research made for it in the repository the framework came from, on 2026-10-06, read design systems, published products, studies of usability, standards of accessibility and the APIs of libraries of components. It found that "floating toolbar" is a common name for ten different jobs: the actions of a page, collapsing to one button, navigation in a pill, the control of the view of a collection, a search that expands, actions on a selection, a contextual toolbar next to an object, the tools of a canvas, saving and cancelling, and moving between records. The sources agree on the life cycle — a panel of a selection lives while there is a selection, and the accent action is one — and disagree on the place, on icons or labels, on the behavior on scrolling and on the background. No study of the toolbars themselves was found. The most checkable requirements come from the standards: not to hide the focus (WCAG 2.4.11), to announce a status (WCAG 4.1.3), and one stop of Tab for the panel with the arrows inside it (the Toolbar pattern of WAI-ARIA APG).

## Options

The decision was made question by question: for each, what was considered, and why the rest was rejected.

### Where the toolbar lives

- **One for a screen, at the shell:** a prop of `AppShell`, or a portal into a place that the shell holds. Only the shell knows the geometry: the height of the navigation, the safe area, the width of the side menu. But a component deep in a route would have to lift its toolbar up to the shell, and the toolbar of a card, a sheet or a form doesn't fit the model of one toolbar for a screen.
- **The component that needs it plugs it in, and it stands at the bottom of that component.** It has no tie to the shell: it is plugged in where it is needed, and works the same in a list, a card, a sheet and a form. It needs a shell that keeps what sticks to the bottom of the page above its navigation: the kit's shell gives the height of the navigation in a variable, and the toolbar takes it for its offset ([0052](0052-shell-and-switchers.md)).

### Who decides what is on the panel

- **Modes inside the toolbar** — a collection, a search, a selection, a record, changes — kept in a stack, where the left button takes off the top mode. The first prototype was built so. The toolbar would learn about the selection, the forms and the navigation, and decide for the caller.
- **The toolbar draws what it is given and calls the callbacks.** Multi-selection, the page of a record and a plain list are different sets of props; replacing one set with another, or drawing a second toolbar, is the caller's business.

### The primary action

- **A flag in the array of actions.** It allows two primary actions, and the place of an action is set by a flag rather than by a prop.
- **A prop of its own, `primaryAction`.** One primary action, in a place of its own.

### What is visible, and what goes into ⋯

- **A number of visible actions.** It ties the visibility to the order: the actions are reordered, and another one silently moves into the menu.
- **A flag "hidden" on an action.** The same logic that was rejected for the primary action.
- **A prop of its own, `hiddenActions`.** Empty, there is no ⋯ button.

### The search

The search is the one mechanism that the toolbar keeps itself: the magnifier expands into a field across the whole panel. The text is not the toolbar's: it comes in `searchValue` and goes out through `onSearch`.

- **The arrow that collapses the field clears the text.** But the user may have collapsed the field to set up the filters.
- **The field stays open while the text isn't empty.** A dot on the magnifier does the same work, and takes no room.
- **A global search in the header of the application, in place of the toolbar's.** The search of the toolbar is local: what it works with is the caller's decision.
- **The arrow and Escape only collapse the field, the cross inside it clears it, and a text that isn't empty puts a dot on the magnifier.**

### The width

- **Moving actions into ⋯ by the width, automatically,** as React Spectrum and Fluent do. The toolbar would decide, unseen, what the user sees.
- **Shrinking the text of the state.** Tried on the implementation: the text is cut from its end, and "Selected: 2" becomes "Sel…" — exactly what it stands there for is lost.
- **Nothing shrinks, and the width is the caller's.** Its means are `hiddenActions` and `iconOnly`. A caller that still doesn't fit gets a middle of the panel that scrolls, with "back" and the primary action fixed at the edges.

### The behavior on scrolling

Material 3 Expressive lets a floating toolbar stay, slide away, or collapse to its primary action.

- **To slide away, or to collapse.** No research was found in favor of hiding the panel; Android itself turns the hiding off while TalkBack is on; and a panel that slid away has to be brought back reliably.
- **To stay in place,** in the first version, with the choice left for later, and with it the question of who watches the scrolling.

### The look

- **Round buttons and a panel shaped as a pill,** as in the prototype. `IconButton` forbids a round button next to a rectangular one: the row reads as buttons of two systems ([IconButton](../../packages/ui/docs/components/icon-button.md)).
- **A half-transparent background,** in the spirit of Liquid Glass. Contrast on a half-transparent background is an open dispute between NN/g and Apple; an opaque panel stays out of it.
- **The buttons of the kit and the tokens of the design system** ([0045](0045-design-system.md)).

## Decision

1. **The toolbar stands at the bottom of the component that plugged it in,** by sticking, `position: sticky`. It is put as the last child of its container. In a short container it stands at the container's end; in a long one it holds to the bottom edge of the area that scrolls, and at the end it stands after the last row without covering it (WCAG 2.4.11). On a phone the page scrolls, and the navigation of the shell covers the bottom of the window: there the toolbar holds to the top of the navigation, by `--app-shell-bottom`, the height that the shell gives and that is zero while the keyboard hides the navigation. Inside a container that scrolls itself, a card, a sheet or a dialog, the navigation covers nothing, and the toolbar holds to the edge of the container: it looks for such a container above it itself. Across the width it stands at the center of the container, not of the window. The gap to the edge is the inner padding of its outer layer, not `bottom`: with `bottom`, the browser lifts the panel at the end of a list too, over the last row, by exactly the gap. If the content is shorter than the container, only the caller can press the toolbar to the bottom, with a column and `mt-auto`: the outer margins are the caller's business, not the component's.
2. **The toolbar decides nothing.** It draws what it is given and calls the callbacks:

   ```ts
   interface FloatingToolbarProps {
     leadingAction?: ToolbarIconAction;    // on the left: "back" or a cross
     status?: string;                      // "3 selected", "5 of 18": plain text
     onSearch?: (value: string) => void;   // given, the panel has a magnifier
     searchValue?: string;                 // not empty, the magnifier has a dot
     searchPlaceholder?: string;           // what is searched here
     actions?: ToolbarIconAction[];        // visible, an icon each
     hiddenActions?: ToolbarAction[];      // in the ⋯ menu
     primaryAction?: ToolbarPrimaryAction; // one, on the right; iconOnly hides its label
     label?: string;                       // the label of the panel
   }
   ```

   An action has a label, always required, since the accessible name and the hint come from it; an icon; a callback; a number on its button, a badge; and `disabled`. The icon is required where the panel shows the icon alone — in `leadingAction`, in `actions`, and in a primary action with `iconOnly` — and the types show it. The label of the primary action is visible by default, and the caller hides it with `iconOnly: true`. By default, the label of the panel is the key `toolbar.label` of the kit's dictionary, "Actions" in English, and the placeholder of the search is the common one of that dictionary. The places come in a fixed order: "back", the text of the state, the magnifier, the actions, ⋯, the primary action. The other props of a `div`, and the `ref`, go to the outer layer, which holds the place; the panel itself, with `role="toolbar"`, is inside it. Given nothing, the toolbar isn't drawn.
3. **The toolbar owns only two things.** The search: the magnifier expands into the field, and every change of its string goes to `onSearch`, the clearing included; the arrow and Escape only collapse the field; the cross inside the field, `clearable` of `Input`, clears it with an empty string, and there is no cross of its own next to the field; the field is declared `text`, not `search`, so that the browser doesn't draw a second cross, and gets the keyboard of a search on a phone by `inputMode`; while the text isn't empty, the magnifier has a dot. And the ⋯ menu: a popover of Radix that opens upward and, inside a modal, goes by a portal into the modal's content (`usePortalContainer`), since a menu sent into `body` would stop scrolling inside a sheet.
4. **The width is the caller's concern.** Nothing shrinks, the text of the state included; a caller that doesn't fit gets a middle that scrolls, with the edges fixed. The budget of the width is in the document of the component, [FloatingToolbar](../../packages/ui/docs/components/floating-toolbar.md).
5. **Whether to show the toolbar is the caller's decision,** by the layout too. For example, on a phone the set of multi-selection takes the place of the usual toolbar; on a desktop the actions may stand in the header, and multi-selection be shown by a floating toolbar.
6. **The keyboard and the screen reader follow the standard:** one stop of Tab for the panel, then the arrows, Home and End, which skip what is disabled, unless it says why; coming back to the panel, one lands where the focus was; the text of the state is announced as a status; when the search collapses, the focus returns to the magnifier.
7. **The look is the kit's:** the buttons `IconButton` and `Button`; the panel `rounded-container`, an opaque `bg-raised` with the shadow of a menu, `shadow-menu`, as everything that floats over a page ([0072](0072-look-of-the-kit.md)).
8. **Outside the decision:** the behavior on scrolling, where the toolbar always stays in place, and unsaved changes, both left to a later iteration. The preview and its `PreviewActionBar` don't change: when a preview needs a toolbar, it will get one.

Not chosen: a toolbar at the shell; modes inside the toolbar; a flag of the primary action; a number of visible actions, or a flag of a hidden one; an arrow that clears the search, a field that stays open, and a global search in its place; moving actions into ⋯ automatically, and shrinking the text of the state; round buttons, and a half-transparent background.

## Consequences

- The toolbar reads one variable of the shell, and works without it: outside a shell the variable is zero. It was so tied on 2026-12-23, when the page began to scroll on a phone; before that, the column of the shell put it above the navigation with no tie at all.
- The toolbar is not tied to the shell in anything else: one component serves a list, multi-selection, the page of a record, a card and a sheet.
- Its logic is all in props, and is checked by unit tests, 22 on 2026-10-07 and 23 since 2026-10-12; what depends on the layout and on the neighbors is in its [checklist of manual testing](../kit/manual-tests/floating-toolbar.md).
- The requirements of WCAG and of the APG are met by the component itself, not by the discipline of its callers.
- The caller has to fit into the width. Measured on 2026-10-07: a container inside the `main` of a phone 360 px wide gives the panel 312 px, while the page of a record — "back", its position, two arrows, ⋯ and a primary action with a label — takes 330; at 390 px the panel gets 342, and the same set fits.
- Nothing hints that the middle scrolls: there is no scrollbar, and no fading at its edge.
- In a short container the toolbar stands right under the content, until the caller presses it down with `mt-auto`.
- This decision replaces what the decision on navigation said of the floating toolbar ([0046](0046-navigation.md)); its hierarchy of navigation and its system menu stand.
- The shell takes no floating toolbar: `AppShell` has no prop for one, and the component that needs a toolbar draws it ([AppShell](../../packages/ui/docs/components/app-shell.md)).
- Open, and not the toolbar's to decide: what "back" does on the page of a record — a step back in the history or a move to the list — is the screen's decision, made in agreement with the collection of the UI by model in the repository the framework came from, where "back" closes an overlay by its ordinary closing; and whether a toolbar takes the place of the bottom navigation on nested screens is not decided.

## History

- 2026-10-07: made in the repository the framework came from, with the toolbar built anew the same day; it replaced what the decision on navigation said of the floating toolbar ([0046](0046-navigation.md)). Its one drawback was the shell's to fix: the mobile shell scrolled the whole page, with its bottom navigation fixed to the window over the content, so the toolbar of a long list on a phone would stand under the navigation until the shell changed. The prop `floatingToolbar` of `AppShell` was to go with that change, and the navigation that rose above the keyboard of iOS was left to the shell as well.
- 2026-10-07: the same day the mobile shell began to scroll `main`, with its panels in the flow ([0052](0052-shell-and-switchers.md)): the toolbar holds above the bottom navigation, the navigation no longer rises above the keyboard of iOS, and the prop `floatingToolbar` of `AppShell` was removed.
- 2026-10-12: the toolbar got `searchPlaceholder`, since whoever plugs it in knows what is searched there; without it, the field keeps the common placeholder of the kit's dictionary.
- 2026-12-22: moved to the framework with the kit. The research it rested on stayed in the repository the framework came from.
- 2026-12-23: the page began to scroll on a phone, under a navigation fixed to the window ([0052](0052-shell-and-switchers.md)), so the toolbar takes the height of the navigation from the shell for its offset. In October this record turned down teaching it that height; the shell now measures it and gives it in a variable, which the toolbar needs only where it sticks to the page.
- 2026-12-25: the panel took the look of what floats, `bg-raised` with `shadow-menu`, with the new look of the kit ([0072](0072-look-of-the-kit.md)). Until then it was `bg-surface` with a border and `shadow-elevation-3`.
- 2026-12-26: `disabled` of an action takes a string, why it can't be done, as an item of `Menu` does: the document on choosing told a project to leave such an action out, since the panel had no place for a reason. A button with a reason is disabled by `aria-disabled` and stays in the moves of the arrows, where a wrapper around a native `disabled`, as `Button` has it ([0077](0077-small-choices-in-components.md)), would add a second stop of Tab. What spoke against `aria-disabled` there doesn't hold here: the panel itself gives such a button no callback, and its buttons send no form.
