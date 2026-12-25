---
type: research
description: The audit of the kit, @verstat/ui, as it was at cdeb99e on 2026-12-24 — the states of every pressable element, where the same thing is made differently, the targets under 44 px, what the kit lacks, the gaps of behavior in windows, forms, pickers and the keyboard, how deep the libraries under it go, and which questions of a project's agent its documents answer. Read for the evidence behind the plan of the refresh, or before changing a component it names.
date: 2026-12-24
related: [work/2026-12-24-refresh-of-the-kit/README.md, docs/research/press-feedback.md, docs/kit/making-a-component.md]
---

# The audit of the kit, 2026-12-24

An AI agent read the source of the kit at `cdeb99e` and counted with grep. Then another agent checked the most serious claims in a browser: what it confirmed or refuted is marked "checked". The rest is as read. What is done about it: [the refresh of the kit](../../work/2026-12-24-refresh-of-the-kit/README.md).

- **[R]**, or no mark: read in the code or a document.
- **[I]**: inferred from the code of the kit and its libraries; needs a check in a browser or on a device.
- **Checked**: seen on the stands of the site in Chrome 159, on 2026-12-24.

Paths are relative to `packages/ui/src/primitives/` unless they start with `layout/`, `components/`, `utils/` or `globals.css` (then to `packages/ui/src/`), or with `docs/` (then to `packages/ui/`). Counts are occurrences of a class in non-test `ts`/`tsx`.

Not read: `ColorPicker.tsx:1-24`, `Table.tsx:1-285`, `VirtualList.tsx:1-204`, `FloatingToolbar.tsx:1-89`, `Logo`, and the tests (searched only). Read in part: the docs of app-shell, desktop-sidebar, system-menu-sheet, calendar-grid, date-time-range-picker, phone-input, environment, install, count, logo, language-toggle, time-series-chart and the date pickers.

Several documents of the components were changing in the working tree during the audit, so the line numbers in documents may have shifted.

## 0. Facts that explain most of the rest

1. **On touch there is no hover and no tap flash.** Tailwind 4 puts `hover:` under `@media (hover: hover)`, and its preflight sets `-webkit-tap-highlight-color: transparent`. A phone gets only what `active:` gives, and most elements have no `active:`.
2. **All `active:` classes in the kit:** `scale-95` 6, `bg-primary/12` 6, `bg-on-surface/12` 4, `shadow-none` 2, `shadow-elevation-1` 2, `bg-surface-container-low` 1, `bg-surface-container-highest` 1, `bg-error` 1. There is no ripple or shared state layer.
3. **63 raw `<button>` in 32 files** (one of them is `IconButton` itself). Each draws its own states, so there is no single place to add press feedback today. `Button`/`IconButton` are used inside the kit about 21 times.
4. **No control changes its size between phone and desktop** (section 3).

## 1. States per element

"—" is nothing. "ring", "outline" are the kit's own focus styles; "browser" means no kit style, so the browser's default outline [I]. The time in "pressed" is the transition through which the change fades in.

### Actions

| Element | Hover | Pressed | Focus-visible | Selected | Disabled | Loading |
|---|---|---|---|---|---|---|
| `Button` filled (`actions/accent-variants.ts:15-25`, base `actions/Button/Button.tsx:14`) | shadow 1→2 | shadow→none, **color unchanged**, 200 ms | outline-2 offset-2 | — | opacity .38, no pointer | disabled + spinner in place of the icon, label stays; no `aria-busy` (`Button.tsx:92-128`) |
| tonal | shadow none→1 | shadow none = rest: **nothing on touch** | same | — | same | same |
| elevated | shadow 1→2 | shadow 1 = rest: **nothing on touch** | same | — | same | same |
| outlined, text | `primary/8` | `primary/12`, 200 ms | same | — | same | same |
| `IconButton` (`actions/IconButton/IconButton.tsx:17-55`) | as above; `standard` `on-surface/8` | as above; `standard` `on-surface/12`, 200 ms | outline | — | .38 | spinner for the icon |
| `Confirm` danger (`feedback/Confirm/ConfirmActions.tsx:39`) | `error/90` | `bg-error` = rest: **nothing on touch** | outline | — | — | no pending state |
| `Modal` primary (`feedback/Modal/Modal.tsx:230-241`) | shadow→2 | **—** | browser | — | .38 | spinner **replaces the label** |
| `Modal` secondary (`Modal.tsx:216-227`) | `primary/8` | `primary/12`, 200 ms | browser | — | .38 | same |
| `BottomSheet` primary / secondary (`feedback/BottomSheet/BottomSheet.tsx:139-166`) | as Modal | **—** / `primary/12`, 200 ms | browser | — | .38 | same |
| `PickerWrapper` apply / revert (`pickers/PickerWrapper/PickerWrapper.tsx:151-176`) | shadow→2 / `primary/8` | **—** / `primary/12`, 150 ms | browser | — | .38 / — | — |
| Toolbar ⋯ item (`actions/FloatingToolbar/ToolbarOverflowMenu.tsx:57-74`) | `on-surface/8` | **—** | same bg as hover | — | .38 | — |
| `PreviewActionBar` ⋯ item (`feedback/PreviewActionBar/PreviewActionBar.tsx:89-105`) | bg | **—** | browser | — | — | — |
| `PreviewShell` retry, passport link (`feedback/PreviewShell/PreviewShell.tsx:145-151,165-170`) | underline | — | browser | — | — | — |

