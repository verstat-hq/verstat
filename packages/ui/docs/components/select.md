---
type: component
description: Select — a field that picks one item or several from a list, in a popover on a desktop and in a bottom sheet on a phone, with a virtualized list, a search line, loading, a button of an action and FormField built in; and SelectBaseProps, which a select written over it takes whole. Read before you let a user pick from a list, or write a select of your own over Select.
---

# Select

A field that picks from a list. The list is virtualized, so its size is not limited.

- It takes every property of `FormFieldProps` — `label`, `required`, `helperText`, `errorMessage`, `fullWidth` and the others — and wraps itself in `FormField` when it needs one.
- It works on its own, `<Select label="…" />`, and inside a parent `<FormField>`.
- In the layout of a desktop the list opens in a Radix `Popover` under the trigger; in that of a phone, in a `BottomSheet` that slides up from the bottom of the screen. The layout mode is that of the environment, `useLayoutMode()`, by which `AppShell` draws its navigation too, so a `Select` needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.
- **It knows nothing of where its items come from.** `items`, `loading` and `action` come from outside, and the component only shows them.

## Examples

```tsx
import { Select } from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";

const categories = [
  { id: "1", name: "Books" },
  { id: "2", name: "Music" },
  { id: "3", name: "Films" },
];

// A single choice, with a label, required
<Select
  items={categories}
  itemValue="id"
  itemLabel="name"
  value={selectedId}
  onChange={setSelectedId}
  label="Category"
  placeholder="Choose a category"
  required
/>

// A multiple choice
<Select
  items={categories}
  itemValue="id"
  itemLabel="name"
  value={selectedIds}
  onChange={setSelectedIds}
  multiple
  label="Categories"
/>

// The second line of an item, and loading
<Select
  items={contacts}
  itemValue="id"
  itemLabel="fullName"
  itemCaption="phone"
  loading={isLoading}
  label="Contact"
/>

// An action next to the trigger: the component doesn't know what it means
<Select
  items={tags}
  itemValue="id"
  itemLabel="name"
  action={{ icon: <Plus size={16} />, label: "Create", onClick: openForm }}
  label="Tag"
/>
```

## Two types of properties

The properties are split into two interfaces:

- **`SelectBaseProps`** — everything that is **not** about the data: the look, the value, the states, the action. A wrapper over `Select`, such as a select bound to a source of data, takes this type **whole** and doesn't declare its properties again. It names the state it holds, so that its `onChange` gives a value of that type: `SelectBaseProps<string | null, false>` for one identifier or none, `SelectBaseProps<string[], true>` for several. The second place says whether the choice is multiple, the third, whether it can be reset; not named, either may be.
- **`SelectProps<T>`**, which extends it — adds the data: `items`, `itemValue`, `itemLabel`, `itemCaption`, `itemCount`.

A new property of the look added to `SelectBaseProps` reaches every wrapper by itself.

`@verstat/ui` exports these types, `SelectAction`, `SelectValue` and `Chosen`, the type of what `onChange` gives, and `triggerVariants`: the `cva` classes of the trigger, by `variant` and `triggerSize`.

## Properties

### `SelectProps<T>` — the data

| Property | Type | Default | Meaning |
|---|---|---|---|
| `items` | `T[]` | required | The items, as objects |
| `itemValue` | `keyof T & string` | required | The key of an item's value |
| `itemLabel` | `keyof T & string` | required | The key of an item's displayed text |
| `itemCaption` | `keyof T & string` | — | The key of an item's second line, such as a phone or a price |
| `itemIcon` | `keyof T & string` | — | The key of an item's icon before its label: an icon of `@verstat/ui/icons`, as `EnumOption` holds it, or a ready node. Not named, no icon |
| `itemCount` | `keyof T & string` | — | The key of the number by the label: how many records the option has. `Count` draws it as a quiet figure at the end of a row of the list, left of the column of the check mark: `node_modules/@verstat/ui/docs/components/count.md`. The place of the check mark is kept in an unselected row too, so the numbers and the check marks stand in even columns. The field shows no number for the selected item. Not named, no number |

