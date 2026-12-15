---
type: decision
description: Domain cards become a type of document of their own, for what an entity is, what state it is in and why it was decided so — they hold decisions rather than the composition, know three kinds, model, enumeration and catalog, and number their own items. Read before adding a domain card, or before changing their format or their check.
status: accepted
date: 2026-08-16
related: [docs/decisions/0020-task-directory.md, docs/decisions/0018-identifiers-and-cross-links.md, packages/method/docs/rules/documentation.md]
---

# 0021. Domain cards are a type of document of their own

## Context

Models were designed on a page of models in a task directory. While one module of five models was discussed, it worked. On a larger feature it stopped working, for two different reasons.

**First, the page didn't show the structure.** Its graph was laid out by hand: each model had its coordinates and size, each edge a list of points. Every new model meant laying out the canvas again.

**Second, and worse, the page began to lie.** The example of a record carried nine fields that the model doesn't have, and lacked two that it does. What drifted was exactly the example, a second copy of the composition; the table of fields in the same file stayed right. That is the general rule: anything written by hand next to what already exists in code is either bookkeeping or a future lie.

**A third reason surfaced on a closer look:** a card had one kind, the model, so everything with fields had to be a model. That is how a catalog was drawn as a model, though in code it was an enumeration plus a map of meanings, with no table, no collection and no endpoints.

And the cards had no home: [0020](0020-task-directory.md) left them out of its scope, and the question open. A task directory describes an intention and is deleted after acceptance, while the card of a model outlives the task.

## Options

### A card is a reference, among the documents of the architecture

- An existing home: no new type of document.
- A reference has to describe the facts of the current code, while a card holds what is designed, what is rejected and what is postponed.
- The matrix of types forbids a reference "the history of past alternatives" and "temporary drafts of plans", and a rejected field with its reason is exactly the first.

### Leave the cards in the task directory

- Nothing changes.
- The directory is deleted after acceptance, and the card isn't: the rule of deletion would be broken in every task.
- A model touched by two tasks would get two cards, in two directories.

### A new type of document, the domain card

- It answers a question that no existing type answers: what this entity is, what state it is in, and why it was decided so.
- A permanent home: the card lives as long as the entity.
- It can hold three kinds — model, enumeration and catalog — without pretending that the second and the third are models.
- The matrix of types grows, and has to be edited.
- It needs a format and a check of its own; otherwise the new type turns into a dump.

## Decision

A new type of document. Domain cards live in `docs/<product>/domain/` and make a ninth type of document, next to the eight of that time. Their format and the rules of keeping them are in the README of that directory; this decision holds only what they were derived from.

> [!UNACCEPTED] In the released method a card is found by `type: domain` in its header wherever it lies, usually in `docs/domain/`, and its format is in the rule of documentation and the templates of the method: [domain cards](../../packages/method/docs/rules/documentation.md#domain-cards).

### Three principles of the format

1. **A card holds the decision, not the composition.** The composition is in the code and is taken from there; repeating it by hand starts a second source. A card repeats only what can be checked — names, whether a field is required, defaults, the values of an enumeration — and only so that a divergence fails a test.
2. **Only what sets of names can check is checked.** The bounds of a value are deliberately not compared. A run of zod shows that `.trim()` doesn't reach the JSON schema at all, and that `positive()` gives `exclusiveMinimum` instead of `minimum`. There is no one-to-one mapping between the words of a card and a schema, and a test that would have to be weakened is worse than none.
3. **What isn't checked is said outright.** The "why", the rules of a value in words and the statuses of approval are never compared with the code by anything. That is half of the document, the half it exists for, and a green check says nothing about whether it is true.

### Three kinds, not two

A model has a table and the operations on its records. An enumeration is a list of values. **A catalog is an enumeration whose values carry meanings**, and its two axes have different costs. In a product built on Verstat, the list of values lay as rows in the database of each tenant, so renaming a value cost a migration of data, while the meanings lived only in code, so adding one cost nothing.

Telling the kinds apart is not cosmetic: its absence is what made a catalog a model.

### The check is split, because it can't be otherwise

A command of the project checks the form of a document, and runs on plain Node. It can't check that a card matches the code: the domain can be imported only under a transpiler, since `moduleResolution: bundler` gives imports without extensions, and native `enum`s don't survive the strip-only mode. So the second level lives in a test of the domain package, where the domain is built anyway.

Both checks, and the showcase that renders the cards, share one parser: two parsers of one format would one day disagree, and the disagreement couldn't be told from an error in a card.

> [!UNACCEPTED] In the released method `verstat check` checks the form of a card, as its check `domain`, and the project's own test compares the card with the code; the method documents no parser of cards for that test: [domain cards](../../packages/method/docs/rules/documentation.md#domain-cards).

### Numbers of items: a second grammar

Cards take no letters from the registry: in `m_orders_2` or `e_currency_3`, the owner is written in the number itself. The reason is scale. The rule "one prefix, one owner" gave one prefix to each card, and seven cards used up seven letters in one task.

## Consequences

- A card has a permanent home and is compared with the code by a machine: a divergence that used to live for a month now fails a test. A model can't be added without a card, since the test checks completeness. Knowledge that lay in comments of code and in a task directory got items that can be addressed.
- The matrix of types grew by a row, and the domain package got Node's types among its development dependencies, because its test reads the documentation from disk. The format has to be maintained: it has a parser and a check of its own.
- The showcase that renders the documentation stopped being something to throw away freely: it is now how the documentation of the domain is read.

## History

- 2026-08-16: made in the repository the framework came from.
- 2026-12-15: moved to the framework with the method. The statements that the released method doesn't follow are marked where they stand.
