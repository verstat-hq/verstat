---
"@verstat/dataset": patch
---

The first release: records made ready to be shown — joined with others, filtered, sorted, grouped and totalled.

**What changes.** The package is published for the first time. A projection, `defineProjection`, joins the records of an entity with those they link to, and `defineFields` says what each field can do: be searched, filtered, sorted, grouped or totalled. Global filters, such as a period, decide what is read, `useLoader` reads it, and local filters narrow what came, with the number of records beside every option. The panels of all of it are here, and so are the state in the address of the page and the opening of a record by a link. A table and a list out of these parts are `@verstat/collection`; the parts are taken directly for a board, a map or a chart. Everything that was read is in the memory of the browser: a server that pages, sorts or filters by itself isn't supported. Its digest holds two rules: everything a projection is joined with is read in `loadData`; a projection and its fields are made outside of a component.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. Of the other packages only `@verstat/collection` needs it, so a project that takes neither has nothing to add.

**What to do.** Nothing, unless the user asks to show records with filters, sorting and groups. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/dataset/docs/install.md`. It stands on `@verstat/ui`, `@verstat/i18n`, `@verstat/api-client` and `@verstat/contract`; React Router is optional. For a table or a list go on with `node_modules/@verstat/collection/docs/install.md`.

**How to check.** As the last section of that procedure says; and, where `@verstat/method` is installed, `verstat check` finds the import of the digest.
