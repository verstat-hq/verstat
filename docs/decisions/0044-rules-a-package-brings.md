---
type: decision
description: A package that requires a way of working brings it into a project in four parts — the digest of its rules, AGENTS.md, which every session of the project imports; the full text of the rules in its documents; the details of a check where a machine can hold a rule; and the steps of installation that import the digest and turn the check on — with only what the agent of a project does or doesn't do in its product, and what holds in any project, in the digest, and each rule in the digest of one package alone; and what the digests of i18n, ui, values, contract, api-client, server, auth, forms, dataset and collection say. Read before giving a package rules, or changing the digest of one of them.
status: accepted
date: 2026-12-22
related: [docs/decisions/0007-connecting-a-project.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0033-checks-as-parts.md, docs/decisions/0038-react-i18next.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0065-moving-the-contract.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0067-base-of-a-server.md, docs/decisions/0079-sign-in.md, docs/decisions/0081-forms-from-a-model.md, docs/decisions/0082-parts-for-showing-records.md, docs/decisions/0083-collection-of-records.md, docs/packaging.md, docs/writing-rules.md]
---

# 0044. A package brings its rules: a digest, their full text, a check, and the steps that connect them

## Context

The maintainer said on 2026-12-22, in their own words retold: if a project connects i18n, a rule has to appear in it — only keys, no strings — and the check before a push has to check the keys; such rules have to come from the package itself. The same day they added, again retold: a package that gives rules writes into them only what affects the development of the product itself; nothing of a product edits the package, which doesn't change, so nothing extra goes there; and that is the approach of the framework to what the `AGENTS.md` of a package holds.

The method already brings its rules so: a digest, `AGENTS.md`, which a project imports into every session by a line of its own, and the full text of each rule in the package ([0007](0007-connecting-a-project.md), [0011](0011-checks-and-the-gate-in-the-method.md)). `verstat check` requires the import of the digest of every installed package that has one. The packages of code had no digest. The rules of translations were planned for the release of i18n after its first, together with their check ([0040](0040-moving-values-and-i18n.md)); the kit had no rule for a project, though its styles reach a product only through its roles; and values gives a check against the time zone of the device without a rule beside it.

## Options

### The installation copies the rules into the project's own rules

- A project sees its rules in one place.
- The copy doesn't follow the updates of the package: each project keeps a version of its own, which drifts.

### The package brings its rules, and the project imports them

- An update of the package brings its new rules to every project that imports them.
- The digest counts toward what the agent reads at the start of every session, so it has to stay short.

## Decision

The agent proposed, and the maintainer accepted on 2026-12-22: a package that requires a way of working brings four things —

1. the digest of its rules, `AGENTS.md`, in the short form of the rules of the method ([writing rules](../writing-rules.md));
2. the full text of its rules, in its documents;
3. the details of a check, where a machine can hold a rule;
4. the steps of installation that import the digest and turn the check on.

The digest holds only what the agent of a project does or doesn't do in the code and the documents of its product: the rules of working with the package. Nothing about the package itself goes there — how it is built and developed, its decisions and their reasons, its build, its release and its own checks, its history, links to the internal documents of the framework: the reasons live in the decisions of the framework, connecting the package in its `install.md`, and the details in its documents ([writing rules](../writing-rules.md)). And it holds only what holds in any project: what depends on the language and the market of a project, its agent assembles at installation ([0033](0033-checks-as-parts.md)).

