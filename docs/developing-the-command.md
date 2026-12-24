---
type: guide
description: How the command verstat is built — the entry, the commands, a file for each check, the context they share, the problems they report — and how to add or change a check, with its tests, its documents and the limits every check keeps. Read before changing packages/method/src/.
related: [docs/packaging.md, docs/writing-rules.md, docs/releasing.md, packages/method/docs/command.md, packages/method/docs/rules/documentation.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0015-indexing-and-cross-linking.md, docs/decisions/0025-first-release-behavior.md, docs/decisions/0026-commonmark-parser.md, docs/decisions/0027-freshness-before-the-commit.md]
code: [packages/method/src/, packages/method/bin/verstat.js, packages/method/test/fixture.ts]
---

# Developing the command verstat

The command `verstat` is part of `@verstat/method`. What it does for a project is in [its reference](../packages/method/docs/command.md), and what its check requires is in [the rule of documentation](../packages/method/docs/rules/documentation.md). This document is about its code: how it is built and how to change it. Projects don't get it. The other code of this repository is not the command: `tools/release-notes`, which checks the changesets and writes the upgrade notes at a release, is described in [releasing](releasing.md).

## How it is built

The sources are in `packages/method/src/`, and the tests in `packages/method/test/`. `build` compiles the sources into `dist/`, which the package publishes and `bin/verstat.js` runs.

- **The entry.** `bin/verstat.js` imports `dist/cli.js`, built from `src/cli.ts`, which hands the arguments and the output of the process to `main` in `src/main.ts` and sets the exit code that `main` returns. `main` reads the arguments — the help, the version, one of the three commands, or else the usage and exit code 2 — finds the root of the project with `findRoot` and runs the command. The tests call `main` with an output of their own.
- **The project.** `loadProject` in `src/project.ts` reads once what every command needs: the files of the project, from git or, outside git, by walking the directory; the settings of `verstat.config.json`; the root `package.json`; the packages of the repository with a name under `@verstat/`; and the packages of Verstat installed at the root. It tells the repository of Verstat, `isVerstat`, from a project by where the method comes from: its own source, or the registry. In the repository of Verstat, an installed package carries the directory of its source; in a project, a package that the root links to its source is the project's own, and isn't among the installed ones. A wrong setting becomes a problem named `config`, not an exception.
- **The Markdown files.** `loadMarkdown` in `src/documents.ts` sorts every Markdown file of the project into a document, a map, an instruction file or a file of a skill, and finds the package whose source holds it; the files of `map.exclude` are not read. `parseMarkdown` in `src/markdown.ts` reads one file: the header as YAML, and the lines as they are, with fenced code and HTML comments blanked, and with code spans blanked too. A line is read from left to right: whichever starts first, a code span or an HTML comment, wins, as in CommonMark, so a `<!--` inside a code span is code, and a backtick inside a comment is part of the comment. Links, numbers and imports are read only from what is left, the prose; the paths of the rules, from the code spans. `src/code.ts` finds the comments of code files by their extension.
- **The commands.** `check` in `src/check.ts` loads the project, makes a `Context` and runs the checks one after another. `verstat map` writes what `planMaps` in `src/maps.ts` plans, and the check of the maps compares the files with the same plan, so the command and the check never disagree about a map. `gate` in `src/gate.ts` runs `check`, then the scripts and the commands.
- **The checks.** A check is a file of `src/checks/` with a function, `check<Name>`, that `check` calls with the context, and the name it reports under, the name in brackets in the output, in a constant. A comment at the top says what the check holds and why. Two exceptions: the two checks of the version, `version-pin` and `version-update`, share `versions.ts`, and the settings are checked while the project loads.
- **The context.** `Context` in `src/context.ts` is what the checks share: the project, its Markdown files and the comments of its code; `report`, which records a problem; `exists`, which tells whether a path exists; `warnOutside`, which warns of one that exists outside the project; `markdown` and `anchorsOf`, which read any Markdown file once; and `references`, the places that refer to a file. The checks of the headers, the links and the numbers record the references, and the check of task directories reads them, so it runs after those three. The other checks don't depend on each other.
- **The problems.** A `Problem` in `src/problem.ts` has a level, the name of its check, the file from the project root, the line where there is one, and the message. An error fails the check; a warning and a notice don't. `src/report.ts` turns the problems into the output.

## Adding or changing a check

A check holds a rule that is written down: a rule of the method, by [writing a rule](writing-rules.md), or, for a check that only this repository sees, a rule of [packaging](packaging.md). A new check that projects run, or a stricter one, changes the method for all of them: its rule comes first, approved by the user, as [documentation first](../packages/method/docs/rules/documentation-first.md) requires.

