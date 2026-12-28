---
type: map
description: Every document of @verstat/contract, with what it is about and when to read it. Read it to find the document you need.
---

# Map of @verstat/contract

Built by `verstat map` from the headers of the documents. Don't edit it by hand: change a header and run `verstat map`.

- `node_modules/@verstat/contract/docs/contract.md` — What @verstat/contract gives and how a project uses it — defineModel, by which an entity is described once for the server and the front end, the form of the answers and the errors of an API, the common codes of errors, the issues of zod turned into codes, and made-up models for tests in the entry ./testing. Read before you declare an entity, or write code that answers a request or reads an answer.
- `node_modules/@verstat/contract/docs/errors.md` — How an API answers and refuses — the form of an answer and of an error, with codes instead of phrases, the common codes with their usual HTTP statuses, the codes of the details of a field and their parameters, how the issues of zod become codes with formatZodIssues, how a check of a schema names its own code, the addresses of nested fields, the codes of a front end for what happened before an answer, and how a product adds codes. Read before you write an answer or a refusal of an API, a check in a schema, or the texts of errors in an interface.
- `node_modules/@verstat/contract/docs/install.md` — How the agent adds @verstat/contract to a project — the package at the exact version of the project's other Verstat packages, with @verstat/values and zod, the import of the digest of its rules, where the models of the project live, and how to check that it works. Read when the user asks to add the contract of data of Verstat to a project.
- `node_modules/@verstat/contract/docs/models.md` — How an entity is described by defineModel — what goes into fields and what never does, the fields a form doesn't own, the permission to read a field, the key of a record in another system, read-only entities, the four kinds of synchronization and how to choose one, nesting and what can't be nested, the parameters of a list and the method it is read by, what a model derives, and the tests a project keeps for its models. Read before you declare or change an entity.
- `node_modules/@verstat/contract/docs/upgrades/0.2.0.md` — Why @verstat/contract has the version 0.2.0 — the version it starts at, not published; its first release is a later version, installed by install.md. Read when you install or update @verstat/contract.
- `node_modules/@verstat/contract/docs/upgrades/0.3.0.md` — How a project moves to @verstat/contract 0.3.0 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.3.0 or past it.
- `node_modules/@verstat/contract/docs/upgrades/0.4.0.md` — How a project moves to @verstat/contract 0.4.0 — nothing changed in this package in this version. Read when you update Verstat to 0.4.0 or past it.
- `node_modules/@verstat/contract/docs/upgrades/0.5.0.md` — How a project moves to @verstat/contract 0.5.0 — nothing changed in this package in this version. Read when you update Verstat to 0.5.0 or past it.
- `node_modules/@verstat/contract/docs/upgrades/0.5.1.md` — How a project moves to @verstat/contract 0.5.1 — nothing changed in this package in this version. Read when you update Verstat to 0.5.1 or past it.
