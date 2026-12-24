---
type: decision
description: Twenty-five choices on how the first release of the method behaves where a project sees it — the output and exit codes of the command, maps and what a document is, item numbers and domain cards, paths, the start of a session, versions, the gate and its hook, upgrade notes and the update — each with its alternative. Read before changing what the command does or what a project follows.
status: accepted
date: 2026-12-15
related: [packages/method/docs/command.md, packages/method/docs/rules/documentation.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0015-indexing-and-cross-linking.md, docs/decisions/0008-upgrade-notes.md, docs/decisions/0006-versions-and-releases.md, docs/decisions/0007-connecting-a-project.md, docs/decisions/0013-tools-are-the-projects-choice.md, docs/developing-the-command.md]
---

# 0025. How the first release of the method behaves where a project sees it

## Context

What the first release of the method gives a project was decided before it was built: the rules, the checks, the gate ([0011](0011-checks-and-the-gate-in-the-method.md)), indexing and cross-linking ([0015](0015-indexing-and-cross-linking.md)), the upgrade notes ([0008](0008-upgrade-notes.md)). Building it — the command `verstat`, the release tooling, the procedures — took many smaller choices that a project feels: what the command prints and reads, when it fails, what the procedures ask of the agent. The agents that built the release made them, and listed each with what a project would have if it were decided otherwise. The maintainer accepted all twenty-five on 2026-12-15, together with the changelog entry of 0.1.0.

What the command does is described for projects in [its reference](../../packages/method/docs/command.md) and in [the rule of documentation](../../packages/method/docs/rules/documentation.md); this record keeps why it does so.

## Options

Each point below names its alternative, after "Otherwise". No other set of options was considered as a whole.

## Decision

### The command and its checks

1. **Exit codes.** 0 when the check or the gate passes, warnings and notices included; 1 on an error, or when a step of the gate fails; 2 on wrong usage. Otherwise: a warning, such as one of freshness, would stop a push.
2. **Output.** A line that counts what was read, a line for each problem — `✗`, `⚠` or `ℹ`, then `file:line — message [check]` — and a closing line. The messages, and the service text of the maps, are in English in every project. Otherwise: the command would need a setting for its language.
3. **What the project is.** The top of the git repository the command runs in, or else the current directory. The command reads the files that git tracks and the new ones it doesn't ignore; of `node_modules`, only the installed `@verstat` packages and the files that documents and import lines point to. A path that leads out of the project — in a link, a header, a comment, a rule or an import line — is an error when nothing is there, and a warning when something is, until a breaking release makes it an error. Otherwise: a project nested inside a larger git repository could be checked apart from it. The repository of Verstat is the one that installs the method from its own source; anywhere else, a package under `@verstat/` whose source is in the repository is the project's own, and nothing is asked of it that is asked of a package of Verstat.
4. **Maps.** The root map, `docs/MAP.md`, lists the documents outside sections, then the sections, then the Verstat packages. The map of a section is `MAP.md` in its directory; a section is a directory directly under `docs/`, or any top-level directory. An entry is the path and the description, and a map is sorted by path. `verstat map` removes the map of a section left without documents, and only when its header says `type: map`. Otherwise: the paths and the form of the maps would differ in every project.
5. **What is not a document.** `AGENTS.md` and `CLAUDE.md` in any directory, the directories of skills whole, the files of `map.exclude`, and the files git ignores. Excluded files are not read at all. Otherwise: a nested `AGENTS.md` would need a header.
6. **The patterns of `map.exclude`** are read by the command itself: `*` and `?` within a directory, `**` across directories, and a trailing `/` for everything under a directory. Otherwise: a library of patterns, one more dependency in every project.
7. **Strict settings.** A setting the command doesn't know, or a value of the wrong kind, fails the check as `config`. Otherwise: a misspelled setting would be ignored silently.
8. **The registry of item numbers** is required, and there is one: the document of `type: registry`. Any explicit anchor of one to three lowercase letters and digits is the anchor of an item. Otherwise: a project without numbered lists could go without a registry.
9. **Numbers and relations.** A number of an open list, in the text or in a comment of code, must be an item that exists. The word of a relation is checked only in the text of a link that ends with the number; relations in code are not checked. Otherwise: more false alarms, or fewer checks.
10. **Domain cards.** The number of an item of a card is checked only when that card exists. The columns of its tables are read by position, and more columns are allowed. The name of its file is lowercase letters, digits and hyphens, and an enumeration with the section `meanings` is an error. Otherwise: names in code such as `m_buffer_1` would be taken for items of cards.
11. **Paths in the rules** are code spans with a `/`; placeholders and patterns, with `<`, `*` or `{`, are skipped. In a nested `AGENTS.md`, paths are written from the root too. Otherwise: words in the prose of a rule would be taken for paths and fail the check, and one path would be written differently in different files.
12. **Paths in comments of code** are found by the extension of the file: `//` and `/* */` in the languages of the C family, `#`, `--`, and `<!-- -->`. JSON, files without an extension, and docstrings are not read. A path is a token with a `/` that ends in `.md`, written from the root. Otherwise: a parser for each language, slower and with dependencies, or paths relative to the file, which break when the file moves.
13. **The start of a session.** The command counts `CLAUDE.md`, or `AGENTS.md` when there is no `CLAUDE.md`, and every file it imports with `@`, up to four imports deep, as Claude Code reads them; characters are Unicode code points, and the limit is 40,000. Otherwise: a fixed list of files, which misses what a project imports itself.
14. **The import lines.** Besides the digest of every installed package, the check requires `@docs/MAP.md` in `AGENTS.md`, and the import of `AGENTS.md` in `CLAUDE.md`. Otherwise: the agent could start a session without the map, and Claude Code, which reads `AGENTS.md` only without a `CLAUDE.md`, could miss the rules.
15. **The pin of the version** is checked in every `package.json` that git tracks, apart from `peerDependencies`, and the installed version must be the pinned one. Otherwise: a package of a workspace could keep another version of Verstat than the root.
16. **A newer version.** Only `@verstat/method` is asked about, of the registry in `npm_config_registry`, or else of npmjs, with a timeout of 3 seconds; without an answer, the check gives a notice and doesn't fail. Otherwise: the check would depend on the network, or ask about every package.
17. **Freshness** compares the dates of the last commits, and only warns; outside git, it is not checked. Otherwise: an error on every change of code would block pushes, and dates of files on disk change with every checkout.
18. **The gate** runs the project's `check`, `test` and `build` scripts, those that exist, through the package manager named in `packageManager`, or else the one of the lock file, or else npm; then the commands of `gate.commands`, through the shell. Otherwise: the project would name its package manager in the settings, or the gate would run fixed tools rather than the project's own ([0013](0013-tools-are-the-projects-choice.md)).
19. **The environment.** The command depends on `yaml` alone, which is installed into every project with the method, and needs Node.js 24 or newer. Otherwise: its own reading of headers would accept YAML that GitHub shows as broken, or an older Node would have to be supported and tested.

