---
type: decision
description: Where a part of code goes, and what holds it there — four questions in order, the first "yes" deciding — the meaning of a product to the project, a server, a session or a tenant to the layer of data, sign-in and tenancy, the description of a model to the UI by model, values and events through props to the kit — with values, the contract and i18n beside them; a package depends only on the packages below it, and the packages of one level know nothing of each other; a card of the boundaries of each package, a short section of it in the package's document, and a test in the gate that holds the levels. Read before adding a package, a component or a dependency between packages, or moving code between them.
status: accepted
date: 2026-12-22
related: [docs/package-boundaries.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0067-base-of-a-server.md, docs/decisions/0081-forms-from-a-model.md, docs/decisions/0082-parts-for-showing-records.md, docs/decisions/0083-collection-of-records.md, docs/packaging.md]
---

# 0043. The boundaries of the packages: four questions, levels, a card of each package, and a test that holds them

## Context

The maintainer said on 2026-12-22, in their own words retold: the kit is a package that doesn't depend on data at all — it doesn't care which backend there is or which data; it gives the shell of an application and every basic component, the complex ones included, such as a picker of dates, but in the matter of data it knows nothing; and the boundaries of every package have to be drawn very clearly.

The decision on the layers of code ([0031](0031-code-in-layers.md)) named the layers, such as values, contract and tenancy, each relying only on those below, but not where a component of an interface goes, nor what keeps a package within its boundary. In the repository the framework came from, a test held the direction of the dependencies between its packages, because the compiler holds only what a `package.json` declares, and a `package.json` can be extended. Twice a path that a bundler resolves, not TypeScript — one in the CSS of a package, one in the configuration of its tests — reached from a package of the framework into an application, and stayed there for weeks while the check of types passed.

## Options

### Boundaries in words

- A document says what each package is for, and what never goes into it.
- Nothing fails when a dependency or an import crosses a boundary: an agent sees the code that compiles, not the document.

### Boundaries in words, and a test that holds the levels

- The document says where a part goes and why; a test in the gate fails on a dependency or an import that goes up or sideways.
- The test holds the direction of the dependencies, not their meaning: whether a component knows of data is still decided by the four questions and the cards.

## Decision

The agent proposed, and the maintainer accepted on 2026-12-22, boundaries in words with a test that holds them:

- **Where a part of code goes:** four questions, in order, and the first "yes" decides.
  1. Does it carry the meaning of a product — its statuses, its services, its countries? Then into the project: its domain package or an application.
  2. Does it go to a server, or hold the session or the tenant? Then into the layer of data, sign-in or tenancy.
  3. Does it work from the description of a model — its fields, types and constraints? Then into the UI by model.
  4. Otherwise it takes values and gives events through its props: then into the kit, `@verstat/ui`. It may be complex; it may not know of data.

  Beside them stand `@verstat/values`, the values without the meaning of a product; `@verstat/contract`, what a server and a front end have to agree on; and `@verstat/i18n`, the languages.
- **Levels:** a package depends only on the packages below it, and the packages of one level know nothing of each other.
- **A card of each package:** what it is for, what goes into it, what never goes into it, what it depends on, and which question leads to it.
- **The map of the packages** is an internal document of the framework, `docs/package-boundaries.md`: the levels, the four questions, and the cards of the packages in the repository — the method, values, i18n, contract, ui, api-client, server, auth, forms, dataset and collection. Tenancy is named in the questions as a place; its card is written when it moves into the framework. The packages of the UI by model got their names when they moved, by what they know.
- **For a project,** the document of each package — `values.md`, `i18n.md`, `ui.md` — has a short section from its card: what the package gives, and what it never does. For the kit: it knows no models, entities, backend, session or permissions, and gets its data through props.
- **A test in the gate** checks every `@verstat` package of the repository: the dependencies in its `package.json` and the imports in its sources, against the levels; it fails on a violation.

Not chosen: boundaries in words alone, without a check.

## Consequences

- An agent that adds a component asks the four questions first: a component that needs data goes out of the kit, whatever its size.
- A dependency or an import that goes up, or between neighbors, fails the gate. To make one legal, the map has to change, and that is a decision.
- A new package gets its level and its card when it is added: the test fails on a package that the map doesn't place ([packaging](../packaging.md)).
- Tenancy stays without a card until it moves, as sign-in and the forms did; until then the questions name it as a place, and its code stays where it is.

## History

- 2026-12-25: the contract of data moved here and got its card ([0065](0065-moving-the-contract.md)); sign-in became a place of its own, apart from tenancy ([0031](0031-code-in-layers.md)).
- 2026-12-25: the layer of data of a front end moved here as `@verstat/api-client` and got its card ([0066](0066-data-of-a-front-end.md)). Until then the second question named it as a place. It takes less than its level allows, and a test of its own holds that.
- 2026-12-25: the base of a server moved here as `@verstat/server` and got its card ([0067](0067-base-of-a-server.md)). The four questions are those of a front end, so it stands beside them. It takes less than its level allows, and a test of its own holds that.
- 2026-12-27: sign-in moved here as `@verstat/auth` and got its card, on the fourth level ([0079](0079-sign-in.md)). Until then the second question named it as a place. It is the first package with two sides, and a test of its own holds what each of its entries reaches.
- 2026-12-28: the first part of the UI by model, the forms, moved here as `@verstat/forms` and got its card, on the fourth level ([0081](0081-forms-from-a-model.md)). Until then the whole of the UI by model was a place.
- 2026-12-28: the rest of the UI by model, the showing of records, moved here in two packages and got its cards: the parts, `@verstat/dataset`, on the fourth level, beside the forms, and the table with the list out of them, `@verstat/collection`, on the fifth ([0082](0082-parts-for-showing-records.md), [0083](0083-collection-of-records.md)).
