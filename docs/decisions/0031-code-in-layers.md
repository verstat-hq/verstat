---
type: decision
description: The code of the framework comes as packages by layer — values, contract, auth, tenancy — each relying only on those below, with no package of a kernel; tenants are a part a project can do without, so sign-in is a package apart from them, and every other package works without tenants; the core of a project is its own domain package, which doesn't re-export the layers; each package keeps its own error codes; and the order in which the layers move here. Read before adding a package of code, moving code between packages, or planning a release of code.
status: accepted
date: 2026-12-17
related: [docs/decisions/0001-code-and-method.md, docs/decisions/0002-repository-of-its-own.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0037-money.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0061-model-of-an-entity.md, docs/decisions/0065-moving-the-contract.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0067-base-of-a-server.md, docs/decisions/0079-sign-in.md, docs/decisions/0081-forms-from-a-model.md, docs/packaging.md]
---

# 0031. The code comes in layers, there is no package of a kernel, and a project can do without tenants

## Context

In the repository the framework came from, one package, `kernel`, held three things of different kinds: values of every application — dates, time zones, periods, money, phones, colors, the codes of countries and currencies; the contract of data — the language of models, the answer of the API, the codes of errors; and a platform of many tenants — tenants, members, sign-in, roles and permissions. It also held parts of the connection of assistants: the contracts of connections, the addresses of an MCP server and of its pages of authorization, a ceiling of the permissions given to assistants, an option of the change of a password that revokes connections, and an error code of a rejected OAuth client; other parts of that mechanism lay in the packages of the server and of the screens. The maintainer asked whether the kernel forces every project to be a platform of many tenants. The kit, `ui`, takes only the values from it.

A week later the maintainer named the project that will settle it: "My next project will have no tenants at all. So I'll need to use all my packages, well, except the tenant ones, and everything has to work for me without any workarounds" (2026-12-24, translated). With sign-in inside `tenancy`, as this record first had it, such a project would get tenants together with its sign-in.

## Options

### Keep one package, kernel

- Nothing moves.
- A project without tenants gets their code, and the rules and skills that a package carries to the agent of a project.
- The package has no responsibility of its own but "everyone needs it", so it collects what is unrelated, as `kernel` collected values, models, tenants and parts of assistants.

### Split the values off, and keep the contract and tenancy in one package

- One package fewer.
- There is no tenant in the models: the packages of the server and of the screens put it into the address. A consumer of the contract without tenants is expected, a product that takes forms and collections but has no tenants. And a common package would bring the rules about tenants into a project without them.
- Splitting later, after the package is published, is a breaking change; at the move it costs almost nothing.

### Three layers: values, contract, tenancy, with sign-in in tenancy

- Each package relies only on those below it.
- A project that has users and no tenants can't take sign-in without the tenants.

### Four layers: values, contract, auth, tenancy

- Each package has one responsibility, and relies only on those below it.
- A project takes sign-in without tenants.
- Four packages to release, which share one version anyway ([0006](0006-versions-and-releases.md)).

### A package of a project's kernel, in the framework or in the project

- A place for what every part of a project needs.
- The same objection as to `kernel`: no responsibility but "everyone needs it".

### Let the domain package of a project re-export the layers, or give a package of everything at once

- One import for a project.
- A function gets two paths of import, and an upgrade note can no longer find every place where a project calls what changed ([0008](0008-upgrade-notes.md)).

## Decision

There is no package `kernel` (the maintainer, 2026-12-17). The code comes in layers, each relying only on those below:

- **`values`** — the values of any application: dates, time zones, periods, money with its arithmetic, phones, colors, weight in kilograms, the codes of countries and currencies; and the codes of the errors of checking values, on which the schemas of money, duration and week stand. The kit depends on it, and it holds nothing of tenants or of a backend.
- **`contract`** — the contract of data: the language of models, the answer of the API and its format, the common codes of errors, and the prefixes of the errors of a check. It knows neither tenants, nor sign-in, nor permissions.
- **`auth`** — sign-in: a user and their session, with its codes of errors. The maintainer on the name: "it is the only option" (2026-12-25). It holds both sides, the server and the front end with its screens, so it stands above the layers of both: [0079](0079-sign-in.md).
- **`tenancy`** — tenants and their members, the roles and the permissions of a member, and the role of the account of an agent, with their codes of errors. The maintainer noted on 2026-12-18 that its details are to be discussed before it moves.

The layer of data of a front end is **`api-client`** (the maintainer, 2026-12-25). It relies on `contract` alone, and works in a project without sign-in and tenants, and on top of a foreign API: [0066](0066-data-of-a-front-end.md).

The base of a server is **`server`** (the maintainer, 2026-12-25). It relies on `contract` and `values`, and knows neither sign-in nor tenants: they are plugged into it. [0067](0067-base-of-a-server.md).

The forms of records are **`forms`** (the maintainer, 2026-12-28). It relies on `contract`, `api-client` and the kit, and works on top of any server: [0081](0081-forms-from-a-model.md).

The parts for showing records are **`dataset`**, and the table with the list put together from them **`collection`** (the maintainer, 2026-12-28). Both work on top of any server, and know neither tenants nor the forms: [0082](0082-parts-for-showing-records.md), [0083](0083-collection-of-records.md). The name `dataset` is a working one, which the maintainer confirms before its first publication.

### Tenants are a part that can be left out

