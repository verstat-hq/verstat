---
"@verstat/collection": patch
---

The first release: the records of an entity as a table on a wide screen and a list of cards on a phone.

**What changes.** The package is published for the first time. `useCollectionManager` reads the records and keeps the state, and `CollectionShell` draws the screen out of it: the title and the main action, the filters and the search, the sorting, the groups and the totals, the count, a record that opens, and what is said when there is nothing or it couldn't be read. The columns and the lines of a card come from one description of the fields; a value and a card can be drawn by the project. It is put together from the parts of `@verstat/dataset`, and an application installs both. It has no editing in the cells, no marking of several rows and no settings of the columns, and a board or a map isn't a view of it. Its digest holds one rule: an element around `CollectionShell` passes the height on.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. No other package needs it, so a project that doesn't take it has nothing to add.

**What to do.** Nothing, unless the user asks to add tables, lists or collections of records. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, and follow `node_modules/@verstat/dataset/docs/install.md`, then `node_modules/@verstat/collection/docs/install.md`. A `Table` of `@verstat/ui` that a project has already works as before: don't rewrite it in the installation, as the order is the user's decision.

**How to check.** As the last section of that procedure says; and, where `@verstat/method` is installed, `verstat check` finds the import of the digest.
