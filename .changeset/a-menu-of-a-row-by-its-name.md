---
"@verstat/ui": minor
---

The `⋯` of a row of `Table` is called by its row, "Actions: R-1024", and not "Actions" in every row.

**What changes.** A screen reader read the same name at every row. Now the name of the button has the `label` that `rowMenu` gives for the menu. So the table calls `rowMenu` for every row it draws, and not only for the one whose menu is opened. Besides, a `Menu` that opens as a sheet on a phone no longer repeats its title over a group called the same.

**Where to find it.** Each `rowMenu=` of a `<Table`, and tests that find the button by the name "Actions", "Дії" or "Действия".

**What to do.**

1. See that `label` in each `rowMenu` names the record: its number, or its name.
2. See that `rowMenu` only builds the list: no requests and no change of a state in it.
3. In tests, look for the name with the record: `getByRole("button", { name: "Actions: R-1024" })`.
4. A dictionary of `ui` of your own, for another language or in place of the kit's: add `records.actionsOf`, "Actions: {{label}}".

**How to check.** The tests pass. In the inspector of accessibility, the `⋯` of two rows have different names.
