# Verstat framework repository

This repository is the Verstat framework, its code packages and its method, and also the first project built on Verstat: it follows the Verstat method like any project that installs it. If `node_modules/@verstat/method/AGENTS.md` does not exist, run `pnpm install` first.
Where a rule in this file contradicts a rule of Verstat, this file wins.
@node_modules/@verstat/method/AGENTS.md

The root `package.json` depends on `@verstat/method` through `workspace:*`, so the line above loads the method from `packages/method` by the same path that a project gets from npm. A change to the method's rules reaches the next session of this repository as soon as it is saved, and other projects only when they install a release.

## Layout

- `packages/<name>` — the source of the published package `@verstat/<name>`. Today there is one: `packages/method`.
- `AGENTS.md` — the entry for an agent of another project that was given a link to this repository: what Verstat is, how to install and update it. It describes only what is published.
- `.changeset/` — release notes waiting for the next release; `.github/workflows/` — CI and release.

Everything in this repository is written in English: code, comments, documentation, rules, skills, and commit messages.

## Tools

A pnpm workspace (the pnpm version is pinned in `packageManager`), Turborepo, Biome, Vitest, TypeScript.

- `pnpm format` — format and fix with Biome; writes files.
- `pnpm lint` — Biome without writing; fails on any problem.
- `pnpm check`, `pnpm test`, `pnpm build` — type check, tests, and build of every package, through Turborepo.
- `pnpm verify` — all of the above. Run it before every commit; CI runs the same.

A test that reads a file outside its package needs that file in `globalDependencies` of `turbo.json`: otherwise Turborepo does not see the change and replays the cached result.

Biome skips changeset files and changelogs. Its Markdown formatter does not understand YAML front matter: on a changeset file it turns the front matter into a heading, so keep any file with front matter, skills included, out of Biome. Changelogs are written by changesets, whose own formatting is off (`"format": false`): it runs Biome as `pnpm exec @biomejs/biome`, a command pnpm cannot find.

## Packages

Every published package:

- is named `@verstat/<name>` and lives in `packages/<name>`;
- has `"license": "MIT"`, `"publishConfig": { "access": "public" }`, and `repository` with the URL `git+https://github.com/verstat-hq/verstat.git` and `directory` set to its path — npm trusted publishing rejects a package whose repository URL does not match;
- carries a copy of the root `LICENSE`, because npm packs the license from the package directory only; the tests compare the two;
- lists what it publishes in `files`.

The agent-facing files of a package (`AGENTS.md`, `docs/`, skills) are read inside other projects, through `node_modules`:

- refer to a package file by its path from the project root, `node_modules/@verstat/<name>/...`, never by a relative link: a relative link in a file seen through a symlinked directory resolves to the wrong place, and Claude Code's content search skips gitignored paths such as `node_modules`, so an agent reliably reaches a package file only through a path that names it;
- `AGENTS.md` gives each rule in short, in at most six lines, followed by the path to its full text in `docs/`;
- the method does not dictate personal settings of working with an agent, such as the language of conversation, nor the language of a project's documentation.

## Releases

- All `@verstat/*` packages share one version: they form one `fixed` group in `.changeset/config.json`.
- A change to what a package publishes comes with a changeset (`pnpm changeset`). Its text becomes the changelog that agents of other projects read when they update Verstat (`packages/method/docs/update.md`), so say what changes in the agent's behavior, not which files changed. If projects have to change something, add a paragraph that starts with "Migration:" and says exactly what to do.
- The method's rules are versioned like an API: a rule change after which the documentation of existing projects no longer passes the method's checks is a breaking change.
- With changesets pending on `main`, the release workflow opens a release pull request; merging that pull request publishes the new versions.
- Releases are published by `.github/workflows/release.yml` through npm trusted publishing, not from a local machine. The one exception is the first publication of a new package, because npm attaches a trusted publisher only to a package that already exists; the project owner signs in to npm for it. The trusted publisher names `release.yml` and must allow "npm publish" (a new one allows only staged publishing), and it expires unless a publish uses it within two days, so attach it when a release is ready.
- Pushing to GitHub and publishing to npm make things public: do either only on the project owner's explicit instruction. Changes to GitHub settings (branch protection, secrets, environments) need the same.
