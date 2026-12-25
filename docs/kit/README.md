---
type: guide
description: The documents of the kit, @verstat/ui, for whoever develops it in this repository, which projects don't get — the checklists of manual testing of its components, the stands they run on, on the framework's site in site/, built for each release, and how a component of the kit is made. Read before changing or adding a component of the kit, or when checking one by hand.
related: [docs/packaging.md]
---

# The kit, for its developers

What a project needs of the kit ships with the package: its documents are in `packages/ui/docs/`. This section holds what only the development of the kit needs.

- `manual-tests/` — a checklist of manual testing for each component whose behavior a test in code can't hold: the keyboard of a phone, gestures, the scrolling of a page, the time zone of a saved moment. Each case is a row of its table, run on the component's stand on the framework's site, a page `/kit/<group>/<component>`. The cases have no item numbers: a case is named by its checklist and its row, "case 3 of the checklist of DatePicker".
- `making-a-component.md` — how a component of the kit is made: the boundary by the four questions, the prohibitions, the folders, the steps, a sample component, and its document, checklist and stand.
- `stands.md` — where the stands are, the tabs of the groups of the kit on the framework's site in `site/`; how to open one; and that a component and its stand change in one commit.

The demo, where every component of the kit is at work in one application, is in `demo/`, and changes with the kit too: [the demo](../../demo/README.md).

Run a component's checklist after a change of its behavior or its layout, and write in the report which cases passed, on which device and browser.
