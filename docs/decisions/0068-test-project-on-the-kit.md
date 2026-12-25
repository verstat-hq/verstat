---
type: decision
description: The repository keeps a demo of the kit, demo/ — the application of a repair workshop that uses every public component of @verstat/ui in work a person would do; it is kept up to date by the gate, whose tests fail when a component is left out or a screen breaks, by the rule that a change of the kit changes the demo in the same commit, and by the framework's site, which holds the demo of each release and of main at /<version>/demo/. It stood on two kits at first, the one of the repository and 0.2.0, to compare their looks, and stands on one since. Read before changing demo/, adding a component to the kit, or changing how the demo is built or shown.
status: accepted
date: 2026-12-25
related: [docs/decisions/0067-look-of-the-kit.md, docs/decisions/0056-framework-site.md, docs/decisions/0059-finished-whole.md, docs/kit/stands.md, docs/kit/making-a-component.md]
---

# 0068. A demo uses every component of the kit, and is kept up to date with it

## Context

The kit had stands: a page for each component, with its properties and its cases. A stand shows a component alone, and can't show whether the parts agree: a table beside its filters, a form in a sheet over a list, a preview with statuses and sums, the same screen in the hand and on a desktop. For the new look ([0067](0067-look-of-the-kit.md)) that agreement is the point.

On 2026-12-25, having approved the look, the maintainer asked for a small test project on the kit: think of an application whose functions put absolutely every component to use, to show what the kit makes, and perhaps with a switch between the old kit and the new one. The same day, having seen it, the maintainer decided that it stays: "all the components are there, and one can see them not in a sterile sandbox, but how the whole picture looks. There is no sense in keeping the old version all the time, but an up-to-date demo is a cool thing. Save it, and make it so that it can be kept up to date."

## Options

What shows the components together:

- **More stands.** Nothing new to keep. But a stand has no work to do, and what is wrong between components stays unseen.
- **A screen drawn by hand for the occasion.** The page on which the look was approved was one. It dies with its occasion, covers what its author remembered, and can't be held by a test.
- **An application in the repository.** It uses the kit as a product does: through its public entries, its providers, its dictionaries and its documents, so it tries those too. It has to be kept: a change that breaks a component's interface breaks it, in the same commit.

What keeps it up to date where people see it:

- **A page updated by hand** after a change of the kit. It is behind as soon as someone forgets, and nothing says so.
- **A site of its own, with a workflow of its own.** A second publishing to look after, beside the one the framework has.
- **A part of the framework's site** ([0056](0056-framework-site.md)). The site is built for every push to `main` and for every release already, and keeps every release as it was. Its builds grow: the demo adds half of what a build weighed.

## Decision

An application, `demo/`: a repair workshop, with its orders, calendar, clients, stock, reports and settings. The maintainer asked for it, and decided that it stays and is kept up to date; what it is about, how it is built and how it is kept was left to the agent.

- **Every public component is used in work a person would do,** not in a list of samples. A test reads what the kit exports and fails when a component, a hook or a part of a component isn't used, so a new component of the kit comes with its place in the application.
- **It stands on the kit of the repository alone,** through its public entries, as an application of a project does.
- **It changes with the kit, in the same commit,** as a stand does. The gate holds what a machine can: the types, the use of every component, and that every screen opens in every language with no error. A new property, a new variant and a changed look are the work of whoever changes the component: they find it a place in the demo where a workshop would use it, and look at the screens it stands on.
- **It is a part of the framework's site:** a build of the site holds the demo of the same code at `/<version>/demo/`, so the demo of `main` is at `/next/demo/`, new after every push, and each release keeps its own. The pages of the kit lead to it. Nobody publishes it apart.
- **It names the build it is of,** the version or the commit, so that one can see whether it is the last one.
- **A page holds the application:** it shows it on a desktop or in the size of a phone, in either theme, and with another color of the product.
- **No server and no storage of records.** The records are generated when the page opens, and invented: nothing of a real business is in them.
- **It isn't published to npm.** Its build knows no address, so it can be opened from any place.

Not chosen: a kit of a past release built beside the present one all the time. It needed a second build, a second form of everything the two kits do differently, and care of a kit that no longer changes; two releases are compared by opening the demo of each.

## Consequences

- A change of the kit that breaks its interface breaks the check of the types here, before a product meets it.
- The gate checks, tests and builds one more package.
- A build of the site is half as large again, and the branch of the builds grows by as much with each release; 0056 says what is done if it grows heavy.
- The demo is public with the site. The releases before it have none.
- The application isn't an example of structure for a product: it has no data layer and no routes of its own, which a product takes from `@verstat/api-client` and its router.
- The stands stay: a property of one component, and the case of a checklist, are tried there ([the stands](../kit/stands.md)).

## History

- 2026-12-25: made with the new look of the kit, and built on two kits: the same source on the kit of the repository and on 0.2.0 from npm, whose look was the one before, with a page that switched between them or laid one over the other. What differed between them in the code stood in one module with two forms. The release was to be changed when there was another look to compare. It wasn't a part of the site. The commit `feat(demo): build a workshop on every component of the kit` holds that form.
- 2026-12-25: the maintainer, having compared the looks, decided that the demo stays and is kept up to date, without the old kit. The agent chose the way: one kit, a part of the framework's site, and the rule that a change of the kit changes the demo too.
