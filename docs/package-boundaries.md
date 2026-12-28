---
type: guide
description: The boundaries of the framework's packages — the four questions that decide where a part of code goes, the levels by which a package depends only on the packages below it, and a card of each package in the repository, with what it is for, what goes into it, what never goes into it, what it depends on and which question leads to it. Read before adding a package, a component or a dependency between packages, or moving code between them.
related: [docs/decisions/0043-package-boundaries.md, docs/decisions/0031-code-in-layers.md, docs/decisions/0066-data-of-a-front-end.md, docs/decisions/0067-base-of-a-server.md, docs/decisions/0079-sign-in.md, docs/decisions/0081-forms-from-a-model.md, docs/decisions/0082-parts-for-showing-records.md, docs/decisions/0083-collection-of-records.md, docs/packaging.md]
---

# The boundaries of the packages

Every package of the framework has a boundary: what goes into it, and what never does. Why the boundaries are drawn so: `docs/decisions/0043-package-boundaries.md`. Projects don't get this document; each package tells a project its own boundary, in a short section of the description of its module.

## Where a part of code goes

Ask the four questions in order; the first "yes" decides.

1. **Does it carry the meaning of a product** — its statuses, its services, its countries? Then into the project: its domain package or an application.
2. **Does it go to a server, or hold the session or the tenant?** Then into the layer of data, `@verstat/api-client`, sign-in, `@verstat/auth`, or tenancy: each is a package of its own, and only tenancy knows of tenants.
3. **Does it work from the description of a model** — its fields, types and constraints? Then into the UI by model: what edits one record, or shows its fields, into `@verstat/forms`; what joins, narrows, sorts and groups records for whoever shows them, into `@verstat/dataset`; the table and the list of records, into `@verstat/collection`.
4. **Otherwise it takes values and gives events through its props:** then into the kit, `@verstat/ui`. It may be complex, such as a picker of dates or a table; it may not know of data.

Beside them stand `@verstat/values`, the values without the meaning of a product, such as a duration or an amount of money; `@verstat/contract`, what a server and a front end have to agree on, such as the language of models and the form of an error; and `@verstat/i18n`, the languages. The questions are asked of a front end; what runs on a server, and is the same for any entity and any owner, goes into `@verstat/server`, and what a server has to know of the person who has come, into `@verstat/auth`, which holds both sides. The method, `@verstat/method`, holds no code of an application: its question is whether something is a rule of the agent's work or a check of the documentation and the gate.

Another way to show records, a board, a map or a chart of time, is a package or a component of its own out of the parts of `@verstat/dataset`, beside `@verstat/collection`, and not a view of it ([0082](decisions/0082-parts-for-showing-records.md)).

Tenancy is a place, and not a package of the framework yet: its code is still in the repository the framework came from. It gets its card here when it moves. The decision on the layers of code names it `tenancy` ([0031](decisions/0031-code-in-layers.md)).

Tenants are a part that a project can leave out. So no package but `tenancy` demands a tenant or names one as something every project has, and a project without tenants needs no workaround to use the others.

## The levels

A package depends only on the packages below it, and the packages of one level know nothing of each other. The method stands apart from the levels: it depends on no package of the framework, and no package depends on it.

| Package | Level |
|---|---|
| `@verstat/values` | 1 |
| `@verstat/i18n` | 1 |
| `@verstat/contract` | 2 |
| `@verstat/ui` | 2 |
| `@verstat/api-client` | 3 |
| `@verstat/server` | 3 |
| `@verstat/auth` | 4 |
| `@verstat/forms` | 4 |
| `@verstat/dataset` | 4 |
| `@verstat/collection` | 5 |
| `@verstat/method` | apart |

A level says what a package may take, and not what it takes. Where a package has to take less than its level allows, its card says so, and a test of the package holds it: `@verstat/api-client` and `@verstat/server` stand above the kit, and may not know of it.

The test of the boundaries, `tools/package-boundaries`, reads this table, and fails in the gate when a `@verstat` package of `packages/`:

- declares in its `package.json` — in any kind of dependency — a `@verstat` package that is not below it, or one the table doesn't place;
- imports one in its code or its CSS, its tests included, whether its `package.json` declares it or not;
- reaches a file outside its own directory by a relative path, such as `../../values/src` in an import or in a `@source` of CSS;
- has no row in the table, or the table has a row for a package that doesn't exist.

