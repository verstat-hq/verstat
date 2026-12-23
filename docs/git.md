---
type: guide
description: How this repository uses git — one long branch of code with a linear history and one branch of the built site, commits in Conventional Commits, tags and GitHub releases that only the release makes, what never changes once released, and the settings of GitHub, which change only on the user's word. Read before you commit, branch, tag, or touch the history.
related: [docs/releasing.md, docs/packaging.md, docs/decisions/0024-git.md]
---

# Git in this repository

The rules of git of the framework itself; projects on Verstat don't get them. Why they are so: [0024](decisions/0024-git.md).

## Branches

- One long branch, `main`. Releases go from it: it is `baseBranch` in `.changeset/config.json`.
- One more long branch, `site-builds`, holds only the built site of the framework: a directory for each release, and the files of the root of the site. The workflow that publishes the site, `.github/workflows/site.yml`, adds to it, and nothing else does. Nothing is developed in it, it is never merged into `main`, and its history is never rewritten. The builds don't know their address, so if the branch grows heavy, they move to a repository of their own: [0056](decisions/0056-framework-site.md).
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
- The history of `main`, and of `site-builds`, is never rewritten: no force push, and no change to a commit that was pushed. Your own commits that are not pushed yet may be changed.

## GitHub settings, on the user's word

Each is a setting of the repository or of the organization `verstat-hq`, which `AGENTS.md` leaves to the user's word. The user had them enabled on 2026-12-17, and none of them changes without the user's word:

- pull requests are merged only by rebase: merge commits and squashing are off;
- the ruleset `main`, on `refs/heads/main`: no deleting the branch, and no force push;
- the ruleset `release tags`, on `refs/tags/@verstat/*`: no deleting a tag, and no moving it. Creating one is not restricted: the release workflow creates them;
- immutable releases: once a release is published, its tag can't be moved or deleted, and its name can't be used again. This holds for the releases published after the setting was enabled;
- GitHub Actions may create and approve pull requests, which the release pull request needs ([the workflows](releasing.md#the-workflows)): allowed in the organization and in the repository, while the default token of a workflow stays read-only;
- every action of a workflow is pinned to a full commit SHA, and the repository requires it;
- secret scanning, and push protection, which stops a push that holds a secret it recognizes;
- Dependabot alerts. Its security updates are off, and there is no configuration of version updates, so it opens no pull requests;
- private vulnerability reporting;
- the organization requires two-factor authentication of its members. Allowing only the secure methods of it is not enabled.

Enabled on the user's word before the first site of the framework goes out ([0056](decisions/0056-framework-site.md)), and not yet:

- GitHub Pages, published by a workflow, with the source "GitHub Actions". Enable it before the push that brings `.github/workflows/site.yml`: until then its last job, the deployment, fails. From then on, every push to `main` publishes the site at `/next/`;
- the ruleset `site-builds`, on `refs/heads/site-builds`: no deleting the branch, and no force push. The workflow that publishes the site makes the branch at its first run, and the ruleset may be there before it: it doesn't restrict creating the branch.

Not decided yet: which checks are required before a merge, and who merges.