Each rule is in one digest, that of the package by whose names the mistake is made, and of two such packages in the lower one ([writing rules](../writing-rules.md#the-short-form)). The maintainer said on 2026-12-28, in their own words retold, that the main thing about the rules is to choose rightly into which packages they go. With ten packages of code a rule could lie in several, and a project reads all the digests it has at the start of every session: a rule told twice costs twice, and its two texts part.

What the digests say:

- **i18n:** text for people is written only by the keys of a dictionary; a key is added in every language of the product's set at once; a dictionary is registered before it is used. And the rules of keys ([0038](0038-react-i18next.md)): a key is written in camelCase; a key that every module shares goes into the namespace `common`; a key isn't repeated in another namespace. The check — text in the markup, the same keys in every language, a dictionary that is not registered — comes, as decided, with the release after the first, and is not written now.
- **ui:** colors are written only by the semantic roles of the kit, with no hex, no `rgb()` and no raw palette of Tailwind; radii only by their roles. The full text is in the document of the kit, `ui.md`, with every role of its CSS — the 35 roles of color, the 12 colors of charts, the 4 radii, the 5 shadows, the curves of motion and the font — which is also the reference a product needs for its palette. The icons need no rule: the root of the kit doesn't export them.
- **values:** a date for a person is shown in the time zone it belongs to, such as the tenant's, not the device's. Its check is the plugin of Biome that the package already gives, described in the full text; the digest doesn't name it, since the message of the plugin says what to write instead.
- **contract:** four rules, each on a mistake that no compiler catches. An entity is described once, by a model, and the checks and the types of its creation, its change and its answer are taken from it, or the server and the form drift apart. A field that the server changes, and not a person in a form, is declared in `managed` and not in `fields`, or an ordinary change of the record could replace it. A secret or an internal column doesn't go into a model at all: a model is the public contract of the API, and what is in it reaches the front end. An error is a code and not a phrase, and its text comes from a dictionary: a phrase in `.refine()` never reaches the screen, since the formatter puts `CUSTOM_VALIDATION_ERROR` instead of it. What the digest leaves to the documents: a natural key only on a field whose uniqueness the database holds, and one list of the names of the collections. The rule that a field not everybody may see is closed by `restricted`, and not hidden on a screen, is in the digest of the server, which puts the mask on: without it the declaration gives nothing.
- **api-client:** four rules, on what neither the types nor a test of a project catch. A screen takes its data by the hook of the entity, and never from a repository, an `ApiModule` or the client: past the hook nothing cancels a reading, reports its error or clears it when the owner changes. The list is read again by whoever shows it, and the answer to a saving isn't put into it by hand. The result of a creation, a change and a deletion is checked: they don't throw. A foreign API is translated by its client alone. What the digest leaves to the documents: to go on with what a method returned and not with the state, and to build a method of one's own on the runners of the package, with its signal handed on.
- **server:** five rules, on mistakes that compile, pass the tests of a project, and give away or lose its data. A server is put together by `createApi` and not by hand: a guard set after a route leaves the route open. A query of one's own keeps the owner of the records in, since the base puts the owner only into the queries it builds. What came in a request is saved only after a check by the model: a service writes whatever has the name of a column. Several records of one action are saved by `runAtomic`, with every statement built from the connection it hands over: one built from `this.db` goes past the transaction. A field that not everybody may see is declared in `restricted`, and not hidden on a screen. What the digest leaves to the documents: a change and a filter by such a field, which the server refuses by itself, and `sharedRows` for the records of nobody, which the compiler asks for by itself. Sign-in isn't there, as the maintainer pointed out: the package has none, and what a project has to keep about it goes to the package that brings one.
- **auth:** four rules, on mistakes that nothing warns of. The user is taken from the session, and never from the body or the address of a request; a person's own records are kept by `personalRows` and read by `personalPlace`. A 401 makes the front end ask who has signed in, and doesn't sign out, since a wrong current password answers it too; every client of the server passes it on, the ones past the common client by `sessionFetch`. An access opened by the account, such as a key of an API, is closed in `onPasswordChanged`, or it outlives a change of the password. What a project knows of a person goes into a table of its own, and not into the tables of the package, which its next version changes. What the digest leaves to the documents: the addresses open without sign-in, in `open` of `createApi`. One forgotten there answers 401 at once, and the order of the guard is held by the first rule of the server.
- **forms:** three rules, on mistakes that compile and lose what a person entered, or let through what the server refuses. The window of a record's form is `EntityFormShell`: one put together from `FormShell` of the kit has no question before the loss, no refusal and no second try. A rule of a field is in the model, and not in a prop of `<Field>` or in `controlProps`: these have no types and go over the model, while the form and the server check by the model. Contract has a rule beside it, on a schema written next to a model, and this one isn't there, as the mistake is made by the names of the forms. A refusal is thrown out of `submit` of a port, and not returned; and the hook of an entity isn't called there, since its `null` for a refusal means "saved". What the digest leaves to the documents: a form of a change stands beside a preview and not inside it. The kit keeps the forms of child records inside a preview on purpose, so it is no rule.
- **dataset:** two rules. Everything a projection is joined with is read in `loadData`, and not by an effect of the component, which neither a filter nor a saving repeats; and the way to read again is `reload()`. It is here and not in collection, as `loadData` is an option of `useLoader` too. It also says what the rule of api-client, to call `getList` where the list is shown, comes to where there is a `loadData`. And a projection and the description of its fields are made outside of a component, or everything is built at every render. What the digest leaves to the documents: `DataKeyProvider` above the screens, a step of the installation.
- **collection:** one rule. An element around `CollectionShell` passes the height on, or the rows below the window can't be reached, which nobody sees with a few records.

Not chosen: an installation that copies the rules into the project's own rules.

## Consequences

- A project that installs i18n, ui, values, contract, api-client, server, auth, forms, dataset or collection imports their digests, and `verstat check` requires the imports; the agent reads them at the start of every session, within `startup.maxCharacters`.
- This repository installs its packages from the workspace, so its root `AGENTS.md` imports the ten digests too.
- Until the check of translations comes, the digest of i18n is a rule without a check.
- The rule of the kit has no check: none was decided.

## History

- 2026-12-22: the maintainer added the rules of keys to the digest of i18n, as the agent recommended: they say how the agent of a project writes keys in its product, and hold in any project. Until then the digest of i18n had the three rules of text alone.
- 2026-12-25: the maintainer accepted the rules of contract, which moved here that day ([0065](0065-moving-the-contract.md)): three at first, and then the one of secrets, as the agent recommended. The one of `restricted` was put off.
- 2026-12-25: the maintainer accepted the four rules of api-client, which moved here that day ([0066](0066-data-of-a-front-end.md)), out of six that the agent named: the two others stay in its documents.
- 2026-12-25: the maintainer accepted the five rules of server, which moved here that day ([0067](0067-base-of-a-server.md)). The one of `restricted`, put off with the rules of contract, is among them.
- 2026-12-27: the maintainer accepted the four rules of auth, which moved here that day ([0079](0079-sign-in.md)). The one about the addresses open without sign-in, expected there since the rules of server, stays in the documents.
- 2026-12-28: the maintainer accepted the six rules of forms, dataset and collection, which moved here that day ([0081](0081-forms-from-a-model.md), [0082](0082-parts-for-showing-records.md), [0083](0083-collection-of-records.md)), and asked above all that each goes into the right package. Since then a rule has one place.
