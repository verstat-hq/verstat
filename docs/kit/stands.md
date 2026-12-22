---
type: guide
description: Where the stands of the kit's components are — the pages /kit/<module>/<component> of the framework's site, which is still in the repository the framework came from and moves here right after the first release of the kit, all but the workspaces of the collection and of entities, with the live form — and what an agent of the framework does until then when it changes a component that has a stand or a checklist. Read before changing a component of the kit, or when a checklist sends you to its stand.
related: [docs/kit/README.md, docs/decisions/0056-framework-site.md]
---

# The stands of the components

A stand is the page of a component on the framework's site, `/kit/<module>/<component>`, such as `/kit/choice/date-time-picker`: the component in its states, where a person tries it and runs its checklist of manual testing, `docs/kit/manual-tests/<component>.md`.

## Where they are

The framework's site, with the stands, is still in the repository the framework came from; its sources are not in this repository. It moves here right after the first release of the kit: the stands of the kit, the foundations, the overview, the pages about the server, and its shell. Two workspaces stay there, each whole, and move later, with the packages of screens and of the UI by model, on which they stand: the collection, and the workspace of entities — the screens of a tenant, the pages of forms and of selects with the live form, and the pages of the data layer and of the preview. On the moved site each of the two is marked once as moving later. The move doesn't wait for the check of translations: at the move the keys of the site are compared once, in every language of the site, and the site connects to the check of `@verstat/i18n` as soon as it comes out. How the site is deployed from here is decided at the move. Why, and what else was considered: [0056](../decisions/0056-framework-site.md).

## When you change a component, until the site moves

- A component of the kit is changed here; its stand is changed where the site is.
- When you change a component that has a stand or a checklist, say in the report which stand needs a change, and what in it: a new property or state to show, a changed behavior or layout, a case of the checklist that the stand can't show yet.
- Run its checklist on the stand once the stand shows the change, as the section says: [the kit, for its developers](README.md).
