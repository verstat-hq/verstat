---
"@verstat/ui": minor
---

An empty state that says what to do, a skeleton in the shape of what comes, and records that stay bright while they are read again.

**What changes.**

- **`EmptyState`** is new: what stands in place of records when there are none, with an icon in a circle, a title, a line about why, one action and a quieter second one. `tone="error"` is for what couldn't be read. When its button goes by being pressed, the focus stays in the place.
- **`Skeleton`, `SkeletonGroup` and `LoadingBar`** are new: the places of what hasn't come yet, and a line over what is read again. Both come after 200 ms, so a quick answer shows neither. **`configureSkeleton({ motion })`** sets for the whole application how a skeleton moves: `"breathe"`, the default, `"gleam"` or `"still"`.
- **`Table` and `VirtualList`** take `empty`, what stands in place of the rows, an `EmptyState`; `emptyText` stays, and is drawn as its title. `VirtualList` takes `renderSkeleton`, the skeleton of its row. By `loading` a table without rows shows a skeleton in its own columns, and rows that are read again no longer fade: a thin line runs over them.
- **The edge of a pinned column of `Table`** has a hairline and a soft shade while something lies under it.
- **`PreviewShell`** shows a skeleton while it is reading, and an empty state for an error and for a record that isn't found. A record deleted from its own preview no longer shows "Record not found" while the preview closes.
- **The kit's dictionary** has one more key, `preview.notFoundText`.

An application has to change something in two cases only: it translates the kit into a language of its own, or its tests look at how loading was drawn.

**Where to find it.**

1. A language that the application translates the kit into itself.
2. Tests that look for the text "Loading..." in a preview as soon as it opens, or for `opacity-55` or `animate-pulse` in a table or a list.
3. Lists, tables and screens that say "no records" by a line of text: `emptyText=`, `length === 0`. Placeholders made by hand: `animate-pulse`, components named by the word `Skeleton` or `Placeholder`. Errors of reading in place of a list.

**What to do.**

1. Add the key to that translation: the second line under "Record not found", why it may be so.
2. Look for `aria-busy` of the table or the list, or for `[data-skeleton]`. The text of a skeleton is there 200 ms later.
3. Offer the user to replace them, and do it on their word: `node_modules/@verstat/ui/docs/components/empty-state.md`, `node_modules/@verstat/ui/docs/components/skeleton.md`. The texts and the actions of the empty states are the product's. Show the user a skeleton in one of their screens, and ask whether it suits them that it breathes.

**How to check.** The tests named above pass. In the browser, with the network slowed down, open a table and a preview: a skeleton comes in place of the records. Read the table again: its rows stay as they are, under a line. Search for what isn't there.