The test reads the table by its form: a row per package, its name in a code span, and its level, a number or `apart`. Lines of comments are not read, since a comment names a path where it explains why the code doesn't take it. The test reads every package, so its task runs without the cache of Turborepo.

## The cards

### `@verstat/values`

- **For:** the values of any application, written the same everywhere: a type, its schema, and the functions that count, check and format it.
- **Holds:** dates, moments and times of day in a time zone, ISO weeks and months, semantic periods, durations, money, phone numbers, colors and weights; the codes of countries, currencies and time zones; the codes of the errors of checking values; the check against the time zone of the device.
- **Never:** the meaning of a product, such as its statuses or its own list of countries; a tenant, a session or a request to a server; React, or anything else of an interface.
- **Depends on:** no package of the framework; zod comes from the project.
- **The question:** a value without the meaning of a product.

### `@verstat/i18n`

- **For:** the languages of a React application.
- **Holds:** `setupI18n`, with the product's set of languages, its default and its fallback, the dictionaries of every namespace and the refusal of a missing one; reading the set; the types of the codes of languages; the hooks of react-i18next.
- **Never:** the words of a product or of another package, which each brings as the dictionaries of its namespace; values; components.
- **Depends on:** no package of the framework; i18next, react-i18next and React come from the project.
- **The question:** languages and their dictionaries.

### `@verstat/contract`

- **For:** what a server and a front end have to agree on, so that an entity is described once for both.
- **Holds:** `defineModel` and what it derives, the kinds of synchronization and the method a list is read by, the form of an answer and of an error, the common codes of errors, the issues of zod turned into codes; and, in the entry `./testing`, made-up models for tests.
- **Never:** an entity of a product, or the list of its collections; a request, a route or a table: it says what is agreed, and the two sides carry it out; a tenant, a session or a check of a permission — a permission here is a string that somebody else checks; React, or how a field looks in a form.
- **Depends on:** `@verstat/values`; zod comes from the project.
- **The question:** both sides have to read it the same way.

### `@verstat/ui`

- **For:** the shell of an application and every basic component, the complex ones included, such as the pickers of dates, the table and the chart.
- **Holds:** the components and the shell, what stands around it, such as the start of an application and a page outside its navigation, the look of whoever has signed in, given by a name and items ([0080](decisions/0080-screens-of-sign-in.md)), the themes and the semantic tokens, the kit's dictionary, the formatters of dates, money and phones on screen, and the detectors of the environment.
- **Never:** models, entities, a backend, a session, a tenant or permissions: it gets its data through props and gives events out. Nor a value of a product: the product declares its brand, time zone, currency and countries ([0042](decisions/0042-the-kit-in-a-product.md)), and brings its palette in its own CSS ([0051](decisions/0051-palette-of-a-product.md)).
- **Depends on:** `@verstat/values` and `@verstat/i18n`.
- **The question:** the fourth — it takes values and gives events through its props.

### `@verstat/api-client`

- **For:** reading and saving the records of a front end through an API, the project's own or a foreign one.
- **Holds:** the interface of a client and the client of a server that answers by the contract; the requests to a collection by its model, the repository, the hook of a collection with its flags, its cancelling and its errors, and the one channel of errors; the socket by which a project says whose the data are, and the key that changes with the owner.
- **Never:** a session, a request of sign-in, a tenant or a permission, nor a place of data that names one of them: such a place comes with its own package. Nor a component, a style or a word for a person; nor an entity of a product or a client of a certain foreign API.
- **Depends on:** `@verstat/contract` alone, by a test of its own, though its level allows more; React and zod come from the project. One of its tests takes a value of `@verstat/values`.
- **The question:** the second — it goes to a server.

### `@verstat/server`