### Fields

| Element | Hover | Pressed | Focus | Selected | Disabled | Loading |
|---|---|---|---|---|---|---|
| `Input` (`controls/Input/Input.tsx:17-38`) | — | — | border + ring-1 primary | — | .38 | — |
| Clear ✕ in `Input` (`Input.tsx:143-151`) | bg | — | not in tab order | — | hidden | — |
| Password eye (`Input.tsx:155-164`) | text | — | not in tab order | — | attribute only | — |
| `Textarea` (`controls/Textarea/Textarea.tsx:26-47,272-279`) and its ✕ (`:245-255`) | — / bg | — | border + ring | — | opacity-50 + bg | — |
| `NumberInput` steppers (`controls/NumberInput/NumberInput.tsx:249-281`) | bg | **—** | not in tab order | — | 40 | — |
| `PhoneInput` country (`controls/PhoneInput/PhoneInput.tsx:389-412`) | bg | **—** | **`outline-none`, nothing instead, though in tab order** | — | 40 | — |
| Country row (`PhoneInput.tsx:361-377`) | bg | — | browser | primary-container | — | — |
| `Select` trigger (`selectors/Select/Select.tsx:133-154`) | — | — | border + ring-1 | open = nothing special | .38 | disabled + text + `aria-busy` |
| `Select` option (`Select.tsx:475-482`) | container-high | container-highest, only if not selected, 150 ms | container-high | primary-container + check | — | text row |
| `Select` clear / action (`Select.tsx:671-695`, `:156-170`) | bg / 8 | — / 12 | browser / ring-1 | — | — | — |
| `ColorPicker` swatch (`selectors/ColorPicker/ColorPicker.tsx:264-270`) | scale 110 | scale 95, 200 ms | ring-2 | ring + scale 105 | — | — |
| `Slider` thumb (`controls/Slider/Slider.tsx:166`) | scale 110 | — | ring | — | yes | — |
| `RangeSlider` thumbs (`controls/RangeSlider/RangeSlider.tsx:142-149`) | — | — | ring | — | yes | — |
| `FormSection` summary (`controls/FormSection/FormSection.tsx:113-129`) | — | — | outline | chevron | — | — |

### Choices

| Element | Hover | Pressed | Focus | Selected | Disabled |
|---|---|---|---|---|---|
| `Checkbox` (`selectors/Checkbox/Checkbox.tsx:29-55,98-132`) | faint row bg, border | **—** | ring-2 offset-2 | primary; label semibold primary; 200 ms | 40 |
| `Radio` (`selectors/Radio/Radio.tsx:30-56,124-160`) | same | **—** | ring-2 offset-2 | same | 40 |
| `Switch` (`controls/Switch/Switch.tsx:50-101,180-208`) | faint row bg, tint | **—** | **none visible**: the input is `sr-only`, no `peer-focus-visible` on the track | primary; label semibold; 200 ms | 40 |
| Card variants of the three | border | — | as above | border + ring + shadow-1 | 40 |
| `SegmentedControl` (`selectors/SegmentedControl/SegmentedControl.tsx:74-104`) | text/bg | container-low, only if not selected, 200 ms | ring-2 offset-1 | raised, shadow-1, semibold | 40 |
| `Chip` value (`display/Chip/Chip.tsx:56-87`) | **—** | **—** | outline | — | — |
| `Chip` ✕ | text | — | outline | — | — |

