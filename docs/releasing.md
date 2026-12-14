---
type: guide
description: How the @verstat packages are released — changesets, one version for all packages, breaking changes and their migration documents, trusted publishing — and who decides when. Read before writing a changeset or preparing a release.
related: [docs/packaging.md, docs/writing-rules.md]
---

# Releasing

## One version for all packages

All `@verstat/*` packages share one version: they form one `fixed` group in `.changeset/config.json`. Versions follow SemVer. While they are 0.x, a breaking change raises the middle number (0.1.x → 0.2.0), and any other change raises the last one (0.1.0 → 0.1.1). Version 1.0 comes when the products live on releases and breaking changes are rare.

## A changeset with every published change

- Write a changeset, `pnpm changeset`, with every change to what a package publishes.
- Its text becomes the changelog that the agents of projects read when they update Verstat (`node_modules/@verstat/method/docs/update.md`). Say what changes in the agent's behavior or in the project, not which files changed.
- Changes accumulate, and are released in a batch.

## Breaking changes

A change is breaking when existing projects have to change something after it: their documentation stops passing the checks, a field or a key of the header changes, a procedure or a template changes what a project holds. The rules of the method are versioned like an API.

- A breaking change comes with a migration document, `packages/method/docs/migrations/<version>.md`, named by the version the release will get: in 0.x, the next middle number. If the document for that version already exists, add to it. It says what changed and what to do in a project, step by step. Add it to the package map.
- When the change is mechanical and touches many files, write a script for it as well. The first such script brings the command `verstat migrate`.
- A stricter check is better introduced as a warning first, but it doesn't have to be: a project that doesn't want a breaking version stays on its exact version.

## The release

- With changesets pending on `main`, the release workflow, `.github/workflows/release.yml`, opens a release pull request: the new version, the changelogs, the migration documents. Keep it ready as changes accumulate.
- Merging the release pull request publishes the new versions. Push to `main`, merge the release pull request, and publish only on the user's word: publishing is public, and the user chooses the moment for a batch.
- The workflow publishes through npm trusted publishing, without tokens. The trusted publisher on npmjs.com names `release.yml` and must allow "npm publish", while a new one allows only staged publishing. It expires unless a publish uses it within two days, so attach it when a release is ready.
- The first publication of a new package can't go through the workflow: npm attaches a trusted publisher only to a package that already exists. The user signs in to npm and publishes it from their machine, and the trusted publisher is attached after that.
