---
type: decision
description: Each way of input — a mouse or a trackpad, a finger, the keyboard, the interfaces of a device — maps to a class of behavior, and the components of the kit take the difference of the platforms in, so that a screen of a product doesn't branch on the device; what the kit does now — a sheet or a modal by the layout mode, the ✕ by a fine pointer, the swipes of a sheet, of the bottom navigation and of the calendar, reordering by a handle, the keys of its controls, one short vibration — and what it doesn't have yet, such as a context menu by a right click or a long press. Read before giving a component of the kit a gesture, a hover, a key or a vibration, or before a screen handles the input of a platform itself.
status: accepted
date: 2026-07-21
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0046-navigation.md, docs/decisions/0047-environment-and-device.md, docs/decisions/0052-shell-and-switchers.md, docs/decisions/0053-floating-toolbar.md, docs/decisions/0060-answer-to-a-press.md, docs/kit/README.md, packages/ui/docs/ui.md, packages/ui/docs/environment.md, packages/ui/docs/components/bottom-sheet.md]
---

# 0048. Each way of input maps to a class of behavior, and the components of the kit take the difference of the platforms in

## Context

An application built on Verstat is used on different devices at once. The first product the decision was made for had two: a desktop or a tablet at a reception desk, where an administrator works fast with a mouse or a trackpad and a physical keyboard; and a phone in the hand of an employee at work, held in one hand and worked with the thumb, by touch gestures, with a vibration in response. Its interface was to feel like a native application on both, and that needed one agreement: which ways of input are supported, what each gesture and each key does, and where the difference between the platforms is handled.

Without such an agreement, the code of each feature checks the platform itself — `if (isMobile) onLongPress else onContextMenu` — and repeats the mechanics of its events in every screen: `preventDefault`, the timer of a long press, a vibration, a modal on one device and a sheet on the other.

The kind of the device, its pointer, touch and the layout mode of the navigation come from the environment of the kit, its detectors and `EnvironmentProvider` ([0047](0047-environment-and-device.md)).

## Options

The record of the repository the framework came from listed no options: those of the first question follow from its context, and the second question was put on 2026-08-21.

### Where the difference of the platforms is handled

- **In each screen.** The code of a feature checks the platform and handles its events itself. Nothing has to be built in the kit first; but the same checks and the same mechanics are written again in every screen of every product, and drift apart.
- **In the components of the kit.** A screen writes one piece of code for every device, and the component reads the device and attaches the events and the surface that fit it. The kit has to have the component first: a gesture it lacks is out of a screen's reach.

### Whether the contract of input belongs to the framework

It was put when the decisions of the repository the framework came from were sorted into those of the framework and those of its products, and a review found that the kit had no code of the context menu at all: neither its component nor a long press.

- **It belongs.** Another product takes the bottom navigation, the system menu, the floating toolbar and the gestures as they are, with its own items of navigation. The gestures without code are paid for by building them.
- **It doesn't.** The framework gives the design system and the UI by model, and each product designs the frame of its navigation and its gestures itself. The shell, which is in the kit already, would then count as the code of a product inside a package of the framework.

## Decision

The components of the kit take the difference of the platforms in, and the matrix below maps each way of input to a class of behavior. The contract of input belongs to the framework, as the whole interface and the design system do, and a product just changes the colors (the maintainer, 2026-08-21). The matrix names classes of behavior: its examples illustrate a class, and promise no feature of a product or of the kit.

Not chosen: each screen handling the input of its platform; and a framework of the design system and the UI by model alone, with each product designing its navigation and its gestures.

### The difference of the platforms is inside the kit

A screen of a product doesn't check the platform to decide what a gesture does: it writes one piece of code for every device, and the component of the kit attaches the events that fit the device. The environment lets a screen choose its layout by the layout mode ([0047](0047-environment-and-device.md)); the mechanics of input — which gesture opens what, `preventDefault`, a timer, a vibration, a modal or a sheet — stay in the components.

