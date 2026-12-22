---
type: decision
description: The code of the framework comes as packages by layer — values, contract, tenancy — each relying only on those below, with no package of a kernel; the core of a project is its own domain package, which doesn't re-export the layers; each package keeps its own error codes; and the order in which the layers are released. Read before adding a package of code, moving code between packages, or planning a release of code.
status: accepted
date: 2026-12-17
related: [docs/decisions/0001-code-and-method.md, docs/decisions/0002-repository-of-its-own.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0035-kit-before-its-first-release.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0037-money.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0041-packages-built-by-tsc.md, docs/decisions/0043-package-boundaries.md, docs/packaging.md]
---

# 0031. The code comes in layers, and there is no package of a kernel

## Context

In the repository the framework came from, one package, `kernel`, held three things of different kinds: values of every application — dates, time zones, periods, money, phones, colors, the codes of countries and currencies; the contract of data — the language of models, the answer of the API, the codes of errors; and a platform of many tenants — tenants, members, sign-in, roles and permissions. It also held parts of the connection of assistants: the contracts of connections, the addresses of an MCP server and of its pages of authorization, a ceiling of the permissions given to assistants, an option of the change of a password that revokes connections, and an error code of a rejected OAuth client; other parts of that mechanism lay in the packages of the server and of the screens. The maintainer asked whether the kernel forces every project to be a platform of many tenants. The kit, `ui`, takes only the values from it.

## Options

### Keep one package, kernel

- Nothing moves.
- A project without tenants gets their code, and the rules and skills that a package carries to the agent of a project.
- The package has no responsibility of its own but "everyone needs it", so it collects what is unrelated, as `kernel` collected values, models, tenants and parts of assistants.

### Split the values off, and keep the contract and tenancy in one package

- One package fewer.
- There is no tenant in the models: the packages of the server and of the screens put it into the address. A consumer of the contract without tenants is expected, a product that takes forms and collections but has no tenants. And a common package would bring the rules about tenants into a project without them.
- Splitting later, after the package is published, is a breaking change; at the move it costs almost nothing.

### Three layers: values, contract, tenancy

- Each package has one responsibility, and relies only on those below it.
- Three packages to release, which share one version anyway ([0006](0006-versions-and-releases.md)).

### A package of a project's kernel, in the framework or in the project

- A place for what every part of a project needs.
- The same objection as to `kernel`: no responsibility but "everyone needs it".

### Let the domain package of a project re-export the layers, or give a package of everything at once

- One import for a project.
- A function gets two paths of import, and an upgrade note can no longer find every place where a project calls what changed ([0008](0008-upgrade-notes.md)).

## Decision

There is no package `kernel` (the maintainer, 2026-12-17). The code comes in layers, each relying only on those below:

- **`values`** — the values of any application: dates, time zones, periods, money with its arithmetic, phones, colors, weight in kilograms, the codes of countries and currencies; and the codes of the errors of checking values, on which the schemas of money, duration and week stand. The kit depends on it, and it holds nothing of tenants or of a backend.
- **`contract`** — the contract of data: the language of models, the answer of the API and its format, the common codes of errors, and the prefixes of the errors of a check.
- **`tenancy`** — sign-in, tenants, members, roles and permissions, and the role of the account of an agent, with their codes of errors. The maintainer confirmed the three names on 2026-12-18, and noted that the details of `tenancy` are to be discussed before it moves.

The connection of assistants is a task of its own, because the approach to MCP servers is to change. Its direction, not yet a decision: two packages with the working names `oauth`, which is universal, and `mcp`, one of its consumers; `oauth` relies on `tenancy`, and takes from it the ceiling of the permissions of other applications and the revoking of connections on the change of a password.

The core of a project is its domain package: its models and collections, roles and permissions, the logic its backend and its front end share. Neither the framework nor a project has a package of a kernel (the maintainer, 2026-12-18). The domain package doesn't re-export the layers of the framework, and there is no package of everything at once: a function has one path of import. Whether the method should define a project's core when the project starts is an open question.

The rest of what was decided on 2026-12-18:

- **Codes of errors** belong to each package: `values` its codes of checking values, `contract` the common codes and the format of the answer, `tenancy` the codes of tenants, sign-in and permissions, `oauth` its own. The strings of the codes don't change, so the translations in projects stay as they are.
- **A type of value without the meaning of a product** goes to the framework at once, even when one product is its only user so far: weight in kilograms goes to `values`, and the prefixes of the errors of a check to `contract`. The first consumer is no argument.
- **The arithmetic of money** stays in `values`, though only the framework's site calls it so far: safe arithmetic is the point of a type of money.
- **At the move,** the detectors of the device and of the environment go to `ui`; a function that nobody calls is not moved; and a function needed only inside a package is not in its public entry.
- **The order of releases.** The next release brings `values` with `i18n` and `ui`: the kit takes only values from the old kernel. `contract` and `tenancy` stay in the repository the framework came from until the packages of the server and of the screens move: all their consumers are there, and a change of the language of models shouldn't wait for a release. Whether they live there as two packages or one until then is decided when they are prepared.

## Consequences

- A project takes the layers it needs: a project without tenants takes no `tenancy`, and gets none of its rules.
- A project imports each function from the package that owns it; an upgrade note finds every place where a project calls what changed.
- A project keeps its core in its own domain package, which nothing in the framework replaces.
- The plan to move a package `kernel` before `i18n` and `ui` gives way to `values`, released together with them.
- The connection of assistants waits for its own task; its parts in the old kernel don't go into `tenancy` for good.