### `SelectBaseProps` — everything else

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `SelectValue \| SelectValue[] \| null` | — | The selected value, or the selected values in a multiple choice; `SelectValue` is `string \| number` |
| `onChange` | `(value) => void` | — | Called with the new value, of the type of the state in `value`: with a `Status \| null` there, a `Status`, and `null` only with `clearable`; an array of them in a multiple choice |
| `multiple` | `boolean` | `false` | Turns the multiple choice on; an array in `value` turns it on too |
| `clearable` | `boolean` | `false` | Allows a reset: a button next to the trigger clears the value, to `null` or to `[]`, and in a single choice a second click on the selected item clears it too |
| `placeholder` | `string` | `ui:select.placeholder` | The text when nothing is selected: "Choose". Where an empty select means something, say it: "Any client", "Without a category" |
| `loading` | `boolean` | `false` | The items are loading: the trigger is disabled, and the panel says so |
| `loadingText` | `string` | `ui:select.loading` | Overrides the text of loading |
| `emptyText` | `string` | `ui:select.empty` | Overrides the text of an empty list |
| `searchable` | `boolean \| "auto"` | `"auto"` | A search line in the panel. `"auto"` shows it when the list is longer than six items |
| `searchPlaceholder` | `string` | `ui:select.searchPlaceholder` | The placeholder of the search line |
| `action` | `SelectAction` | — | A button of an action next to the trigger |
| `variant` | `"outlined" \| "filled"` | `"outlined"` | The look of the trigger |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The height of the field: 28, 36 or 44 px under a mouse, 36, 44 or 52 under a finger, by itself |
| `disabled` | `boolean` | `false` | Disables the field |
| `fullWidth` | `boolean` | `true` | Stretches the field to the width of its container |
| `id` | `string` | generated | The id of the trigger |
| `label` | `string` | — | The label of the field |
| `aria-label` | `string` | — | The name for a screen reader where no `label` is seen, such as "Status" over a list; what is chosen is read after it. On a phone it is the title of the sheet. A visible `label` wins |
| `required` | `boolean` | `false` | Marks the field as required, with a red `*` |
| `helperText` | `string` | — | A hint under the field |
| `errorMessage` | `string \| string[]` | — | The text of an error; its presence is the error state |
| `containerClassName` | `string` | — | Classes of the field's wrapper, and the place of its width, such as `w-80` |

`ui:` names a key of the kit's dictionary. Outside a parent `FormField`, the select wraps itself in one when it has a `label`, a `helperText`, an `errorMessage`, `required` or a `containerClassName`. Inside a `FormField`, it takes the id, the hint, the error and the disabled state from it.

### `SelectAction`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `icon` | `ReactNode` | required | The content of the button, usually an icon |
| `onClick` | `() => void` | required | The click handler |
| `label` | `string` | required | The label for a screen reader and for the tooltip |
| `position` | `"append" \| "prepend"` | `"append"` | On which side of the trigger: after it or before it |
| `disabled` | `boolean` | `false` | Disables the button while the field works. A disabled field, or a disabled `FormField` around it, disables it by itself; `loading` doesn't |

The action is **nameless in its meaning**: the component doesn't know whether it creates an item, opens a directory or does something else. The caller gives it its meaning.

## Variants

- `variant="outlined"` — a trigger with a border on every side; `variant="filled"` — a filled trigger with a line under it.
- `size`: `sm`, `md` and `lg`; the button of the action takes the same size.

## The states of the list

| Condition | What the panel shows |
|---|---|
| `loading` | the text of loading; the trigger is disabled, with `aria-busy` |
| `items.length === 0` | the text of an empty list |
| nothing matches the query of the search | the text `ui:select.noMatches` |
| otherwise | the virtualized list of the options |

## Virtualization

Only the visible rows are in the DOM, so the size of the list is limited by the data and not by the rendering, and no pagination on the server is needed. The height of a row is measured as it is, so an option may have a second line, `itemCaption`.

The label of an option takes up to two lines, and its caption, `itemCaption`, one under it; a longer text ends in an ellipsis, and so does the chosen value in the field, which has one line. The icon and the check mark stand at the first line. The chosen option has the check mark and a heavier text, and no fill: a filled row is the one under the pointer.

## The keyboard

- `Enter`, `Space`, `ArrowDown` and `ArrowUp` on the closed trigger open the panel.
- `ArrowDown` and `ArrowUp` move through the options: a row is first brought into the window of the virtualization, then it gets the focus.
- `Enter` and `Space` select the option in focus.
- `Escape` closes the panel.
- In the search line, the arrows and `Enter` act on the list, and everything else is typed.

## Search

The search line filters **the loaded list**: there is no search on the server, and the component searches the items it is given.

It matches the label and the second line at once: people search by a phone as often as by a name, and both lines are on the screen anyway. A number is found however it is grouped, in the line or in the query: `0671234567` finds `+380 67 123 4567`, and `1250` finds `1 250 ₴`.

**It appears by the length of the list,** from the seventh item. `searchable` turns it on or off by force.

A query lives for one opening of the panel. An empty result of the search and an empty list are **different messages**.

## Inside a modal dialog

On a desktop, when the select is inside a modal dialog, its popover is put into the dialog rather than into `body`: the dialog blocks scrolling everywhere outside itself, and a list outside it would not scroll with the wheel.