A project may stand on the packages of the framework, both its server and its front end, and have no tenants at all (the maintainer, 2026-12-24). So:

- every package but `tenancy` works without tenants, and without a workaround in the project: no hidden single tenant, no columns or segments of an address left empty;
- `tenancy` adds itself to the others, and no other package names it;
- the rules a project gets from the other packages say nothing of tenants as something every project has.

The roles of a member of a tenant are not the roles of a user: they stay in `tenancy`, and `auth` gets none in advance.

The packages are blocks to build from. The maintainer's rule for drawing them: "go from the possibilities, and not from the limits" (2026-12-25).

### The connection of assistants

It is a task of its own, because the approach to MCP servers is to change. Its direction, not yet a decision: two packages, one of OAuth, which is universal, and one of MCP, a consumer of it. Their names wait: "for MCP it doesn't matter to me now" (the maintainer, 2026-12-25); `oauth` and `mcp` are working names. By the requirement above they can't demand tenants either; how OAuth then gets the ceiling of the permissions of other applications, and the revoking of connections on the change of a password, is settled in that task.

### The core of a project

The core of a project is its domain package: its models and collections, roles and permissions, the logic its backend and its front end share. Neither the framework nor a project has a package of a kernel (the maintainer, 2026-12-18). The domain package doesn't re-export the layers of the framework, and there is no package of everything at once: a function has one path of import. Whether the method should define a project's core when the project starts is an open question.

### The rest

Decided on 2026-12-18, unless said otherwise:

- **Codes of errors** belong to each package: `values` its codes of checking values, `ValueErrorCode`, `contract` the common codes, `ErrorCode` and `ValidationErrorCode`, and the format of the answer, `auth` the codes of sign-in, `tenancy` the codes of tenants and permissions, `oauth` its own. The strings of the codes don't change, so the translations in projects stay as they are.
- **A type of value without the meaning of a product** goes to the framework at once, even when one product is its only user so far: weight in kilograms goes to `values`, and the prefixes of the errors of a check to `contract`. The first consumer is no argument.
- **The arithmetic of money** stays in `values`, though only the framework's site calls it so far: safe arithmetic is the point of a type of money.
- **At the move,** the detectors of the device and of the environment go to `ui`; a function that nobody calls is not moved; and a function needed only inside a package is not in its public entry.
- **The order of the move.** `values` came first, with `i18n` and `ui`: the kit takes only values from the old kernel. `contract` is next, and moves without waiting for the packages of the server and of the screens (the maintainer, 2026-12-25): [0065](0065-moving-the-contract.md). `api-client` follows it the same day, freed from the session and the tenant: [0066](0066-data-of-a-front-end.md). Both are first published in 0.3.0, on the maintainer's word of the same day. `server` moves after them, on that day too, freed from sign-in, the tenant and the assistants, and is first published in 0.4.0: [0067](0067-base-of-a-server.md). `auth` moves on 2026-12-27, whole, with its screens, and waits for its first publication: [0079](0079-sign-in.md). `forms` moves on 2026-12-28, and waits for it too: [0081](0081-forms-from-a-model.md). `dataset` and `collection` follow it the same day, and wait with it: [0082](0082-parts-for-showing-records.md), [0083](0083-collection-of-records.md). The others move later, each on the maintainer's word too.

## Consequences

- A project takes the layers it needs: a project without tenants takes no `tenancy`, and gets none of its rules.
- A package has to be freed from the tenant before it moves, as `api-client`, `server` and `auth` were.
- A project imports each function from the package that owns it; an upgrade note finds every place where a project calls what changed.
- A project keeps its core in its own domain package, which nothing in the framework replaces.
- The plan to move a package `kernel` before `i18n` and `ui` gives way to `values`, released together with them.
- The connection of assistants waits for its own task; its parts in the old kernel don't go into `tenancy` for good.
- While the packages that stand on the contract live elsewhere, such as those of the screens, a change of the language of models has to be made here and reach them by a release.

## History

- 2026-12-25: `contract` moves without waiting for the packages of the server and of the screens. Until then it was to stay with them in the repository the framework came from: all its consumers were there, and a change of the language of models wasn't to wait for a release.
- 2026-12-25: sign-in goes out of `tenancy` into a package of its own, `auth`, because tenants became a part that a project can leave out (2026-12-24). Until then `tenancy` held sign-in, and `oauth` was to rely on `tenancy`. The three names of the first version, `values`, `contract` and `tenancy`, were confirmed by the maintainer on 2026-12-18.
- 2026-12-25: the layer of data of a front end is named `api-client`, and moves here the same day ([0066](0066-data-of-a-front-end.md)).
- 2026-12-25: the base of a server is named `server`, and moves here, apart from sign-in, tenants and assistants ([0067](0067-base-of-a-server.md)). Until then one package of the server held all of them.
- 2026-12-25: the list of codes of `values` is named `ValueErrorCode` ([0065](0065-moving-the-contract.md)). Until then it was `ValidationErrorCode`, like the list of `contract`, as both came from one list of the old kernel.
- 2026-12-27: `auth` moves here, both sides of it in one package ([0079](0079-sign-in.md)). Until then this record gave it a user and their session, and didn't say where the screens go.
- 2026-12-28: the forms of records move here as `forms` ([0081](0081-forms-from-a-model.md)).
- 2026-12-28: the showing of records moves here in two packages, `dataset` and `collection` ([0082](0082-parts-for-showing-records.md), [0083](0083-collection-of-records.md)).
