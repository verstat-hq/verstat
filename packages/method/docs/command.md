---
type: reference
description: The command verstat — check, map and gate — how to run it, its settings in verstat.config.json with their defaults, its output and its exit codes. Read before you run the command or change its settings, and when you read what it reports.
related: [node_modules/@verstat/method/docs/rules/documentation.md, node_modules/@verstat/method/docs/rules/gate.md, node_modules/@verstat/method/docs/install.md]
code: [node_modules/@verstat/method/bin/verstat.js, node_modules/@verstat/method/dist/]
---

# The command verstat

The command `verstat` comes with `@verstat/method`. It checks the documentation and how Verstat is connected to the project, builds the maps of the documents, and runs the gate before a push. It doesn't install or update Verstat: the agent does that, by `node_modules/@verstat/method/docs/install.md` and `node_modules/@verstat/method/docs/update.md`. What the documentation must be, and what fails the check, is the rule of documentation: `node_modules/@verstat/method/docs/rules/documentation.md`.

## Running it

Run it through the project's package manager, which finds the command among the installed packages: `pnpm exec verstat check`, `npx verstat check`, or the same with another package manager.

| Command | What it does |
|---|---|
| `verstat check` | checks the documentation and how Verstat is connected to the project |
| `verstat map` | builds the maps of the documents from their headers |
| `verstat gate` | the gate before a push: `verstat check`, then the project's scripts and commands |
| `verstat --help`, `-h` or `help` | prints how to run it |
| `verstat --version` or `-v` | prints the version of the installed `@verstat/method` |

It takes one command and nothing after it.

- **The project** is the git repository the command runs in, from its top, wherever in it the command is run; outside a git repository, the current directory.
- **It reads** the files that git tracks and the new ones that git doesn't ignore; outside a git repository, every file but `.git` and `node_modules`. Of `node_modules`, it reads only the installed `@verstat` packages and the files that the documents and the import lines point to.
- **A path out of the project** gets a warning when something is there on this machine, and is an error when nothing is. A worktree inside the main copy, such as `.claude/worktrees/<name>`, finds the documents of the main copy by `../../../docs/`; a clone made elsewhere doesn't, and the check fails there. An import line that starts with `~`, a person's own file, is not checked.
- **A package of the project's own** may have a name under `@verstat/`: its source is in the repository, and the method comes from the registry. It is a package like any other of the project, not one of Verstat: its documents are the project's, and nothing asks for its import line, its map or an exact version of it.
- **It writes** nothing but the maps, and only `verstat map` writes them. The scripts and commands that `verstat gate` runs are the project's own.
- **It needs** Node.js 24 or newer, as the package declares, and git for the dates of the last commits: outside a git repository, the warning about freshness is not given.

## Exit codes

| Code | When |
|---|---|
| 0 | the check or the gate passed, warnings and notices included; the maps were built; the help or the version was printed |
| 1 | `verstat check` found an error, or a step of `verstat gate` failed |
| 2 | wrong usage: no command, an unknown one, or anything after it; how to run the command goes to the error output |

## verstat check

Runs every check and prints what it found:

```text
verstat check — 42 documents, 3 maps, 2 instruction files, 0 skill files, 120 code files; at the start of a session the agent reads 9,800 of 40,000 characters

✗ docs/guides/testing.md:12 — the link [the old guide](old.md) leads nowhere: there is no docs/guides/old.md [links]
⚠ docs/architecture/money.md — src/billing/ changed after the document: its last commit is of 2026-03-02, the document's of 2026-01-15 [freshness]

✗ the check failed: 1 error, 1 warning
```

- **The first line** counts the files of each kind it read, and the characters the agent reads at the start of a session against their limit.
- **A line for each problem**: `✗` an error, `⚠` a warning, `ℹ` a notice; the file from the project root, and its line where there is one; what is wrong and what to do; and in brackets the check that found it. Errors come first, then warnings, then notices, each in the order of files and lines.
- **The last line**: `✓ the check passed`, with the number of warnings if there are any, or `✗ the check failed` with the number of errors.

The checks, by the name in brackets:

