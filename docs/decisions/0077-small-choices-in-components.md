---
type: decision
description: Why the smaller components of the kit are as they are — a button of an icon apart from Button, a confirmation asked by a hook, a sheet moved by measuring over the keyboard, a phone number kept in E.164, a hint around a disabled button, a panel in the content of a window, and others whose choice is too small for a record of its own. Until 2026-12-26 these reasons stood in the documents that ship with the package. Read before changing how one of these components works, or before writing in a component's document why it is so.
status: accepted
date: 2026-12-26
related: [docs/packaging.md, docs/kit/making-a-component.md, docs/decisions/0045-design-system.md, docs/decisions/0048-input-and-gestures.md, docs/decisions/0053-floating-toolbar.md, docs/decisions/0054-table-and-virtual-list.md, docs/decisions/0074-toast-and-menu.md]
---

# 0077. The reasons of the smaller components stay in the repository

## Context

A project gets the documents of a component with the package: what it is for, how it is called, what it does and where its limits are. Fourteen of them had a section "Decisions the code doesn't show", and about twenty more told in passing how a component works inside, what it replaced, how it was checked and what comes later. [What goes into a package](../packaging.md#what-goes-into-a-package-and-what-stays-here) leaves all of that here, and the method's own rule on types keeps it out of a document of a component. Some of it was no longer true either: the budget of a toolbar's width was measured with buttons of 40 px, which are 44 now, or 36 under a mouse.

The maintainer asked on 2026-12-26 to check that the documentation of the packages keeps the boundary between what is internal and what a consumer reads.

## Options

- **Delete the reasons.** They are in the history of git, where nobody looks before changing a component, and the same way would be tried again.
- **A record for each component.** Most have one or two reasons of a sentence.
- **One record of the small ones,** and the reasons of the large components in the records they have.

## Decision

The third. The reasons of `Table` and `VirtualList` are in [0054](0054-table-and-virtual-list.md), of `FloatingToolbar` in [0053](0053-floating-toolbar.md), of the environment in [0047](0047-environment-and-device.md), of the icons in [0049](0049-icons.md), and the others are here. They were made in the repository the framework came from, unless a date says otherwise.

### Buttons and hints

- **`IconButton` is a component of its own, not a mode of `Button`.** Its label is required, and the types show it; in `Button` the caption is `children`, and to require it in one mode takes a discriminated union, which would split the signature of the most used button for one case. And `Button` is built around horizontal padding, `IconButton` around a square.
- **The accents of the two are one map, `ACCENT_VARIANTS`.** Copied classes drift apart, as six hand-made ✕ buttons did before `IconButton`. `standard` is a sixth, since the closest, `text`, is `primary`, and a ✕ is no action on a record.
- **`icon` of `IconButton` is a `LucideIcon`, not a node:** with a node every author would set the size of the icon by hand. There is no `asChild`: `Slot` gives the content to the child, and here the content belongs to the component, so the icon wouldn't be drawn.
- **The area of a press is a pseudo-element outside of the flow,** so that a button keeps its size in a row and is still pressed by a finger. The cross of a `Chip` does the same.
- **A button inside a control isn't an `IconButton`:** it is out of the order of Tab, smaller than 44 px by construction, and named by `title`, as the field has a name already.
- **A hint on a disabled button is held by a wrapper, not by `aria-disabled` in place of `disabled`:** a button that looks disabled and stays in the focus and in the form has to block the press and the sending of the form by Enter itself. Only the toolbar does it, for the sake of its arrows: [0053](0053-floating-toolbar.md).
- **Every `Tooltip` has a provider of its own,** so that an application needn't remember one. The shared delay between neighbors is lost, and the kit doesn't promise it. Its colors are the surface turned over: tokens of an inverse surface for one plate aren't worth it.

### Windows, sheets and panels

- **`Modal` and `BottomSheet` name their properties alike,** so that `DialogShell` switches between them without a conversion.
- **`BottomSheet` keeps over the keyboard by measuring, not by counting heights.** On iOS 26 Safari, opening the keyboard, also scrolls the page under the sheet, and the adjustment of vaul, `repositionInputs`, took the sheet past the top of the screen; it is off. By `visualViewport` the sheet is moved by as much as its bottom has drifted from the bottom of the visible area. Checked in the simulator of an iPhone 17 Pro with iOS 26.5: a field of numbers and one of text, the next field by the button of the keyboard, closing the keyboard, the page scrolled and not, after a nested sheet.
- **A sheet learns of its parent from a context,** and switches to `Drawer.NestedRoot` itself: a prop that is forgotten would unmount the parent form with what was entered. The context is about sheets alone, as `NestedRoot` without a parent `Drawer` crashes vaul; on a desktop Radix stacks the dialogs. Checked on three levels, in both layouts.
- **`onExited` comes by a timer, not by `animationend`:** Radix manages to unmount the portal before the event.
- **A panel goes into the content of the nearest window, not into `body`,** by `usePortalContainer`: the window blocks the scroll by the wheel outside of itself. `Popover` has the role `dialog` for the same reason: what opens inside it finds it as its container.
- **A panel is no higher than the room beside its button** (2026-12-28), by the measure of Radix, one for `Menu`, `Popover` and the pickers, `PANEL_FITS`. A class `max-h-*` of a caller took its place by the merging of classes, and the buttons of a filter went past the bottom of a low window; so the height is a prop, `maxHeight`, and both bounds hold.
- **A sheet that was swiped and left open goes back by itself** (2026-12-28). vaul leaves it where the finger did, as it takes the closing for done; a form that asks before it closes stood half out of the screen under its own question.
- **While a panel is open in a window, Esc and a press outside are for the panel alone** (2026-12-28), and the window sees to it itself: `useUnderPanel` and `panelInWindow`, `packages/ui/src/utils/panel-in-window.ts`. Radix gives Esc to the upper layer, but each copy of `@radix-ui/react-dismissable-layer` keeps a list of layers of its own, and pins its version exactly: a project with a lock file older than the kit had two copies, and Esc in a list closed the form too. Nobody saw it while every form was `persistent`: the form only shook. The window can't just pass the key on, as Radix closes nothing by a key that is cancelled, so a panel closes itself. A press outside Radix gives to every layer, with one copy as well, and a form closed under a person who meant the list. The lower bounds of Radix in the kit are raised to versions that share one copy; a bound alone isn't enough, as Radix comes out almost every week, each time with another version of the layer.
- **`Popover` keeps no state:** a panel with two views closes and switches by events from outside.
- **`PreviewShell` is the provider of its context itself,** without a second wrapper as a form has: the object of a form is made outside, and a preview has none. The threshold of the row of its actions is in the bar, as the author of a preview shouldn't have to know of it.
- **How many actions stand in the row of a preview is asked of the browser, not added up:** the row is laid out with all of them, and one fewer is drawn while `…` stands on the next line, before the paint. Until 2026-12-26 it was always three, and on a phone three long labels left `…` alone in a second line. It isn't counted anew at every render, as the spinner of `loading` makes a button wider, and an action mustn't go into the menu from under the finger; but it is when a font comes, as an address may open a preview before it.
- **`SideDrawer` has no `persistent`,** as there is nothing to lose in a preview.

### The confirmation

- **It is asked by a hook, not by a component.** It is needed in the middle of a handler, and a component in the markup would make every place keep its own state and its own window. So it was before: `PreviewShell` alone could ask, and lists deleted without asking.
- **The surface is chosen by the provider,** so that it changes in one place. A question at the pressed element needs an anchor, which a handler no longer has; it could come as an optional field of `ConfirmOptions`.
- **There is no queue of questions:** the interface is blocked under one, so a second comes from the code alone. The first is refused, as losing the new one is worse than cancelling the old one.

### Fields and choices

- **`PhoneInput` gives E.164, not the text on the screen.** The text has spaces, which the schema refuses, and a phone couldn't be saved while the mask was given out. The schema is one for the whole system, so the control brings the value to its form.
- **Its caret is carried by the number of digits, not by the index of a character,** as the format moves the separators. **The room for its selector is measured,** as calling codes differ in length. **It has no placeholder:** the former one showed a calling code with the number, which the field never does, and an example for any country would be a made-up number.
- **It puts in no area code.** For a country with one, such as Barbados, `libphonenumber-js` puts it before the digits typed: the first `2` became `2462`, and the rest went after it.
- **Its countries are a setting, not a prop:** the field stands deep in the forms of other packages, and a prop would go through each of them.
- **`formatPhone` is a function of the kit, not of `@verstat/values`** (2026-12-28). It needs the tables of countries of `libphonenumber-js`, about 80 KB of source, which the kit has for the field and a server would get with the values; and `zPhoneNumber` leaves the format out on purpose. If a server has to write a phone for a person, as in a letter, this is to be looked at again. It is no component: a link, a caption and a cell of a table each take a string. It formats E.164 alone: the country of a number without a calling code would be a guess.
- **The search of `Select` finds a number however it is grouped** (2026-12-28). A phone in the second line is read as `+380 67 123 4567` and typed as `0671234567`, so without this the format would have broken the search by a phone. Only a query of digits is compared so, or "flat 12" would find "Flat 1 2".
- **`NumberInput` rounds by `multipleOf` alone** (2026-12-28). It used to round by the digits of `step` too, so with the default step, 1, a typed 10.4 became 10 when the field lost focus, and nothing said so; a form built by a model, where a number has no step, lost what was typed. A step says how far a button goes, and not what may be typed. A flag that turns the rounding off would leave the loss as the default, for whoever hasn't read of it. The price is that a field of whole numbers says so, by `multipleOf={1}`. `Slider` and `RangeSlider` round their fields by the digits of the step, as before: their values are those of the step.
- **An empty field shows nothing that looks like an answer** (the maintainer, 2026-12-28): a number is empty, and had "0"; a time asks to choose, and had "00:00"; a select asks too, and was silent. A field with a value and one without looked alike.
- **The button beside a select is off with the select** (2026-12-28): it was the only thing on in a form whose record is read, so the focus went to it. Not by `loading`: what the button has made is read again at once, and the focus that has come back to it would be lost.
- **The search and the order of a long group are `CheckboxGroup`'s** (2026-12-28), and not a component of filters. It searches by itself, as `Select` does, and only asks for an order: whoever gives the items knows what they are sorted by.
- **`ValueList` is one list with two densities** (the maintainer, 2026-12-28), for a preview and for a card. The compact one has rows of a height known in px, whatever the font, since a list in memory counts a card before it is drawn. It came from `@verstat/forms`, and the card of `@verstat/collection` drew the same by itself.
- **`className` of a field goes to the `<input>`, and its width into `containerClassName`** (looked at again on 2026-12-28). A width in `className` leaves the arrow of a picker at the edge of the wrapper, away from the field. To move `className` to the wrapper would mend the width and break whoever styles the text of a field by it, and a property that splits the classes by their meaning can't be explained. So the documents say it.
- **One source of truth for an error and for a clearing:** no flag `error` beside `errorMessage`, no `onClear` beside `onChange`, no `e164` beside the value. Two would drift apart.
- **`Count` draws the number for every component of choice,** and one function reads the field with the number, so that they agree on whether an option has one. In `Select` the check mark has a column of its own at the edge: after a number of any width, the marks would zigzag.
- **The items of a choice are any objects, `T extends object`,** and not `Record<string, unknown>`: an interface has no index signature, so a record of an application, which is usually written as one, was refused.
- **A strip of segments doesn't give way before its neighbors in a row.** A large `flex-shrink` would keep a button beside it in one line, and it would also take the whole strip away beside a long text that is cut by `truncate`, as in the header of the demo. Which of the two is narrowed only the row knows, so its author says it, by `shrink-0`.
- **The palette of `ColorPicker` is a `listbox`, not a `radiogroup`:** the role `radio` would need a native radio button under each swatch.
- **A picker takes its branded type alone.** When `| string | Date` was taken out of the types, the compiler found an error inside the kit: `DateTimeRangePicker` gave a `Date` to its nested `DatePicker`.
- **The columns of `TimePicker` scroll themselves,** not by `scrollIntoView`, which drags every ancestor along; a second pass follows the animation of the panel.

- **`⋯` of a row is called by its row** (2026-12-28), "Actions: R-1024", by the `label` that `rowMenu` gives for the menu anyway. So the table asks for the menu of every row it draws, and not only of the one that is open; the alternative was one more prop with the same words.

### A chip

- **The label and the value of a `Chip` divide a room that is short** (2026-12-28), by two columns of a grid, `minmax(0, max-content)`. In a line of flex the label kept its width, and the whole shortage fell on the value: a filter "Archived: No" was shown as "Archived:", on a page of 1024 px. The other way round a long value would push the label out. The grid gives each a half, and what one leaves goes to the other, with no numbers to choose.

### The calendar and the shell

- **The caption of `CalendarGrid` opens the years too,** since a date of birth in 1990 took 36 presses of an arrow. **The edges are properties,** as a matcher of disabled days can't tell where the range ends.
- **"Today" obeys the edges and the disabled days,** which it did not at first: it chose a day past them, and where a choice is saved at once, it was saved.
- **The slots of `AppShell` are named by their places:** a name by a meaning, such as a switcher of tenants, would promise a content the kit doesn't know. Its panels are its own and not a registry, as in Vuetify, where any component of the tree may be a panel.
- **When the keyboard closes, the shell moves the page by a pixel and back:** Safari on iOS otherwise leaves what is `sticky` drawn where it stood over the keyboard, until the next scroll.
- **`FormSection` tells what was drawn by CSS, `:has` inside its grid,** as it can't know in advance what a field will draw.

## Consequences

- A document of a component says what follows for whoever uses it, and a reason only where it stops a wrong use: [making a component](../kit/making-a-component.md).
- Whoever changes one of these components has to look here, as its document no longer says why. The step on the document in making a component leads here.
- Nothing checks the boundary but reading. A path of this repository in a shipped document is found by a search, and there was none.
- The comments of the code still tell reasons, and those of an exported type reach a project in the `.d.ts`. They weren't read for this.

## History

- 2026-12-26: made of what stood in the documents of the package, when the maintainer asked to check the boundary.
- 2026-12-26: the items of a choice, and the strip in a row, added with the defects mended after the look had joined `main`.
- 2026-12-28: the height of a panel, the sheet that goes back, the empty fields, the button beside a select, the long group, `ValueList` and the name of `⋯`, from the review of the forms and the collections with the maintainer.
- 2026-12-28: `formatPhone`, the search of a number, the rounding of `NumberInput` and the width of a field, at the requests of a project on the kit, on the maintainer's word.
- 2026-12-28: a panel open in a window, after the kit was tried on projects with a lock file of an earlier version.
- 2026-12-28: the label and the value of a chip, after a value was lost on a page of a project.
