---
type: layer
description: Which component of the kit to take and how to put them together into a screen — a page and its panels, a page outside the navigation, settings, a table or a list, which window opens, which button, which control for a choice, tabs or segments, how a form shows its errors, saves and is left, what to say after an action and where, when to ask and when to give an undo, and what stands in place of records that aren't there. Read before you build a screen, a form or a window on the kit, or choose between two of its components.
related: [node_modules/@verstat/ui/docs/ui.md, node_modules/@verstat/ui/docs/press.md, node_modules/@verstat/ui/docs/pickers.md, node_modules/@verstat/ui/docs/environment.md]
---

# Choosing a component, and putting a screen together

By the question you have, the component to take. How each of them works is in its own document, in `node_modules/@verstat/ui/docs/components/`. Where the design of a product says otherwise, the design wins.

## A page

- **One filled button.** `Button` is `filled` when no `variant` is given, so give one to every button but the main one. A window over the page has a main button of its own.
- **The header:** the title in `font-title text-page-title`, a line under it in `text-body text-on-surface-variant`, and at the right the actions, the main one last.
- **On a phone the main action of a list goes to the bottom,** into `primaryAction` of `FloatingToolbar`, with the search and the button of the filters beside it, in `actions`. An action of the page isn't put into the navigation.
- **Panels lie on the ground.** A panel is a `Card`, or `rounded-container bg-surface shadow-panel` around a table or a list. Inside a panel, divide by a line, by `Card` with `variant="outlined"` or by a block of `bg-surface-container`, not by another raised card.
- **The spaces:** `gap-4` between panels, `gap-6` between the sections of a form. A page of a form or of settings is no wider than `max-w-3xl`, and its buttons stand at its end, on a phone too; a table takes the whole width.
- **The address holds what a person comes back to or sends to somebody:** the open record, the tab, the filters. Then "Back" of the phone closes the window that is open, and not the page.
- **What leads to an address is a link,** so that it opens in a new tab: `<Button asChild><a href={url}>…</a></Button>`, or `Card` with `interactive` and `asChild`. The actions of `FloatingToolbar` and of a preview, which take a function, go by the router.
- **A page outside the navigation,** such as signing in, an invitation or a server that doesn't answer, is `StandaloneShell`, and an application that is opening `StartScreen`.
- **Settings that are looked at often and changed seldom,** such as an account, are `SettingsSection` with a `SettingsRow` for each: the button of a row opens a window. Settings that are filled in together are a form: `FormSection` in a `Card`.
- **In settings,** a panel either waits for its save, the switches in it too, or takes effect at once. Don't mix the two in one panel: a person can't tell which of them is saved.

## Records

| What is needed | What to take |
|---|---|
| Many records, compared by their fields, on a wide screen | `Table` |
| The same on a phone | `VirtualList` of cards or rows with two or three of the fields. A table that scrolls sideways only where columns have to be compared |
| Up to a few dozen, each a thing of its own, such as a client or a branch | A grid of `Card` with `interactive` |
| A quick look at one of them | `PreviewShell`: the list stays in sight |
| Everything about one of them, with tabs, tables or a history | A page of its own, to which the preview leads by `passportHref` |

- **A preview answers the questions a person opens it with,** and isn't the list of the fields of a record. What they came for stands first and large: what is owed, what is being done, whom to call. The attributes go under it, a `ValueList` in a `PreviewSection`.
- **A card of a list** shows what the record is found by in this list, two or three things, each in its own place and size. A `ValueList` with `density="compact"` is a card to start with.
- **The first press on a record opens it.** What else can be done with it is in its menu, `rowMenu` of `Table` or `Menu` at `⋯`, not in a row of buttons in every line.
- **The search** stands at the right of the header, or in the row of the filters: an `Input` with the icon of a search, a `placeholder` that says what is looked for, and `aria-label` in place of a `label`.
- **Leave `density` of `Table` out:** it goes by the hand, 36 px under a mouse and 48 under a finger.
- **Filters:** the one that is used every day, such as a status, stands over the list as a `SegmentedControl` with an `aria-label`, on a phone too. The rest are behind one button, in a `SideDrawer`, or a `BottomSheet` on a phone, and each one that is on is a `Chip` in a `ChipRow`, with its cross.

## What opens