The model is a context menu around a card or a row of a list. On a desktop, it listens to `contextmenu`, a right click, cancels the browser's own menu by `preventDefault()`, and draws a floating list of the actions. On a phone, it waits for a long press of 400 ms, answers with a short vibration, and opens the actions in a bottom sheet. The screen gives the actions and the element, the same on both. The kit has no context menu yet: neither its component nor a long press.

What the kit takes in already:

- **A sheet or a surface of a desktop, by the layout mode.** In the layout of a phone, by `useLayoutMode()`, `DialogShell` and `FormShell` open a `BottomSheet` instead of a `Modal`; `PreviewShell`, instead of a panel on the right, `SideDrawer`; the pickers through `PickerWrapper`, `Select`, `ColorPicker` and the choice of a country in `PhoneInput`, instead of a popover. `ConfirmProvider` does the same with `surface: "auto"`, and `DateTimeRangePicker` shows one month instead of two ([DialogShell](../../packages/ui/docs/components/dialog-shell.md), [0047](0047-environment-and-device.md)).
- **The ✕ by the pointer.** `BottomSheet` and `Modal` by default, and `SideDrawer` always, show their ✕ only with a mouse or a trackpad, by `useHasPointerFine()`: on a touch screen a sheet closes by its swipe.
- **The navigation by the layout mode.** `AppShell` draws a side panel, or the header, the bottom navigation and the system menu of a phone, by `useLayoutMode()` ([0046](0046-navigation.md)).

`useHasPointerFine()` reads the media query of the window itself and needs no `EnvironmentProvider`; the navigation and the components that take another form on a phone take the layout mode from it, and need it above them ([0047](0047-environment-and-device.md)). The environment also tells touch, the pointer and hover apart, in its `capabilities`, and no component of the kit reads them ([the environment](../../packages/ui/docs/environment.md)).

### A pointer: a mouse, a trackpad, a stylus

With a fine pointer, or in the layout mode `desktop`.

| Action | Trigger | Class of behavior | In the kit |
|---|---|---|---|
| A primary click | The left button | Follow a link, open a preview, choose an object | The controls of the kit |
| A context click | The right button | A context menu of the object's actions | Not yet |
| A double click | Two presses of the left button | Edit a cell of a table in place, or open the record's own page, its passport | Not in `Table`; in `TimeSeriesChart` it brings back the whole series |
| Drag and drop | Holding the left button and moving | Reorder a list; move an object to another place, such as a card to another column | `useDragOrder` reorders by a handle |
| Hover | The pointer over an element | Tooltips, the highlighting of what is related; off on touch screens | `Tooltip`, the styles of hover |
| Panning | Shift and the wheel, or a swipe on a trackpad | Scroll a wide area sideways, such as a timeline | `ChipRow` |

