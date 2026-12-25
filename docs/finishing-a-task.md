---
type: guide
description: When a task that changes what a @verstat package publishes is finished — seven points, from its own defects fixed and a changeset that tells the outcome, through what it breaks and a rehearsed update, to the report — what falls away for a small change, and how the gate asks every commit for its changeset. Read before changing anything in packages/, when the gate asks for a changeset, and before reporting such a task as done.
related: [docs/releasing.md, docs/git.md, docs/packaging.md, docs/kit/making-a-component.md, docs/decisions/0059-finished-whole.md, demo/README.md, packages/method/docs/rules/work-report.md, packages/method/docs/rules/task-scope.md]
---

# Finishing a task that changes a package

A release doesn't follow every task: changes gather on `main`, and the user decides when they go out. So what a task leaves undone is found only at the release, or by a project that updates. A task that changes what a package publishes is finished when everything below is done, and nobody has to remind you of it. Why: [0059](decisions/0059-finished-whole.md).

## When it is finished

1. **No known defect of its own is left.** What you made in this task and know to be wrong, you fix in this task. Don't write it down as an exception, and don't turn it into a demand on the project, such as a picture of a certain format. If it can't be fixed, or the way to fix it is a choice, ask the user before the report, not in its last line. A problem you only noticed nearby is still named and left alone: `node_modules/@verstat/method/docs/rules/task-scope.md`.
2. **The changeset tells the outcome.** It is written in the commit of the change, and updated in every commit that reworks it. A project sees the difference from the last release and none of the steps between, so the note describes what the release will give, not what the first commit gave: [how a changeset is written](releasing.md#a-changeset-with-every-published-change).
3. **It is decided what the change breaks.** Compare with the last release, not with yesterday's `main`: `git diff v<version> -- packages/<name>`. Look at the exports; the props and their defaults; the types, also the names an application's own types come out with; the roles and the CSS; the look and the paddings; the peer dependencies; the checks, the settings, the templates and the procedures of the method. When an existing project has to change something, the change is breaking: its size follows [the rules of the release](releasing.md#breaking-changes), its note has the steps for the agent of a project, and your report says so now, not at the release.
4. **Everything that describes it says the same:** the documents of the package, its `install.md`, the stand and the pages of the site, the demo of the kit ([keeping it up to date](../demo/README.md#keeping-it-up-to-date)), the checklist of manual testing, the decision.
5. **The update is rehearsed,** when a project has something to do, or gets something new to call, to set or to follow: [the rehearsal](#the-rehearsal).
6. **It is on `main`, and checked there.** The commit is pushed once the gate has passed; the workflows CI, Release and Site have passed on it; and the release pull request has its note in it.
7. **The report says what the release will bring:** what changes for the projects, whether it breaks anything, what they will have to do, and that it waits for the next release. Don't propose a release after a task: when to release, the user decides.

## What falls away

The points are asked by what the change does, not by its size: one line can break every project.

| The change | What falls away |
|---|---|
| A typo or a clearer wording that changes no meaning | 3 and 5; instead of 2, the reason in the message of the commit |
| A refactoring that a project can't see | 5; instead of 2, the reason. Point 3 stays: the comparison is what shows that a project can't see it |
| A fix after which a project has nothing to do | 5 |
| Only tests, the site, the demo, the tools or the documents of this repository | 2, 3 and 5, and the release pull request in 6: no package changes |
| A package that waits for its first publication | 2 and 5: [the first publication](releasing.md#the-first-publication-of-a-package) |

## The gate asks every commit

`node tools/release-notes/src/cli.ts check`, which the gate runs, goes through the commits since the last release: since the commit that gave the packages the version they have. A commit that changes what a public package publishes does one of these, or the gate fails:

- **adds or changes a changeset that names the package,** in the same commit;
- **names the changeset that already says it,** in a line of its message: `Changeset: logo-of-its-own`. The changeset has to be there and to name the package. This is for a commit that carries out what the note already says; when the outcome changed, change the note;
- **says why it needs none,** in a line of its message: `Changeset: none — <what kind of change it is, and why no project sees it>`.

Everything in `packages/<name>/` counts as published, but for:

- the tests: `test/`, `*.test.ts` and `*.test.tsx`;
- what the release and `verstat map` write: `CHANGELOG.md`, `docs/upgrades/` and the maps in `docs/`;
- `version` and `devDependencies` of `package.json`.

A changeset that is deleted, or no longer names a package, counts as a change of that package too: its note has gone. The check goes by commits, so it doesn't see what isn't committed.

When the gate fails on your commit, amend it while it isn't pushed: `git commit --amend`, or a rebase for an older one. A commit on `main` is never changed; a later commit answers for it, with the change of a changeset it needs, by a line with its hash:

```
Changeset-For: cdeb99e logo-of-its-own
Changeset-For: cdeb99e none — <why>
```

The check can't tell a true note from a hasty one. A line in a message only to get through the gate is what the release will be missing.

## The rehearsal

You update an empty project the way the agent of a project will: from the last release on npm to the archives of the next one, by the notes alone.

1. **The next release.** Clone the repository into a temporary directory, once the change is committed. In the clone run `pnpm install --frozen-lockfile`, `pnpm run version-packages`, which raises the versions and writes the upgrade notes, and `pnpm build`; then `pnpm pack --pack-destination <a directory>` in each package the project will install.
2. **The project.** In another temporary directory make a project on the last release, from npm: by `node_modules/@verstat/method/docs/install.md`, and by the `install.md` of every package the change touches. For the kit it is an application that builds. Commit it, so that the difference after the update can be seen.
3. **The update.** Write the new version into its `package.json`, and give pnpm the archives in `pnpm-workspace.yaml`, as npm doesn't have them: `overrides:` with a line `"@verstat/<name>": file:<the archive>` for each package. Run `pnpm install`.
4. **By the note.** Follow the upgrade note of the new version in `node_modules/@verstat/<name>/docs/upgrades/`, and the documents it leads to, with nothing you know from having made the change. Where you need what they don't say, mend the changeset or the document, and go through it again.
5. **The check.** `verstat check` passes in the project; an application builds, and shows in the browser what the note says.

Nobody works in that project, so what `install.md` asks the user doesn't apply. Delete the directories afterwards.
