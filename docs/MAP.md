---
type: map
description: The root map of the repository — the documents outside sections, the maps of the sections, and the maps of the installed Verstat packages. Read it to find a document.
---

# Map

Built by `verstat map` from the headers of the documents. Don't edit it by hand: change a header and run `verstat map`.

## Documents

- `README.md` — What Verstat is, how a project starts using it, and how to work on the framework itself. Read it first in this repository.
- `docs/adding-a-filter-type.md` — How a type of a local filter, such as "one of", a range of dates or a text, is added to @verstat/dataset, and how a type that exists gets another control of the kit — when a type is made at all, the file of a type and what each part of its definition has to hold, the registry and the default of an attribute, what the engine gathers and when a type needs a change of the engine, the control and its translation, the example, the tests, and the traps. Read before changing packages/dataset/src/local-filters/types/ or LocalFilterField.
- `docs/developing-the-command.md` — How the command verstat is built — the entry, the commands, a file for each check, the context they share, the problems they report — and how to add or change a check, with its tests, its documents and the limits every check keeps. Read before changing packages/method/src/.
- `docs/finishing-a-task.md` — When a task that changes what a @verstat package publishes is finished — seven points, from its own defects fixed and a changeset that tells the outcome, through what it breaks and a rehearsed update, to the report — what falls away for a small change, and how the gate asks every commit for its changeset. Read before changing anything in packages/, when the gate asks for a changeset, and before reporting such a task as done.
- `docs/git.md` — How this repository uses git — one long branch of code with a linear history and one branch of the built site, commits in Conventional Commits, one tag and one GitHub release for a version, which only the release makes, what never changes once released, and the settings of GitHub, which change only on the user's word. Read before you commit, branch, tag, or touch the history.
- `docs/ids.md` — The registry of item numbers — which prefixes are given out, and to which lists — and the project's word for each relation between items. Read before starting a numbered list, or before writing a relation in a link.
- `docs/package-boundaries.md` — The boundaries of the framework's packages — the four questions that decide where a part of code goes, the levels by which a package depends only on the packages below it, and a card of each package in the repository, with what it is for, what goes into it, what never goes into it, what it depends on and which question leads to it. Read before adding a package, a component or a dependency between packages, or moving code between them.
- `docs/packaging.md` — What goes into a published @verstat package and what stays in this repository, what every package must have, and how a package is added. Read before adding a package or changing what a package publishes.
- `docs/releasing.md` — How the @verstat packages are released — one version for all packages, a changeset with an upgrade note for every change, breaking changes, what the release does with the notes and who reads them before it, the workflows and trusted publishing, the check after a publication — and who decides when. Read before writing a changeset, preparing a release or checking one.
- `docs/writing-rules.md` — How to write a rule of the Verstat method and its short form in the digest, what the digest of any package holds — only what the agent of a project does or doesn't do in its product — and in the digest of which package a rule goes. Read before adding or changing a rule in packages/method/docs/rules/, or the digest of a package.

## Sections

- `demo/MAP.md` — The demo of the kit, verstat-demo — an application of an appliance repair workshop built on every component of @verstat/ui, shown on the framework's site at /<version>/demo/ — how it runs, how it is kept up to date with the kit and what of that no test holds, how it gets onto the site, how the page around it and the application talk, how a screen is added, and what its tests hold. Read before adding or changing a screen of the demo, after changing a component of the kit, or when a test of the demo says that a component isn't used.
- `docs/decisions/MAP.md` — The decisions of the framework — why its packages, its method, its repository and its releases are as they are, and what else was considered — a record for each decision or group of related ones, in one sequence of numbers. Read before changing something a decision settled, or to find out why the framework is as it is.
- `docs/kit/MAP.md` — The documents of the kit, @verstat/ui, for whoever develops it in this repository, which projects don't get — the checklists of manual testing of its components, the stands they run on, on the framework's site in site/, built for each release, and how a component of the kit is made. Read before changing or adding a component of the kit, or when checking one by hand.
- `docs/research/MAP.md` — 12 documents
- `site/MAP.md` — The framework's site, verstat-site — the stands of the kit and the pages of the packages of a release, built for each release at an address of its own — how to run it, how its pages and its navigation are laid out, how a page is added, how a build of a version is made and why it doesn't know its address, how the site is published on GitHub Pages and what lies at its root, and what its tests hold. Read before adding or changing a page of the site, building it, or changing how it is published.
- `work/MAP.md` — 4 documents

## Verstat packages

- `node_modules/@verstat/api-client/docs/MAP.md` — Every document of @verstat/api-client, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/auth/docs/MAP.md` — Every document of @verstat/auth, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/collection/docs/MAP.md` — Every document of @verstat/collection, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/contract/docs/MAP.md` — Every document of @verstat/contract, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/dataset/docs/MAP.md` — Every document of @verstat/dataset, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/forms/docs/MAP.md` — Every document of @verstat/forms, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/i18n/docs/MAP.md` — Every document of @verstat/i18n, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/method/docs/MAP.md` — Every document of @verstat/method, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/server/docs/MAP.md` — Every document of @verstat/server, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/ui/docs/MAP.md` — Every document of @verstat/ui, with what it is about and when to read it. Read it to find the document you need.
- `node_modules/@verstat/values/docs/MAP.md` — Every document of @verstat/values, with what it is about and when to read it. Read it to find the document you need.