| What is needed | What to take |
|---|---|
| To create or change something, with a save | `FormShell` |
| To look at a record from a list | `PreviewShell` |
| To choose something, or to look at what isn't a record | `DialogShell` |
| "Yes or no" before what can't be undone | `useConfirm` |
| What can be done with a thing | `Menu`; also by a right click, `ContextMenu` |
| A small panel at a button, with the page alive under it | `Popover` |
| A word about a button or an icon | `tooltip` of `Button`, `label` of `IconButton`, `Tooltip` elsewhere |

- **Don't choose the window by the device yourself.** `FormShell`, `DialogShell` and `PreviewShell` are a window or a panel on a wide screen and a sheet on a phone. A question of `useConfirm` is asked in a window everywhere, and by a sheet on a phone with `surface="auto"` at `ConfirmProvider`, once for the application. `Modal`, `SideDrawer` and `BottomSheet` are what they are made of: take one directly only where none of them fits, as for filters, and then for its own layout.
- **A window or a page for a form.** A window, `FormShell`, is for what is filled in at one sitting, even in several sections. A page is for a form with a table or tabs inside, one that people leave half done and come back to, or one whose address is sent to somebody.
- **A window over a window** is for one short step, such as a new client from the form of an order. A third one is mostly a sign that the first should be a page.

## Buttons

| Variant | For |
|---|---|
| `filled` | The main action of a page or a window, one of it |
| `tonal` | An action that matters but isn't the main one: "Add" in a card, "Try again" in an empty state |
| `outlined` | An ordinary action beside others: "Refresh", "Export", "Reset" of filters |
| `text` | What leads out without doing anything, "Cancel" above all; the quietest of a row |
| `elevated` | A button over a picture or a map |

- **The label is a verb with what it does:** "Create order", "Delete", not "OK" or "Yes".
- **In a window the main button is the last,** and "Cancel" before it, as `primaryAction` and `secondaryAction` put them.
- **What destroys isn't a red button on the page.** It is the last in the menu of the record: `kind: "destructive"` of a `PreviewAction`, `danger` of an item of `Menu`. What destroys and belongs to no record, such as clearing an archive, is an `outlined` button in the last panel of the settings, and asks by `useConfirm`.
- **What can't be done now stays in its place, disabled, and says why:** by `tooltip` of `Button`, or by a string in `disabled` of an item of `Menu`, an action of `FloatingToolbar` and an action of a preview. The save of a form isn't such a button: see "Forms".
- **A panel says by its button whether it has to be pressed.** Where every choice takes effect at once, as in a filter, the button only closes the panel: "Done", `variant="text"`. Where nothing takes effect until it is pressed, as in the picker of a period, it is the main one of the panel, `filled`: "Apply". One that looks quiet and is needed is passed by, and what was chosen is lost.
- **An icon alone,** `IconButton`, is for what everybody knows by its sign: close, search, more. Anything else has a word.
- **Leave `size` out.** `sm` is for a row, a card and a dense toolbar; `lg` for a screen with one action, such as a sign-in.

## A choice

| What is chosen | What to take |
|---|---|
| A setting or a property that is on or off: "Send reminders", "Under warranty" | `Switch`. What takes effect at once, without a save, is always a `Switch` |
| A yes to what a sentence says: a consent, an extra in an order. A mark on a row | `Checkbox` |
| One of two to six, in a word or two each | `SegmentedControl` |
| One of two to six, with long names or a line of explanation | `RadioGroup`, with `variant="card"` when the choice matters |
| One of more, or of a list that grows | `Select`: from the seventh item it has a search |
| Several of a few | `CheckboxGroup`; `SegmentedControl` with `multiple` for short ones, such as the days of a week |
| Several of a list that is seen whole, as in a filter | `CheckboxGroup` with `searchable="auto"`: past ten it has a search |
| Several of many | `Select` with `multiple` |
| A number that is known | `NumberInput`; a whole one, such as a number of pieces, with `multipleOf={1}` |
| A number by eye, within bounds | `Slider`; a range of them, as in a filter, `RangeSlider` |
| A date, a time, a period, a duration in hours and minutes | A picker: `node_modules/@verstat/ui/docs/pickers.md` |
| A duration in days | `NumberInput` with `multipleOf={1}`, or `DatePicker` for the day it ends |

**Tabs or segments.** Tabs change what is shown, segments choose a value.

| What changes | What to take |
|---|---|
| The section of the application | The tabs of a module in `AppShell` |
| The part of a record or of a form, all of it in one tree | `TabView` |
| The page under the strip, which the router puts there | `Tabs` |
| Which records of the same list are shown, how they are sorted, or a table for a calendar | `SegmentedControl` |

## Forms

