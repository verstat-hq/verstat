---
type: decision
description: The base of a server is a package of its own, @verstat/server, that stores records in a database and gives them through an API, and stays thin — what is in it, and that sign-in, tenants, roles and assistants aren't; why createApi puts the frame together itself, closes the whole of /api and makes a project say who lets people in; why Hono, Drizzle, zod and pg come from the project; how it moved here with nothing of its public API changed, and what was mended after that and before a publication. Read before changing what the package gives, or adding a dependency to it.
status: accepted
date: 2026-12-25
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0065-moving-the-contract.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0068-owner-of-the-records.md, docs/decisions/0069-postgresql-alone.md, docs/decisions/0070-migrations-by-hand.md, docs/decisions/0071-masks-of-fields.md, docs/package-boundaries.md, packages/server/docs/server.md]
---

# 0067. The base of a server is a thin package that stores records and gives them, and doesn't know who uses it

## Context

In the repository the framework came from, one package of the server held the storing of records and, beside it, sign-in, tenants with their members, and the connection of assistants, with the tables of all of them. A server was put together only by mounting the routes of a tenant. A project without tenants ([0031](0031-code-in-layers.md)) would have got all of it, and had to put the guards together by hand, remembering each.

The maintainer decided on 2026-12-25 to leave the base "just as simple and thin", "a kernel of a back end" (translated), under the name `server`, with sign-in as a package of its own. It was first taken apart in the repository it grew in, and checked there on the applications that use it.

## Options

### Sign-in as a part of the base

- Almost every project needs it, and it is small.
- Nobody forgets to put it in.
- Sign-in has two halves, on the server and in the front end, and they change together: inside the base they would lie in two packages of different meaning. A project whose people sign in elsewhere would get a sign-in it doesn't use.
- That it may be forgotten is answered in another way: the frame asks for it.

### The frame of an API: a document on how to put it together, or a function

- A document gives the parts and their order. A middleware of Hono acts only on what is mounted after it, so a guard put one line lower leaves the routes above it open, and nothing tells of it: no error of a build, no failed test.
- A function holds the order in one place. The project adds its routes after it, as usual in Hono.

### What isn't named: open, or closed

- Open: each route puts a guard on itself, and one that forgot is a leak that nobody sees.
- Closed: a route that should be open and wasn't named answers 401, and the first request shows it. An unknown address answers 401 to a stranger too, and not 404.

### Hono, Drizzle and zod: dependencies of the package, or of the project

- Of the package: a project installs one thing. When its own version differs, there are two copies, and what one copy made isn't known to the other: the types of tables don't fit, and a check by `instanceof` fails.
- Of the project: it installs them itself, by the list of the package.

## Decision

- **`@verstat/server` is taken to store records in a database and to give them through an API.** In it: the frame of an API, the repository and the service of an entity, the owner of the records as a socket ([0068](0068-owner-of-the-records.md)), the check of a request, the errors, the guard against foreign sites, a limit of requests, the question for a permission and the masks ([0071](0071-masks-of-fields.md)), the columns that tables share, the runner of migrations ([0070](0070-migrations-by-hand.md)), and a stand for tests.
- **Not in it:** sign-in, tenants, roles and who has which permission; assistants; a table or an entity of its own; anything of an interface. Nor what a project hasn't asked for: pages of a list, sorting, jobs in the background, files.
- **It depends on `@verstat/contract` and `@verstat/values` alone,** and stands on the third level. By the level it could take the kit too, so a test of the package holds the exact list of what its code imports.
- **`createApi` puts the frame together,** and closes the whole of `/api`. `open` names the addresses that answer without sign-in.
- **A project has to say who lets people in.** Without `auth` the code doesn't compile, and an open server says `auth: "none"`. In the same way a repository doesn't compile without the owner of its records. What is dangerous to forget is a question of the compiler, and not a line of a document.
- **The base hides neither Hono nor Drizzle.** A route is a route of Hono, so its client infers the type of the application; whatever the base doesn't do is written with them.
- **Hono, Drizzle and zod are peer dependencies.** Of Hono two majors are taken, 4 and 5, and the tests run on both. `pg` is an optional one: only the stand for tests takes it, and a server may stand on another driver of Drizzle for PostgreSQL. `@hono/zod-validator` and `uuid` are its own dependencies: nothing of them is seen from the outside.
- **Nothing of its public API changed at the move,** by the rule of [0040](0040-moving-values-and-i18n.md). It was held as for the contract ([0065](0065-moving-the-contract.md)): both sources were built by one compiler with the comments left out, and the `.d.ts` and the code came out the same but for the texts of messages; every case of the tests moved, and is counted. After that comparison one declaration was mended, [below](#what-a-type-loses-in-the-built-package), and then the behavior [that couldn't wait for a publication](#settled-before-it-is-published).
- **Its digest has five rules,** which the maintainer accepted on 2026-12-25: a server is put together by `createApi`; a query of one's own keeps the owner of the records in; the data of a request are checked by the model; several records of one action are saved by `runAtomic`; a field that not everybody may see is declared in `restricted`. What each says, and why these: [0044](0044-rules-a-package-brings.md). Their full text is in the documents of the package. They say nothing of sign-in, since the package has none: a rule about the addresses open without it belongs to the package that brings a sign-in.
- **It is first published in 0.4.0,** together with the new look of the kit, as the maintainer decided on 2026-12-26; until then it was private: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### What a type loses in the built package

`validate` had no type written for what it returns. TypeScript infers it, and writes it into the declarations unrolled. In doing so it turns a condition of `zValidator`, `[In] extends [Target] ? In : …`, into `Target & In`, and for a body of JSON, whose `Target` is `any`, that is `any`. So the client of a project would have taken any body, with no error anywhere: on the sources, by which the package was used until then, the type is right.

The type is now named and not inferred. `packages/server/test/declarations.test.ts` takes the package by its own name, from `dist/`, and holds the types of a client and of the columns there. So its tests and its type check run after its build: `turbo.json`.

### Settled before it is published

Found while the package was moved and documented. After a publication most of these would be breaking changes. What the server does with a masked field is among them, in [0071](0071-masks-of-fields.md).

- **A period with one bound narrows the list by it.** `dateRange` and `overlap` made no condition at all unless both bounds came: a request with one got every record there is, and looked answered.
- **An exception of Hono keeps its headers.** `HTTPException` may carry an answer of its own, and `basicAuth` asks for a password by its `WWW-Authenticate`. The body gives way to the form of the contract, and whatever the headers said of it goes with it: its type, its length, its encoding.
- **A broken foreign key is told by its code alone.** A search in the words of the error stood beside it, against [0069](0069-postgresql-alone.md).
- **A stand that fails cleans up after itself.** A statement with a mistake left a schema and open connections in the database, and `dispose` left the connections when the schema couldn't be dropped.
- **`RateVerdict` is public:** it is what `createRateCounter` answers, and a project had no name for it.

## Consequences

- A project without tenants, or without sign-in, gets a server with no workaround and no tables it doesn't use.
- Sign-in, tenants and assistants add themselves through `auth`, `RowsOf` and the context of a request, and the base never names them.
- Only `/api` is guarded. A route mounted outside it is open, and the documents say so.
- A project installs three libraries beside the package, and holds their majors by its list.
- An inferred type of a public function is a risk in every package that is built: the tests on the sources don't see it.
