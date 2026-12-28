---
type: component
description: Menu and ContextMenu — what can be done with a record, as one list of items given as data; a panel at a button or at the pointer by a right click, a sheet on a phone, with groups, a choice of one or marks, a reason for what can't be done now, and the keyboard of a menu. Read before you write a menu of actions, a ⋯ of a record or a menu by a right click; for a row of a table see rowMenu of Table.
---

# Menu

What can be done with a record. The items are data, one list, and the component draws them by the place: a panel at a button, a panel at the pointer on a right click, a sheet in the layout of a phone.

| What is needed | What to take |
|---|---|
| A menu at a button: `⋯` of a card, a button with an arrow | `Menu` |
| The same by a right click on the card | `ContextMenu` around it, with the same items |
| A menu of a row of a table, by `⋯` and by a right click | `rowMenu` of `Table`: `node_modules/@verstat/ui/docs/components/table.md` |
| A value of a form, chosen from a list | `Select`: `node_modules/@verstat/ui/docs/components/select.md` |
| A panel with anything else in it | `Popover`: `node_modules/@verstat/ui/docs/components/popover.md` |

## Examples

```tsx
import { IconButton, Menu } from "@verstat/ui";
import { CalendarClock, Ellipsis, Phone, Trash2 } from "@verstat/ui/icons";

<Menu
	label={t("orderNumber", { id: order.id })}
	trigger={<IconButton icon={Ellipsis} label={t("actions")} />}
	items={[
		{ label: t("move"), icon: CalendarClock, disabled: order.isDone && t("alreadyDone"), onSelect: move },
		{ label: t("call"), icon: Phone, caption: client.phone, onSelect: call },
		{ items: [{ label: t("delete"), icon: Trash2, danger: true, onSelect: remove }] },
	]}
/>
```

An item that stands by itself and a group go into one list. Groups are set off from what is beside them by a line.

A record that has a menu in several places gets it from one function, and every place spreads it:

```tsx
import { Card, ContextMenu, IconButton, Menu, type MenuContent } from "@verstat/ui";

function useClientMenu(): (client: Client) => MenuContent {
	return (client) => ({ label: client.name, items: [/* … */] });
}

const menu = menuOf(client);

<ContextMenu {...menu}>
	<Card interactive onClick={open}>
		<Card.Header
			title={client.name}
			action={<Menu {...menu} trigger={<IconButton size="sm" icon={Ellipsis} label={t("actions")} />} />}
		/>
	</Card>
</ContextMenu>
```

A group may be a choice: of one, as a status, or of many, as the columns of a table. Marks of `many` leave the menu open:

```tsx
items={[
	{
		label: t("status"),
		choice: "one",
		items: statuses.map((status) => ({
			label: status.title,
			icon: status.icon,
			checked: status.value === order.status,
			onSelect: () => setStatus(status.value),
		})),
	},
]}
```

## Properties

### `Menu`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | required | Whose menu it is: the name for a screen reader, and the title of the sheet on a phone. The name of the record, not "Actions". Where the whole menu is one choice, such as an order, give the group the same `label`: the sheet says it once |
| `items` | `readonly (MenuItem \| MenuGroup)[]` | required | What is in it, in the order to show |
| `trigger` | `React.ReactElement` | required | The button. It must take a `ref` and the props of a button. Nothing is put around it |
| `align` | `"start" \| "center" \| "end"` | `"end"` | Which edge of the panel is aligned with the button |
| `side` | `"top" \| "bottom"` | `"bottom"` | On which side of the button the panel opens; without room there, on the other one |
| `onOpenChange` | `(open: boolean) => void` | — | The menu has opened or is closing: to light the record it belongs to |

The menu holds its own state. It has no root element of its own, so it takes no `ref` and no attributes.

### `ContextMenu`

`label`, `items` and `onOpenChange`, as in `Menu`, and `children`: one element that is right-clicked, which takes the handlers of a native element. Nothing is put around it.

### `MenuItem`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | required | A verb, for an action. Two lines at most |
| `onSelect` | `() => void` | required | Called when the item is chosen; on a phone, once the sheet has left |
| `icon` | `LucideIcon \| React.ReactNode` | — | An icon of `@verstat/ui/icons`, or a ready node |
| `caption` | `string` | — | The second line: a phone, an address, what will happen |
| `trailing` | `string` | — | A short text at the right edge: the keys that do the same, a number. The menu only shows the keys, and doesn't listen to them |
| `checked` | `boolean` | — | In a group with a `choice`, whether the item is chosen |
| `danger` | `boolean` | — | What it does destroys: it is red. Put it last, in a group of its own |
| `disabled` | `boolean \| string` | — | It can't be done now. A string says why, in place of the second line |
| `lang` | `string` | — | The language of `label`, where it isn't that of the interface |

### `MenuGroup`

| Field | Type | Meaning |
|---|---|---|
| `items` | `readonly MenuItem[]` | Required. A group without items isn't drawn |
| `label` | `string` | The title above them |
| `choice` | `"one" \| "many"` | The items are a choice, with a check at the chosen ones |

## Behavior

- **The keyboard.** The arrows go round the items, `Home` and `End` to the edges, the first letters of a name to its item; `Enter` and `Space` choose, `Esc` and `Tab` close. The arrow down on the button opens the menu at the first item, the arrow up at the last one. The focus comes back to where it was, and before `onSelect`: a window that an item opens gives it back there too.
- **What can't be done now keeps its place** and is reached by the arrows, so that its reason is read. Give the reason, and don't hide the item: a menu whose items come and go has to be read anew each time.
- **The menu of the browser stays** on a link, in a field, on text a person has selected, and with `Shift`: it has what ours doesn't. A long press of a finger opens no menu: it selects text.
- **A menu at the pointer goes away with a scroll,** and one longer than its room scrolls inside.
- **By a right click alone nothing is found:** no sign says that the menu is there, and a phone has no right click. Give the same items to a button too.
- **There are no menus inside menus.** A group with a title does their work, and a phone has no place for them.

The layout of a phone comes from `EnvironmentProvider`. Without it, the menu is always a panel.
