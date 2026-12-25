---
type: decision
description: The list of an entity that isn't kept, Mutable or None, is always read by the HTTP method QUERY with its parameters as a body of JSON, and the list of a catalog or of a child by GET; one function, listMethodOf, says which, for the server and the front end; an endpoint outside the models that takes parameters is read by QUERY too. Read before changing how lists are read, or writing an endpoint that reads by parameters.
status: accepted
date: 2026-10-08
related: [docs/decisions/0061-model-of-an-entity.md, docs/decisions/0063-kinds-of-synchronization.md, docs/decisions/0065-moving-the-contract.md, packages/contract/docs/models.md]
---

# 0064. The list of an entity that isn't kept is read by QUERY, with a body of JSON

## Context

The list of such an entity was read by `GET`, with its parameters in the address. An address knows only strings. Numbers, dates, booleans and `null` were turned into text on the client and back on the server, and there was no agreement about arrays at all: a client joined them by commas, and the server took the result for one value. Workarounds had already come up: one selection joined up to a hundred identifiers by commas, and its schema cut them apart. A value with a comma breaks that, and the address grows with the list.

RFC 10008, of June 2026, brought the method `QUERY`: safe and idempotent like `GET`, with a body like `POST`. Checked on 2026-10-08: Node.js 24 knows the method, and `fetch` of a browser takes any method but `CONNECT`, `TRACE` and `TRACK`, and a body with any but `GET` and `HEAD`.

## Options

### `GET` with a repeated key

- Arrays are solved. Everything else is still strings, and the limit of the length of an address stays. One entity is written in JSON and read in strings.

### `GET` with values joined by commas

- A value with a comma breaks it, and a server has to know which parameters to cut.

### `POST` to an address of its own, such as `/orders/search`

- It works everywhere. But it isn't safe by its meaning: a request that failed may not be repeated, and in logs and permissions a reading looks like a writing. And the collection gets a second address.

### `GET` with a body

- `fetch` of a browser doesn't send one.

### `QUERY` with a body of JSON

- The parameters have the same types as the rest of the contract, and an array is an array. The method says what the request is.
- The standard is young: something between the client and the server that doesn't know the method breaks the lists.

## Decision

`QUERY` with a body of JSON (the maintainer, 2026-10-08).

1. **The list of an entity that isn't kept, `Mutable` or `None`, is read by `QUERY` to the address of the collection.** Always: with one parameter, with none at all, when the body is `{}`, and when the entity has no contract of its request. One form of reading for the whole class, without "this one by `GET`, that one by `QUERY`".
2. **The list of a `Catalog` or a `Child` is read by `GET`.** Neither takes parameters: a child names its parent by its address ([0063](0063-kinds-of-synchronization.md)).
3. **An endpoint outside the models that takes parameters,** such as a selection or a report, is read by `QUERY` too, a reading by an `id` with parameters included: the path names the record, and the body says how to show it.
4. **Everything else stays:** a record by its `id` without parameters is a `GET`, and changes are `POST`, `PATCH` and `DELETE`.
5. **The same schema checks the body** as checked the string, `querySchema` of the model, but as JSON: with no `coerce` and nothing to take apart. In an exact filter an array means any of its values, and an empty one adds no condition.
6. **One function says the method, `listMethodOf(model)`,** and both sides ask it. A client builds the address as a string, so neither the compiler nor an ordinary test catches a `GET` sent to a route of `QUERY`: it is a 404 at work. A test of the contract compares the method as well as the path.
7. **A client always sends `Content-Type: application/json` and a body,** `{}` when there are no parameters. A server may read a body as JSON only with this header, and without it check an empty object: with a schema of optional fields alone, the parameters would be lost without an error.

What stands around an application has to let the method through: a browser asks for a permission of CORS for it, so the list of the allowed methods has to name `QUERY`; and a guard against requests from other sites takes it for a changing method unless told otherwise, which costs one's own front end nothing.

## Consequences

- One agreement about arrays, and no conversion to text and back.
- The length of an address no longer limits the parameters.
- The method shows where a list comes from.
- Such a list can't be opened by a link in a browser.
- A mismatch of the method is a 404 at work, and only a test of the contract catches it.
- An old front end that asks by `GET` gets a 404 from a new server, so the two are deployed one right after the other.
