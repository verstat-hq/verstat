---
type: decision
description: The kit has a toast and a menu of its own. The toast tells what is done and offers to undo it, dark, at the bottom left, up to three at once, with a line that shows the time left where the application asks for it; what can be undone is done at once, and only what can't be is asked about. The menu is one list of items for a button, for a right click and for a row of a table, a panel on a desktop and a sheet on a phone. Read before changing Toast, Menu, ContextMenu or rowMenu of Table, or before asking a person to confirm what could be undone.
status: accepted
date: 2026-12-26
related: [docs/decisions/0072-look-of-the-kit.md, docs/decisions/0045-design-system.md, docs/decisions/0048-input-and-gestures.md, docs/kit/making-a-component.md, work/2026-12-24-refresh-of-the-kit/README.md]
---

# 0074. A toast that undoes, and one menu for a button, a right click and a row

## Context

The kit had no toast: a screen that saved something said it by an `Alert` in its content, or said nothing, and a list asked "Delete?" before every removal. It had three menus of its own, in `FloatingToolbar`, `PreviewActionBar` and `LanguageToggle`, none of them public and none with the arrows of the keyboard; a project had the empty panel of `Popover`, and wrote its rows by hand.

On 2026-12-25 the maintainer asked for the missing components, a toast and a menu first, as a sketch to approve. The sketch stood in a copy of the demo, with three choices to switch: the ground of the toast, its place, and several at once. On 2026-12-26 they approved it as it was proposed, and asked for one thing more: "what if we optionally show a line that shrinks, so that one sees that it will close in 3 or 4 seconds, after a certain time. Otherwise I like it as a whole, it can be implemented."

What others do was read first, Vuetify before the rest: `v-snackbar` with its queue, `v-menu` with `v-list`; then Material Design 3, Radix, React Aria, Base UI, Sonner, Primer, Carbon, Atlassian and the patterns of ARIA.

## Options

**The ground of a toast.** Dark in a light theme, as in Vuetify and Material; or white, as everything else that floats in the kit. A white one is lost on white panels: it is a small box that nobody asked for, and has to be seen at the edge of the sight.

**Its place on a desktop.** The center of the bottom, the default of Vuetify; the left; the right, the default of Sonner. In the kit the center holds `FloatingToolbar`, and the right holds the buttons of windows and of side panels.

**Several at once.** One at a time with a queue, as Material asks and Vuetify does by default; or together. In a list a person deletes three records in a row: with a queue the second "Undo" comes when its moment has passed.

**How long it stays.** Material keeps a toast with an action until it is acted on; Radix, Base UI and Vuetify take 5 seconds for any. Kept until acted on, toasts pile up over a list where every action gives one.

**The menu: parts in the markup, or a list of items.** Radix, React Aria and Base UI are written as parts, `Menu.Item`, `Menu.Separator`. A list of items is data: the same one serves the button, the right click and the sheet of a phone, and `ToolbarAction` and `PreviewAction` of the kit are already lists.

**A library under them.** `@radix-ui/react-dropdown-menu`, `react-context-menu` and `react-toast` give the keyboard and the live region. They are three more dependencies, their items don't live outside their own panel, so the sheet of a phone would need a second menu, and which library stays under the kit is a question still open in the task.

## Decision

### The toast

- **It tells what is done, and asks for nothing.** A question is `useConfirm`, an error of a form or a state of a screen is `Alert`.
- **What can be undone is done at once, with an undo in the toast.** Only what can't be undone is asked about before.
- **It is called from a handler,** `useToast()`, as a confirmation is, with one provider for the application. It holds one text, at most one action, and an icon only for a success, an error and work that goes on. The call returns a handle: the toast of a long work turns into its result.
- **The time:** 5 seconds, 10 with an action. An error and a work that goes on stay. A call may set its own. The time stands while the pointer is over a toast, the focus is in it, or the page is hidden.
- **The line of the time is there to be asked for,** `timer`, for the whole application or for one toast: a line at the bottom edge that shrinks to nothing as the time runs, and stands when it stands. It is off by default: something moving at the edge of the sight draws the eye from the work, which is why few kits have it on.
- **Dark in the light theme, and in the dark theme lighter than all that floats.** Its ground is a role of its own, `toast`, with the hue of the product; what stands on it takes its colors for that ground in both themes.
- **At the bottom left of the working area on a desktop, across the screen on a phone,** above what stands at the bottom: the toolbar, the navigation, the buttons of a window, the keyboard. The shell and the toolbar say where they are; the application sets nothing.
- **Up to three at once,** the newest at the bottom. A fourth sends the oldest away, but not an error while another can go. On a phone the newest covers the others, whose time stands until they are seen.
- **`F6` goes to the toast, `Esc` closes it,** and the focus returns to where it was. A finger sweeps it down or aside. A press on it isn't a press outside a window, and doesn't close one.

### The menu

- **One list of items, `items`,** drawn by `Menu` at a button, by `ContextMenu` at the pointer on a right click, and by `rowMenu` of `Table` in both ways for a row, whose button `⋯` the table draws itself.
- **On a phone it is a sheet** with the same rows, titled by whose menu it is ([0072](0072-look-of-the-kit.md), section 11). A right click has no pair there: a long press belongs to the selection of text and of rows.
- **An item:** an icon, a name, a second line, a short text at the right edge. A group: a title, and a choice of one or marks; marks leave the menu open.
- **What can't be done now keeps its place,** is reached by the arrows, and says why in its second line.
- **What destroys is red,** and stands last in a group of its own.
- **No menus inside menus.** A phone has no place for them, and a group with a title does their work.
- **The menu of the browser stays** on links, in fields, on selected text and with `Shift`.
- **The keyboard is that of the pattern of ARIA:** the arrows, `Home` and `End`, the first letters, `Esc` and `Tab` close it. The three menus the kit had are made of it, and get the keyboard and the sheet with it.

No library is added: the panel is `Popover` of Radix, as before, and the sheet is `BottomSheet`.

## Consequences

- An application puts one more provider at its root, `ToastProvider`, and `useToast` throws without it.
- `PreviewShell` asked before everything that destroys. An action that can be undone says `confirm: false`.
- The demo no longer asks "Delete?" about an order: it deletes, and gives it back. A product has to be able to undo to do the same, by a call that restores or by deleting only when the toast is gone.
- `⋯` of `FloatingToolbar` and `PreviewActionBar` opens a sheet on a phone, where it was a panel.
- An undo that a person has missed is gone with its toast. Where a record matters for longer, the product keeps an archive: a toast is no history.
- With a library chosen for the kit later, the list of items stays, and what draws it changes.

## History

- 2026-12-26: made, by the sketch the maintainer approved, with the line of the time they asked for.
