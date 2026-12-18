---
type: decision
description: The framework has a repository of its own, apart from the products built on it; its packages move into it one by one, from the bottom of the graph of dependencies up, and without their git history. Read before moving a package into this repository.
status: accepted
date: 2026-12-11
related: [docs/decisions/0003-github-organization-open-repository.md, docs/decisions/0005-npm-registry.md, docs/decisions/0006-versions-and-releases.md, docs/decisions/0041-packages-built-by-tsc.md]
---

# 0002. The framework has a repository of its own; its packages move in one by one, bottom up, without git history

## Context

Verstat grew in one repository together with the products built on it: the packages of the framework, the method mixed with the rules of that repository, and the applications of the products, which took the packages from the workspace. The maintainer wants each product in a repository of its own, and new projects that use Verstat from outside. For that, the framework has to be taken from a registry ([0005](0005-npm-registry.md)), and the framework and the products have to be separated.

## Options

### The framework stays where it is, and the products leave one by one

- Decided first, on 2026-12-11: the existing repository, with its git history, stays with the framework, and each product moves out into a repository of its own.
- The procedure of the move would be worked out on moving out a whole product.

### The framework moves into a new repository, one package at a time

- The procedure is worked out on one package at a time, starting with the lowest.
- After each package moves, the products take it from the registry and go on as before.
- Once the whole framework has moved, cutting each product out whole is much easier.
- Each package that moves raises the cost of the cut: a change that touches both the framework and a product has to go through a release ([0006](0006-versions-and-releases.md)).

### Moving with the git history, or without it

- With the history, it would have to be checked for secrets and for the data of the products before it became public ([0003](0003-github-organization-open-repository.md)).
- Without it, there is nothing to check, and the history stays where it was made.

## Decision

The framework gets a new repository of its own, this one, and its packages move into it one by one, from the bottom up; the repository the framework came from stays with the products. After a package moves, every product takes it from the registry. The maintainer's reasoning: move the packages one after another, starting with the lowest level, while the products stay together; once the whole framework has moved piece by piece, cutting each whole product into a repository of its own becomes much easier.

Bottom up means by the graph of dependencies: a package moves after every package it depends on. The method depends on no code, and moves first. Of the code, `kernel` and `i18n` depend on no other package, `server` only on `kernel`, `ui` on `kernel` and `i18n`, `core` on those and on `ui`, and `entity-ui` on all the packages of the front end.

The scheme was tried on `kernel`, the lowest package of code, in a sandbox on 2026-12-12; the real repository was not touched. `kernel` moved into a repository with its own root, and was released as a `pnpm pack` archive instead of to a registry; in a clone of the old repository its source was deleted, and everything that used it took the archive instead.

- The type checks, the builds and the tests of the products, the backends with their database included, passed, and the code of the products didn't change.
- Bare `tsc` didn't do for the release: it kept the imports without extensions, as the sources wrote them, such as `./constants/auth`. Vite builds such code, but Node doesn't run it, and on the first release the tests of every domain package and backend of the products failed. The next release, built by esbuild into one file per entry point, passed, and the whole cycle went through on it: a change in the framework, a release, the products updated to it.
- The references of `tsconfig` to the neighboring package had to be edited, mechanically.
- `kernel` held a test that guards the boundaries between the packages of the whole old repository; in a repository of the framework alone it fails, because there is nothing to guard.
- The cost of the cut, counted by the history: 21 of the 23 commits that changed `kernel` in 90 days also changed code above it. Of the commits of the last 30 days, 2 would have crossed the cut after `kernel` and `i18n` moved, and 16 after the whole framework moved; that last number is the cost of the end state, whatever the order.
- Not checked then: a real registry, the dev mode and hot reload, deployment, editing the framework and a product together through a local link or a worktree, and moving with the git history.

The framework moves without its git history (the maintainer, 2026-12-14): the history isn't needed, and the new repository simply gets what it needs. The history stays in the repository the framework came from.

What becomes of the products after the framework has moved is decided outside this repository.

## Consequences

- A package that has moved is changed only here, and reaches the products only through a release ([0006](0006-versions-and-releases.md)).
- The old history needs no check for secrets or for the data of the products before it becomes public: it doesn't move.
- The reasons recorded in the old history don't come along: the decisions that still matter are recorded here anew ([0017](0017-decisions-of-the-framework.md)).

## History

- 2026-12-12: changed. On 2026-12-11 the decision kept the existing repository for the framework and moved the products out of it one by one.
