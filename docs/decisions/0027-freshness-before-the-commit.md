---
type: decision
description: Freshness counts a change not yet committed as newer than any commit, so that its warning comes before the commit, while the document can still change with the code; it changes point 17 of 0025. Read before changing the check of freshness.
status: accepted
date: 2026-12-17
related: [docs/decisions/0025-first-release-behavior.md, packages/method/docs/rules/documentation.md, docs/developing-the-command.md]
---

# 0027. Freshness counts changes not yet committed

## Context

Freshness warns when the code that a document's `code` field names changed after the document, by the dates of their last commits: point 17 of [0025](0025-first-release-behavior.md). A change not yet committed doesn't count. The agent runs the check before it commits, and the warning about its own change is not there yet; it comes after the commit, at the next check — the gate before the push, which it doesn't stop. The rule of documentation asks not to let the number of warnings grow with a change, and without a check after the commit that can't be kept. On 2026-12-15 it happened here: the gate passed before the commit of the fix of `<!--` in code spans, and the warning came after the commit. A document edited to answer a warning keeps it, too, until the edit is committed.

Point 17 reads the dates of commits because the dates of files on disk change with every checkout. That reason is about dates, not about whether a file has changed.

## Options

### A. A change not yet committed is newer than any commit

- The warning comes before the commit, while the document can change with the code; an edit of the document answers it at once.
- `git status` tells which files differ from the last commit by their content: a checkout changes nothing, and in CI, on a clean clone, the check gives what it gives now.
- No clock: the output still depends only on the files and their history.
- The gate before a push warns about work that is not committed and not pushed, too; a warning doesn't stop it.

### B. A step in the rule

- No change of the command: after a commit, the agent runs `verstat check` and names the warnings in its report.
- The rule holds only while the agent remembers the step; a warning found after the commit needs another commit; an edited document keeps its warning until it is committed.

### C. A hook after each commit

- `verstat check` runs after every commit, and the warning is in the output of the commit.
- A second hook, set up and updated in every project; an edited document keeps its warning until it is committed.

## Decision

A, in 0.1.1. Freshness learns from one call of `git status` which files have changes not yet committed — changed, added, removed, or new and not ignored — and counts them as changed after every commit. Code with such changes gets the warning unless its document has such changes too; a document with such changes is taken as checked against its code.

Point 17 of 0025 will read: "**Freshness** compares the dates of the last commits, and counts a change not yet committed as newer than any of them; it only warns, and outside git it is not checked. Otherwise: an error on every change of code would block pushes, dates of files on disk change with every checkout, and the warning about a change would come only after it is committed."

## Consequences

- The agent sees the warning about its change before it commits, and answers it in the same change.
- The rule of documentation says how freshness counts a change not yet committed; the comment of `packages/method/src/checks/freshness.ts` and its tests change with the code; 0025 gets its section "History".
- A change projects feel, with a changeset and an upgrade note, with nothing to do in a project.
- A document committed before its code still gets the warning once the code is committed; committed together, they don't.
