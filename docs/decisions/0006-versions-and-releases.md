---
type: decision
description: All @verstat packages share one version through changesets, follow SemVer in 0.x and are pinned to an exact version in a project; a change reaches projects only through a release, and releases come in batches on the maintainer's word. Read before writing a changeset, preparing a release, or making a change that may break projects.
status: accepted
date: 2026-12-11
related: [docs/releasing.md, docs/decisions/0008-upgrade-notes.md, packages/method/docs/update.md, .changeset/config.json]
---

# 0006. All packages share one version, and changes reach projects only through releases

## Context

The packages of Verstat live in one repository ([0002](0002-repository-of-its-own.md)) and are published to npmjs.com ([0005](0005-npm-registry.md)). A change often touches several of them at once. The rules of the method are versioned like an API ([0001](0001-code-and-method.md)): a new version can change how the agent works in every project that installs it. A project has to see when a change breaks it, and has to change its rules only when it decides to.

## Options

### One version for all packages

- A change that touches several packages is released once, under one number.
- changesets keeps the packages in one `fixed` group. Splitting them later is a change of its configuration, and each package goes on from its number.

### A range in the project, such as `^0.1.0`

- A routine `pnpm install` could change the rules of the agent without anyone deciding to.

### An exact version in the project

- The rules change only through a deliberate update.

### Editing the framework and a product together, without a release

- A product would use the framework through a link to a checkout of this repository next to it.
- The maintainer saw no way but a release, and the open question about such a link was closed.

## Decision

All `@verstat` packages share one version, through changesets: they form one `fixed` group in [the configuration of changesets](../../.changeset/config.json).

Versions follow SemVer, in 0.x until Verstat is stable: a breaking change raises the middle number (0.1 → 0.2), and any other change raises the last one (0.1.0 → 0.1.1). Version 1.0 comes when the products built on Verstat live on releases and breaking changes are rare. A change is breaking when a project has to change something after it — when its documentation stops passing the check, for one.

A project pins every `@verstat` package to one exact version, without `^`, and the check of the method holds it to that: the rules change only through an explicit update, never through a routine `pnpm install`. A project that doesn't want a breaking version stays on its own, and the exact pin keeps it there.

A stricter check is better introduced as a warning first, but that is not a duty. The maintainer: warning first is better, but it won't work for everything, and at first there will surely be no time for it; and a project that a breaking change doesn't suit can simply not update. Here the maintainer didn't take the option the agent proposed; on the other questions of versions, the proposed options were chosen.

A change of the framework reaches projects only through a release (the maintainer, 2026-12-14: there is really no other way). Changes accumulate and are released in a batch: the maintainer will try to gather larger changes and release them together. By its history, the core of the method changed about once a week.

A release happens on the maintainer's word. The agent accumulates the changes and keeps the release pull request of changesets ready, with the version, the changelogs and the upgrade notes ([0008](0008-upgrade-notes.md)). Merging that pull request publishes the version, when the maintainer says so: publishing is a public act, and the maintainer chooses the moment for a batch.

How a project updates — when, and through which steps — is [0008](0008-upgrade-notes.md). What goes into a changeset, and how a release is made, is the guide [releasing](../releasing.md), a rule of this repository that projects don't get.

## Consequences

- A project's rules change only when the project updates, and it can stay on a version as long as it wants.
- A package that didn't change still gets each new version, with an upgrade note that says nothing changed in it ([0008](0008-upgrade-notes.md)).
- A product gets a change of the framework only with the next release, so a change that a product needs at once needs a release.
- A rule or a check that existing projects would fail waits for a breaking version.

## History

- 2026-12-15: changed by [0008](0008-upgrade-notes.md). The release pull request carries the upgrade notes of every version of every package, instead of the migration documents of the breaking versions.
