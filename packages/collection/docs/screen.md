---
type: guide
description: CollectionShell, the screen of a collection — what stands where on a wide screen and on a phone, every property of it, the main action and how it says that it can't be used now, the menu of a record, the words of an empty collection and the three reasons why there are no records, a failed reading with and without records on the screen and one message for one failure, what is remembered and until when, where the screen scrolls and what a wrapper around it has to be, and what is shown now for an export. Read when you put a collection on a page, or when its screen does something unexpected.
related: [node_modules/@verstat/collection/docs/collection.md, node_modules/@verstat/collection/docs/manager.md, node_modules/@verstat/collection/docs/values.md, node_modules/@verstat/dataset/docs/local-filters.md, node_modules/@verstat/dataset/docs/ordering.md, node_modules/@verstat/ui/docs/components/app-shell.md, node_modules/@verstat/ui/docs/components/table.md, node_modules/@verstat/ui/docs/components/virtual-list.md]
---

# The screen of a collection

`CollectionShell` draws everything around the records, the same for every collection, out of what the manager gives.

```tsx
<CollectionShell
	collection={collection}
	title={t("orders")}
	searchPlaceholder={t("orderSearch")}
	primaryAction={{ label: t("newOrder"), onClick: collection.create.open }}
	itemName={(order) => order.number}
	empty={{ icon: ClipboardList, title: t("noOrdersYet"), description: t("noOrdersHint") }}
	rowMenu={(order) => ({
		label: order.number,
		items: [{ label: t("copyNumber"), icon: Copy, onSelect: () => copy(order.number) }],
	})}
/>
```

## What stands where

| | A wide screen | A phone |
|---|---|---|
| The title | the first line | only for a screen reader: the header of the application has named the screen |
| The main action | a button to the right of the title | an icon in the toolbar |
| The global filters | a panel with their controls | a pinned line with what is loaded, and a sheet |
| The search | a field in the line of the filters | the magnifier of the toolbar, which opens into a field |
| The local filters | "Filter" and chips of what is chosen | "Filters" in the toolbar opens a sheet, and chips stand over the list |
| The sorting and the groups | "Table settings", with the density and the look of the groups | "List settings" in the toolbar |
| The count | a line under the filters, with "Collapse all" when there are groups | over the top of the list; it hides on the way down |
| The records | a table: a press on a header sorts, on a row opens the record | cards: a press opens the record |

What a collection doesn't have takes no room: no fields with a filter, and there is no button of the filters.

**Which of the two it is, is decided by the layout of the application,** `EnvironmentProvider` of the kit, and not by the width of the component. Everything a person chose lives through a turn of a tablet.

## The properties

| Property | What it is |
|---|---|
| `collection` | what `useCollectionManager` gave |
| `title` | what records these are |
| `searchPlaceholder` | what is searched here: "Search by a number or a customer". Without it, common words |
| `primaryAction` | `{ label, onClick, icon, disabled }`, usually to create |
| `itemName` | what a record is called in one short line, `(item) => item.number`: a screen reader calls the card of a phone by it, and not by everything written there. Without it a card is called as its menu is, by the `label` of `rowMenu` |
| `rowMenu` | what can be done with a record without opening it: `(item) => ({ label, items })`, by `⋯` and by the right button of a mouse. `label` is the name of the record, and `⋯` is called by it too: "Actions: R-1024". It is asked for every record on the screen, so it only puts the items together. A press on it doesn't open the record |
| `empty` | `{ icon, title, description }` for a collection that has no records yet |
| `card` | a card of your own on a phone: `node_modules/@verstat/collection/docs/values.md` |
| `sortWords` | the words of the directions of a field: `{ price: { desc: t("expensiveFirst"), asc: t("cheapFirst") } }`. Without them, words by the kind of a value |
| `groupDisplay` | where the name of a group stands in the table at the start: `"rows"`, on a line of its own over the totals, or `"column"`, in a column on the left. A person changes it in "Table settings" while the table is grouped |
| `onShownChange` | what is shown now has changed |

**A main action that can't be used now says why:** `disabled: !canAdd && t("limitReached")`. The button stays, turned off, with that as its hint. `disabled: true` doesn't compile. When a person mustn't create at all, leave `primaryAction` out.

**What is shown now:** `onShownChange({ items, groupCount })` gives the records after the search and the filters, in the order of the screen, each once, those of collapsed groups too. It is for an export of what a person sees, or for a count somewhere else.

## Where it scrolls

- **On a wide screen the table scrolls,** and the title and the filters stay. The shell asks `AppShell` of the kit for the whole height by itself.
- **On a phone the page scrolls,** and the toolbar floats over the list.

So make `CollectionShell` the screen itself. A wrapper around it, such as one that puts a line above, has to pass the height on: `className="flex min-h-0 flex-1 flex-col"`. In a wrapper without it the table grows to all its rows, and those below the window can't be reached: nothing scrolls. With a few records of a developer it isn't seen. On a phone nothing above it in the page may have `overflow-hidden`, or what is pinned would hold no more. Outside of `AppShell` the project gives a column with a height by itself.

A person is brought back to the top only when the global filters are applied, since that is a new list. The local filters, the sorting and another reading leave the scroll as it is. A record opened by a link is found in the list and highlighted for a moment, and its groups are expanded for it.

## What is remembered

| What | Until when |
|---|---|
| The global filters, an open record, the form of creating | in the address: a refresh, a link and "Back" keep them |
| The search, the local filters, the sorting, the groups, the density | until the screen is left |

## When there are no records

It says why, and the three reasons aren't mixed up:

| What has happened | What is said | The button |
|---|---|---|
| The search and the local filters left none | "Nothing found" | "Reset filters", or "Clear the search" when there is only a search |
| There are none by the global filters, any that has a value, the one it starts with too | "No records", with the conditions in words | — |
| There are none, and no global filter has a value | `empty`, or "No records yet" | the main action, when it can be used |

Give `empty` to every collection that a new user sees first: it says what will be here. **A collection with a required filter, such as a period, never shows it:** the period always has a value, so the words are about the period. A filter fixed by the place of the call doesn't count: it can't be changed there.

## When it couldn't be read

- **There is nothing to show:** the failure stands in the place of the records, with "Try again". The filters stay.
- **There are records:** they stay, and a message with "Try again" says that they weren't read again. After a change of a global filter it says that these are the records by the former one, and so does the line of the count, "“Last month” didn't load, this is “Last 30 days”", with "Try again": the message can be closed, and the line stays until a reading succeeds.
- **It isn't allowed:** the former records go, and there is no button, since there is no use in it. Check the permission before you show the page: this is what is left when the check was forgotten.

The words of a server are never shown: they are for the developer.

**One failure, one message.** The hooks of the entities tell `onError` of the application of every failure too, and it would show one message more for each lookup. `isCollectionRead(report)` says that the collection tells of it by itself: `node_modules/@verstat/collection/docs/install.md`.