1. Write the check in a file of its own, `src/checks/<name>.ts`, with its name in a constant `CHECK` and the comment at the top, and call it from `check` in `src/check.ts`. A check that reads `references` runs after the checks that record them.
2. Report each problem with `cx.report`: the file, the line where there is one, and a message that says what is wrong and what to do, such as "the map is behind the headers, or was edited by hand: run `verstat map`, and commit the result with your change".
3. Choose the level. An error is for what the rule requires. A warning is for a sign that can be wrong, as the date of a commit can: a warning never stops the gate, so a requirement is never a warning. One exception: a new check that projects already installed could fail, or a stricter one, may start as a warning, so that its release stays a patch, as the check of the placeholders of the template did ([0030](decisions/0030-trial-installation-findings.md)), and that of the paths out of the project ([0025](decisions/0025-first-release-behavior.md)). A notice is information.
4. Write its tests, and describe it, in the same commit: the next two sections.

A new command or option changes what projects use, like a new check: its document first, then the code, the usage text in `src/main.ts`, and the reference.

## The tests of a check

- **At least two cases for each check:** a project that follows the rule, where the check finds nothing, and a project that breaks it, where the check fails, or warns, or gives its notice. The test compares the exact problems — the file, the line and the message — not their number. For a warning or a notice, it also shows that the check still passes.
- **A case for each thing the check reads in a new way:** a form of a link, a syntax of comments, a place of a file. What the check must not take for a problem, such as an example in a code span or a path into another package, is a case too.
- **A fixture is a small project** in a directory of its own under the system's temporary directory, made by `project()` of `test/fixture.ts`. It starts from `BASE`, a project connected to Verstat that passes every check, and a test writes only what its case needs. `run()` runs the check without the network; `found()` gives the problems of one check, as `file:line message`; `all()` gives every problem, for a case that must be clean or must fail on one thing only.
- The tests run on `src/` through Vitest, not on `dist/`.

## Describing a check

In the same commit as the check:

- **What it fails on, for projects:** the rule it holds, and its line in [what the check fails on](../packages/method/docs/rules/documentation.md#what-the-check-fails-on) in the rule of documentation, or the paragraph after that list for a warning or a notice.
- **Its name and its settings:** the table of checks in [the reference of the command](../packages/method/docs/command.md). A new setting goes into "Settings" there, with its default; into the template, `packages/method/templates/verstat.config.json`; and into `loadConfig` of `src/project.ts`, which rejects a setting it doesn't know.
- **A check that only this repository sees,** such as `packages`, which holds what the packages of the repository ship and does nothing where `isVerstat` is false: in [the packages in this repository's own checks](packaging.md#the-packages-in-this-repositorys-own-checks), and in the table of checks of the reference.
- **A check that existing projects fail** is a breaking change: [breaking changes](releasing.md#breaking-changes).

## The limits of the checks

- **They read keys, anchors, paths and the positions of table columns, never the words of the text:** the documentation of a project is in its own language. A section is found by its explicit anchor, not by its heading, and a closed set of values is written as keys.
- **They read only the project's own files:** those that git tracks, and the new ones it doesn't ignore. Of `node_modules`, they read only the installed `@verstat` packages and what the project points to. How a package whose source is in this repository is checked: [the packages in this repository's own checks](packaging.md#the-packages-in-this-repositorys-own-checks).
- **They don't change files.** Only `verstat map` writes, and only maps.
- **They work without the network.** The one request, for the newest version, gives a notice and never fails, also when the registry doesn't answer within 3 seconds.
- **They have no settings beyond `verstat.config.json`, and no modes or flags.** A setting is added only where projects really differ, with a default that suits most of them.
- **They don't fail a project for a defect of Verstat:** what a package ships is checked in this repository, where it is made.
- **They read the project once, for all of them:** the Markdown files and the comments of the code are read when the check starts and shared through the context, and git runs once for the history of all files, not once for each. The gate runs before every push, and its time adds to every push.
- **The same project gives the same output:** the problems are sorted, and only the notice of a newer version depends on anything but the files of the project and their history. Two places fall short of it, and [0025](decisions/0025-first-release-behavior.md#open) keeps both: a path out of the project, which is a warning or an error by what lies around, and a path to a file that git ignores.

## Running it here

The command runs from `dist/`: build it with `pnpm --filter @verstat/method build`, then run `pnpm exec verstat check`. The hook does the same before every push, `.githooks/pre-push`. What the command may depend on at runtime: [what goes into a package](packaging.md#what-goes-into-a-package-and-what-stays-here).
