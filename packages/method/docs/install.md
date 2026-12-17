---
type: guide
description: How the agent connects a project to Verstat, new or existing, and checks that it is connected; there is no install command. Read when the user asks to start a project on Verstat or to connect Verstat to a project.
related: [node_modules/@verstat/method/docs/update.md, node_modules/@verstat/method/docs/rules/decisions-and-consent.md, node_modules/@verstat/method/docs/command.md]
---

# Installing Verstat in a project

You install Verstat yourself, by these steps; there is no command that does it. Ask the user where a step says so, and don't settle those points for them.

## 1. The repository and the package

1. If the project is not in a git repository, create one: git runs the gate before every push, and the command `verstat` takes the top of the repository for the project. Suggest `main` as the name of its first branch, `git init -b main`, and take the name the user prefers. If git has no name and e-mail for the author of commits (`git config user.name`, `git config user.email`), ask the user which to use; don't take them from another project.
2. If the project has no `package.json`, create one with the package manager the user works with. If you don't know which one, ask. A `package.json` that a package manager has just created comes with defaults the user didn't choose:
   - a placeholder `test` script that only fails, such as `echo "Error: no test specified" && exit 1`: remove it, since the gate runs the `test` script;
   - `"main"` naming a file that doesn't exist: remove it;
   - a license, such as `"license": "ISC"`: ask the user which one. A project that is not published gets `"private": true` and no license.
3. Add `@verstat/method` as a development dependency at an exact version, without `^` or `~`: `pnpm add --save-dev --save-exact @verstat/method`, or the same with the project's package manager.

All `@verstat` packages of a project stay at one exact version, so that the rules change only through a deliberate update and not through a routine install. `verstat check` fails otherwise.

## 2. The entry: AGENTS.md and CLAUDE.md

`AGENTS.md` at the project root is the entry for the agent. Other agents read it directly; Claude Code reads it through `CLAUDE.md`, because on its own it reads `AGENTS.md` only when there is no `CLAUDE.md`. Start from the template: `node_modules/@verstat/method/templates/AGENTS.md`.

1. If the project has no `AGENTS.md`, copy the template. If it has one, keep its content as the project's own part, below the template's opening lines and the two lists.
2. Write the project's part of `AGENTS.md` in the language of the project's documentation. If the project doesn't say which language that is, ask the user, and write the answer into that part. The text that came from the template may be translated with it. Keep the import lines as they are: they are paths.
3. Replace every placeholder of the template, `<…>`: what the project is, in a sentence or two, and the heading and the text of the project's own rules. The project's own rules hold only what the agent can't learn from the rules of Verstat or from the project's files: the language of the project's documentation, its package manager, its own commands to build, test and run it, if it has any, and its own rules. Don't write there a retelling of the rules of Verstat; what the project's files show, such as `package.json`, the lock file or the hooks; or a state or a plan, such as "not set up yet" or "to be decided later": it goes stale, and the lists of actions already say what you may do. Keep the lines saying that the project is built on Verstat, what to do when `node_modules/@verstat/method/AGENTS.md` is missing, and that the project's rules win over the rules of Verstat.
4. Keep one import line per installed `@verstat` package, such as `@node_modules/@verstat/method/AGENTS.md`, and the import of the root map, `@docs/MAP.md`. Each import starts its own line, outside code spans and code blocks: Claude Code ignores an import inside them.
5. Set up the two lists of actions with the user: step 3.
6. Make `CLAUDE.md` one line: `@AGENTS.md`. If the project has a `CLAUDE.md` with content, first move that content, unchanged, into the project's part of `AGENTS.md`, and tell the user you moved it.

## 3. The two lists of actions

The template has two lists: actions you take only on the user's word, and actions you take without asking (`node_modules/@verstat/method/docs/rules/decisions-and-consent.md`). They hold typical items, not this project's lists.

1. Show both lists to the user, and ask them to confirm each list as a whole, item by item, rather than to say what to remove or add: an answer about a few items leaves the rest unsettled. Point out what differs most from project to project: how the project deploys, which data must never be deleted, whether a small change may be pushed without asking.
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
3. Tell the user what you set up: the git repository, if you created it; the package and its version; the two lists as written; how many documents got headers; the hook. Say that the rules of Verstat apply from the next session: the agent reads `AGENTS.md` when a session starts.
