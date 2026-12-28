---
type: guide
description: How the @verstat packages are released — one version for all packages, a changeset with an upgrade note for every change, breaking changes, what the release does with the notes and who reads them before it, the workflows and trusted publishing, the check after a publication — and who decides when. Read before writing a changeset, preparing a release or checking one.
related: [docs/finishing-a-task.md, docs/packaging.md, docs/writing-rules.md, docs/git.md, packages/method/docs/update.md, docs/decisions/0005-npm-registry.md, docs/decisions/0006-versions-and-releases.md, docs/decisions/0008-upgrade-notes.md, docs/decisions/0024-git.md]
---

# Releasing

## One version for all packages

All `@verstat/*` packages share one version: they form one `fixed` group in `.changeset/config.json`. Versions follow SemVer. While they are 0.x, a breaking change raises the middle number (0.1.x → 0.2.0), and any other change raises the last one (0.1.0 → 0.1.1). Version 1.0 comes when the products live on releases and breaking changes are rare.

## A changeset with every published change

Write a changeset with every change to what a package publishes: `pnpm changeset` asks which packages the change touches and how big it is, and writes `.changeset/<name>.md`. Under its header, a changeset carries two texts:

- **The first line** goes into the changelog of each package it names: what changes in the agent's behavior or in the project, in one line — not which files changed.
- **The upgrade note**, right under the first line, is what the agent of a project follows to move to the version that releases the change: `packages/method/docs/update.md`. It has four parts, each starting a line with its label, in this order:
  - `**What changes.**` — what changes for a project;
  - `**Where to find it.**` — which projects it concerns, and how to find each place in a project: an import, a component, a setting;
  - `**What to do.**` — the steps in order, with a script where the edit touches many files; or `Nothing.`;
  - `**How to check.**` — what to check at each place, and with what: a test, a screen in the browser; or `Nothing.`.

Write the note with the change, not at the release: by then nobody remembers where to look. When there is nothing to do or to check, write so: an empty part can't be told from a forgotten one. A change of a breaking release looks like this:

```markdown
---
"@verstat/method": minor
---

Fail on a description longer than 300 characters.

**What changes.** `verstat check` fails on a document whose description is longer than 300 characters.

**Where to find it.** Every project: `verstat check` names each such document.

**What to do.**

1. Run `verstat check`.
2. Shorten each description it names: what the document is about and when to read it.
3. Run `verstat map`.

**How to check.** `verstat check` passes, and the map shows the new descriptions.
```

