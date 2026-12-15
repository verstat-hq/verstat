---
type: decision
description: The artifacts of a task live in a directory of their own, `work/<YYYY-MM-DD>-<slug>/`, apart from the documentation of how the product works, and two checks hold its closing — it has to be deleted once its checklist before deletion is closed, and it can't be deleted while anything refers to it. Read before starting or deleting a task directory.
status: accepted
date: 2026-08-15
related: [docs/decisions/0018-identifiers-and-cross-links.md, packages/method/docs/rules/documentation.md]
---

# 0020. A task lives in a directory under `work/`, and two checks hold its closing

## Context

The artifacts of tasks — statements, decompositions, claims to check, checklists — lay in `docs/features/planned/`, that is, inside the documentation of how the product works. The kinds differ: the documentation answers "how it is", a plan answers "what we are going to do", and the second goes stale the moment it is done.

The rule "delete after acceptance" had existed from the start, and it didn't work. Not because of its wording, but because the moment of deletion never comes for anyone: the task is over, the report is in, the one who did it has moved on. Nobody is there to say "now clean up", and a plan doesn't remind anyone of itself.

The price had been paid three times:

- while the removal of a test bed was worked out, three neighboring plans turned out to be hanging there long done; all three were removed after the fact, found by chance;
- a plan of access was deleted without forwarding its numbers: eleven comments in code were left pointing nowhere, and `У15` fell into someone else's live list and looked like a working reference ([0018](0018-identifiers-and-cross-links.md));
- the plan of the removal of the test bed itself turned out to be done, with one item inside left undone.

What the three have in common: nobody was wrong. Each did their task and reported on it. The only one who didn't is the one who doesn't exist: whoever closes.

## Options

### Keep plans in the documentation, and tighten the discipline

- No work.
- The discipline has already failed three times, each time for the same reason: no trigger, not carelessness.
- It doesn't separate the kinds: a plan still lies among the descriptions of how the product works.

### Move tasks to `work/`, and let a machine check the closing

- The kinds are apart: `docs/` is how it is, `work/` is what we are going to do.
- The trigger no longer depends on anyone remembering.
- It needs a check, that is, code and not only text.

### Move tasks to `work/`, and keep the directories forever as a journal

An orchestrator of agents in another project does so: a task directory is a record of the past and is never deleted.

- Nothing is lost, the options rejected along the way included.
- It turns into a dump where the next reader finds what is outdated and takes it for what is in force: exactly what this decision moves away from.
- The reasons already have to move into decisions and references. Keeping the directory gives them a second home, and the two will drift apart.

## Decision

Move tasks to `work/`, and let a machine check the closing.

### 1. A task directory is `work/<YYYY-MM-DD>-<slug>/`

It lies at the root of the repository, next to `docs/`, not inside it: "inside `docs/`" is the very mistake being fixed.

The date is when the work started. The slug describes the task, not its author and not a ticket number: the directories are read as a list, and "what was it" matters more than "whose was it". A ticket key, if there is one, lives in the header of the directory.

> [!UNACCEPTED] The released method puts a ticket key into the text of the task's README, not into its header: [task directories](../../packages/method/docs/rules/documentation.md#task-directories).

### 2. What goes in, and what doesn't

**In:** the statement and its frame, the decomposition, claims to check, checklists, findings along the way — everything that describes an intention and goes stale with the task.

**Not in:** interviews, kept in `docs/interviews/`, and research, kept in `docs/<project>/references/`. Tasks produce them too, but they are evidence, not drafts: they are dated, they describe a past that doesn't change, and they are quoted for years. Their numbered lists in the registry are permanent.

> [!UNACCEPTED] The released method keeps interviews and research as documents of `type: research`, with a date in the header, usually in `docs/research/`: [types of documents](../../packages/method/docs/rules/documentation.md#types-of-documents).

**Out of scope:** the cards of models, then a page in a task directory. Where the models, their relations and the state of their design live is a mechanism of its own, decided separately: [0021](0021-domain-cards.md). This rule doesn't touch them, and gives no ground to delete them together with a task directory.

### 3. The header of the directory

The `README.md` of the directory names the goal, the branch, the ticket key if there is one, and the snapshot of the starting state: `<branch>@<commit>` and the date.

> [!UNACCEPTED] The released method puts the branch and the snapshot into the YAML header of the README, as `branch` and `snapshot`, both required, and the goal and a ticket key into its text: [task directories](../../packages/method/docs/rules/documentation.md#task-directories).

The snapshot is required for any measurement. Without it, a note such as "at that moment there were so many occurrences" can't be checked a week later: it is unclear what was measured, and against what. With it, the measurement can be reproduced.

### 4. The section "Before deleting the directory" is required, and is kept as you go

Its heading is verbatim: the check works by it, and one search command collects the items of all directories. Name it otherwise, and it drops out of the collection silently.

> [!UNACCEPTED] The released method finds this checklist by the anchor `before-deletion` that marks its heading, not by the words of the heading, which are in the language of the documentation: [closing a task](../../packages/method/docs/rules/documentation.md#closing-a-task), and the decision [0014](0014-languages.md).

An item is added at the moment its reason appears, not reconstructed at the end: a checklist written at the end turns into a retelling, with the reasons reconstructed after the fact.

An empty section is allowed, and means "nothing to move": a statement, not a gap.

### 5. Two checks: the directory can't be abandoned, and can't be dropped

**The check of closing.** If the section has items and all of them are closed, the directory has to be deleted: while it exists, the check of the documentation fails.

**The check of safety.** The directory can't be deleted while the check shows references to its numbers: each of them gets a new address, and the references are rewritten in the same change ([0018](0018-identifiers-and-cross-links.md)).

The check of closing looks only at the section of point 4, not at any checkbox in the file. A working checklist such as `[x] 0.1 The data layer` means "done", not "moved", and must not trigger it.

### 6. What is written in a task directory doesn't become a norm

A decision written in a task directory binds only that task. It becomes a rule of the project only when it moves into a decision, a reference or a guide.

### 7. Existing plans are not moved

The plans in `docs/features/planned/` don't migrate: they live out their time and are deleted by the same checklist. But both checks apply to them too; otherwise "they will go by themselves soon" turns into "they have been hanging there for half a year".

## Consequences

- The moment a task is closed no longer depends on anybody remembering. The kinds are apart: `docs/` keeps only what describes the product. The snapshot makes measurements reproducible.
- A new directory appears at the root, and it has to be remembered when a task starts. The check of closing catches only the obligations someone wrote into the section: what nobody wrote down, it doesn't see.
- On the day of the decision, none of the eleven existing plans conflicted with the checks: all of them had open items, so the decision forced no cleanup.

## History

- 2026-08-15: made in the repository the framework came from.
- 2026-12-15: moved to the framework with the method. The statements that the released method doesn't follow are marked where they stand.
