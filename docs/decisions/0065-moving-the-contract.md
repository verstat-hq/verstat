---
type: decision
description: How the contract of data moves into the framework, as @verstat/contract — before the packages of the server and of the front end that stand on it; with nothing of its public API changed but the names of two fields of a model for tests and the versions of collections, which are taken out, held by a comparison of the built code and a count of the tests; with four rules in its digest; with the models for tests published as an entry of their own; and private until the maintainer decides to publish it — and what was settled before that. Read before changing the API of the package, or publishing it.
status: accepted
date: 2026-12-25
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0061-model-of-an-entity.md, docs/decisions/0062-managed-fields.md, docs/decisions/0063-kinds-of-synchronization.md, docs/decisions/0064-lists-by-query.md, packages/contract/docs/contract.md, docs/releasing.md]
---

# 0065. The contract moves with nothing of its API changed, and its models for tests are published

## Context

The contract of data is the layer above the values ([0031](0031-code-in-layers.md)): the language of models, the form of an answer, the common codes of errors. In the repository the framework came from it had been taken out of the old kernel into a package of its own, with no tenant in it. The packages of the server, of the layer of data and of the forms stand on it, and they stay there for now: they have to be freed from the tenant first.

By the first plan the contract waited for them. The maintainer decided on 2026-12-25 to move it at once.

## Options

### Wait for the packages that stand on it

- A change of the language of models doesn't wait for a release.
- A project that starts now can't take the contract, and the next packages have nothing here to stand on.

### Move it now

- The bottom of the next packages is here, and is freed from them: it can't lean on their code by accident.
- Until they move, a change of the contract reaches them by a release.

### The models for tests: inside the package, or published

- Inside, they serve the tests of this package alone. Every package that works with models would make its own, or be tested on the models of a product.
- Published, they are an entry of the API, and changing one is a change for whoever tests by it.

## Decision

- **The contract moves now,** as `@verstat/contract`, on the second level: it depends on `@verstat/values` alone, and takes zod from the project.
- **Nothing of its public API changes,** by the rule of [0040](0040-moving-values-and-i18n.md): the names, the signatures, the strings of the codes and the behavior are those of the source. Anything beyond it is a question to the maintainer. What was held by a comparison of the exports there is held here by a stronger one: both sources were built by one compiler with the comments left out, and the `.d.ts` and the code came out the same, file by file. Every case of the tests moved, and is counted. Four things changed after that comparison, on purpose:
  - two fields of `childFixture` came from the domain of a product, and got neutral names, `brand` and `isFragile`, with the same types, bounds, defaults and order;
  - the test of nesting held a ban lifted before the move, on a `Child` under a parent that isn't kept, and now it holds the rule of [0063](0063-kinds-of-synchronization.md), that only a `Catalog` can't stand there. No fixture breaks the rule, or could be added for it, so the test goes over every kind under a parent of every kind;
  - the versions of collections and one code of an error are taken out: [settled before it is published](#settled-before-it-is-published).
- **Two entries.** `.` is the contract. `./testing` gives five made-up models that cover every kind of synchronization, both axes of nesting and everything a control can be derived from: the tests of the coming packages of the server and of the forms stand on them. It is an entry of its own because an application has no use for it.
- **The tests check the types too,** by the typecheck of Vitest: half of what the package gives is types, and a nested model that is no longer told from a flat one breaks nothing at run time.
- **Its digest has four rules,** which the maintainer accepted on 2026-12-25: an entity is described once, by its model; what the server changes is declared in `managed`; a model holds no secret and no internal column; an error is a code and not a phrase. What each says, and why these: [0044](0044-rules-a-package-brings.md). Their full text is in the documents of the package.
- **It is private** until the maintainer decides to publish it: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### Settled before it is published

After a publication each would be a breaking change of the contract.

- **One name for one list.** Two lists were named `ValidationErrorCode`, one here and one of three codes in `@verstat/values`, and a file that needed both renamed one on import. The maintainer accepted on 2026-12-25 that the list of `values` is `ValueErrorCode`, with the same three codes, and the name stays here. `values` was on npm already, so there it is a breaking change, made with no alias for the old name.
- **Collections have no versions** (the maintainer, 2026-12-25). `SyncStatus` and `ResponseMeta.version` are taken out: a server raised a number with every change of a catalog, so that a front end could compare its copy by it, and nobody ever read the number, as no front end keeps a copy. Published, a mechanism with no consumer would bind every project. `meta` stays in every answer, as an open place for what is known of the answer. When a copy on the front end has to be compared with the server, the way to do it is designed anew, together with what reads it.
- **`TransportErrorCode` has no `UNKNOWN`.** Nothing gave the code and nothing read it: a failure that no other code names is an `INTERNAL_ERROR`. `BAD_RESPONSE`, which nothing gave either, has a meaning, and is given now ([0066](0066-data-of-a-front-end.md)). A test of `@verstat/api-client` holds that every code of the list is given by some failure.

## Consequences

- The next packages have their bottom here, and their tests a set of models.
- A project can't install the contract yet; the site shows it as not published.
- Until the packages of the server move, they take the contract from npm once it is published, and a change of it waits for a release.
