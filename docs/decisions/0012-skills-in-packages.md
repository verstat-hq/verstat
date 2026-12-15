---
type: decision
description: Skills live in this repository and ship in its npm packages; a project links each skill from .claude/skills/ into node_modules, the agent laying out the links by the procedure of the method; no copies and no Claude Code plugin. Read before adding a skill to a package, or changing how a project gets skills.
status: accepted
date: 2026-12-11
related: [docs/decisions/0007-connecting-a-project.md, docs/decisions/0019-skills-and-guides.md, docs/packaging.md]
---

# 0012. Skills ship in the packages and are linked into a project

## Context

The skills of the framework — those that write code with the packages, and those that keep a project by the method ([0001](0001-code-and-method.md)) — have to reach every project that installs the packages, in the version the project installed. The maintainer insisted that skills live in the repository of the framework, and that nothing be copied.

Two ways were tried on 2026-12-11. A fake package was laid out by hand in draft projects, the skills were invoked in separate sessions of the desktop app, and the results were compared with the transcripts of the sessions. The package was called `@verstat/devkit` for the test only.

## Options

### Copies of the skills in the project

- The maintainer ruled them out: skills live in the repository of the framework.

### Symbolic links from `.claude/skills/` into `node_modules`

- A link such as `.claude/skills/verstat-hello → ../../node_modules/@verstat/devkit/skills/verstat-hello` is an ordinary skill of the project to Claude Code: it is listed and runs, and nothing has to be installed.
- Two projects on one machine, with versions 0.3.0 and 0.4.0 of the package, each read their own version. Nothing was written to `~/.claude/plugins`.
- The package was replaced by 0.5.0 the way pnpm does it, making `node_modules/@verstat/devkit` a link into `.pnpm/`, and the session picked it up without a restart: the description of the skill in the list changed, and the documentation it read was the new one.
- A new skill needs a new link: a skill added in 0.5.0 did not appear. The links have to follow the composition of the package at every install.
- `${CLAUDE_SKILL_DIR}` expands to the path through the link, `.claude/skills/verstat-hello`, and the Read tool doesn't find `${CLAUDE_SKILL_DIR}/../../docs/...`, though `cat` reads it. A skill names the documentation of its package by the path from the project root, `node_modules/@verstat/<package>/...`.
- A skill already invoked in a session is not read again: a second call answers that it is already loaded. A skill changed by an update takes effect in a new session.

### A Claude Code plugin from `node_modules`

- It connects and runs. `${CLAUDE_PLUGIN_ROOT}` expands to the directory of the package, an update of the package is picked up without reinstalling, and a relative path in the project's `.claude/settings.json` works.
- It doesn't install itself from a line in `enabledPlugins`: every machine needs `claude plugin install … --scope project` once.
- The source of plugins is registered for the user, by name, in the shared `~/.claude/plugins/known_marketplaces.json`, with an absolute path. Two projects with different versions under one name risk reading each other's `node_modules`. This risk was not tested: the way was rejected before it came to that.

## Decision

Skills live in this repository and ship in its npm packages. A project connects each of them with a relative symbolic link from `.claude/skills/` into `node_modules`, named with the prefix `verstat-` ([0007](0007-connecting-a-project.md)). The agent lays out the links by the procedure of the method, adding and removing them by the composition of the installed packages.

Links were chosen over the plugin: the plugin keeps its source with the user, in `~/.claude`, by name, and needs a one-time install on every machine; links need neither, and don't mix the versions of different projects. skills-npm, now `npx skills sync`, works the same way, and Next.js and TanStack Intent ship versioned documentation in the package. The same way — a link, or a path inside `node_modules` — serves the documentation of the second and the third layer ([0001](0001-code-and-method.md)).

Skills follow the layers: the skills that write code ship with the packages of code, and the skills that keep a project ship with the method.

## Consequences

- A project gets the skills of the version it installed, and two projects on one machine don't mix their versions.
- Every install and update lays out the links again, since a new skill needs a new link.
- A skill refers to the documents of its package by their paths from the project root, never relatively.
- After an update, a skill already used in a session is read anew only in a new session.
- Still open: whether a project commits the links or creates them at each install; whether Claude Code asks to trust the directory on a fresh machine before it takes the skills of the project; links on Windows; whether a skill should name the documents it is derived from, so that a check can tell when it is stale, as TanStack Intent does.
- What a skill is, and how it differs from a guide: [0019](0019-skills-and-guides.md).

## History

- 2026-12-12: specified by [0007](0007-connecting-a-project.md). The agent lays out the links by the procedure of the method; on 2026-12-11 a command run when the dependencies are installed was to do it.
