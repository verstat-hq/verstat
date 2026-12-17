---
type: guide
description: How the agent connects a project to Verstat, new or existing — in a new project, first a conversation with the user, then everything in one pass — and checks that it is connected; there is no install command. Read when the user asks to start a project on Verstat or to connect Verstat to a project.
related: [node_modules/@verstat/method/docs/update.md, node_modules/@verstat/method/docs/rules/decisions-and-consent.md, node_modules/@verstat/method/docs/command.md]
---

# Installing Verstat in a project

You install Verstat yourself, by these steps; there is no command that does it. Ask the user where a step says so, and don't settle those points for them.

## 0. In a new project, the conversation first

In a new project, talk to the user before you change a file or run anything that has consequences: no `git init`, no package manager, no copied template before the user has answered. Ask, in one message, everything that needs the user's decision, each with your recommendation where you have one:

1. the name of the project, for which you may recommend the name of its directory; and what the project is, in a sentence or two, which the user may skip;
2. the language of the project's documentation;
3. the package manager, if the project doesn't show which one it uses;
4. if the project is not in a git repository, the name of its first branch, such as `main`; and if git has no name and e-mail for the author of commits, which to use;
5. for a new `package.json`, its license, or `"private": true` if the project is not published;
6. the two lists of actions of the template, each to be confirmed whole, item by item: step 3. Before the package is installed, read the template of the version you will install, at its tag in the repository of Verstat: `https://github.com/verstat-hq/verstat/blob/@verstat/method@<version>/packages/method/templates/AGENTS.md`, where `<version>` is what `npm view @verstat/method version` prints, unless the user named another. Not `main`: it may hold changes that are not released yet;
7. whether to commit the installation, as one commit: recommend yes, in the current branch, without a push. The lists of actions of the template leave a large change to the user's word, and an installation is one.

You may look at the repository of Verstat, at the project, and at the user's other projects on this machine, to base a recommendation on them, such as "the documentation of your other projects is in Russian". A recommendation is not the user's decision: take nothing from another project — an author of commits, a language, a license — without the user's word.

With the answers, set everything up in one pass, by the steps below: each names the answer it uses, and doesn't ask again. Connecting Verstat to a project that already exists has no such step yet: there, ask the user the question of a step when you reach it.

## 1. The repository and the package

1. If the project is not in a git repository, create one, with the first branch the user named in step 0, such as `git init -b main`: git runs the gate before every push, and the command `verstat` takes the top of the repository for the project. If git has no name and e-mail for the author of commits (`git config user.name`, `git config user.email`), set the ones the user named in step 0. You may suggest one, such as the author of the user's other projects, but don't set it without the user's word.
2. Make git ignore `node_modules/`, before anything is installed. If the project has no `.gitignore`, create one with the line `node_modules/`. If it has one, check that `git check-ignore -q node_modules/` succeeds, and add the line if it doesn't.
3. If the project has no `package.json`, create one with the package manager the user named in step 0. A `package.json` that a package manager has just created comes with defaults the user didn't choose:
   - a placeholder `test` script that only fails, such as `echo "Error: no test specified" && exit 1`: remove it, since the gate runs the `test` script;
   - `"main"` naming a file that doesn't exist: remove it;
   - a license, such as `"license": "ISC"`: write the one the user chose in step 0. A project that is not published gets `"private": true` and no license.
4. Add `@verstat/method` as a development dependency at an exact version, without `^` or `~`: `pnpm add --save-dev --save-exact @verstat/method`, or the same with the project's package manager.

All `@verstat` packages of a project stay at one exact version, so that the rules change only through a deliberate update and not through a routine install. `verstat check` fails otherwise.

## 2. The entry: AGENTS.md and CLAUDE.md

`AGENTS.md` at the project root is the entry for the agent. Other agents read it directly; Claude Code reads it through `CLAUDE.md`, because on its own it reads `AGENTS.md` only when there is no `CLAUDE.md`. Start from the template: `node_modules/@verstat/method/templates/AGENTS.md`.

