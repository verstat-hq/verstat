---
type: decision
description: A task that changes what a package publishes is finished whole, without a reminder — its own defects fixed, its upgrade note telling the outcome, what it breaks decided, the update rehearsed — and the gate asks every commit since the last release for the changeset of each package it changes, or for the reason there is none. Read before changing the check of the changesets, or what counts as a finished task here.
status: accepted
date: 2026-12-24
related: [docs/finishing-a-task.md, docs/releasing.md, docs/git.md, docs/decisions/0006-versions-and-releases.md, docs/decisions/0008-upgrade-notes.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0024-git.md]
---

# 0059. A task that changes a package is finished whole, and the gate asks every commit for its changeset

## Context

Changes accumulate on `main` and are released in a batch, when the maintainer says so ([0006](0006-versions-and-releases.md)). So what a task leaves undone shows only later: at the release, or in a project that updates.

On 2026-12-24 a task on the kit was reported as done, with one exception named in the report: a picture of one kind came out squeezed. Only when the maintainer asked whether everything was ready for a release did the agent fix the exception, rehearse the update in an empty project and read the upgrade notes again. The maintainer: "I won't make a release for every little thing. But I need the agent to finish the task completely, at once, where it has to be done, and not to forget to write that something may break, and what an agent will have to do when it updates the version. A task has to be closed whole. And I shouldn't have to remind anyone of it, or worry about it at all."

Two things let it happen:

- the rule that a changeset comes with every published change stood only in [releasing](../releasing.md), which one opens to write a changeset: whoever forgot the changeset doesn't get there;
- the gate checked the form of the changesets there are, not that there is one. With a changeset deleted and a new export added to the kit, it passed.

## Options

### What the gate asks for

- **One changeset for a package since the last release.** Simple, and `changeset status` does it. The first changeset of a package would then speak for every change after it.
- **The packed archives, compared with those of the last release.** Exact about what is published, but it says that a package changed, not which change has no note, and it has to build everything twice.
- **Every commit since the last release.** A commit that changes what a package publishes writes or updates a changeset of that package, or says in its message why it needs none. One commit is one part of the work here ([0024](0024-git.md)), so the question comes with each change, while its author remembers the answer.

### From where to count

- **The tag of the last release.** The clones of the workflows have no tags, and the commit of a release has no tag until npm has its packages, so that very commit would be asked for changesets it has just used up.
- **The commit that gave the packages their version.** It is in the history itself, and the commit of a release becomes the new beginning by being made.

### What to do with a commit already on `main`

The history is never rewritten, so a commit pushed without its changeset can't be mended in place, and the release workflow runs the gate too.

- **A list of exceptions in the code, or a later point to count from.** Needs an edit of the check for each case, and stays there after it.
- **A line in a later commit that answers for the earlier one.** The same words, in the same place, and nothing to clean up: after a release nobody reads it.

## Decision

1. A task that changes what a package publishes is finished when everything in [finishing a task](../finishing-a-task.md) is done. Nobody has to remind the agent of it, and what doesn't apply to a small change falls away there by name.
2. The gate asks every commit since the last release, by `node tools/release-notes/src/cli.ts check`: for each public package whose published files it changes, it adds or changes a changeset that names the package, or its message has a line `Changeset:` with the changeset that already says it, or with `none` and the reason. A later commit answers for one already pushed by a line `Changeset-For:`.
3. Everything in the directory of a package counts as published, but for its tests and what the release and `verstat map` write by themselves. A file the check doesn't know asks for an answer rather than passing in silence.
4. A package that waits for its first publication is not asked, as before: no changeset may name it.
5. The gate needs the whole history, so the workflows that run it fetch it whole, and in a cut clone the check fails instead of passing.

The approach — by commits, with an answer in the message — was proposed by the agent of a project that uses the framework; the point to count from, the line for a pushed commit and the rule for an unknown file, by the agent of this repository.

## Consequences

- An upgrade note can't be forgotten without a word: a commit without one says why, and the history keeps the answer.
- A refactoring or a typo in a package costs one line in the message of its commit.
- The check sees that a changeset was written or updated, not that it is true. That stays with whoever finishes the task, and with the reading of all notes before a release.
- What is outside the directory of a package but goes into its build, such as `tsconfig.base.json`, is not asked about.
- `cdeb99e`, pushed before the check, is answered for by the commit that brought it in.
