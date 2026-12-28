# Verstat

Verstat is a framework for agentic development: code packages for building applications, and a method — the rules by which an agent works on a project and keeps its documentation, with the checks that hold them. It is published to npm under the `@verstat` scope, all packages under one version number.

## Start a project on Verstat, or connect Verstat to a project

This section is for an agent that was given a link to this repository to set up a project. The rest of the file is for work on Verstat itself.

1. In a new project, talk to the user before you change a file or run anything that has consequences. Ask, in one message, everything that needs their decision, with your recommendations: the name of the project, for which you may recommend the name of its directory, and what it is, which they may skip; the language of its documentation; the package manager, if the project doesn't show it; the name of the first branch and the author of commits, if there is no git repository or no author; the license of a new `package.json`, or `"private": true`; and the two lists of actions of the template of the version you will install, each confirmed whole: read it at the tag of that version, `https://github.com/verstat-hq/verstat/blob/v<version>/packages/method/templates/AGENTS.md`, or with `@verstat/method@<version>` in place of `v<version>` for 0.1.2 and before, where `<version>` is what `npm view @verstat/method version` prints, unless the user names another — not in `main`, which may hold changes not released yet; and whether to commit the installation as one commit, which you may recommend, locally and without a push. Step 0 of `packages/method/docs/install.md` lists the questions. You may look at this repository, the project and other projects on the machine to recommend an answer; the user decides.
2. With the answers, set up in one pass what is missing: the git repository; a `.gitignore` that ignores `node_modules/`; `package.json`, with the package manager the user chose. Then the method at an exact version: `pnpm add --save-dev --save-exact @verstat/method`, or the same with that package manager.
3. Follow `node_modules/@verstat/method/docs/install.md`: it uses the answers, and doesn't ask them again.

In a project that already exists, add the method at an exact version as in step 2, and follow `node_modules/@verstat/method/docs/install.md`.

To update Verstat in a project, follow `node_modules/@verstat/method/docs/update.md` in that project.

Published: `@verstat/method` — the agent's rules, the rules of documentation, the gate before a push, templates, the procedures to install and update Verstat, and the command `verstat`, which checks the documentation, builds its maps and runs the gate; from 0.1.2, `@verstat/values` (value types), `@verstat/i18n` (internationalization) and `@verstat/ui` (the React kit); from 0.3.0, `@verstat/contract` (the contract of data) and `@verstat/api-client` (the data of a front end); from 0.4.0, `@verstat/server` (the base of a server); from 0.5.0, `@verstat/auth` (sign-in), `@verstat/forms` (the form of a record), `@verstat/dataset` (records joined, filtered, sorted and grouped) and `@verstat/collection` (a table and a list of them). Later: `@verstat/tenancy` (tenants and access).

## Working on Verstat

This repository is the framework, and also its first project: it follows the method like any project that installs it. The root `package.json` takes the method from `packages/method` through `workspace:*`, so a change to the method reaches the next session here as soon as it is saved, and other projects only with a release.
If `node_modules/@verstat/method/AGENTS.md` does not exist, run `pnpm install` first.
Where a rule of this repository contradicts a rule of Verstat, the rule of this repository wins.

@node_modules/@verstat/method/AGENTS.md
@node_modules/@verstat/api-client/AGENTS.md
@node_modules/@verstat/auth/AGENTS.md
@node_modules/@verstat/collection/AGENTS.md
@node_modules/@verstat/contract/AGENTS.md
@node_modules/@verstat/dataset/AGENTS.md
@node_modules/@verstat/forms/AGENTS.md
@node_modules/@verstat/i18n/AGENTS.md
@node_modules/@verstat/server/AGENTS.md
@node_modules/@verstat/ui/AGENTS.md
@node_modules/@verstat/values/AGENTS.md
@docs/MAP.md

### Only on the user's word

Take these actions only when the user tells you to in the conversation, naming the action. An approval covers the action it names, not the next one of the same kind.

- Push to GitHub anything but commits to `main`, such as a branch or a tag.
- Publish to npm, or merge the release pull request: merging it publishes a release. So does a push to `main` after which the release workflow would publish: with no changeset pending, and a version in a public package that npm doesn't have.
- Change the settings of the repository or of the organization on GitHub: branch protection, secrets, environments, permissions.
- Create, switch or delete a branch or a worktree. Work in the current branch.
- Delete files or history that you did not create in this task.

