---
type: decision
description: Item numbers hold only the subject of their list and a number; the registry gives out the prefixes and keeps the kind, the owner and the status of each list; every item has an explicit anchor; and a link to an item carries its relation, from a closed set. Read before changing how items are numbered, anchored or linked.
status: accepted
date: 2026-08-14
related: [docs/decisions/0015-indexing-and-cross-linking.md, packages/method/docs/rules/documentation.md, docs/ids.md]
---

# 0018. Items get short numbers from a registry, and links to them carry the relation

## Context

The documents of the project numbered their items with a letter and a number: `С14` for a requirement on selects, `Ф15` for one on forms, `Д3` for a decision on permissions. The scheme had grown by itself. It had no registry and no rules for the life of a number.

A measurement on 2026-08-14 counted 22 prefixes in use, about 1,280 mentions in 53 documents, and 148 mentions in 62 files of code. There was no registry.

The main finding: a number had long stopped being a matter of one document. Twenty-four files of code referred to `С14`, nineteen to the requirements of `Т`, twelve to those of `Ф`. A number had become a contract between the documentation and the code, and renaming it now cost edits in both.

There were three problems.

1. **The letters came from two sources.** Some were taken from the kind of a list: decisions, unverified claims, tasks, questions. Others were taken from the subject of a document: selects, forms, locations, services. Two incompatible schemes shared one alphabet. Whoever started a list couldn't tell which word to take the letter from, so every task began with a search for a free letter.
2. **Three collisions, all of them live.** `Т` named both the requirements of the data layer, with 45 references from code, and the theses of an interview. `К` named two different lists, each starting from `К1`. Code referred to `И7` and `И8`, which existed in no list, while `И` also named a list of questions.
3. **Dangling numbers, caused by the project's own rules.** Comments in three files of code referred to `И1`, `И7` and `И8`, invariants of access, and to `У15`, an item of a plan of access. Neither list was in the documentation: the plan had been deleted after acceptance, exactly as the rules required. But `У15` did exist in the documentation, as an item of another, live list. The reference didn't break: it began to point at someone else's item. That is worse than a dangling reference, because it looks as if it works.

No tool caught any of this.

## Options

### A structural name

The categories are written into the name itself: `ТРЕБ_Ф_15` for a requirement, `УТВ_Н_24` for a claim, or with the product, `<product>.Ф15`.

- The kind and the owner of an item are visible without the registry.
- The alphabets of products are independent: two products can take the same letter.
- The kind of an item changes as the work goes on. A list of claims to check keeps unverified claims with their statuses, and a confirmed claim moves into the decisions. With the kind in the name, `УТВ_Н_24` has to become `РЕШ_*`, a decision, and every reference to it breaks, comments in code included. They break for exactly the item that was confirmed, that is, the one that proved important.
- The product changes too, and by plan: moving decisions from a product into the framework is a regular mode of work, not an exception. An axis along which things move by plan, written into the name, guarantees renaming.
- A long name reads badly in prose, and prose is where its 1,280 mentions live.

### A short name, with the categories in the registry

The number stays `Ф15`. The kind, the product, the owner and the status are fields of the list's row in the registry. The type of a relation moves to the link.

- The name survives reclassification: a change of kind or of product is an edit of one row of the registry, and no reference is touched.
- No migration: the 1,280 mentions stay as they are.
- The categories are not lost: they become queries to the registry, such as "every requirement of the framework" or "every list that code refers to".
- To learn the kind and the owner of an item, you open the registry.
- One alphabet serves all products: a letter can't mean different things in different repositories.

### Leave it as it is, and agree in words

- No work.
- The three collisions and the dangling numbers appeared without rules; without rules, the next ones will appear too.
- An agreement that nothing checks doesn't hold over 1,428 references.

## Decision

A short name, with the categories in the registry. The decision has five parts.

### 1. The name holds only the subject and the number

The form is `<prefix><number>`. The prefix is a capital Cyrillic letter, optionally followed by one lowercase letter: `Вс1`, `Кл1`, `Пр1`. Two-letter prefixes had already grown up in some documents, and this makes them legal. About 28 single letters are usable, and 18 of them were taken; two letters are enough for any number of products.

> [!UNACCEPTED] The released method takes a capital letter of any alphabet, optionally followed by one lowercase letter, declared in the project's registry: [numbered items](../../packages/method/docs/rules/documentation.md#numbered-items), and the decision [0015](0015-indexing-and-cross-linking.md).

The test for what goes into a name: **only what, when it changes, means "this is a different thing" goes into the name, and not what means "the same thing was reclassified".** The subject of a list passes the test: a different subject makes a different list. The kind, the product, the status and the owner don't.

The letter comes from the subject, not from the kind. The existing letters that were named after the kind are not renamed: editing more than 500 mentions for the sake of uniformity is a bad trade.

### 2. The registry is the only place where a letter is given out

The registry, `docs/ids.md`, has a row for each prefix: the letter, its anchor, the subject, the kind, the area (the framework or a product), the owner document, the range of numbers and the status.

