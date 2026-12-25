---
type: decision
description: The data of a front end are a package of their own, @verstat/api-client, that reads and saves records through any API, the project's own or a foreign one — what is in it and what isn't; the server is a client with one interface, taken at the moment of a request and not when a collection is declared; whose the data are is said by the project; an error is brought to one form by the hooks and not by the client; nothing is put into the state from the answer of a writing; and how it moved here, with nothing of its public API changed but one internal function taken out. Read before changing what the package gives, or adding a dependency to it.
status: accepted
date: 2026-12-25
related: [docs/decisions/0031-code-in-layers.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0044-rules-a-package-brings.md, docs/decisions/0063-kinds-of-synchronization.md, docs/decisions/0064-lists-by-query.md, docs/decisions/0065-moving-the-contract.md, docs/package-boundaries.md, packages/api-client/docs/api-client.md, docs/releasing.md]
---

# 0066. The data of a front end are a package of their own, for any server and any owner

## Context

A front end on the framework read and saved its records by a package that held three things at once: the requests and the hooks, the session of a person, and the tenants. To set it up, an application had to give it the ports of sign-in and of tenants, whether it had them or not.

Two kinds of projects can't take that: one with no tenants at all ([0031](0031-code-in-layers.md)), and one that is only a front end, on top of an API that somebody else has written and that nobody in the project can change. The second has nothing of the framework on the other side: its sign-in, its addresses, the form of its answers and its refusals are its own.

The maintainer accepted the package, its name and its arrangement on 2026-12-25, and the order of the work: first apart from the rest in the repository it grew in, checked there on the applications that use it, and then here.

## Options

### Make the ports of tenants optional in the old package

- The least work.
- The data have no use for the ports at all. A project without tenants would still get their code and their types, and the rules that come with them.

### A package of the data alone

- A project takes it with sign-in and tenants, or without them.
- One more package. Whose the data are has to come into it from the outside.

### A foreign API: a set of settings, or a class of the project

- Settings, such as a header, a slash, the name of the field with the records: the first API that differs in something else needs a new one, and there is no end to them.
- A class with one interface: a project writes it by hand, some hundred lines, and may translate anything. Nothing of the package has to know that the API is foreign.

### When a collection takes the client

- When it is declared, as an argument with a default. A collection is declared when its file is loaded, so the setup has to be loaded before any of them, and the order of imports, which a formatter sorts, decides whether an application starts.
- At the moment of a request. A collection may be declared anywhere, and the setup only has to come before the first request.

### Who brings an error to one form

- The client, by an agreement written in its interface. A type can't hold it: nothing in TypeScript says what a function throws. A client of a project that lets the bare error of `fetch` through compiles and works, until a person changes a filter twice: the cancelled reading then has no flag that says so, and is shown to them as a failure.
- The hooks, whatever the client has thrown. A client has nothing to forget.

## Decision

