---
type: decision
description: The decisions of a repository that holds a framework and its products were to be numbered within branches — the rules of work, the framework, each product — instead of in one sequence. Superseded, since the framework keeps its decisions in one sequence; read for the history of how decisions were numbered.
status: superseded
superseded-by: docs/decisions/0017-decisions-of-the-framework.md
date: 2026-08-22
related: [docs/decisions/0018-identifiers-and-cross-links.md, packages/method/docs/rules/documentation.md]
---

# 0023. Decisions are numbered within branches, instead of in one sequence

## Context

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

The repository stopped being a single project. It held the framework, `@verstat/*`, and a product built on Verstat, and a second product was starting. The one sequence of decision records had formed while there was one project, and now a number said nothing about whom a decision belonged to. A decision about dates was a rule of the framework, one about catalogs of services a decision of a product's domain, and one about Biome a rule of work on the repository. Only opening a document told them apart.

The practical cost showed in an analysis: an attempt to sort 41 decisions by the words of their domains failed. A decision of the framework about time zones mentioned the product's domain eleven times, because its examples came from the live product. The owner of a document could be derived neither from its name nor from its text.

Besides, thirty of the forty-one documents turned out to be mixed: the line between the framework and the product ran inside the texts. That was not a defect of their layout but the state of the corpus after a month of life as a single project.

The decision was made at once, not someday: its cost grew with every document and every reference, and the whole point was that the next product should join the repository without such an operation.

## Options

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

### A field of the area in the header

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

The directories stay as they are. Every document declares its owner in a field of its header, and the check compares.

- No broken references; it is introduced document by document, and rolled back for free.
- There is a precedent: the registry of item numbers already kept a column of the area ([0018](0018-identifiers-and-cross-links.md)).
- The number still says nothing: to learn whose decision it is, you open the file.
- It doesn't solve the main problem: when a third product comes, the whole corpus has to be sorted again.

### Directories per branch, without new numbers

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

A directory of documentation for the framework, for each product and for the rules of work, with one sequence of numbers across them.

- Visible in the tree.
- The number stays global: "where does this decision lie" becomes a daily question.
- References break exactly as in the chosen option: the same cost, less gain.

### The prefix of the branch in the number

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

`ADR-<BRANCH>-NNNN`, numbered from `0001` in each branch.

- The owner is read from the reference, without opening the document.
- A new product gets its own branch and touches nobody else's.
- It needs one renumbering of the whole corpus, and edits of about a thousand mentions.

## Decision

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

The prefix of the branch in the number.

### 1. Four branches

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

- **The rules of work on the repository.** They are addressed to a person or a script, not to the application; they bind every project; when the projects part, they stay with the code of norms.
- **The framework, Verstat.** A second product makes no decision of its own here, because it gets the answer ready-made, as the code or the contract of `@verstat/*`.
- **The first product.** A second product has to make a decision of its own here, or the question doesn't arise for it at all.
- **The second product.** What it has to decide in place of what it doesn't inherit, and what the first product doesn't have at all.

A branch is chosen by inheritance, not by where the code lives. A decision may live in `packages/*` and belong to a product; it may live in `apps/*` and belong to the framework. This is not a theory: the first attempt at sorting went by the place of the code, and put 24 documents into the framework, among them, next to the mechanisms, a product's closed list of job positions and the map of its workspaces.

### 2. The form and the numbering

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

`ADR-<BRANCH>-NNNN`. Each branch is numbered from `0001`, in the chronological order of the old numbers. The word `ADR` stays, so that a search through the decisions remains one command.

### 3. The rules stay; the system of coordinates changes

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

This is the key part of the decision, written down so that the document doesn't become a precedent.

**The rule that a number is never reused or renumbered stays in force** ([0018](0018-identifiers-and-cross-links.md)). It protects references within one system of numbering. Here the system itself is replaced: the repository stops being a single project, and the one sequence gives way to branches. A table of correspondences keeps the connection, not memory. After the transition the rule applies in full within each branch: a number of a branch never becomes another number.

**Decisions are not rewritten after the fact, and that stays too.** What changes is the address of a document, not its content. The texts of decisions are not touched; outdated statements are marked with notes, as before.

**What this does not allow:** reshuffling numbers at the next reorganization, moving a document to another branch after it got its number, rewriting past decisions to fit the current understanding. That it happens once is an essential condition, not a reservation: the point of the transition is that the third and the fourth product open their own branches and touch nobody else's.

### 4. The table of correspondences is required, and lives in `docs/decisions/README.md`

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

It uses the same means that already covered an earlier renaming of packages. Without it, the changelog and the comments in applied migrations become unreadable: they name numbers that no longer exist.

### 5. Mixed documents are split, but not during the renaming

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

Thirty documents are mixed. They are split in two as a separate step, after the renaming: the old number stays with the half of the dominant subject, and the other half becomes a new document in its own branch. So a number, once given, doesn't move twice.

In two documents, the half to be split off has to be written rather than cut out: in one it exists only as the left-hand sides of arrows, in the other only as components of `@verstat/ui`, with no obligation written down.

### 6. Exactly one document is retired

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

One decision, whose content was revoked as a whole, gets the status `outdated` and a note not to use it as a source of decisions. The three documents marked as partly replaced are not retired: each names the part that stays in force, so they are refined, not replaced.

### 7. The check of references comes before the renaming

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

The check of the documentation knew nothing of decisions: of 1,026 mentions in 320 files, it checked 339, those written as a Markdown link to a file. The other 687 — bare mentions in comments of code, in the changelog, in migrations — would go stale silently at the renaming.

So the check is added before the renaming, not in the same change: half of the references rewritten is worse than none.

## Consequences

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

- The owner of a decision is read from the reference: nobody has to open a document to learn that it belongs to a product.
- A third product opens its own branch, and doesn't touch the numbers of others; that is what it is all for.
- The check can forbid a reference from a decision of the framework to a decision of a product, so a leak of a domain into the framework is caught by a machine, not at review.
- As a side effect, references to decisions stop being invisible to the check of the documentation.
- One edit of about a thousand mentions in 320 files, two thirds of which nothing checks today.
- Until the mixed documents are split, some of them lie in the branch of their dominant subject and carry someone else's half: the debt named in point 5.
- The changelog and the comments in applied migrations will name old numbers; they are read through the table of correspondences.
- The branch of the second product starts empty: every existing decision was made before it.
- Where the branch of a document was disputed, the maintainer decided, not the agent; the forks and the answers are listed in the task directory.

## History

> [!OUTDATED] 2026-12-15. The framework keeps its decisions in one sequence, `NNNN-<slug>.md`, without branches: [0017](0017-decisions-of-the-framework.md).

- 2026-08-22: made in the repository the framework came from.
- 2026-12-15: moved to the framework with the method, as superseded: the framework keeps its decisions in `docs/decisions/` in one sequence, and the branches were not taken into the method.
