# Updating Verstat in a project

The procedure an agent follows to move a project to a newer version of Verstat. Paths are given from the project root.

## 1. Raise the versions

Note the Verstat version the project has now. Choose the new version — the latest, unless the developer named one — and move every `@verstat/*` package of the project to it: all Verstat packages share one version number. Keep each package's dependency type and keep the versions exact:

```sh
pnpm add --save-dev --save-exact @verstat/method@<version>
# or: npm install --save-dev --save-exact @verstat/method@<version>
```

Then continue with this file as it is in the newly installed version: `node_modules/@verstat/method/docs/update.md`.

## 2. Read the changelogs

For each Verstat package of the project, read `node_modules/@verstat/<package>/CHANGELOG.md`: every entry after the old version, up to and including the new one.

## 3. Explain the rule changes to the developer

For every rule that was added, changed, or removed, tell the developer in a sentence or two what you will now do differently. Changes that do not affect what the agent does, such as rewording, fit together in one line.

## 4. Apply the migration notes

A changelog entry that requires a change in the project contains a paragraph that starts with "Migration:". Apply these notes in version order, oldest first. If a note conflicts with a rule or a decision of the project, or requires a choice, stop and ask the developer.

## 5. Check the connection

Repeat steps 2 to 4 of `node_modules/@verstat/method/docs/install.md`: the lines in `CLAUDE.md` match the installed packages, the skill links match the skills the packages ship, and the checks pass.

## 6. Report

Tell the developer the old and the new version, what changed in the rules, which migration notes were applied and how, and what the checks showed. The updated rules take effect in sessions started after the update: the current session keeps the instructions it loaded when it started.
