---
type: decision
description: Every version of every @verstat package has an upgrade note, written with each change and laid out by version at the release; a project updates step by step through the breaking versions, following every note. Read before writing a changeset, preparing a release, or changing how a project updates.
status: accepted
date: 2026-12-14
related: [docs/releasing.md, packages/method/docs/update.md, docs/decisions/0006-versions-and-releases.md, docs/decisions/0007-connecting-a-project.md]
---

# 0008. Every version of every package has an upgrade note, and a project updates by the notes

## Context

An update of Verstat changes the rules and the behavior of the agent in a project ([0006](0006-versions-and-releases.md)), and the agent updates the project itself ([0007](0007-connecting-a-project.md)). For each version it needs to know what to change in the project and how to check it.

On 2026-12-14 a migration document was planned for each breaking version only. On 2026-12-15 the maintainer asked for a file for every version: how that version is installed, and how to update to it. The changelog of each package describes the changes very briefly, and that is not how to update and how to check, as the maintainer put it. And the question is about all the packages, not only the method.

## Options

### A migration document for each breaking version

- Decided on 2026-12-14: what changed and what to do in the project, step by step, with a script for a mechanical edit across many files.
- The fixes in between had no document, and a project behind by several versions skipped them on its way.

### One common file that everyone adds to

- Parallel sessions conflict on it when they merge.

### Notes gathered only at the release

- By then nobody remembers where to check.

### A note with each change, laid out by version at the release

- The author writes the note while the change is fresh, in the changeset that also states its size.
- The number of the version is not known when the change is made, because changes accumulate for a while; changesets computes it at the release.

## Decision

Every version of every package has an upgrade note, in the package: `docs/upgrades/<version>.md`. A package that didn't change in a version still gets a note for it, which says so: a version may change only `ui` and not the method, and the version of the method rises too.

For each change, the note says:

- what changes for the project;
- whom it concerns, and how to find it in the project: an import, a component, a setting;
- the steps, in order, and a script when the edit is mechanical and touches many files;
- what to check at each place found, and with what.

When there is nothing to do, the note says so: an empty note can't be told from a forgotten one.

The author of a change writes its note in the changeset of the change, the one that states whether the change is a fix, a feature or a breaking change; changesets computes the number of the version at the release. At the release, the notes are laid out by package into the files of the new version, and a package without changes gets a note that says so; the changelog keeps a line for each change. The agent that prepares the release reads all the notes it gathered, and the maintainer sees the files of the version in the release pull request. The gate of this repository doesn't pass a changeset without a note.

An install needs no history of versions: every version of every package has its `install.md`, and an install from scratch follows the one of the version it installs. The maintainer: installing into a clean project is always a fairly simple act, while an update can have its nuances.

A project updates like this:

- **When.** The check of the method reports a newer version. The agent tells the developer in short what changes, and updates after their yes: an update changes the rules and the behavior of the agent itself.
- **In which steps.** One step for each breaking version between the project's version and the target, in order. At each step the agent follows the notes of every version the step covers, the fixes included, then runs the gate. When something breaks, it is plain at which step.
- **How it checks.** The agent finds every place where what changed is used, and checks each with the project's own means: its tests, a screen in a browser. What it couldn't check, it names in its report.
- **Scripts.** A mechanical edit across many files comes with a script, after the codemods of Next.js. With the first such script, the command `verstat migrate` appears.
- A project that doesn't want a breaking version stays on its own: the exact pin keeps it there ([0006](0006-versions-and-releases.md)).

How a note is written, and how the release lays the notes out, is a rule of this repository that projects don't get: [releasing](../releasing.md). How a project reads the notes is the procedure of the method: [update](../../packages/method/docs/update.md).

## Consequences

- Every change costs its author a note, also when the note says there is nothing to do.
- The agent of a project gets, for each version, what to do and how to check it, not only a line of the changelog.
- Every package gets a note in every release, also when nothing changed in it.
- A project behind by several breaking versions updates in several steps, and the gate checks each step before the next.

## History

- 2026-12-15: changed. The migration document of each breaking version became the upgrade note of every version of every package, written in the changeset of each change; at each step of an update, the notes of the fixes are followed instead of skipped; and every version of every package has its `install.md`.