1. If the project has no `AGENTS.md`, copy the template. If it has one, keep its content as the project's own part, below the template's opening lines and the two lists.
2. Write the project's part of `AGENTS.md` in the language of the project's documentation that the user named in step 0, and name that language in it. The text that came from the template may be translated with it. Keep the import lines as they are: they are paths.
3. Replace every placeholder of the template, `<…>`: the name of the project and what it is, in a sentence or two, as the user put them in step 0 — what it is from what the project shows, if they skipped it; and the heading and the text of the project's own rules. The project's own rules hold only what the agent can't learn from the rules of Verstat or from the project's files: the language of the project's documentation, its package manager, its own commands to build, test and run it, if it has any, and its own rules. Don't write there a retelling of the rules of Verstat; what the project's files show, such as `package.json`, the lock file or the hooks; or a state or a plan, such as "not set up yet" or "to be decided later": it goes stale, and the lists of actions already say what you may do. Keep the lines saying that the project is built on Verstat, what to do when `node_modules/@verstat/method/AGENTS.md` is missing, and that the project's rules win over the rules of Verstat.
4. Keep one import line per installed `@verstat` package, such as `@node_modules/@verstat/method/AGENTS.md`, and the import of the root map, `@docs/MAP.md`. Each import starts its own line, outside code spans and code blocks: Claude Code ignores an import inside them.
5. Set up the two lists of actions with the user: step 3.
6. Make `CLAUDE.md` one line: `@AGENTS.md`. If the project has a `CLAUDE.md` with content, first move that content, unchanged, into the project's part of `AGENTS.md`, and tell the user you moved it.

## 3. The two lists of actions

The template has two lists: actions you take only on the user's word, and actions you take without asking (`node_modules/@verstat/method/docs/rules/decisions-and-consent.md`). They hold typical items, not this project's lists.

1. Show both lists to the user — in a new project, in the message of step 0 — and ask them to confirm each list as a whole, item by item, rather than to say what to remove or add: an answer about a few items leaves the rest unsettled. Point out what differs most from project to project: how the project deploys, which data must never be deleted, whether a small change may be pushed without asking.
2. Write the lists as the user settled them. Don't put on the second list an action the user didn't confirm: silence is not consent.
3. Write each item as an action ("push to a remote"), not as a quality ("be careful with the repository").

## 4. The settings and the registry

1. Copy `node_modules/@verstat/method/templates/verstat.config.json` to the project root. Add to `map.exclude` every Markdown file that is not a document of the project: a changelog written by a tool, an issue template, the files of another agent's configuration. Each setting and its default: `node_modules/@verstat/method/docs/command.md`.
2. Copy `node_modules/@verstat/method/templates/ids.md` to `docs/ids.md`, and write the word for each relation in the language of the project's documentation, the one `AGENTS.md` names.

## 5. The headers and the map

1. Give every document of the project a header: its type, a description, and the fields its type requires (`node_modules/@verstat/method/docs/rules/documentation.md`). If the project has many documents, first count them, tell the user how much work it is, and agree on the order.
2. Build the map: `verstat map`. It writes `docs/MAP.md` and the maps of the sections.

Run the command `verstat` through the project's package manager, such as `pnpm exec verstat map`. How to run it, its settings and its output: `node_modules/@verstat/method/docs/command.md`.

## 6. The gate

Make git run `verstat gate` before every push (`node_modules/@verstat/method/docs/rules/gate.md`).

- If the project has no hooks of its own: create `.githooks/pre-push` that runs `verstat gate` through the project's package manager, make it executable, and add `"prepare": "git config core.hooksPath .githooks"` to the scripts of `package.json`, so that a fresh install sets the hook up. Run that git command once now: in a project that is already installed, the package manager may skip `prepare`. With pnpm, the hook is:

  ```sh
  #!/bin/sh
  # The gate before a push: node_modules/@verstat/method/docs/rules/gate.md
  exec pnpm exec verstat gate
  ```

- If the project already has hooks — its own `core.hooksPath` or a hook manager — add `verstat gate` to its pre-push hook instead, and tell the user.

## 7. The check and the report

1. Run `verstat check`, and fix what it reports until it passes. Check that no placeholder of the template, `<…>`, is left in `AGENTS.md`: the check warns about each one it finds, and a warning doesn't fail it.
2. Run `verstat gate`.
3. If the user agreed to it in step 0, commit the installation as one commit, and don't push it. The method sets no language or form for the message of a commit: that is the project's choice.
4. Tell the user what you set up: the git repository, if you created it; the package and its version; the two lists as written; how many documents got headers; the hook; the commit, if you made it. Say that the rules of Verstat apply from the next session: the agent reads `AGENTS.md` when a session starts.