Disabled groups are dimmed **twice**: `CheckboxGroup.tsx:165` (50) × `Checkbox.tsx:111` (40) = 0.2; the same in `RadioGroup.tsx:170` × `Radio.tsx:139` and `SegmentedControl.tsx:267` × `:89`. `docs/components/checkbox.md:128` says a checkbox is dimmed once.

### Data

| Element | Hover | Pressed | Focus | Selected |
|---|---|---|---|---|
| `Table` row (`display/Table/TableRow.tsx:62-101`) | container-low on **every** row, clickable or not | **—** | inset outline | `active`: bg container, no aria; `cursor-default` even when clickable |
| Table group row (`display/Table/TableGroupRow.tsx:126-138`) | **—** | **—** | inset outline | chevron |
| Sort header (`display/Table/TableHeader.tsx:75-85`) | text | **—** | inset outline | arrow only when sorted |
| `VirtualList` row (`display/VirtualList/VirtualListRow.tsx:35-54`) | none: a slot, the consumer's card decides | — | — | — |
| `VirtualList` group (`display/VirtualList/VirtualListGroupRow.tsx:74-86`) | **—** | **—** | inset outline | chevron |
| `Card interactive` (`display/Card/Card.tsx:77-78`) | shadow→2 | shadow-1, 200 ms; for `elevated` = rest: **nothing on touch** | outline | — (nor disabled, loading) |

### Navigation and shell

| Element | Hover | Pressed | Focus | Selected |
|---|---|---|---|---|
| `Tabs` (`navigation/Tabs/Tabs.tsx:48-132`) | text/bg | **—** | ring-2 offset-1 | bold primary + underline or raised; 200 ms |
| **Bottom nav item** (`layout/MobileBottomNav/MobileBottomNav.tsx:91-119`) | text | **—** | browser | bold primary, icon 110 %, 200 ms; no `aria-current` |
| Bottom nav handle (`MobileBottomNav.tsx:75-82`) | — | — | **`outline-none`, nothing instead** | — |
| `MobileSubTabBar` (`layout/MobileSubTabBar/MobileSubTabBar.tsx:86-107`) | text | scale 95: underline at once, segmented over 200 ms | browser | bold; no `aria-current` |
| ☰ (`layout/MobileTopHeader/MobileTopHeader.tsx:47-54`) | bg | scale 95, 150 ms | browser | — |
| Sidebar: workspace, module, tab, collapse (`layout/DesktopSidebar/DesktopSidebar.tsx:187-213,233-269,280-297,318-332`) | bg, 150 ms | **—** | browser | bg; no `aria-current`, no `aria-expanded` |
| `SystemMenuSheet` workspace (`layout/SystemMenuSheet/SystemMenuSheet.tsx:77-93`) | bg | **—** | browser | primary-container; no aria |
| `LanguageToggle` (`components/LanguageToggle/LanguageToggle.tsx:125-141`), `ThemeToggle` (`components/ThemeToggle/ThemeToggle.tsx:37-73`) | bg | scale 95, at once | browser | — |
| Language menu item (`LanguageToggle.tsx:156-172`) | bg | **—** | browser | bold |

### Calendar and pickers

| Element | Hover | Pressed | Focus | Selected |
|---|---|---|---|---|
| Day (`pickers/CalendarGrid/CalendarGrid.tsx:339-359`) | 8 % | 12 %, 150 ms | ring-2 | primary |
| Caption (`:636-648`) | 8 % | 12 % | browser | — |
| Year, month (`:448-467,477-491`), Today (`:390-400`) | bg / text | **—** | browser | primary |
| `TimePicker` column (`pickers/TimePicker/TimePicker.tsx:208-223,237-251`) | bg | **—** | browser | primary |
| `DurationPicker` column, presets (`pickers/DurationPicker/DurationPicker.tsx:278-290,314-328,344-358`) | bg | **—** | browser | primary |
| Period chips / column (`pickers/DateTimeRangePicker/SemanticPeriodList.tsx:98-113,137-159`) | bg | **—** | ring-2 | `aria-pressed` + bg |

**Where a transition delays the press.** 200 ms: `Button`, `IconButton`, window buttons, segments, segmented sub-tabs, swatches, `Card`. 150 ms: picker buttons, `Select` options, calendar days, ☰. A tap is usually shorter than either, so the change is cut before it completes: [measured](press-feedback.md). At once: only the two toggles and the underlined sub-tabs.