- Write paths from the project root, in backticks, such as `node_modules/@verstat/method/docs/rules/gate.md`. A relative link breaks when the note is read through `node_modules`.
- A change that touches two packages in different ways gets a changeset for each: a note goes to every package its changeset names.
- The size: `patch` for a change that breaks nothing; `minor` for a breaking change while the version is 0.x; `major` only when the user decides that Verstat reaches 1.0.
- The gate checks every changeset: `node tools/release-notes/src/cli.ts check`, from `gate.commands` of `verstat.config.json`, fails on a changeset whose note is missing, has a part missing or empty, or links relatively. It fails too on a commit since the last release that changes what a package publishes and neither writes or updates a changeset of the package nor says in its message why: [the gate asks every commit](finishing-a-task.md#the-gate-asks-every-commit).
- When the change is reworked before the release, update its changeset: the note describes the outcome. A task that changes a package is finished as [finishing a task](finishing-a-task.md) says.
- Changes accumulate, and are released in a batch.
- A change to the first package of the repository before its first publication needs no changeset, and neither does a change to a package that waits for its first publication: [the first publication of a package](#the-first-publication-of-a-package).

## Breaking changes

A change is breaking when existing projects have to change something after it: their documentation stops passing the checks, a field or a key of the header changes, a procedure or a template changes what a project holds. The rules of the method are versioned like an API.

- The upgrade note of a breaking change says, step by step, what to do in a project and how to check each place. The agent of a project follows it at the step of the update that crosses the breaking version, together with the notes of the fixes the step covers.
- When the edit is mechanical and touches many files, the note brings a script for it. The first such script brings the command `verstat migrate`.
- A stricter check is better introduced as a warning first, but it doesn't have to be: a project that doesn't want a breaking version stays on its exact version.

## The release

- With changesets pending on `main`, the release workflow, `.github/workflows/release.yml`, opens a release pull request, and updates it as changesets come. Its version job runs `pnpm run version-packages`, which is `tools/release-notes`:
  1. `changeset version` raises the version of every package, writes the changelogs from the first lines of the changesets, through `tools/release-notes/src/changelog.ts` named in `.changeset/config.json`, and deletes the changesets. A package that no changeset named gets the entry of its version too: the packages it depends on, if a changeset named one of them, or else "No changes in this release.". The GitHub release counts both as unchanged; it is made from the entries of all packages, and isn't made while one is missing;
  2. every published package whose version rose gets the upgrade note of its new version, `docs/upgrades/<version>.md`, made of the notes of the changesets that named it, the breaking changes first; a package that no changeset named gets a note that nothing changed in it;
  3. the maps are built again, as the notes are documents of the packages.
- Before the release, the agent that prepares it reads the notes of the new version whole, package by package, and fixes them in the release pull request: steps that contradict each other or depend on each other's order, places a project can't find, checks that don't say with what. The agent shows the user the essence of the notes in the conversation: what changes for a project, which changes are breaking, and what a project will have to do.
- To see what a release will write, run `pnpm run version-packages` in a temporary clone: it raises the versions and deletes the changesets.
- Merging the release pull request publishes the new versions. Merge it, and publish, only on the user's word: publishing is public, and the user chooses the moment for a batch. Commits go to `main` without asking, once the gate has passed, except where a push would publish: `AGENTS.md`.
- Once npm has every package of the version, the workflow makes its tag, `v<version>`, and its GitHub release, one of each for all packages. It goes by what npm and GitHub have, not by what this run did: it does so for packages published by hand too, makes only what is missing after a run that failed, and changes nothing in a version that has both.
- When the workflow is done, the agent checks the publication and reports to the user: [checking a publication](#checking-a-publication).
- The workflow publishes through npm trusted publishing, without tokens. The trusted publisher on npmjs.com names `release.yml` and must allow "npm publish", while a new one allows only staged publishing. A new one expires unless a publish uses it within two days, so the trusted publisher of a new package is attached when a release is ready, before its pull request is merged. `@verstat/auth`, `@verstat/forms`, `@verstat/dataset` and `@verstat/collection`, first published by hand as 0.5.0 on 2026-12-28, have none yet: attach theirs when the release after 0.5.0 is ready, or its publish job fails on them. The other seven have one: `@verstat/method` since 0.1.1, `@verstat/values`, `@verstat/i18n` and `@verstat/ui` since 2026-12-23, `@verstat/contract` and `@verstat/api-client` since 2026-12-26, and `@verstat/server` since 2026-12-28, set to `verstat-hq/verstat` and `release.yml`, with `npm publish` and staged publishing allowed and changes of `dist-tag` not, as reported by the agents that attached them. The workflow published all seven through them as 0.5.0 on 2026-12-28 — `npm view @verstat/<name>@0.5.0 _npmUser` names GitHub Actions — so the term of two days no longer applies to them. Whether a publisher is still attached shows only in the settings of the package on npmjs.com, under the user's sign-in: `https://www.npmjs.com/package/@verstat/<name>/access`. Six of them require two-factor authentication to publish and disallow the tokens that bypass it, `@verstat/method` on the user's word on 2026-12-17 and the five others but `@verstat/server` on 2026-12-26, as reported by the agent that set them. `@verstat/server` still allowed such tokens on 2026-12-28, and the settings of the four new packages weren't looked at. The npm organization `verstat` requires two-factor authentication of its members since 2026-12-17, on the user's word too. Trusted publishing works with that: "disallow tokens" touches only the traditional tokens, and a trusted publisher uses OIDC ([trusted publishers](https://docs.npmjs.com/trusted-publishers)).
- The first publication of a new package can't go through the workflow: npm attaches a trusted publisher only to a package that already exists. It goes from the user's machine: the next section. The tag and the GitHub release of the version still come from the workflow.

## The first publication of a package

A new package waits for its first publication as private: `"private": true` in its `package.json`, at the version all packages shared when it was added, whose upgrade note says that it is not published. The user decides when it is first published, and the releases of the other packages must not publish it before that. `@verstat/values`, `@verstat/i18n` and `@verstat/ui` waited so for 0.1.2, to go out together.

- Changesets 3 neither raises the version of a private package, though the `fixed` group names it, nor publishes it, and `tools/release-notes` writes no upgrade notes for it.
- No changeset names a waiting package: it would stop the releases of the others, as the steps of [adding a package](packaging.md#adding-a-package) say. The workflow's `select-mode` opens the release pull request whenever a pending changeset names a package, and `changeset version` never consumes a changeset that names only private ones.
- When the user decides to publish it, one change makes it public: it removes `"private": true`, and adds the changeset of its first release, whose note says what the package gives a project and that it is installed by its `install.md`. The release pull request then gives it the next version of the group, and the steps below publish it.

The user signs in to npm and confirms the second factor; the agent prepares and runs the commands. Publishing and merging the release pull request are each on the user's word.

The user's npm account needs two-factor authentication before the publication: without it npm refuses to publish, with `E403` and "Two-factor authentication or granular access token with bypass 2fa enabled is required to publish packages". When 0.1.0 was published, on 2026-12-17, npmjs.com offered a security key as the only second factor; with it the publication opens the browser to confirm, and asks for no one-time code. The page that confirms the first of several packages offers not to ask again for five minutes from the same address: with that box ticked, on 2026-12-23, one confirmation was enough for three packages, and on 2026-12-25 for two.

1. Have the version ready: the commit whose `package.json` gives the package its first version, with the entry of that version in its `CHANGELOG.md` and its upgrade note, with the gate passed on it. For the first package of the repository, it is the release commit on `main`. For a package that comes later, it is the release pull request that gives the package its version. Take its branch before it is merged, in a new clone outside the working copy: `git clone --branch changeset-release/main <the repository> <a temporary directory>`, then `pnpm install --frozen-lockfile` and the gate, `./.githooks/pre-push < /dev/null`. A new clone has no `dist/` left from code that is gone, and the working copy stays on its branch.

   From here until the pull request is merged, push nothing to `main`: a push makes the workflow write the branch of the pull request anew, and what is merged would no longer be what was published.

   A change to the first package of the repository after that commit and before the publication goes into this version without a changeset: a changeset would announce the change again in the next version. When a project sees the change, the entry of the version in `CHANGELOG.md` and its upgrade note are changed to say so, on the user's word. A later package needs no such exception: its release pull request takes in the changesets that come before it is merged.

2. Check what the package will publish, as [before a release](packaging.md#before-a-release) says: run `pnpm pack` in its directory, and read the list of the archive against [what goes into a package](packaging.md#what-goes-into-a-package-and-what-stays-here). Git ignores the archive. Compare the files, not the checksum: at 0.1.0 the archive of `pnpm pack` and the one npm received had different checksums, with the same 63 files.
3. Publish the package before that commit reaches `main` on GitHub. Otherwise the release workflow finds a version that npm doesn't have, tries to publish it without a trusted publisher, and fails. Of several packages, publish first those the others depend on: `@verstat/values` and `@verstat/i18n`, then `@verstat/ui`. Run the command in a terminal where the user can answer it, as it asks for the second factor of each package. `prepack` builds the package first; `--no-git-checks` lets pnpm publish from a commit that is not on the remote `main` yet:

   ```sh
   pnpm --filter @verstat/<name> publish --access public --no-git-checks
   ```

   npm makes a new package with a placeholder version first, `0.0.0-stage`, as its [staged publishing](https://docs.npmjs.com/staged-publishing) does for a package that doesn't exist yet, though this is a plain publication. The placeholder stays in the list of versions. The version itself becomes available only when npm's automated review is done — "Your package is being processed and may take a few minutes to become available" — and until then `latest` points to the placeholder.

4. Wait until `npm view @verstat/<name>@<version> version` prints the version of every package published by hand: the workflow asks npm the same, and tries to publish by itself what npm doesn't show yet. Then push the commit, or merge the release pull request. The workflow publishes the other packages, if any are left, skips a version that npm already has, and then makes the tag and the GitHub release of the version. A pull request is merged by rebase, so on `main` its commit is a new one with the same files, and the tag goes on that commit: before the merge nothing is tagged by hand.
5. Check that the commit of the tag holds what was published: fetch the tags, and `git diff <the published commit> v<version>` prints nothing.
6. Check the publication, and report to the user: [checking a publication](#checking-a-publication).
7. Attach the trusted publisher on npmjs.com when the next release is ready, as above. From then on the workflow publishes the package too.

### When it stops halfway

A version on npm, a pushed tag and a published GitHub release can't be taken back; every other step can be done again or later.

- **Some of the packages are published, and the rest are not.** Publish the rest from the same clone, the same day or later, with nothing pushed to `main` in between. Nobody is hurt by the wait: a project takes all `@verstat` packages at one version, and `@verstat/method` doesn't have it yet.
- **A defect is found in what is not published yet.** Fix it on `main`: the workflow writes the release pull request anew, at the same version, and the packages that are left go out from it. Their files must be the only ones that changed: compare the archives of the packages already out with those on npm. When the fix has to change a package that is out, its version can't be used again: finish this release as it is, and release the fix as the next version.
- **The pull request was merged before the first publication.** The publish job fails on the new packages, while it may have published the others. Publish the new ones by hand from the commit of the release on `main`, and run the failed jobs again, `gh run rerun <the run> --failed`: they skip what npm has, and make the tag and the GitHub release.
- **The publish job failed on a package it should publish,** as when its trusted publisher is gone. Mend the cause on npmjs.com, and run the failed job again, `gh run rerun <the run> --failed`: it publishes the archives already packed.
- **The tag, the GitHub release or the site is not made.** The packages work without them. Run the failed jobs again, `gh run rerun <the run> --failed`; the next push to `main` makes up for them too, and puts the tag on the commit that raised the version, not on its own. Do it before the next release: the workflow tags only the version the packages have now.
- **GitHub refuses the tag to the workflow.** By reports on GitHub's forum, not met here, the token of a workflow may be refused a tag on an older commit when the workflows in it differ from those of `main`. Then, on the user's word, run the same command from an up-to-date clone of `main`, with `gh` signed in: `node tools/release-notes/src/cli.ts tag`. The site waits for a run of its own after that, `gh workflow run site.yml`.

## Checking a publication

After every publication — by the release workflow, or the first publication of a package by hand — the agent checks it, and reports to the user what it checked and what it found:

- **npm has the version:** `npm view @verstat/<name>@<version> version` prints the version of each package published. For a version that npm doesn't have, it fails with `E404`. A new version may wait a few minutes for npm's review: until `npm view` prints it, wait and ask again, and don't call the check failed.
- **A new project installs it:** in a temporary directory outside this repository, so that the packages come from npm as they do to a project, start a git repository and install the version by its own `node_modules/@verstat/method/docs/install.md`, and each other package published by its own `install.md`; then `verstat check` passes there. Nobody works in that project, so the questions the procedure asks the user don't apply: take pnpm, the lists of the template as they are, and English. pnpm 12 writes a version younger than a day into `minimumReleaseAgeExclude` of `pnpm-workspace.yaml` by itself, and installs it.
- **The tag and the GitHub release are there:** `git ls-remote --tags origin "v<version>"` names the tag, and `gh release view "v<version>"` shows the release named by it, with the changes of every package.
- **The site of the release is there:** the last run of the workflow of the site passed, `gh run list --workflow site.yml`, and the root of the site opens the site of the new version. The address of the site: `gh api repos/{owner}/{repo}/pages --jq .html_url`.

When a check fails, tell the user, and change nothing that was published without their word. A version on npm can't be replaced: a wrong release is fixed by a new version, a broken version is marked with `npm deprecate`, and a version is unpublished only within 72 hours of its publication, and only on the user's word ([what doesn't change once released](git.md#what-doesnt-change-once-released)).

## The workflows

- `.github/workflows/ci.yml` runs the gate, `.githooks/pre-push`, on every pull request and every push to `main`: CI checks exactly what the hook checks before a push. The jobs that run the gate check out the whole history, `fetch-depth: 0`: the check of the changesets reads the commits since the last release, and fails in a clone of one commit.
- `.github/workflows/release.yml` runs on every push to `main`, in five jobs:
  1. select mode installs the dependencies, runs the gate, and chooses: with changesets pending, the release pull request is opened or updated; after the release pull request is merged, the packages are published;
  2. version runs `pnpm run version-packages`, and opens or updates the release pull request;
  3. pack builds the packages and packs them;
  4. publish publishes the archives that pack made. Only this job may ask for the OIDC token of trusted publishing, and it builds nothing. It may only read the repository: the tags and the GitHub releases that the action of changesets makes for each package are turned off;
  5. tag runs `node tools/release-notes/src/cli.ts tag` at the end of every run in which nothing failed before it, also when nothing was published: it makes the tag and the GitHub release of the version when they are missing and npm has every package. After a publication it waits for npm's review, up to ten minutes — about four at 0.1.3, the first version tagged so — and puts the tag on the commit of the run; otherwise the tag goes on the commit of `main` that raised the version. It installs nothing.
- `.github/workflows/site.yml` runs when the release workflow has succeeded on `main`, and by hand. It publishes the site on GitHub Pages: the site of every release that has none yet, built from its tag, and the build of `main` at `/next/`: [the site](../site/README.md#the-publishing). It isn't a part of the release workflow, so that no job there but the one that publishes to npm may ask for an OIDC token, which Pages needs too.
- The version job opens the release pull request with the workflow's own token, and GitHub lets that token open pull requests only when the organization and the repository allow it: Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests", in the organization `verstat-hq` and then in the repository. Both are allowed, on the user's word on 2026-12-17, and the default token of a workflow stays read-only: [the settings of GitHub](git.md#github-settings-on-the-users-word).
- The two jobs that run the gate, the one of `ci.yml` and select mode, have a PostgreSQL of their own for the tests of `@verstat/server`: a service of the job, which `TEST_DATABASE_URL` names. Its image is pinned to a digest, with the tag in a comment, and the two are changed together. No other job runs the tests.
- Each job declares the permissions it needs. The actions are pinned to full commit SHAs, with the release in a comment, and the repository requires it. The jobs of the release and of the site use no cache of dependencies, so that a poisoned cache can't reach a release or its site.
