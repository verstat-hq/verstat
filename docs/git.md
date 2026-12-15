---
type: guide
description: How this repository uses git — one long branch with a linear history, commits in Conventional Commits, tags and GitHub releases that only the release makes, what never changes once released, and the GitHub settings that wait for the user's word. Read before you commit, branch, tag, or touch the history.
related: [docs/releasing.md, docs/packaging.md, docs/decisions/0024-git.md]
---

# Git in this repository

The rules of git of the framework itself; projects on Verstat don't get them. Why they are so: [0024](decisions/0024-git.md).

## Branches

- One long branch, `main`. Releases go from it: it is `baseBranch` in `.changeset/config.json`.
- A short branch only on the user's word, as the lists of actions in `AGENTS.md` say. It joins `main` without a merge commit, so the history stays linear.
- The branch of the release pull request is made by the release workflow, not by hand.
- While the version is 0.x, an old version is not fixed: a fix goes out as a new version, so there are no branches that keep old versions alive.

## Commits

- Commits follow Conventional Commits 1.0.0, in English: `type(scope): description`.
  - The type: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore`, `perf` or `revert`.
  - The scope: the name of the package without `@verstat/`, such as `method` or `ui`; no scope when the change touches the repository as a whole.
  - A breaking change: `!` before the colon, such as `feat(method)!: …`.
- One commit, one part of the work that makes sense on its own: the code together with its documents and its tests. The maps that `verstat map` rebuilt go into the same commit.
- The body says why, when the title doesn't show it. A commit of an agent ends with the trailer `Co-Authored-By`.
- Commits don't set the version: the changeset does, `docs/releasing.md`. The format is there to read the history by.

## Tags and GitHub releases

- Only the publish job of the release workflow makes them. For each package it publishes: the tag `@verstat/<name>@<version>`, in the format of the changesets command, and a GitHub release named by the tag, whose text is the entry of that version in the changelog of the package.
- All packages share one version, so all the tags of a release stand on one commit.
- There is no common tag `v<version>`.
- The first publication of a package goes from the user's machine, so its tag and its GitHub release are made by hand, once: `docs/releasing.md`.

## What doesn't change once released

- A tag is never moved or deleted.
- npm never takes a version number twice, even after the version was unpublished. A version can be unpublished only within 72 hours of its publication, and only on the user's word.
- A wrong release is fixed by a new version. A broken version is marked with `npm deprecate`.

## History

- The working tree holds only the current state, with no copies of old versions. Every released version has its tag, which shows its sources.
- The changelogs and the upgrade notes are only added to, and every release carries them all. npm keeps the archives of all versions.
- The history of `main` is never rewritten: no force push, and no change to a commit that was pushed. Your own commits that are not pushed yet may be changed.

## GitHub settings, on the user's word

These are not enabled yet. Each is a change of the settings of the repository, which `AGENTS.md` leaves to the user's word:

- immutable releases: the tag of a release can't be moved or deleted, and its name can't be used again;
- a rule for the tags `@verstat/*`: no deletion and no overwrite, while the release workflow still creates them;
- no force push to `main`, and no deleting it;
- pull requests are merged only by rebase.

Not decided yet: which checks are required before a merge, and who merges.