## 2. Internal consistency

**Buttons made by hand.** `Modal` and `BottomSheet` (`px-6 h-10`), `PickerWrapper` (`px-4 h-9 text-xs`) copy `Button` without its focus outline, icon and loading behavior. `BottomSheet` also lacks `cursor-pointer` (`BottomSheet.tsx:145` against `Modal.tsx:221`). The loading spinner replaces the label and is `aria-hidden`, so the button loses its name (`Modal.tsx:240`). `ErrorBoundary` (`:93-109`) and `UpdatePromptModal` (`:92-108`) **do** use `Button`, with overrides in `className`.

**Fields.**

| | Heights | Padding | Font | Notes |
|---|---|---|---|---|
| `Input`, `Select`, `ColorPicker` | 32 / 40 / 48 | 3 / 3.5 / 4 (`ColorPicker` sm 2.5, `ColorPicker.tsx:52`) | xs / sm / base | the cva is copied in all three |
| `Textarea` | min 32 / 40 / 48 | own | own | `filled` differs: full border + ring, not the bottom line; error also colors the text; placeholder /50 against /60 |
| Search in `Select` / in `PhoneInput` | 36 filled / ~28 outlined | | sm / xs | two looks of one thing (`PhoneInput.tsx:341-347`) |

In the phone layout `globals.css:482-487` forces 16 px on `input`, `select`, `textarea`. The triggers of `Select` and `ColorPicker` are buttons and stay 14 px, so one form mixes 16 and 14 px.
Clear: an X in a round plate (`Input`, `Select`, `ColorPicker`, `Textarea`) against a bare `XCircle` that **replaces the chevron** (pickers, `DatePicker.tsx:199-212`).
Labels: `FormField` sm semibold (`FormField.tsx:118`), `RangeSlider` xs (`:264-287`), range edges 11 px uppercase (`DateTimeRangePicker.tsx:350`), checkbox/radio/switch medium.

**Font sizes, 12 of them, no scale in CSS.** `xs` 59, `sm` 59, `base` 20, `lg` 6, `xl` 1, `2xl` 1 (logo), and arbitrary:

| Size | Where |
|---|---|
| 9 px | badges in `Tabs.tsx:305`, `MobileSubTabBar.tsx:113`, `MobileBottomNav.tsx:111` |
| 10 px | badges in `FloatingToolbar.tsx:167`, `DesktopSidebar.tsx:260,295` |
| 11 px | `SystemMenuSheet.tsx:70`, nav labels `MobileBottomNav.tsx:116`, counter `Textarea.tsx:288` |
| 0.6875rem (11 px) | `SemanticPeriodList.tsx:128`, `DateTimeRangePicker.tsx:350` |
| 0.75rem, 0.8125rem | `CalendarGrid.tsx:337`, `Chip.tsx:60` |

**Weights:** semibold 74, medium 19, bold 15, extrabold 5, normal 3.
**Titles:** windows lg semibold; `UpdatePromptModal:84` and `ErrorBoundary:80` lg bold; `Card`, `FormSection`, `PreviewSection`, pickers base semibold. Nothing for the title of a page. Overlines have three styles (`SystemMenuSheet.tsx:70`, `SemanticPeriodList.tsx:128`, `DesktopSidebar.tsx:194`).

**Focus, five ways:** outline-2 offset-2 (`Button`, `IconButton`, `Card`, `Chip`, `FormSection`); inset outline ×4 (table, list); ring-2 ×8 with offset 1, 2 or none; border + ring-1 ×7 (fields); background only (menus of the toolbar, options). Plus browser default or nothing: sidebar, bottom nav, sub-tabs, ☰, toggles, window and picker buttons, time columns, months and years. `focus:outline-none` ×16.

**Disabled:** `.38` ×20, `40` ×11, `50` up to ×5. The sample in `docs/kit/making-a-component.md` (root) teaches `disabled:opacity-40` and `hover:bg-primary/90`, which the kit's own `Button` doesn't do.

**Radii:** control 47, pill 40, container 22, compact 14. Two raw sizes break the kit's own rule: `rounded-lg` at `FormSection.tsx:102`, `rounded-md` at `CalendarGrid.tsx:337`.

**Shadows:** elevation 1 ×21, 2 ×7, 3 ×8, 4 ×4, 5 ×0; `shadow-xs`, not a role, ×5 (`DesktopSidebar.tsx:243`, `MobileBottomNav.tsx:111`, `LanguageToggle.tsx:132`, `ThemeToggle.tsx:43,63`).