- **Every field has a `label`;** a `placeholder` is an example, not a name. The fields that must be filled in have `required`, and the others say nothing.
- **What is rarely filled in** goes under a `FormSection` with `collapsible`.
- **Don't disable the save because something isn't filled in:** a person can't find out what. Let it be pressed, show every error at its field by `errorMessage`, and move the focus to the first one, by `useFocusFirstError`. It waits until the errors are drawn, so it is called right after they are set, after an answer of a server too. It opens a collapsed `FormSection` with the error in it, and passes over what is `hidden`, such as a closed tab: open that first. Where the errors are on the screen already, `focusFirstErrorIn(element)` does the same at once:

```tsx
const [isChecked, setIsChecked] = useState(false);
const { formRef, focusFirstError } = useFocusFirstError<HTMLDivElement>();

function save() {
  setIsChecked(true);
  if (!name.trim()) return focusFirstError();
  // …send it
}

<div ref={formRef}>
  <Input label={t("name")} required value={name} onChange={change}
    errorMessage={isChecked && !name.trim() ? t("enterName") : undefined} />
</div>
```

The fields, the selects and the pickers of the kit have `aria-invalid` while they have an `errorMessage`; a group of radio buttons, checkboxes or segments hasn't, so start it with a value.

- **Enter saves.** In a window, `FormShell` does it by itself. A form on a page is a `<form>` with `onSubmit`, and its save is `type="submit"`.
- **When an error shows.** An empty field: after a press on the save, not before. A wrong one, such as a phone without a digit: when the person leaves it. Once shown, it goes as soon as the field is right.
- **An error says what to do:** "Enter the name of the client", not "Invalid value".
- **While it is being sent,** the save has `loading`, and the window stays. If the sending fails, the window stays too, with everything entered, and `error` of `FormShell` says why; on a page, an `Alert` over the save.
- **A form is left without saving** by "Cancel", and by Esc, a press outside and a swipe where the application lets them do the same: `node_modules/@verstat/ui/docs/components/form-shell.md`. When something has been entered, ask by `useConfirm` first. A page can be left by the navigation too, and the kit doesn't hold a person there: keep what was entered as a draft, or stop them by the router.

## What to say after an action

| What has happened | How it is said |
|---|---|
| It is done, and is seen by itself: a switch has moved, the new record is open | Nothing more |
| It is done, and isn't seen, or can be undone | A toast, with "Undo" where there is one |
| It goes on for more than a second or two, such as an export | One toast with `loading`, which turns into its result; its button is disabled for that time, as the toast shows the progress |
| It failed, and the person has moved on | A toast with `tone: "error"`, and "Try again" |
| It failed in a form | `errorMessage` of the field, or `error` of `FormShell`: it stays where it is read |
| It is so until something changes: a debt, a part that is waited for | `Alert`, over what it concerns |
| The state of one record | `Badge`, with a tone by its meaning: `node_modules/@verstat/ui/docs/components/badge.md` |

- **Undo rather than ask.** What can be given back is done at once, with an undo in a toast. `useConfirm` is only for what can't be: a question before every action is agreed to without being read. It names the thing, and what will be lost: "Clear the archive? 214 orders are deleted for good."
- **What nearly always works is shown at once,** before the server answers, such as a new status. If it fails, put the old one back, and say so by a toast.
- **An `Alert` isn't for a success:** it stays, and tomorrow it still says that something is saved.

## What isn't there yet, or at all

A list has four states besides its records, and each looks different: read for the first time, read again, empty, failed. Don't let a failure or a reading look like an empty list.

- Reading: `loading` of `Table` and `VirtualList`, `isLoading` of `PreviewShell`, in a form a skeleton in place of each field, under its label, and for a layout of your own `node_modules/@verstat/ui/docs/components/skeleton.md`.
- Nothing, nothing found, a failure, no access: `node_modules/@verstat/ui/docs/components/empty-state.md`.
- A button that was pressed shows its own `loading`. No spinner covers a page.

## A small word by something

| What it is | What to take |
|---|---|
| A status or a kind | `Badge` |
| A filter that is on, and can be taken off | `Chip` |
| How many | `Count`, or `itemCount` of a control |
| Who it is: a person, a company | `Avatar`, beside the name |
| Anything else about a record, such as a date or a city | Text, in `text-caption text-on-surface-variant` |
| A name and its value, in a list of them | `ValueList`: `node_modules/@verstat/ui/docs/components/value-list.md` |

A badge on every field makes none of them seen: a row has one or two.
