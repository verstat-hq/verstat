---
"@verstat/ui": patch
---

`CheckboxGroup` takes a search over its options, `searchable`, and a button that chooses their order, `orders`.

**What changes.** `searchable` puts a search over the list: `"auto"` when there are more than ten options, `true` always. It looks in the label and the description, and what is ticked stays ticked while it isn't seen. `orders` puts a button beside the search, with the names of the orders; the group asks by `onOrderChange`, and shows `items` as they come, so whoever gives them sorts them. Without these properties nothing is different.

**Where to find it.** `<CheckboxGroup` with a list that grows with the data: customers, tags, technicians. And a search of your own written over such a group.

**What to do.** Nothing is required. Give a long group `searchable="auto"`, and take away a search of your own over it. The order: "A long list" in `node_modules/@verstat/ui/docs/components/checkbox.md`. For `orders` a dictionary of `ui` of your own needs `checkboxGroup.order` and `checkboxGroup.orderIs`: see them in `uiLocales.en`.

**How to check.** With more than ten options a search stands over the list; type a part of a name, and tick what is found.
