---
type: decision
description: A project connects Verstat by import lines in its own AGENTS.md, and the agent installs and updates Verstat by the procedures of the method, starting from a link to this repository. Read before changing how a project connects to Verstat, or the procedures to install and update it.
status: accepted
date: 2026-12-12
related: [packages/method/docs/install.md, packages/method/docs/update.md, docs/decisions/0012-skills-in-packages.md, docs/decisions/0015-indexing-and-cross-linking.md]
---

# 0007. A project connects Verstat by import lines in its own AGENTS.md, and the agent installs and updates it

## Context

The rules of the method and of the packages of code have to reach the agent of every project that installs them, in the version the project installed. A project also writes rules of its own, all the time. The maintainer finds it quite normal for a project's instruction file to say which framework the project is built on, and to require that it refers to the framework's files.

Verstat is a framework for agentic development. The maintainer finds it just as normal that the agent in a project runs the updates and the scripts itself: there is no need to keep to the ways of working from before AI assistants.

## Options

### A managed block in the project's instruction file

- The framework writes its part between markers and updates it with a command, like the block Next.js keeps in `AGENTS.md`.
- The framework would write into a file that the project owns and edits all the time.

### The framework assembles the whole instruction file

- As an orchestrator of agent rules does elsewhere: it writes the whole set into the project, and hands the rules out from a repository without versions.
- In projects on Verstat the project's own rules are written all the time, and npm already keeps the version.

### An import line for each installed package

- The project's file stays its own: the framework neither writes nor assembles it.
- Next.js does the same: a line in the project's `AGENTS.md` leads to its documentation in `node_modules/next/dist/docs` (researched on 2026-12-12).
- The digest of a package loads at the start of every session; its full texts are read from the package when needed.

### Install scripts of the packages

- pnpm 10 doesn't run the install scripts of dependencies, by the release notes of pnpm 10.0.0.

### Commands that create and update a project

- Proposed by the agent before this decision: one command to create the frame of a new project, and one to bring up to date what the framework manages.
- The maintainer: commands come only when the agent needs them; if the first stage can do without them, go on, and come back to them later. Think of how the agent itself works best.

## Decision

The rules of Verstat reach the agent through import lines in the project's `AGENTS.md`, and the file belongs wholly to the project:

- At the top of its `AGENTS.md`, the project says that it is built on Verstat, and imports the digest of each installed package with a line, such as `@node_modules/@verstat/method/AGENTS.md`, and the same for each package of code. No package, no line, and none of its rules.
- In the same part, the project declares that its own rule wins over a rule of the framework it contradicts.
- A rule has a short form in the digest, which loads at the start of every session, and a full text in the package, read when needed by its path from the project root, `node_modules/@verstat/...`. How the short form is written: [writing rules](../writing-rules.md).
- The project writes its own rules in its `AGENTS.md` as it likes; the framework neither touches nor assembles the file.
- `CLAUDE.md` is one line, `@AGENTS.md` ([0015](0015-indexing-and-cross-linking.md)).
- Skills are linked into `.claude/skills/`, with the prefix `verstat-` ([0012](0012-skills-in-packages.md)).
- The check of the method compares the import lines with the installed packages.

The agent installs and updates Verstat in a project by the procedures of the method, and the checks confirm the result. Nothing relies on install scripts. To update, the agent raises the versions of the packages, tells the developer what changes in the rules, follows the upgrade notes in the project, lays out the links to the skills, and runs the checks ([0008](0008-upgrade-notes.md)). The first run: a line in the project's `AGENTS.md` tells the agent to install the dependencies and follow the procedure to install Verstat; the line is there before any package is installed. The procedures: [install](../../packages/method/docs/install.md) and [update](../../packages/method/docs/update.md).

A new project starts from a link to this repository, and the agent does the rest (the maintainer, 2026-12-14). The maintainer tells the agent that a new project is needed and that it uses this framework, gives the link, and that is all: the agent creates everything, and the maintainer runs no commands by hand. The entry for the agent is `AGENTS.md` at the root of this repository: how to start a project on Verstat, and how to update it. A command such as `create-verstat` is made only if the agent needs one. At the first stage there are none: the command `verstat` checks, builds the maps and runs the gate, and installs nothing ([0011](0011-checks-and-the-gate-in-the-method.md)).

The way was tried on 2026-12-12. A test package of the method was installed from an archive into a test project with pnpm; the project's `CLAUDE.md` imported the digest of the package, and links led from `.claude/rules/` to a directory of rules of the package and from `.claude/skills/` to a skill. A new agent, `claude -p`, named the markers it saw in its instructions before doing anything else:

- The project's `CLAUDE.md`, the digest imported by its line, and the directory of rules behind the link loaded at the start. The full text did not: the agent read it by its path when it needed it. The skill behind the link was there and ran.
- Under pnpm the path resolves inside the project, into `node_modules/.pnpm/`, so the import doesn't count as external.

## Consequences

- A relative link in a file seen through a linked directory resolves to the wrong place, so the full texts are named by their paths from the project root.
- The search built into Claude Code skips what `.gitignore` lists, `node_modules` included: the agent finds the documents of a package through a path in the digest, not by searching.
- By the documentation of Claude Code: everything in `.claude/rules/` without a `paths` field loads at the start; Claude resolves a contradiction between instructions arbitrarily; and an instruction file of more than 40,000 characters gets a warning.
- In the temporary directory of Claude Code the project's `CLAUDE.md` didn't load at all, while skills worked: a sandbox for experiments with rules belongs outside it.
- Not checked: the dialogs of trust and of external imports in the desktop app, Windows, and installing from the real registry.
- Installing Verstat in a project takes an agent and its procedure; there is no command to run by hand.

## History

- 2026-12-14: changed by [0015](0015-indexing-and-cross-linking.md). The entry for the agent is `AGENTS.md`: the import lines are written there, and `CLAUDE.md` keeps one line, `@AGENTS.md`. On 2026-12-12 the import lines were written in `CLAUDE.md`.
- 2026-12-14: the update steps through the breaking versions ([0006](0006-versions-and-releases.md)); on 2026-12-15, following the upgrade notes of every version ([0008](0008-upgrade-notes.md)). On 2026-12-12 the update was to apply the migration notes to the project.