> [!UNACCEPTED] The released registry has six columns — the prefix, its anchor form, the subject, the kind, the owner and the status, `open` or `retired` — and no area or range: [numbered items](../../packages/method/docs/rules/documentation.md#numbered-items).

To give out a letter is to add its row in the same commit as the first item of the list. The search for a free letter ends in one file.

The registry is shared by all products: `Ф15` means the same in any repository and in any comment. When a second product appears, the registry moves into a shared repository of norms; until then it stays where it is.

> [!UNACCEPTED] In the released method each project has one registry of its own, and no registry is shared between repositories: [numbered items](../../packages/method/docs/rules/documentation.md#numbered-items).

### 3. The life of a number

1. **A number is never reused or renumbered.** A withdrawn item stays, as a row `withdrawn on <date>, <reason>`. The letter of a retired list is never given out again: code and old documents refer to it.
2. **Code refers only to items of permanent documents**, the references in `docs/architecture/` and the decisions in `docs/decisions/`. It never refers to the plans of tasks: the rules delete a plan after acceptance, so such a reference is sure to dangle. That is how `И7`, `И8` and `У15` got into the code.

   > [!UNACCEPTED] The released method lets anything refer to an item of a task; before a task directory is deleted, every number that something refers to gets a new address, and the references are rewritten in the same change: [closing a task](../../packages/method/docs/rules/documentation.md#closing-a-task).

   The maintainer replaced this point on 2026-08-15, a day after the decision, because the ban guarded the wrong thing. A task directory is a workplace: its decisions are reworked as often as needed, and anything may refer to them ([0020](0020-task-directory.md)). The danger is not the reference but the break when the plan is deleted, so the requirement moved into the checklist before deletion.

3. **A list is closed on purpose.** When a plan is deleted, its numbers either move to a permanent home together with their reasons, and the registry records the forwarding, such as `Н24 → Д14`, or they are withdrawn explicitly. A list can't disappear silently.

### 4. Every item has a stable anchor

An explicit anchor stands before the heading of an item: the Latin transliteration of its number.

```markdown
<a id="f15"></a>
### Ф15. Seeded once, snapshotted for the diff
```

An anchor that Markdown makes from the text of a heading breaks at the first rewording; an explicit one survives any. The Latin letters of each anchor are fixed in the registry, in its column of anchors, so that nobody has to derive them again.

A link to a section, rather than to an item, keeps the anchor made from the heading, and that is allowed (the maintainer, 2026-08-16). A section gets no explicit anchor: anchors of one or two letters and up to three digits belong to items. Instead of a ban, the check of the documentation builds the anchor from the text of the target heading, by the same rule as Markdown, and compares: a reworded heading fails the check instead of breaking the link silently. Its first run found a link to a heading that had been renamed a few commits earlier.

> [!UNACCEPTED] The released method gives explicit anchors made of words, such as `before-deletion`, to the sections that its check must find, and takes any explicit anchor of one to three lowercase letters followed by digits for the anchor of an item: [numbered items](../../packages/method/docs/rules/documentation.md#numbered-items).

A link to an item leads to its anchor, not to the file:

```markdown
[Ф15 — seeded once](forms/requirements.md#f15)
```

> [!UNACCEPTED] In the released method the text of a link to an item is the number alone, or the word of a relation and the number; other words go outside the link: [relations](../../packages/method/docs/rules/documentation.md#relations).

A bare `Ф15` outside the document that owns it is not allowed: it can't be opened, and nobody will notice when it goes stale. Comments in code are the other way round: they hold the bare number, since code has no links.

### 5. The relation is on the link, not in the number

The relation goes inside the text of the link. There it doesn't come apart from the link in an edit, and it can be checked automatically:

```markdown
The form takes its snapshot when it is seeded ([implements Ф15](forms/requirements.md#f15)).
```

In code, the same word goes before the number:

```ts
/** verifies Д3: merging roles takes no permission away. */
```

**The set of relations is closed.** The nine relations in force live in the registry, next to the prefixes. A word outside the set is an error, not a new relation. The set grows the way a letter is given out: by a decision of the project's owner, recorded in the registry in the same commit.

> [!UNACCEPTED] In the released method the nine relations and their keys are fixed by the method, and a project's registry only gives each key a word in the language of its documentation: [relations](../../packages/method/docs/rules/documentation.md#relations), and the decision [0015](0015-indexing-and-cross-linking.md).

A closed set is not strictness for its own sake. An open set has thirty words a year later, half of them synonyms — "implements", "realizes", "covers" — and no graph can be built on it: the question "what implements `Ф15`" stops finding half of the edges. A closed set can be checked with one table of correspondences; an open one, with nothing.

All nine relations were already present in the documents as prose; the decision turns them into data. That answers questions that otherwise take reading 53 files: which requirements no test confirms, what breaks if a decision is revoked, which decisions stand on unconfirmed claims, where things diverge.

## Consequences

- Reclassifying an item stops being a renaming. A second product needs neither new numbers nor a separate alphabet. References become a graph instead of text, and questions of coverage and impact become queries. None of the 1,280 existing mentions is edited.
- The kind and the owner of an item are not visible from its name: you need the registry. The registry is kept by hand: giving out a letter is an act, not a side effect, and it can't be automated.
- The three collisions and the dangling numbers were recorded in the registry as facts, not fixed: fixing them needs edits in code, and was left to a separate task.
- Left for separate decisions: anchors in the existing documents, the resolution of the collisions, a home for the invariants of access, the script of the check, and building the graph.

## History

- 2026-08-14: made in the repository the framework came from.
- 2026-08-15: point 2 of "The life of a number" replaced there: anything may refer to an item of a task, and the number gets a new address before the task is deleted.
- 2026-08-16: links to sections by the anchors of their headings allowed there.
- 2026-12-15: moved to the framework with the method. The statements that the released method doesn't follow are marked where they stand.
