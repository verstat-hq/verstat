---
type: guide
description: The documents of the kit, @verstat/ui, for whoever develops it in this repository — the checklists of manual testing of its components on their stands, which projects don't get. Read before changing a component of the kit that has a checklist, or when checking one by hand.
related: [docs/packaging.md]
---

# The kit, for its developers

What a project needs of the kit ships with the package: its documents are in `packages/ui/docs/`. This section holds what only the development of the kit needs.

- `manual-tests/` — a checklist of manual testing for each component whose behavior a test in code can't hold: the keyboard of a phone, gestures, the scrolling of a page, the time zone of a saved moment. Each case is a row of its table, run on the component's stand on the framework's site, a page `/kit/<module>/<component>`. The cases have no item numbers: a case is named by its checklist and its row, "case 3 of the checklist of DatePicker".

Run a component's checklist after a change of its behavior or its layout, and write in the report which cases passed, on which device and browser.
