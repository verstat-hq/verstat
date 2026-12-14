---
type: guide
description: How the agent updates the Verstat packages of a project — what to tell the user first, and how to step through breaking versions with their migration documents and the gate. Read when `verstat check` reports a newer version, or when the user asks to update Verstat.
related: [node_modules/@verstat/method/docs/install.md, node_modules/@verstat/method/docs/migrations/README.md]
---

# Updating Verstat in a project

An update changes the rules you follow and the way you work, so update only after the user's "yes".

## Versions

All `@verstat` packages share one version number, and a project pins them to one exact version. Versions follow SemVer. While they are 0.x, a breaking change raises the middle number (0.1.x → 0.2.0), and any other change raises the last one (0.1.0 → 0.1.1).

A version is breaking when the project has to change something after it: its documentation stops passing the checks, or a procedure, a template or a field of the header changed. Each breaking version has a migration document in `node_modules/@verstat/method/docs/migrations/`, named by the version: what changed and what to do in the project, step by step. The changelog of each package lists every change.

## 1. Propose the update

When `verstat check` reports a newer version, or when the user asks to update:

1. Read the changelog of the versions between the project's version and the newest one: `https://github.com/verstat-hq/verstat/blob/main/packages/method/CHANGELOG.md`, and the same file of every other installed `@verstat` package.
2. Tell the user in short what changes in the rules and in the way you work, which of the versions are breaking, and what their migrations will change in the project.
3. Update only after the user's "yes". A project that doesn't want a breaking version stays on its version: the exact pin keeps it there.

## 2. Plan the steps

Go through every breaking version between the project's version and the target, one step each, in order; the last step reaches the target. Take each step to the latest release of its breaking version, skipping the fixes in between. For example, from 0.1.2 to 0.4.1, where 0.2.0, 0.3.0 and 0.4.0 are breaking: three steps — to the latest 0.2.x, to the latest 0.3.x, and to 0.4.1.

If nothing between the two versions is breaking, the update is one step, without a migration.

## 3. Each step

1. Set every `@verstat` package to the step's exact version, and install.
2. Read the migration document of the step's breaking version in the package you have just installed. Do its steps in order; where it brings a script, run the script.
3. Run `verstat gate`. If it fails, stop and tell the user at which step and what failed. Don't take the next step while the gate fails.

Each step stands on its own, so when something breaks, you see at which version.

## 4. After the update

1. Check that `AGENTS.md` imports the digest of every installed `@verstat` package and of no other.
2. Tell the user the version the project is on now, what changed in the rules, what you changed in the project at each step, and what the gate showed. The rules of the new version apply from the next session.
