---
type: guide
description: The address of a screen — what the filters and the open records write into the query of the page, the adapter of React Router, useReactRouterAddress, an address over another router by the contract ScreenAddress, why closing an overlay is sometimes a step back and what the mark is for, and what is lost without a router. Read before you connect the address in an application, or when "Back" of the browser or a link of a screen does something unexpected.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/global-filters.md, node_modules/@verstat/dataset/docs/previews.md, node_modules/@verstat/dataset/docs/install.md]
---

# The address of a screen

What a person chose in the global filters and which record is open live in the query of the page, so a refresh and a link bring them back. The keys begin with the area of the component, its `scope`:

| Key | What it is |
|---|---|
| `orders.q` | what was changed in the global filters |
| `orders.preview` | the open preview, the identifier of the record |
| `orders.edit` | the form of editing inside that preview |
| `orders.create` | the form of creating |

The local filters, the search among what was read, the sorting and the groups aren't written there.

## React Router

The adapter is an entry of its own, and only a project that takes it needs `react-router` 7:

```tsx
import { DatasetProvider } from "@verstat/dataset";
import { useReactRouterAddress } from "@verstat/dataset/react-router";

<DatasetProvider previews={previews} selects={selects} useAddress={useReactRouterAddress}>
	{children}
</DatasetProvider>;
```

`useAddress` is given the hook itself, without calling it. The provider may stand above the router: the hook is called from the screens inside.

## Another router

Write one hook that gives a `ScreenAddress`:

| Field | What it is |
|---|---|
| `search` | the query of the present entry of the history, `URLSearchParams`. The same object until the address changes |
| `mark` | the mark of that entry, or `null` |
| `navigate(search, { replace, mark })` | goes to a new query, as a new entry or in place of the present one, and keeps `mark` with the entry |
| `back()` | a step back |

**The mark has to be kept with the entry of the history,** as `state` of an entry is, and not in a variable: it has to live through a refresh of the page and a move forward.

It says that the entry was added by opening an overlay, and that nothing else has changed since. By it closing knows what to do:

- An overlay that was opened here is closed by a step back. Otherwise the history would gather equal entries of the screen, and "Back" after each closed record would lead nowhere at first.
- One opened by a link has no mark. A step back would lead off the page, so its key is taken off by a replacement.
- When a filter is changed while a record is open, the mark goes away, since a step back would undo the filter too.

Two changes in one handler add up, such as a filter and an open record by one press.

## Without a router

Without `useAddress` the same state lives in memory, and everything works: a record opens, closes and changes. What is lost is a link to an open record or a chosen period, a refresh, and "Back" of the browser, which knows nothing of them. The memory is common to the parts on the screen, and is forgotten when the last of them leaves.