| Name | What it holds |
|---|---|
| `headers` | the header of every document, and the paths in it |
| `map` | the maps: built from the current headers, and only by `verstat map` |
| `links` | links and anchors, and the paths to documents in code comments |
| `numbers` | item numbers, prefixes and the words of relations, against the registry |
| `domain` | the form of domain cards |
| `tasks` | the checklist before deletion of a task directory |
| `outdated` | the markers of outdated and superseded documents |
| `rule-paths` | the paths in `AGENTS.md`, `CLAUDE.md` and the rules |
| `startup` | what the agent reads at the start of a session, against its limit |
| `imports` | the import lines of `AGENTS.md` and `CLAUDE.md` |
| `version-pin` | one exact version of the `@verstat` packages, the installed one |
| `config` | the settings, `verstat.config.json` |
| `packages` | what the packages of Verstat ship: only in the repository of Verstat, which installs the method from its own source; a project is asked for nothing |
| `freshness` | a warning only: the code in a document's `code` field changed after the document |
| `placeholders` | a warning only: a placeholder of the template, such as `<Project name>`, left in the project's `AGENTS.md` outside code |
| `version-update` | a notice only: a newer version of Verstat is out |

A warning and a notice don't fail the check; every other problem is an error. `headers`, `links`, `rule-paths` and `imports` give errors, and a warning in one case: a path that leads out of the project to something that is there.

To learn whether a newer version is out, `verstat check` asks the npm registry about `@verstat/method`: the registry in the environment variable `npm_config_registry`, or else `https://registry.npmjs.org/`. It waits for an answer for 3 seconds at most; without one, it gives a notice and goes on. It doesn't ask in the repository of Verstat itself, which is the source of the versions.

## verstat map

Builds the maps from the headers of the documents: the root map, `docs/MAP.md`, the map of each section, and, in the repository of Verstat, the map of each of its packages. Which maps there are and what they list: "The map" in the rule of documentation.

- It writes only the maps that differ from what it built, and removes the map of a section that has no documents left.
- A file at the place of a map that is not a map, without `type: map` in its header, it leaves as it is, and says so.
- It checks nothing else, the settings included: run `verstat check` after it.

It names each map it wrote or removed, then prints `✓ 2 maps updated, 1 unchanged`, or `✓ the maps are up to date (3 maps)` when nothing changed, and exits with 0.

## verstat gate

The gate before a push, which git runs as the `pre-push` hook: `node_modules/@verstat/method/docs/rules/gate.md`. How the hook is set up: `node_modules/@verstat/method/docs/install.md`. The gate runs these at the project root, in order, and stops at the first that fails:

1. `verstat check`: only its errors stop the gate;
2. the `check`, `test` and `build` scripts of the root `package.json`, those that exist, as `<package manager> run <script>`;
3. each command of `gate.commands`, through the shell.

The package manager is the one named in the `packageManager` field of the root `package.json`: npm, pnpm, yarn or bun. Without that field, it is the one whose lock file is at the root — `pnpm-lock.yaml`, `yarn.lock`, `bun.lock` or `bun.lockb` — and npm when there is none.

Before each step the gate prints `▸` and the step, and the output of the step follows. It ends with `✓ the gate passed` and exits with 0, or with `✗ the gate failed at` and the step that failed, and exits with 1.

## Settings

The settings are in `verstat.config.json` at the project root; the file, and each setting in it, may be absent. The template has every setting at its default: `node_modules/@verstat/method/templates/verstat.config.json`. A file with every setting:

```json
{
	"map": { "exclude": ["CHANGELOG.md", ".github/"] },
	"startup": { "maxCharacters": 40000 },
	"gate": { "commands": ["pnpm lint"] }
}
```

| Setting | Value | By default |
|---|---|---|
| `map.exclude` | the Markdown files that are not documents of the project: paths and patterns from the project root | none |
| `startup.maxCharacters` | the limit on what the agent reads at the start of a session, in characters: a whole number above zero | 40,000 |
| `gate.commands` | the project's own commands of the gate, run through the shell after the scripts | none |

- **A pattern** of `map.exclude` matches a path from the project root: `*` and `?` within one directory, `**` across any number of directories, and a trailing `/` everything under a directory. The check doesn't read the excluded files at all.
- **What the agent reads at the start of a session** is `CLAUDE.md`, or `AGENTS.md` when there is no `CLAUDE.md`, and every file it imports with `@`, up to four imports deep, as Claude Code reads them. The characters are counted as Unicode code points.
- **A wrong setting** — one the command doesn't know, a value of the wrong kind, a file that is not valid JSON — fails `verstat check`, named `config`. The commands go on with the default in place of the wrong value.
