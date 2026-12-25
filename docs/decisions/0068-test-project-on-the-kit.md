---
type: decision
description: The repository holds a test project on the kit, demo/ — the application of a repair workshop that uses every public component of @verstat/ui in work a person would do, held by a test that fails when a component is left out; the same source is built twice, on the kit of the repository and on a release of it from npm, and a page switches between the two or lays one over the other. It is private, has no server and isn't published. Read before changing demo/, adding a component to the kit, or comparing the look of the kit with a release.
status: accepted
date: 2026-12-25
related: [docs/decisions/0067-look-of-the-kit.md, docs/decisions/0059-finished-whole.md, docs/kit/stands.md, docs/kit/making-a-component.md]
---

# 0068. A test project uses every component of the kit, on the new kit and on a release

## Context

The kit had stands: a page for each component, with its properties and its cases. A stand shows a component alone, and can't show whether the parts agree: a table beside its filters, a form in a sheet over a list, a preview with statuses and sums, the same screen in the hand and on a desktop. For the new look ([0067](0067-look-of-the-kit.md)) that agreement is the point.

On 2026-12-25, having approved the look, the maintainer asked for a small test project on the kit: think of an application whose functions put absolutely every component to use, to show what the kit makes, and perhaps with a switch between the old kit and the new one.

## Options

### More stands

- Nothing new to keep. But a stand has no work to do, and what is wrong between components stays unseen.

### A screen drawn by hand for the occasion

- The page on which the look was approved was one. It dies with its occasion, covers what its author remembered, and can't be held by a test.

### An application in the repository

- It uses the kit as a product does: through its public entries, its providers, its dictionaries and its documents, so it tries those too.
- It has to be kept: a change that breaks a component's interface breaks it, in the same commit.

## Decision

An application, `demo/`: a repair workshop, with its orders, calendar, clients, stock, reports and settings. The maintainer asked for it; what it is about and how it is built was left to the agent.

- **Every public component is used in work a person would do,** not in a list of samples. A test reads what the kit exports and fails when a component isn't used, so a new component of the kit comes with its place in the application.
- **One source, two kits.** The application is built on the kit of the repository, and once more on a release of it from npm, installed beside it under another name. What differs between the two in the code, a property the release doesn't have, stands in one module with two forms. The types are checked against the kit of the repository.
- **A page holds the two together:** it switches from one to the other, or lays them over one another with an edge that is dragged, on a desktop and on a phone, in both themes, and with another color of the product.
- **The release to compare with is chosen, not followed.** It is 0.2.0, whose look is the one before; 0.3.0, released while the new look waited in its branch, left the kit as it was. It is changed when there is another look to compare, and the switch goes when nothing is worth comparing.
- **No server and no storage of records.** The records are generated when the page opens, and invented: nothing of a real business is in them.
- **It isn't published to npm** and isn't a part of the framework's site. Its build knows no address, so it can be opened from any place.

## Consequences

- A change of the kit that breaks its interface breaks the check of the types here, before a product meets it.
- The gate checks, tests and builds one more package, twice.
- The application isn't an example of structure for a product: it has no data layer and no routes of its own, which a product takes from `@verstat/api-client` and its router.
- The stands stay: a property of one component, and the case of a checklist, are tried there ([the stands](../kit/stands.md)).