**Floating panels, five looks:** container-low + e2 + border (`Select.tsx:738`, `PhoneInput.tsx:438`, `ColorPicker.tsx:351`); container-lowest + e3 (`PickerWrapper.tsx:142`); surface + e3 + border (`Popover.tsx:71`); container-high + e3, no border and no animation (`ToolbarOverflowMenu.tsx:51`, `PreviewActionBar.tsx:83`, `LanguageToggle.tsx:152`); windows container-low + e4, but `UpdatePromptModal.tsx:74` surface + border + e4.

**Motion:** durations 200 ×34, 300 ×6, 150 ×2, the rest the default 150. `transition-colors` 57, `-all` 21, `-transform` 15. **The six curves of `globals.css:141-146` are used by no component**; the two sheet animations at `:149-150`, the only place that uses two of them, are used by no component either (vaul animates the sheet).

**Row heights:** `Table` `standard` 48 (header and totals 44, groups 40), `compact` **36** (36/32/36), `display/Table/density.ts:29-48`; the default is `standard`, and the numbers are marked provisional (`:24`). `VirtualList` group 40; `Select` options 44, or 60 with a description (`Select.tsx:173`); menu items 40; country rows ~32.

**Copies of one thing:** spinner SVG ×4 (`Button.tsx:107`, `IconButton.tsx:150`, `Modal.tsx:342`, `BottomSheet.tsx:265`); the segmented look ×3 (`SegmentedControl` with `rounded-control`; `Tabs` and `MobileSubTabBar` with `rounded-pill`); counters ×6 (`Count`, `Badge`, toolbar, `Tabs`/sub-tabs, bottom nav, sidebar), of which only the toolbar caps at `99+`.

**Colors against the direction being considered** (tinted ground, white raised panels). Today it is the reverse: the ground `--md-surface` is `#fafafa`, containers are **darker** than it, and white is only `surface-container-lowest` (`globals.css:230-237`); an elevated `Card` lies on `container-low` (`Card.tsx:22`). `success` has no container role, while `error` and `warning` do (`globals.css:68-74`). `Badge` tints by `bg-current/12` and takes an icon (`display/Badge/Badge.tsx:30-46`), but its color is a class, not a named status. `Alert` has only default, error, primary (`display/Alert/Alert.tsx:5-20`) and uses a role that doesn't exist, `text-foreground` (`:6`).

## 3. Touch targets on a phone

Below 44 px, height as the classes give it ("~" is computed from padding and line):

| Element | px |
|---|---|
| `Button` sm / md (`Button.tsx:21-22`), no extended area, unlike `IconButton`, which has 44 by `before:size-11` | 32 / **40** |
| Buttons of `Modal`, `BottomSheet` | **40** |
| Fields sm / md | 32 / 40 |
| Menu items; ☰ | 40; 40×40 |
| Handle of the bottom nav | 16 |
| `MobileSubTabBar` segmented / underline | ~28 / ~36 |
| `Tabs`, `SegmentedControl` sm / md | 28 / 36 |
| `Checkbox`, `Radio`, `Switch` rows (cards are 44–48) | ~30–32 |
| Calendar day / caption / month, year / Today | 36 / 32 / 40 / ~16 |
| Time and duration columns, presets, period chips | 32 |
| Clear in a field / in a picker / password eye | 20 / 24 / 28 |
| `NumberInput` steppers | 20 / 24 / 28 |
| `PhoneInput` country / country row | ~28 / ~32 |
| Chip value; language, theme toggles; swatches | 32; ~34–36; 36 |
| `FormSection` summary; `PreviewShell` retry and link | ~36; ~20 |

At least 44: `Select` options, bottom nav items (~47), `IconButton`, chip ✕, lg sizes, cards of choice.

**What does change by layout or pointer, in full:** the container radius (`globals.css:275-277`), the 16 px font of fields (`:482-487`), the `RangeSlider` thumbs 20→28 by `pointer-coarse` (`RangeSlider.tsx:147,204`), and swatches 36→40 on a **wide** screen, the opposite of what touch needs. No height, padding or row changes. Density exists only in `Table`.

Several components switch by the width of the viewport and not by the layout mode: `FormSection.tsx:84`, `ColorPicker`, `DateTimePicker`, `DateTimeRangePicker`, `CalendarGrid`, `UpdatePromptModal`, `ErrorBoundary`.

