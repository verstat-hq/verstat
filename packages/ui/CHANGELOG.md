# @verstat/ui

## 0.5.1

### Patch Changes

- 95d1a06: The value of a `Chip` no longer goes away in a narrow row: the label and the value share the room.
- 0e6b64e: The answer to a press no longer fails a run of tests that ends right after it with "window is not defined".

## 0.5.0

### Minor Changes

- b29810e: The `⋯` of a row of `Table` is called by its row, "Actions: R-1024", and not "Actions" in every row.
- 6ded446: `NumberInput` rounds by `multipleOf` alone: without it, a typed number stays, and a field of whole numbers sets `multipleOf={1}`.
- b29810e: An empty `NumberInput`, `TimePicker` and `Select` no longer look filled in or silent: a number shows nothing, a time says "Choose time", a select says "Choose".
- 64cad2a: Enter in a field of `FormShell` saves the form, as in any form of a browser; a field that answers Enter itself calls `preventDefault()`.

### Patch Changes

- b29810e: `ValueList` with `ValueRow` shows names and their values in two columns: the attributes in a preview, or the fields of a record in a card.
- b29810e: `CheckboxGroup` takes a search over its options, `searchable`, and a button that chooses their order, `orders`.
- 6ded446: `formatPhone` shows a phone kept in E.164, `+380 50 123 4567`, and the search of `Select` finds a number however it is grouped.
- 6ded446: `PreviewShell` takes `isRefreshing`: a record that is read again stays, with a line at the top.
- b29810e: A `BottomSheet` that was swiped down and that its caller has left open comes back to its place.
- 164aa19: The actions of a preview stay in one line: what doesn't fit goes into the `…` menu.
- afc943b: While a list, a calendar or a menu is open in a window, Esc and a press outside close only it, and the window stays.
- 164aa19: `Select` takes `aria-label`, its name where no label is seen.
- 6597b31: The documents name Safari 16.4 as the oldest one, not 18.
- 1ddcfb5: The link of `PreviewShell` to the page of a record says "Open the page" in place of "Passport", and the documents of the kit speak of the zone the dates belong to, not of a tenant's.
- b29810e: `Popover`, `Menu` and the panels of the pickers are never higher than the room beside their button; `Popover` takes `maxHeight`.
- 64cad2a: New in the kit: `Avatar`, `UserMenu`, `StartScreen`, `StandaloneShell`, `SettingsSection` with `SettingsRow`, and the hook `useFocusFirstError` with `focusFirstErrorIn`.
- 6ded446: The documents say where the width of a field goes, into `containerClassName`, and `Textarea` takes it without a label too.
- Updated dependencies [3b357a1]
- Updated dependencies [2920e82]
  - @verstat/values@0.5.0
  - @verstat/i18n@0.5.0

## 0.4.0

### Minor Changes

- bf250c6: A choice gives a value of the type of its state and takes records of any type, a person's theme outlives a reload, and five components no longer get in the way of a whole screen.
- de5e4ec: A toast that tells what is done and undoes it, and a menu for a button, a right click and a row of a table.
- 3c082f3: An empty state that says what to do, a skeleton in the shape of what comes, and records that stay bright while they are read again.
- 2d5b04d: A new look: a product gives one color and gets a palette in both themes, panels lie on a tinted page, controls are bigger under a finger than under a mouse, and the font is Onest.

### Patch Changes

- 403f369: `Button` with `asChild` is drawn: it threw "Slot failed to slot onto its children".
- ae250e0: A document that says which component to take and how to put a screen together, and two rules of it for the agent of a project.
- ea47ced: The documents of the components say how each behaves and where its limits are, and no longer how it is made.
- 738fc61: A guide to moving people to a new version of an application without breaking what they do, with the code to copy.
- Updated dependencies [ea47ced]
  - @verstat/values@0.4.0
  - @verstat/i18n@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [cdbd9be]
  - @verstat/values@0.3.0
  - @verstat/i18n@0.3.0

## 0.2.0

### Minor Changes

- d97faf4: Everything that is pressed answers at once, by one mechanism: a wave, a fill or a fill with a shrink, which a product chooses by `configurePress`; an element of its own gets it by `pressable()`; and a clickable `Card` can hold buttons.

### Patch Changes

- 5eaddd0: The caption of the calendar begins with a capital and keeps the rest small: «Листопад 2026 р.», not «Листопад 2026 Р.».
- 677d071: The cells of `Table` take the whole height of the row when the last column is pinned, and a click on selected text opens the row at once.
- 2d21be6: A press on a button, a link or a field in a cell of `Table` no longer opens the row.
- 9351a7c: A disabled picker of a date, a time or a duration can't be cleared or opened.
- 7620c8f: The header of the next group in `VirtualList` and `Table` is seen whole all its way up: it pushes the stuck headers out instead of going under them.
- 6b1c529: A product can show its own logo in `Logo` and in the side panel: `configureBrand({ logo })` takes a full picture and a compact one, each for the light theme and for the dark, of any format and proportions.
- cfadbf0: The pickers open by a press anywhere on the field, and from the keyboard.
- 0aafc6b: The fields of the time in the panel of `DateTimeRangePicker` show the whole time on a phone: "23:59", not "23:5".
- 750571a: An application with `declaration: true` compiles when it exports a type inferred from `DateTimeRangeValue`.
- 5d5d72a: A required field tells a screen reader that it is required.
- 2d52016: The text of a control can't be selected any more, by quick clicks, a drag or a held finger, and data still can.
- 58197d3: A new rule for the agent of a project: a form always has a way out without saving.
- fd8fcd3: The documents of the components say where a photo is cut and where a long text ends in an ellipsis.
- 6a1aae8: A window gives the focus back when it closes, and a bottom sheet tells of its end after its animation, not before it.
- 830d42b: A window pads its content below as much as at the sides, with buttons and without, and a word longer than the line breaks in the title of a window and in a question of `useConfirm`.
- Updated dependencies [e8754f2]
  - @verstat/i18n@0.2.0
  - @verstat/values@0.2.0

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- 6053083: The first release: the React kit — the components of an interface, the shell of an application, the pickers of dates and times, a light and a dark theme of semantic tokens on Tailwind CSS 4, and its dictionary in Ukrainian, English and Russian.
- Updated dependencies [6053083]
  - @verstat/i18n@0.1.2
  - @verstat/values@0.1.2
