---
type: guide
description: How the agent updates the Verstat packages of a project — what to tell the user first, how to step through the breaking versions, and how to follow the upgrade note of every version, find every place it names and check each one. Read when `verstat check` reports a newer version, or when the user asks to update Verstat.
related: [node_modules/@verstat/method/docs/install.md, node_modules/@verstat/method/docs/command.md]
---

# Updating Verstat in a project

An update changes the rules you follow and the way you work, so update only after the user's "yes".

## Versions and their notes

All `@verstat` packages share one version number, and a project pins them to one exact version. Versions follow SemVer. While they are 0.x, a breaking change raises the middle number (0.1.x → 0.2.0), and any other change raises the last one (0.1.0 → 0.1.1).

Every version of every package has an upgrade note, `docs/upgrades/<version>.md` in the package, such as `node_modules/@verstat/method/docs/upgrades/0.1.0.md`. For each change of the version, the note says what changes for the project; where to find it in the project — an import, a component, a setting; what to do, step by step, with a script where the edit touches many files; and how to check each place. A version that changed nothing in a package says so. The changelog of a package gives each change one line; the note is what you follow.

## 1. Propose the update

When `verstat check` reports a newer version, or when the user asks to update:

1. List the versions after the project's own: `npm view @verstat/method versions --json`, or the same with the project's package manager.
2. Before you install anything, read the upgrade notes of every installed `@verstat` package, for every version after the project's up to the target, in the repository of Verstat: such as `https://github.com/verstat-hq/verstat/blob/main/packages/method/docs/upgrades/0.2.0.md`.
3. Tell the user in short what changes in the rules and in the way you work, which of the versions are breaking, what the notes will change in the project, and how you will check it.
4. Update only after the user's "yes". A project that doesn't want a breaking version stays on its version: the exact pin keeps it there.

## 2. Plan the steps

Go through every breaking version between the project's version and the target, one step each, in order; the last step reaches the target. Take each step to the latest release of its breaking version. For example, from 0.1.2 to 0.4.1, where 0.2.0, 0.3.0 and 0.4.0 are breaking: three steps — to the latest 0.2.x, to the latest 0.3.x, and to 0.4.1.

A step covers every version after the previous step up to its own, the fixes included: from 0.1.2, the step to the latest 0.2.x covers 0.1.3 and the other fixes of 0.1.x, 0.2.0, and every 0.2.x up to the step's version. If nothing between the two versions is breaking, the update is one step.

## 3. Each step

1. Set every `@verstat` package to the step's exact version, and install.
2. Read the upgrade notes of every version the step covers, of every installed package, in the order of the versions, from the packages you have just installed: `node_modules/@verstat/<name>/docs/upgrades/<version>.md`.
3. For each change, find every place in the project that it names: search for the import, the component, the setting. Do its steps in order, and run its script where it brings one. Then check each place as the note says, with the project's own means — its tests, the screen in a browser. Write down what you checked at each place and with what, and what you could not check.
4. Run `verstat gate`. If it fails, stop and tell the user at which step and what failed. Don't take the next step while the gate fails.

Each step stands on its own, so when something breaks, you see at which version.

## 4. After the update

1. Check that `AGENTS.md` imports the digest of every installed `@verstat` package and of no other.
2. Tell the user the version the project is on now, what changed in the rules, what you changed in the project at each step, every place you checked and with what, what you could not check, and what the gate showed. The rules of the new version apply from the next session.
