---
"@verstat/ui": patch
---

The first release: the React kit — the components of an interface, the shell of an application, the pickers of dates and times, a light and a dark theme of semantic tokens on Tailwind CSS 4, and its dictionary in Ukrainian, English and Russian.

**What changes.** The package is published for the first time. It gives a React front end its components, from a button to the table, the chart and the dialogs; `AppShell`, the navigation of an application on a wide screen and on a phone, where the page scrolls and the bars of the browser collapse; `Table` and `VirtualList` for tens of thousands of records, the list in an area of its own or with the page; the pickers of dates, times, durations and ranges, which work in the time zone the product sets; and the roles of color, radius and shadow by which the product's palette and the dark theme reach every component. Its digest holds two rules: colors and radii only by the roles, and no more than five modules in a workspace.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. `@verstat/method` doesn't need it, so a project that uses the method alone has nothing to add.

**What to do.** Nothing, unless the user asks to add the kit. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add the kit with `@verstat/i18n` and `@verstat/values` at the same exact version, and follow `node_modules/@verstat/ui/docs/install.md`, which says in what order. It needs React 19, Tailwind CSS 4.1 or a later 4, i18next 26, react-i18next 17 and zod 4 from the front end, not a later major of i18next or react-i18next, and `viewport-fit=cover` in the `<meta name="viewport">` of the page, without which nothing keeps clear of the safe areas of a phone, and no error says so.

**How to check.** As the last section of that procedure says: the front end builds, and a screen with a component of the kit has its styles in both themes and its words in the language of the interface.