- A click on a row of `Table` reports the row, `onRowClick`, and doesn't fire after text was selected with the mouse ([Table](../../packages/ui/docs/components/table.md)). On a wide window `PreviewShell` opens a preview as a panel on the right.
- `useDragOrder` changes the order of rows by dragging a handle; there are no buttons of arrows. It is built on Pointer Events, without a library, and works the same with a mouse and a finger: the order changes live, the caller learns it once, when the row is dropped, and near the edge of a scrolled list the list scrolls itself ([the kit](../../packages/ui/docs/ui.md)). Nothing in the kit moves an object between containers yet.
- The variant `hover:` of Tailwind 4 applies only where the main pointer can hover, `(hover: hover)`, so the styles of hover of the kit don't apply on a touch screen. `Tooltip` opens on hover and on the focus from the keyboard, not on a touch; around a disabled element, by `disabledTrigger`, a press opens it too, as a phone has no hover ([Tooltip](../../packages/ui/docs/components/tooltip.md)). The full text of a clipped cell of `Table` shows after 400 ms of hovering, for the mouse only.
- The mouse selects data, not controls. The words of a button, an option, a tab, a label of a field or the head of a column name the interface, and nobody copies them: two quick clicks only mark them by accident. The text of a clickable row and of a clickable card is data, and selecting it with the mouse is not a press on them. A finger that is held selects nothing in anything that is pressed: a long press on a row or a card is kept for its menu, below ([the text of what is pressed](../../packages/ui/docs/press.md#the-text-of-what-is-pressed)).
- The cursor of the mouse always says what will happen: a press, a move, a change of size, taking something to drag it and letting it go. Whatever can be interacted with shows it by its cursor (the maintainer, 2026-12-25). Which cursor stands for what: [the prohibitions of the kit](../kit/making-a-component.md#the-prohibitions), 11.
- The kit leaves the sideways scroll to the browser, except in `ChipRow`: there the vertical wheel scrolls the row of chips sideways, as a mouse without a horizontal wheel couldn't reach the hidden chips otherwise ([Chip](../../packages/ui/docs/components/chip.md)).

### Touch: a finger on a phone or a tablet

| Action | Gesture | Class of behavior | In the kit |
|---|---|---|---|
| A tap | A short touch | Press a button, choose an item, open a preview in a bottom sheet | The controls of the kit, each of which answers the touch at once ([0060](0060-answer-to-a-press.md)) |
| A long press | Pressing and holding for 400 ms | A context menu, the choice of several items, a vibration | Not yet |
| A swipe to the left | Along a row or a card | Show its destructive actions, such as deleting it | Not yet |
| A swipe to the right | Along a row or a card | Show its quick positive actions, such as confirming it | Not yet |
| A swipe down | On a bottom sheet | Close the sheet | `BottomSheet` |
| A swipe up | On the bottom navigation | Open the system menu | `MobileBottomNav` |
| A swipe across | On a calendar | Turn the month | `CalendarGrid` |
| Dragging a handle | Holding a handle and moving | Reorder a list | `useDragOrder` |
| A pinch | Two fingers | Change the scale of a grid, such as the step of a grid of time | Not yet |
| Pulling to refresh | Pulling a list down from its top | Refresh the data | Not yet |

- In the layout of a phone, `PreviewShell` opens a preview in a `BottomSheet`.
- The kit has no mode of choosing several items: `FloatingToolbar` draws the actions of a selection that its caller keeps ([0053](0053-floating-toolbar.md)).
- `BottomSheet` closes by a swipe down, on vaul, by the velocity of the gesture. While its content is scrolled, the content scrolls, and the gesture acts at the top of it; `persistent` blocks it, as every other way of closing ([BottomSheet](../../packages/ui/docs/components/bottom-sheet.md)).
- `MobileBottomNav` opens the system menu by a swipe up of more than 40 px, or by a tap on its handle, and confirms the swipe with a short vibration. The menu holds a search only when the product puts its own into the menu ([MobileBottomNav](../../packages/ui/docs/components/mobile-bottom-nav.md), [0052](0052-shell-and-switchers.md)).
- `CalendarGrid` turns the month by a swipe across of more than 40 px, wider than it is tall: to the left the next month, to the right the previous. The swipe sets no state when the finger touches the screen, so that it doesn't break the taps on the days ([CalendarGrid](../../packages/ui/docs/components/calendar-grid.md)).
- The handle of `useDragOrder` has `touch-action: none`, so that a phone starts the drag instead of a scroll.
- A button of its own, such as `IconButton` or the cross of a `Chip`, has an area of a press of at least 44 × 44 px, whatever its visible size: a pseudo-element outside the flow adds the area. A button inside a control, such as the one that clears a field, is smaller by construction ([IconButton](../../packages/ui/docs/components/icon-button.md)).
- Refreshing the data is the product's: the kit loads none ([0043](0043-package-boundaries.md)). What the scroll of the shell means for the browser's own pull to refresh: [0052](0052-shell-and-switchers.md).

### The keyboard

For fast work at a desktop, without the hands leaving the keyboard.

| Keys | Purpose | In the kit |
|---|---|---|
| `Cmd + K` or `Ctrl + K` | Open the global search and the panel of commands | Not yet |
| A letter, such as `N` | Create a new record at once | Not yet |
| `Esc` | Close the open preview, modal or sheet | The overlays of the kit |
| `Tab` and `Shift + Tab` | Go through the fields of a form | The order of the browser |
| The arrows | Move the selection through a table or a grid | `Table`, `Tabs`, `FloatingToolbar`, `Select`, `NumberInput`, `useDragOrder` |
| `Space` and `Enter` | Activate the focused button or item | The browser; `Card`, `Table`, `Select` |
| `Delete` or `Backspace` | Ask to delete the selected record | Not yet |

- `Esc` closes `Modal`, `BottomSheet`, `SideDrawer`, `Popover` and the panels of `Select` and of the pickers. An overlay with `persistent` doesn't close on it, and `FormShell` is `persistent` by default, so that a key doesn't lose what was entered: on a desktop its modal shakes. A form of `@verstat/forms` asks by itself, so it isn't `persistent`, and `Esc` leaves it ([0081](0081-forms-from-a-model.md)). On a desktop, a panel open in a window, such as a list or a calendar, closes alone, without the window ([FormShell](../../packages/ui/docs/components/form-shell.md)).
- A button inside a control, such as the one that clears a field, is out of the order of `Tab`, and a `Table`, `Tabs` and a `FloatingToolbar` are one stop each.
- `Table` goes by rows, not by cells: the up and down arrows, `Home`, `End`, `PageUp` and `PageDown`; `Enter` does what a click does; the right and left arrows expand and collapse a group. `VirtualList` has no keyboard by rows yet ([VirtualList](../../packages/ui/docs/components/virtual-list.md)).
- `Tabs` switch by the arrows, `Home` and `End`, and the focus moves between the buttons of `FloatingToolbar` the same way ([FloatingToolbar](../../packages/ui/docs/components/floating-toolbar.md)). `Select` opens by `Enter`, `Space` or an arrow, goes through its list by the arrows and chooses by `Enter` or `Space` ([Select](../../packages/ui/docs/components/select.md)). `NumberInput` steps its value by the up and down arrows, and the same arrows on a handle of `useDragOrder` move its row.
- An interactive `Card` is pressed by `Enter` and `Space` through a button of its own that lies over it, and the buttons on it stay in the order of `Tab` after it ([Card](../../packages/ui/docs/components/card.md)).

### The interfaces of a device

To bring a web application close to the native applications of iOS and Android.

| Interface | Class of behavior | In the kit |
|---|---|---|
| The vibration, `navigator.vibrate` | A short answer to a successful swipe, a long press or a quick operation | After the swipe up of `MobileBottomNav` |
| The camera | Read a QR code or a barcode, from a button in a search line | Not yet |
| The voice, the Web Speech API | Dictate a text into a field of notes or of a search | Not yet |

The one vibration of the kit lasts 15 ms, `navigator.vibrate(15)`; it is asked only where the browser has it, and a refusal of the browser is ignored.

So the components of the kit hold the mechanics that depend on the platform — the events of a mouse and of a touch, the vibration, `preventDefault`, a sheet or a modal — and a product builds its screens of components that don't depend on it.

### What the kit doesn't have yet

The rows marked "Not yet" have no code in the kit. The context menu, by a right click and by a long press, was named a debt of the kit on 2026-08-21, when the contract of input was kept with the framework. The camera and the voice are named as possibilities, not as features.

## Consequences

- A screen of a product writes one piece of code for every device: the sheet or the modal, the ✕, the swipes and the vibration come with the components of the kit.
- A new gesture, hover, key or vibration goes into a component of the kit, by its class of behavior in the matrix, not into a screen. A gesture that a test in code can't hold is checked by hand, by a case of the component's checklist on its stand ([the kit, for its developers](../kit/README.md)), as the swipes of `CalendarGrid` are ([its checklist](../kit/manual-tests/calendar-grid.md)).
- Until the kit has the rows marked "Not yet", a screen can't take them from it.
- The overlays and the navigation decide by different signals: the width of the window, and the layout mode, which also weighs the kind of the device and its orientation ([0047](0047-environment-and-device.md)).
- A gesture inside a bottom sheet competes with the swipe that closes it. vaul leaves alone an element marked `data-vaul-no-drag`, and the kit's calendar and the panel of a picker in a sheet carry the mark, so that a swipe across them doesn't move the sheet. `useDragOrder` marks its handle itself, so that in a sheet the handle drags the row and not the sheet.

## History

- 2026-07-21: made in the repository the framework came from, for its first product: the matrix of the ways of input and the principle that the components of the kit take the difference of the platforms in, with the context menu as its model, which was to choose by the layout mode. The examples of the matrix were the features of that product. A vibration was to last 20 ms, `navigator.vibrate(20)`, after a successful swipe, a long press or a quick operation.
- 2026-08-21: when the decisions of that repository were sorted into those of the framework and those of its products, a review found no code of the context menu in the kit. The maintainer kept the contract of input with the framework, together with the shell of an application, and the gestures without code became a debt of the kit.
- 2026-08-22: marked there: the behaviors in the matrix illustrate classes of behavior and don't make features of the product; the matrix and the principle hold in full.
- 2026-09-19: the shell draws a search only when the product gives one ([0052](0052-shell-and-switchers.md)): the swipe up opens the system menu, and the search line that the matrix promised with it comes only with the product's handler.
- 2026-10-15: the order of a list is changed only by dragging a handle, without buttons of arrows (the maintainer, in a decision of the repository the framework came from on collections), and `useDragOrder`, which a product had built for it, moved into the kit: the same for a mouse and a finger, with the arrows on the handle for the keyboard.
- 2026-12-22: moved to the framework with the kit. The record says what the kit does now, row by row, and which rows have no code in it; the examples of the product are retold as classes of behavior. Where the record and the code differed, it follows the code: the overlays choose by the width of the window and the ✕ by a fine pointer, not by the layout mode; the environment comes from the root of the kit, which has no entry `@verstat/ui/environment`; the one vibration of the kit lasts 15 ms; `Table` goes by rows, not by cells.
- 2026-12-22: the components that take another form on a phone choose it by the layout mode, as the navigation does, and not by a width of the window of their own, by `useIsMobile()`, which left the kit ([0047](0047-environment-and-device.md)); and the shell draws no search line in its menu, where a product puts its own ([0052](0052-shell-and-switchers.md)).
- 2026-12-22: the handle of `useDragOrder` carries `data-vaul-no-drag` itself, with the findings fixed before the first release of the kit ([0035](0035-kit-before-its-first-release.md)). Until then the caller had to mark it in a sheet.
- 2026-12-24: every control answers a press by one mechanism, and an interactive `Card` is no longer a button around its content ([0060](0060-answer-to-a-press.md)). Until then most controls showed nothing under a finger, and `Enter` on a button of such a card pressed the card instead.
- 2026-12-24: the text of what is pressed, and the captions of the kit, can't be selected, by the maintainer's word that the text of a button must not be, and other elements perhaps too. Until then each component decided for itself: the buttons, the value in `Select`, the labels of fields and the heads of the columns were selected, the tabs and the calendar weren't.
- 2026-12-25: the cursor says what will happen, by the maintainer's word on seeing an arrow over the items of the side panel. Until then no rule asked for it: each component set its cursor itself, and at 0.2.0 twelve didn't, the whole navigation among them.