- **For:** the base of a server, which stores records in a database and gives them through an API.
- **Holds:** the frame of an API with its guards in order, the repository and the service of an entity, the socket by which a project says whose the records are, the check of a request, one form of errors, a limit of requests, the question for a permission and the masks of fields; and, in entries of their own, the columns that tables share, the runner of migrations and the stand for tests.
- **Never:** sign-in, a tenant, a role or an assistant, nor who has which permission: each is plugged in from the outside, or left out. Nor a table or an entity of its own, an address of a database, or anything of an interface.
- **Depends on:** `@verstat/contract` and `@verstat/values`, by a test of its own, though its level allows more; Hono, Drizzle and zod come from the project, and so does `pg` for the stand.
- **The question:** it runs on a server, and is the same for any entity and any owner.

### `@verstat/auth`

- **For:** sign-in, on a server and in a front end: who has come.
- **Holds:** the routes of registering, signing in and the account, the guard, the sessions and their cookie, the tables of users with the pattern of their migration; the session on a front end, the port to a server of sign-in, what happens when a session ends; the person who has signed in as an owner, `personalRows` and `personalPlace`; and the finished screens, with their words.
- **Never:** a tenant, a role, a permission or an assistant, nor anything a person may do; another entity of a project, its fields of a user among them; a basic component, which goes into the kit.
- **Depends on:** `@verstat/contract` and `@verstat/values`; and, each side by its own entries, `@verstat/server`, `@verstat/api-client`, `@verstat/i18n` and `@verstat/ui`, which a project installs only for the side it takes. Hono, Drizzle, React and zod come from the project. A test of its own holds what each entry reaches.
- **The question:** the second, where the session is held, and the same question asked of a server.

### `@verstat/forms`

- **For:** creating and changing one record in a form, and showing its fields, by its model.
- **Holds:** the engine of a form, its window and its tabs; the resolving of a field from the schema and its attribute, and the maps from a field to a control and to a way of showing it; the port to any server; the texts of the errors of fields; the socket for the selects of linked records, and creating one on the way.
- **Never:** an entity of a product, or a select of one; a list, a table or a filter of records; the saving of several records together; a control of its own, which goes into the kit; a tenant, a session or a permission.
- **Depends on:** `@verstat/contract` and `@verstat/values`; and `@verstat/api-client`, `@verstat/i18n` and `@verstat/ui`, which come from the project, as React and zod do.
- **The question:** the third — it works from the description of a model.

### `@verstat/dataset`

- **For:** getting records ready to be shown, by whatever shows them: a table, a list, a board, a map.
- **Holds:** the projection, which joins records with those of other collections; the description of what a field can do; the filters of what is read, with the reading and their panel; the filters over what was read, the sorting, the groups and the totals, with their panels; the address of a screen; the socket for previews and selects; what stands in the place of records that aren't there; and, in entries of their own, the adapter of React Router and an invented library for tests.
- **Never:** who shows the records, a table, a list or a board; a form or its attributes; an entity of a product, its preview or its select; a server that pages or sorts by itself; a tenant, a session or a permission; a control of its own, which goes into the kit.
- **Depends on:** `@verstat/contract` and `@verstat/values`; and `@verstat/api-client`, `@verstat/i18n` and `@verstat/ui`, which come from the project, as React and zod do, and React Router where the project takes the adapter.
- **The question:** the third — it works from the description of a model, and is needed by more than one way to show records.

### `@verstat/collection`

- **For:** the records of an entity as a table on a wide screen and a list of cards on a phone.
- **Holds:** the manager, which puts the parts of `@verstat/dataset` together, and the shell, with its two frames; the columns of the table and the card out of the description of the fields; the words for a collection with no records and for a failed reading.
- **Never:** another way to show records; what a board or a map would need too, which goes into `@verstat/dataset`; editing; an entity of a product; the forms, a tenant, a session or a permission.
- **Depends on:** `@verstat/dataset`, `@verstat/api-client`, `@verstat/i18n` and `@verstat/ui`, which come from the project, as React and zod do; and `@verstat/contract` and `@verstat/values`.
- **The question:** the third — it works from the description of a model, and shows records in a table and a list.

### `@verstat/method`

- **For:** the rules by which the agent of a project works and keeps its documentation, the gate before a push, and the command `verstat`.
- **Holds:** the rules and their digest, the templates, the procedures to install and to update, and the command with its checks.
- **Never:** code of an application, or code that an application imports.
- **Depends on:** no package of the framework.
- **The question:** a rule of the agent's work, or a check of the documentation and the gate.
