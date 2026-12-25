---
type: decision
description: An entity is described once, by defineModel — its business fields as zod schemas and what it does besides them as plain data — and the schemas of a creation, of a change, of the whole record and of a request are derived from it, for the server and the front end alike; the fields are the public contract of an API and not the columns of a table; a model holds only checks that need no database; the permission to read a field, the key of a record in another system and a ban on writing are declared in it too. Read before changing defineModel, or adding something to what a model says.
status: accepted
date: 2026-07-21
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0062-managed-fields.md, docs/decisions/0063-kinds-of-synchronization.md, docs/decisions/0064-lists-by-query.md, docs/decisions/0065-moving-the-contract.md, packages/contract/docs/models.md]
---

# 0061. An entity is described once, by a model, and everything else is derived from it

## Context

An application of a business has dozens of entities, and may come to a hundred. What is known of one of them was spread over places tied together by hand: a schema of zod for the check and the types, a table of the database, a list of the columns that can be filtered, the name of the collection, a flag of a soft deletion. How the entity is synchronized — kept as a whole, read by a period — was written nowhere: it lived in people's heads and in comments.

With two entities this can be borne. With a hundred, each of these facts drifts on its own. It had already happened with two: the field of a soft deletion was in the schema and in the table, and was forgotten in the migration.

A server and every front end need the same knowledge at once. The server decides by the kind of synchronization how a list is read, and a front end whether a copy of it may be kept. And the code of the description has to run in any of them, so it can't depend on the framework of either.

## Options

### Each fact in its own place, tied by hand

- No new machinery, and full freedom for each entity.
- Five sources of truth for an entity, which drift; the kind of synchronization stays an unwritten agreement.

### A language of our own, plain TypeScript without zod

- No library at run time.
- The language, the inference of its types and a compiler for every consumer have to be written and kept for good, and the inference would be worse than that of zod.
- A rule of its own, such as one over two fields, can't be written as data, and meets the ceiling of the language. In the end it is JSON Schema invented again.

### A neutral language first: JSON Schema or protobuf

- It outlives even a rewrite in another language, and has many tools.
- A hundred models in JSON Schema are hard to write by hand, and their types are awkward to infer. Rules of one's own still need code in every consumer.
- It solves a problem nobody here has, a stack without JavaScript.

### Schemas of zod, and plain data beside them

- One source of truth for an entity; the rest is derived.
- zod is neutral: the same schema checks a request on a server and a field on any front end, and a rule of one's own is written right in it.
- What isn't a schema stays plain data, and would outlive even a change of the library.
- `z.toJSONSchema()` gives a neutral form for nothing.
- zod becomes a dependency at run time, and the model has to be kept from drifting apart from the table.

## Decision

Schemas of zod with plain data beside them: `defineModel`. A model is a declarative description of an entity, not an object with methods of saving. It is a pure function: it takes the description, adds the system fields and derives the schemas.

### The author writes the business fields, and the rest is derived

| Derived | How | What it is for |
|---|---|---|
| `createSchema` | exactly `z.object(fields)` | the body of a creation |
| `patchSchema` | the same fields, all optional, with `.default()` taken off | the body of a change: a PATCH, not a PUT |
| `schema` | the business fields, the managed ones and the system ones | the type of the entity, that is, the form of an answer |
| `querySchema` | the declared `query` | the request of a list, for `Mutable` alone |

- **That `createSchema` is `z.object(fields)` is an identity, not a coincidence.** The list of fields answers the question "what does a creation take", and whatever would break the answer goes elsewhere: that is why managed fields are a list of their own ([0062](0062-managed-fields.md)).
- **A default is a rule of a creation.** In a change, a field that wasn't sent is left alone, so its default comes off. `partial()` of zod keeps it: a request that changed only a price returned a hidden record to its default and made it visible.
- **The system fields are described once:** `id`, `createdAt`, `updatedAt`. One flag, `softDelete`, adds `deletedAt`, and by the same flag a server decides how it deletes, so that the two can't disagree.

### The fields are the public contract, not the columns of a table

A secret or an internal column — the hash of a password, the identifier of a customer in a payment service, a token — isn't in the model at all: it would get into the types of a front end, and a creation would demand it. A table always may have more columns than a model has fields.

The table itself isn't derived: the types of its columns, its indexes, keys and migrations are the truth of the database. A project holds the two together by a test: every field of the model is a column of the table.

### The model holds only checks that need nothing from outside

A model goes to a front end. So it holds synchronous checks of the values alone: a form, a length, a bound, a pattern, a rule over two fields. Whatever asks the database or the context — is an e-mail taken, is a slot free, may this person — is checked by the server. Otherwise the client of the database would get into the bundle of a front end.

### What isn't a schema is plain data

The name of the collection, the kind of synchronization, the parent, the flags and the filters are data that can be serialized. Names go by a closed list and not by strings written in place: a product keeps an enum of its collections, and a name is written there exactly once. A reference to a field is `keyof fields`: a misspelled one doesn't compile. The contract itself takes any string as a name, since every product has its own list.

A name says the last segment of an address. What stands before it is given by the server, which alone knows whose data these are: a model says nothing of it, and a product without tenants describes its entities by the same package ([0031](0031-code-in-layers.md)).

### What else a model says of an entity

- **`restricted`** — a map from a field to the permission without which its value is masked. There is one model for everybody, and no projections of it by role: the field stays in its place, required and in its form, and only the value changes. So the limits of access belong to a session and not to the contract. It is declared at the field, and not in the code of the routes, or the first new endpoint would forget the mask in silence, and give the value away. Two sides read the one declaration: a server masks the values in one layer on the way out, and an interface knows that the field can't be edited or filtered by. The contract knows no permissions: a permission here is a string, and it is checked elsewhere.
- **`naturalKey`** — the field that identifies a record outside the product's database, when its records come from another system. Named once, it lets a layer of data give an index by it. The uniqueness is held by the table: the index takes the first record of two, and says nothing.
- **`readonly`** — the records are made by a mechanism, not by a person. The routes, the repository and the form read the flag and refuse to write. The schemas of writing stay derived: everything that works with any model reads them, and a type of a model without them would touch every such place. So the ban is held by checks, and not by the types; that is weaker than elsewhere here, and accepted.

A contradictory description is refused when it is declared: a field both in `fields` and `managed`, a permission or a natural key on a field that doesn't exist.

## Consequences

- A new entity comes near to one model, a table and a line of routes.
- The kind of synchronization is written in one place, and shared by a server and every front end.
- zod is a dependency at run time of everything that touches a model. It is a peer dependency, so that a project has one copy ([packaging](../packaging.md)).
- It is tempting to put more into a model: SQL, the looks of a form. What belongs to one side alone stays out of it.
- What a model doesn't fit is written without one: a report has no row, no `id` and no changes ([0063](0063-kinds-of-synchronization.md)).
- A model doesn't declare its links to other entities. So when a database refuses a record that refers to nothing, the error can't name the field.