### Without asking

Take these actions without asking for approval.

- Read the files of the repository, and run commands that only read.
- Run `pnpm lint`, `pnpm check`, `pnpm test`, `pnpm build` and `pnpm verify`, and `pnpm pack` in a package directory.
- Change files in the working tree as the task needs, and write the documentation and the changesets of your changes.
- Install dependencies from the lock file: `pnpm install --frozen-lockfile`.
- Push commits to `main` once the gate has passed on them. The repository is public, so a push publishes the change: check first that it holds nothing private.

### Rules of this repository

- Everything here is written in English: code, comments, documentation, rules, templates, commit messages.
- Whatever is written here — documents, comments and tests, commit messages — may say that the framework grew in one repository with products, and, without details, how something was used or what a piece of research was, where that explains how a decision was reached. The concrete details of a product's business, domain and research stay out: what exactly was studied, about whom, and in what numbers. A mention that gives the framework nothing is removed or retold. Judge by common sense, without fanaticism. Why, and what is kept on purpose: `docs/decisions/0028-abstract-mentions-of-products.md`.
- `packages/<name>` is the source of the published package `@verstat/<name>`. `docs/` holds the documents of the framework itself, which are not published. `tools/<name>` holds the tools of this repository, which are not published either: `tools/release-notes` checks the changesets and lays out the upgrade notes at a release, `tools/pack-check` packs the packages and checks their archives with publint and arethetypeswrong, and `tools/package-boundaries` is the test that holds the levels of the packages, by `docs/package-boundaries.md`. `site/` is the framework's site, a private package of the workspace built for each release: `site/README.md`. `demo/` is the demo of the kit, private too: an application that uses every component, which changes with the kit in the same commit, and which every build of the site holds: `demo/README.md`. `.changeset/` holds the changesets waiting for a release, each with its changelog line and its upgrade note, and `.github/workflows/` holds CI, the release and the publishing of the site.
- A pnpm workspace with Turborepo, Biome, Vitest and TypeScript; the pnpm version is pinned in `packageManager`. `pnpm format` formats and fixes, writing files; `pnpm lint` fails on any problem; `pnpm verify` runs the lint, the type check, the tests, the build and the check of the archives. Run `pnpm verify` before every commit.
- Before every push, git runs the gate, `.githooks/pre-push`: it builds the command `verstat` from `packages/method/src`, then runs `verstat gate` — `verstat check`, the `check`, `test` and `build` scripts, and, from `verstat.config.json`, `pnpm lint`, the check of the changesets and the check of the archives. CI runs the same file. `pnpm install` sets the hook up in a fresh clone; in a clone installed before, run `pnpm run prepare` once.
- A task that changes what a package publishes is finished as `docs/finishing-a-task.md` says, without being reminded: its own defects fixed, its changeset telling the outcome, what it breaks named in the report, the update rehearsed. Read it before changing anything in `packages/`, and again before reporting the task as done.
- Git: `main` is the one long branch of code, with a linear history that is never rewritten once pushed; `site-builds` holds only the built site. Commits follow Conventional Commits, in English: `type(scope): description`, with the package without `@verstat/` as the scope, such as `fix(method): …`, and `!` for a breaking change. Tags and GitHub releases come only from the release. The rules: `docs/git.md`.
- A test that reads a file outside its package needs that file in `globalDependencies` of `turbo.json`; otherwise Turborepo doesn't see the change and replays the cached result. A test that reads every package, as the test of the boundaries does, runs without the cache instead: `"cache": false` for its task.
- Biome doesn't touch Markdown here: its formatter breaks the YAML header that every document has. The formatting of changesets is off (`"format": false`): it runs Biome as `pnpm exec @biomejs/biome`, a command pnpm can't find.
- Writing a rule of the method: `docs/writing-rules.md`. Changing the command `verstat` and its checks: `docs/developing-the-command.md`. What goes into a package: `docs/packaging.md`. Releasing: `docs/releasing.md`. Why the framework is as it is: the decisions in `docs/decisions/`.