- **`@verstat/api-client` reads and saves the records of a front end through an API, the project's own or a foreign one.** In it: the interface of a client and the client for a server that answers by the contract; the module of a collection, with its address, its method and its types from the model; the repository; the hook of a collection, and the three it is made of, for a method of the project's own; the errors and their one channel; and a key that changes with the owner of the data, for components that serve any of them.
- **Not in it:** the session, sign-in and its requests; tenants, their places and their screens; permissions; anything that is drawn; and a copy of the data between the screens. Its dependency is `@verstat/contract` alone, with React and zod from the project. It stands on the third level, and by the levels alone it could take the kit. So the package has a test of its own that holds the exact list of what its code imports.
- **The server is a client.** `configureApiClient({ client, onError })` is the whole setup. For a foreign API it is a class of the project with five methods, and nothing above it changes. A test of the package holds this on an API that is foreign in everything at once: a token in a header, a slash at the end of an address, bare records, pages, numbers for identifiers, refusals in a form of their own, and no tenant.
- **The client is taken at the moment of a request.** `new ApiModule(model, place)` needs nothing set up before it. The third argument is a client of its own, for a second server or a test.
- **Whose the data are, the project says,** by `PlaceOf`: a hook that gives the owner, and the start of the address. The package has no list of owners. A place that comes with a package, such as that of a tenant, comes with the package of tenants.
- **The hooks bring an error to one form,** by `normalizeApiError`, for a reading and for a writing. From there on the rules are one: an error of validation goes to the controls of a form, a cancelled request nowhere, and any other to the state and to the channel.
- **The answer of a writing isn't put into the state,** and nothing is read again by itself: whoever shows the data reads them. One record says nothing of the others, nor whether it still fits the filter. It costs one more request, and removes a whole kind of difference between a screen and a server.
- **Nothing of its public API changed at the move,** by the rule of [0040](0040-moving-values-and-i18n.md), but one name: `setApiErrorHandler` isn't exported. Nobody called it from the outside, and `configureApiClient` sets the handler: an application has one place for one setting. Held as for the contract ([0065](0065-moving-the-contract.md)): both sources were built by one compiler with the comments left out, and the `.d.ts` came out the same but for that name; and every case of the tests moved, and is counted. What changed after the comparison: [settled before it is published](#settled-before-it-is-published).
- **`exactOptionalPropertyTypes` is off in the package,** as in the kit: its layers hand `{ signal: options?.signal }` on, and `fetch` takes an `undefined` there.
- **Its digest has four rules,** which the maintainer accepted on 2026-12-25: a screen takes its data by the hook of the entity; the list is read again by whoever shows it; the result of a saving is checked; a foreign API is translated by its client alone. What each says, and why these: [0044](0044-rules-a-package-brings.md). Their full text is in the documents of the package.
- **It is first published in 0.3.0,** together with the contract, as the maintainer decided on 2026-12-25: [the first publication of a package](../releasing.md#the-first-publication-of-a-package).

### Settled before it is published

Found while the package was moved and documented. After a publication most of these would be breaking changes, as a project comes to rely on a code or on a call.

- **One answer, one call of `onUnauthorized`.** A refusal was brought to one form twice, with a call each time. Several requests refused at a time still give several calls, since each is an answer of its own.
- **What was thrown stays in `cause`.** A `TypeError` in the code of an application can't be told from that of a broken `fetch`, so it keeps the code `NETWORK_ERROR`; but the exception isn't lost, and its stack leads to the mistake.
- **The codes of the network say what happened.** A `TimeoutError`, such as from `AbortSignal.timeout()`, is `TIMEOUT`, and may be tried again. A success whose body isn't JSON is `BAD_RESPONSE`, and a connection that broke off in the middle of a body is `NETWORK_ERROR`: all three were `INTERNAL_ERROR`. The code goes by the name of the exception and not by the client, so a client of a project gets the same. Safari alone throws an `AbortError` for a limit of time too, so there `FetchApiClient` asks the signal for its reason, and a client of a project has to do the same: a hook sees only its own signal, not the one a client has joined to it. The price is the same as for `TypeError`: a `JSON.parse` that fails in the code of an application is a `BAD_RESPONSE` too.
- **`useResetOnKeyChange` is public.** The records of one owner are never drawn under another, and a method of a project over `useReadRunner` couldn't promise that: an effect, the only means it had, clears a frame late.
- **An empty 204 stays a failure.** The contract asks for JSON in every success, a deletion too.

## Consequences

- A project without tenants, and one that is only a front end, get their data from the framework with no workaround.
- A project with a foreign API owns its client, and a test of it: nothing else in the project knows that the API is foreign.
- What a package of tenants or of sign-in adds to the data comes through `PlaceOf` and `DataKeyProvider`, and this package never names them.
- The hooks have no pages: a client reads a list whole, and a list that is too long for it has to be bounded by its parameters.
- A mistake in the code of an application, thrown inside a reading or a writing, comes to the same channel as a failure of the network, and with its code. The error keeps the exception in `cause`, with its stack: the application logs both there, or the mistake is lost.
- A copy of the data in the browser, when one is needed, is a decision of its own; the repository is the layer where it would stand.