## 4. What the kit lacks

| Thing | State |
|---|---|
| Toast, snackbar, undo | **Absent** |
| Avatar | Absent; only a slot `avatar` in `Card.Header` (`Card.tsx:105`) |
| Breadcrumbs, pagination, tree, stepper of a wizard | Absent |
| Dropdown menu, context menu | No public one. Three private menus (`ToolbarOverflowMenu`, `PreviewActionBar`, `LanguageToggle`), each on `Popover`; public is only the empty shell `Popover` |
| Combobox, autocomplete with a server | Absent: `Select` searches only the loaded list and doesn't give the query out |
| Command palette, shortcut hint | Absent |
| List item | Absent: `VirtualList` gives an empty row |
| File upload | Absent; `docs/components/form-field.md:45` shows a hand-made area |
| Inline edit, page header, link | Absent; a link only as `Button asChild`; two hand-made in `PreviewShell` |
| Error summary of a form, guard of unsaved changes | Absent |
| Row selection and bulk actions | Absent, said so in `docs/components/table.md:213` |
| Date-only range | Absent: only `DateTimeRangePicker` |
| Skeleton | Private: `Table.tsx:549`, `VirtualList.tsx:280` |
| Empty state | One line of text, `emptyText` (`Table.tsx:363-368`); no icon, text or action |
| Spinner, progress | Private ×4; a 2 px bar in `Table.tsx:339-343` |
| Multi-select | Partly: `Select multiple` shows names through commas; `CheckboxGroup`; `SegmentedControl` |
| Accordion | Partly: `FormSection collapsible` |
| Filter bar | Pieces: `Chip`, `ChipRow` |
| Badge with status and icon | Exists, without named statuses |

## 5. Behavior gaps

### Overlays

- **The focus isn't returned when a window closes. Checked:** after Escape it goes to `body` from `Modal`, `SideDrawer` and `Confirm`; `BottomSheet` and `Popover` do return it. No `Dialog.Trigger` and no `onCloseAutoFocus` in the kit. Radix `react-dialog` 1.3.6 (`dist/index.mjs:214-217`) cancels the default return, then focuses `triggerRef`, which is empty. This covers `Modal`, `SideDrawer` and `Confirm`. `Modal.tsx:85` and `docs/components/modal.md:95` promise the return. No test checks it.
- **`BottomSheet.onExited` hangs on vaul's `onClose`** (`BottomSheet.tsx:176`). By vaul's code it fires at the **start** of a close by swipe, Esc or backdrop, and never on `open={false}` from code [I]. With `useOverlayState` the first cuts the exit animation, the second leaves the sheet mounted with its data. `docs/components/bottom-sheet.md:55` says "when the exit animation has finished".
- **Nested sheets [I]:** the same prop overrides the `onClose` by which vaul's `NestedRoot` tells the parent it closed, so the parent may stay scaled down. Check on a device.
- **A form can have no way out.** `FormShell` is `persistent` by default (`FormShell.tsx:65`), and `persistent` hides ✕ (`Modal.tsx:119-120`, `BottomSheet.tsx:116-117`), Esc and the backdrop. With only `primaryAction`, as in its own example (`FormShell.tsx:52-62`, `docs/components/form-shell.md:27-38`), a person can only save. On a phone a persistent sheet doesn't even shake, as `Modal` does (`Modal.tsx:183-196`).
- **✕ is never shown on a touch device** by default, whatever `persistent` is (`BottomSheet.tsx:117`).
- **Browser back and the back gesture** close nothing: no `popstate`, `history` or `beforeunload` in `src`.
- **No notion of a dirty form.** `persistent={hasUnsavedChanges}` in `docs/components/bottom-sheet.md:27` is the only hint.
- `Confirm` opens as a centered `modal` on a phone unless the product sets `surface` (`ConfirmProvider.tsx:46`), vanishes without an exit animation (`:115`), has the role `dialog`, not `alertdialog`, and can't show that the action is running.
- `UpdatePromptModal.tsx:67-77` is a hand-made `role="dialog"` with no portal, focus trap, Esc or scroll lock.
- Layers by z-index: shell bars 40, windows and popovers all 50, menus 60; what is on top among the 50s is decided by the order in the DOM.
- `PreviewActionBar.tsx:75` and `ColorPicker.tsx:344` open a panel in `body` without `usePortalContainer`, against the kit's own rule for panels inside windows.

