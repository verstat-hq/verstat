---
type: guide
description: Where the stands of the kit's components are — pages of the framework's site, still in the repository the framework came from at /kit/<module>/<component>, until the site of the nearest release is made here, before the first publication of the kit, with a site for each release from then on — and what an agent of the framework does until then when it changes a component that has a stand or a checklist. Read before changing a component of the kit, or when a checklist sends you to its stand.
related: [docs/kit/README.md, docs/decisions/0056-framework-site.md]
---

# The stands of the components

A stand is the page of a component on the framework's site: the component in its states, where a person tries it and runs its checklist of manual testing, `docs/kit/manual-tests/<component>.md`.

## Where they are

The framework's site, with the stands, is still in the repository the framework came from; its sources are not in this repository. There the stand of a component is the page `/kit/<module>/<component>`, such as `/kit/choice/date-time-picker`, as the checklists name it.

The site is made anew here, before the first publication of the kit, and from then on each release has a site of its own, built from its tag at the address `/<version>/` and never changed after the release; the root opens the latest release. The first site is that of the nearest release: the whole kit, values, i18n and the method, and nothing of the releases to come. Its stands of the kit are those of the old site, moved under the new structure: the foundations — colors, shape and type, the theme and the palette, icons and the environment — and four groups of components, input, dates and time, display, and overlays and the shell. A group is a module whose first tab is the overview of the group, and each component is a tab with its stand, which links to the document of the component and to its checklist at the tag of the release. The keys of the site are compared once, in every language of the site, and the site connects to the check of translations of `@verstat/i18n` as soon as it comes out. Why, and what else was considered: [0056](../decisions/0056-framework-site.md).

## When you change a component, until the site is here

- A component of the kit is changed here; its stand is changed where the site is.
- When you change a component that has a stand or a checklist, say in the report which stand needs a change, and what in it: a new property or state to show, a changed behavior or layout, a case of the checklist that the stand can't show yet.
- Run its checklist on the stand once the stand shows the change, as the section says: [the kit, for its developers](README.md).