### The procedures, the templates and the formats

20. **The hook** is `.githooks/pre-push`, set up by the script `prepare`, `git config core.hooksPath .githooks`; in a project already installed, that git command runs by hand once. Otherwise: a hook manager, one more dependency, or a hook set up by hand in every clone.
21. **The placeholder `test` script.** The procedure of installing tells the agent to remove the script that `npm init` and `pnpm init` put into a new `package.json`, which only fails. Otherwise: the first gate of a new project fails on it.
22. **Upgrade notes.** Every version of every package has `docs/upgrades/<version>.md`: a section for each change, headed by the first line of its changeset, in four parts — what changes, where to find it, what to do, how to check — where "Nothing." is allowed; a package that didn't change says so. Otherwise: notes in free form, which the agent can't follow step by step and the gate can't check.
23. **The update.** The agent lists the versions with `npm view @verstat/method versions --json`. Before installing, it reads the notes from the repository on GitHub; at each step, from `node_modules`. It follows the notes of every version the step covers, the fixes too, and reports what it checked with what, and what it couldn't check. Otherwise: notes read only after installing, when the user can no longer decide by them, and fixes skipped.
24. **The changelog** of a package gets one line for each change, the first line of its changeset; a version without changes gets "No changes in this release.". Otherwise: the whole note in the changelog, which repeats the upgrade notes and buries the summary.
25. **The reference of the command,** `docs/command.md` of the package. The rules point to it instead of retelling how the command is run. Otherwise: each rule retells the command, and the retellings drift apart.

## Consequences

- A project gets the command, the formats and the procedures as described here, from 0.1.0 on.
- Changing any point is a change of the method that projects feel: it comes with a changeset and its upgrade note, and is breaking when existing projects have to change something ([releasing](../releasing.md)).
- The code of the command keeps these choices; [developing the command](../developing-the-command.md) says how to change them, with their tests and documents.

## Open

- **A neighboring repository in the rules.** A project may name a repository cloned beside it by a path, such as `../<its directory>/` in its `AGENTS.md`, and mean it. When the warning of a path out of the project becomes an error, in a breaking release, what becomes of such paths: an error too, with the repository named instead of the path, or paths the rules may hold and the check passes over? To pass over them would let through a rule with a `../` too many. It is decided when a project that has them is connected.
- **A path to a file that git ignores.** Such a path inside the project passes on the machine that has the file, and fails in a clone of the same commit, as a path out of the project does. Found on 2026-12-24, and left as it is.

## History

- 2026-12-24: point 3 got the paths out of the project. The checks took any path that exists on the machine. A project kept a worktree inside its main copy, `.claude/worktrees/<name>`, where `../../../docs/` is the documentation of the main copy: the gate passed there with three wrong paths in comments, and the same commit failed in a clone made elsewhere. The links, the headers, the rules and the import lines did the same. An error at once was turned down: a project that has such a path would have to change it, which is a breaking change, and [releasing](../releasing.md#breaking-changes) prefers a warning first. The agent that connects the method there chose so, by that rule, to keep the release a patch.
- 2026-12-24: point 3 changed. The checks took every package under `@verstat/` with its source in the repository for a package of Verstat: they asked for its installation at the root, its `install.md`, its upgrade note, its map, its import line and an exact version. The repository the framework came from has such packages until they are moved, so it couldn't pass the check, and the maintainer agreed, as the agent that connects the method there reported, that the method lets them through. Turned down: a list of such packages in `verstat.config.json`. The project shows by itself which it is, and the list would have to be edited at every move. The price: the old source of a package left in the project after its move goes unnoticed.