### Forms

- **`required` never reaches the field.** `Input.tsx:81` and `Textarea.tsx:93` take it out of the props; the asterisk is `aria-hidden` (`FormField.tsx:124-132`). A screen reader isn't told. Only `Switch` sets `aria-required` (`Switch.tsx:202`).
- **Groups have no name.** `<label htmlFor>` (`FormField.tsx:115-116`) points at a `div` in `RadioGroup`, `CheckboxGroup`, `SegmentedControl`; there is no `aria-labelledby` [I: the name isn't computed].
- `RadioGroup` and `CheckboxGroup` have no look of an error and no `aria-invalid`; `Switch` has no `aria-describedby`.
- An error comes only as `errorMessage`, **replaces** the hint (`FormField.tsx:98`) and isn't a live region. When it shows, focus on the first error and a summary are nobody's job, in code or documents.
- The main button of a window is `type="button"` (`Modal.tsx:231`), so Enter in a field doesn't submit the form.
- **Disabled pickers can be cleared.** `DatePicker.tsx:199-208`, `TimePicker.tsx:277-286`, `DateTimePicker.tsx:266-275`, `DurationPicker.tsx:244-253` draw an active ✕ without looking at `disabled`, and the handler doesn't check it either (`DatePicker.tsx:151-154`). `DateTimeRangePicker.tsx:481-483` does check.
- Inline variants of the pickers drop the label and the error (`DatePicker.tsx:181-183`).

### Async

- Double submission is prevented only if the caller sets `loading`. Nothing helps with optimistic changes.
- `Table` with `loading` dims rows to 55 % and leaves them clickable. `PreviewShell` shows loading as plain text (`PreviewShell.tsx:133`).
- **A click on a button in a table cell also activates the row:** `handleBodyClick` (`Table.tsx:293-303`) doesn't look for an interactive target [I for the effect].

### Keyboard

- **Pickers don't open from the keyboard. Checked** for date, time and duration: Enter, Space and the arrow down do nothing. The trigger is a read-only `<input>` (`DatePicker.tsx:188-197`) that opens on click only; Enter and Space on an `<input type="text">` make no click, and neither `Input` nor `pickers/` has a key handler. The comment at `PickerWrapper.tsx:77` claims the opposite. This concerns date, time, date-time, duration and range.
- **On a desktop a click on the calendar icon or the chevron doesn't open the picker. Checked** for date, time and duration: the handler is on the `<input>`, and the icons are its siblings above it with no `pointer-events-none` (`Input.tsx:181-211`). On a phone the wrapper catches it.
- **Invisible focus:** `Switch`, the country of `PhoneInput`, the handle of the bottom nav; and, found on 2026-12-25 by comparing shots, `Checkbox` and `Radio`: their `peer-focus-visible` stands inside a wrapper and never works.
- `SegmentedControl` is a `radiogroup` without arrows, each segment a tab stop; so are the options of time, duration and color (`TimePicker` with its default step of 5: 24 + 12 = 36 stops).
- The ⋯ menus are plain buttons without `role="menu"` or arrows; `LanguageToggle` has the role without the arrows.
- `Select` has no Home, End or typeahead, doesn't move to the selected option on opening, and keeps an old query when reopened by the keyboard (`Select.tsx:381,396` go round `handleOpenChange`), against `docs/components/select.md:169`.
- `VirtualList` has no keyboard by rows, said so in `docs/components/virtual-list.md:162`.

### Screen reader, motion, direction, zoom

- No `aria-current` in the sidebar, bottom nav and sub-tabs; no `aria-expanded` in the sidebar. Virtual options of `Select` lack `aria-setsize`/`posinset`. The active row of a table isn't announced.
- `Alert` is always `role="alert"`, even for a plain note.
- **Reduced motion: zero occurrences** in `src`; smooth scrolling is unconditional (`Tabs.tsx:180,263`, `MobileSubTabBar.tsx:50`, `SegmentedControl.tsx:241`, `TimePicker.tsx:131`, `DurationPicker.tsx:154`).
- RTL: no support; physical classes throughout (`text-left` 16, `pr-` 15, `pl-` 10).
- Text zoom: badges and small labels are in px; rows of `Table`, `VirtualList` and `Select` have fixed px heights.
- `Tooltip` on touch works only for disabled elements (`display/Tooltip/Tooltip.tsx:70-91`). Vibration is used once (`MobileBottomNav.tsx:50-52`).

## 6. Third-party base

| Library | Where | How deep |
|---|---|---|
| Radix Slot | `Button`, `Card` | `asChild` |
| Radix Dialog 1.3.6 | `Modal`, `SideDrawer` | trap, Esc, lock; no trigger, hence the focus gap |
| Radix Popover 1.4.1 | `Popover`, `Select`, `ColorPicker`, `PhoneInput`, `PickerWrapper`, `PreviewActionBar`, `ToolbarOverflowMenu`, `LanguageToggle` | position and closing only; what is inside is home-made |
| Radix Tooltip 1.5.1 | `Tooltip` | whole |
| vaul 1.1.2 | `BottomSheet` only | drag, dismissal, animation |
| react-day-picker 9.14 | `CalendarGrid` only | days and their keyboard; caption, navigation, months and years are the kit's |
| TanStack Virtual 3.14 | `Select`, `display/virtual/` | window arithmetic only |
| uPlot | `TimeSeriesChart` | drawing |

**Home-made, with no Radix equivalent used:** Select, menus, Tabs, Checkbox, Radio, Switch, Slider, SegmentedControl, FormSection's collapse.

| Pattern | State |
|---|---|
| Tabs (`Tabs`, `TabView`), toolbar (`FloatingToolbar`), treegrid by rows (`display/virtual/use-row-keyboard.ts:90-127`), calendar days | followed |
| Listbox (`Select`) | mostly; see the gaps above |
| Radio group (`SegmentedControl`), listboxes of time, duration, color | roles without the keyboard |
| Menu, menu button | not followed |
| Dialog | trap and name, no return of the focus; `UpdatePromptModal` neither |
| Navigation (current page) | not followed |

## 7. What the documents tell a project's agent

**The digest, `packages/ui/AGENTS.md`, the only part always loaded: two rules** — colors and radii by roles; no more than five modules. Nothing about choosing or composing components.

**`docs/ui.md`:** what the kit is and isn't, providers, slots of the shell, styling rules, the table of tokens, time zone, dragging.

**Where WHEN or HOW is answered:**

| Question | Document |
|---|---|
| Form / view / question / record → which window | `docs/components/dialog-shell.md:76-83` |
| Which variant of `Button` | `docs/components/button.md:63-69` |
| Confirming: verbs, danger by default | `docs/components/confirm.md:62-64` |
| Error of a submission: an alert, not a toast | `docs/components/form-shell.md:75` |
| Panel against modal | `docs/components/side-drawer.md:55` |
| Actions of a record: at the top, destructive in ⋯ | `docs/components/preview-action-bar.md:50-52` |
| "Not found" is not an error | `docs/components/preview-shell.md:61` |
| Rare fields under a collapse | `docs/components/form-section.md:57` |
| `Tabs` against `TabView` | `docs/components/tabs.md:10`, `tab-view.md:8` |
| One primary action in the toolbar | `docs/components/floating-toolbar.md:109` |
| When a search appears in `Select` | `docs/components/select.md:167` |
| Group or single checkbox, radio | `docs/components/checkbox.md:8`, `radio.md:8` |

**Contradiction:** `button.md:68` gives Cancel to `outlined`; the kit draws it as `text` everywhere (`Modal.tsx:222`, `ConfirmActions.tsx:31`, `bottom-sheet.md:53`).

**Known to the framework but not shipped to projects:** the vocabulary of preview, passport, card and collection, "a table on a desktop, a list on a phone", and the 48 px target live in decisions 0046 and 0048 in the root `docs/decisions/`.

**No answer anywhere:**

1. *Screens:* page, modal or sheet for a long form; layout, spacing and title of a page; one primary action per screen; hierarchy of text; which density and size (sm/md/lg), and what differs on a phone.
2. *Choosing a control:* `Select`, `RadioGroup` or `SegmentedControl`; `Switch` or `Checkbox`; `Tabs` underline or segmented; which `Card`; `Alert` or `Badge`; `Chip` or `Badge`.
3. *Forms:* when an error appears and how it's worded; marking required or optional; order of buttons; unsaved changes.
4. *Feedback:* what to show after a save; confirm or undo; skeleton, spinner or bar; optimistic changes; press feedback; motion.
5. *Data:* empty states; filters; bulk selection; status → color and icon.
6. *Other:* links; keyboard shortcuts.
