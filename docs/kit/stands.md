---
type: guide
description: Where the stands of the kit's components are — the tabs of the groups of the kit on the framework's site, in site/ at /kit/<group>/<component>, built for each release and as next from main — how to open one, and that a component and its stand change in one commit. Read before changing a component of the kit, or when a checklist sends you to its stand.
related: [docs/kit/README.md, docs/decisions/0056-framework-site.md, site/README.md, demo/README.md]
---

# The stands of the components

A stand is the page of a component on the framework's site, `/kit/<group>/<component>`, such as `/kit/dates/date-time-picker`: the component in its states, where a person tries it and runs its checklist of manual testing, `docs/kit/manual-tests/<component>.md`.

## Where they are

The site is in this repository, `site/` ([the site](../../site/README.md)). The stand of a component is its tab in a group of the kit, `site/src/pages/kit/<group>/`: the foundations — colors, shape and type, the theme and the palette, the answer to a press, icons, the environment — then input, dates and time, display, and overlays and the shell, each starting with the overview of its group. A stand links to the document of its component and to its checklist, as the build it is in has them.

Each release has a site of its own, built from its tag and never changed after it; `next` is the build of `main`. A stand of the code not released yet is on `next`, once the code is pushed; before that, a stand runs in development, `pnpm --filter verstat-site dev`. Why, and what else was considered: [0056](../decisions/0056-framework-site.md).

A stand shows a component alone. How the components look and work together is seen in the demo, an application in `demo/` that every build of the site holds at `/demo/` ([the demo](../../demo/README.md)).

## When you change a component

- A component and its stand change in the same commit: a new property or state is shown on the stand, a changed behavior or layout is changed there too, and a case of the checklist gets what it needs.
- The demo changes in that commit too, and the screens the component stands on are looked at: [keeping it up to date](../../demo/README.md#keeping-it-up-to-date).
- Run its checklist on the stand once the stand shows the change, as the section says: [the kit, for its developers](README.md).
