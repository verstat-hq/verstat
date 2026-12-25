---
type: guide
description: How an entity is described by defineModel — what goes into fields and what never does, the fields a form doesn't own, the permission to read a field, the key of a record in another system, read-only entities, the four kinds of synchronization and how to choose one, nesting and what can't be nested, the parameters of a list and the method it is read by, what a model derives, and the tests a project keeps for its models. Read before you declare or change an entity.
related: [node_modules/@verstat/contract/docs/contract.md, node_modules/@verstat/contract/docs/errors.md]
---

# Describing an entity by a model

A model is one description of an entity for the server and the front end. The author writes the business fields as schemas of zod and says a few things beside them as plain data; `defineModel` derives the schemas of a creation, of a change, of the whole record and of a request. Types come from the schemas by `z.infer`.

**Describe an entity once, by its model.** Don't write a schema or a type of its creation, its change or its answer next to the model, nor a list of its fields: take them from it. A second description drifts from the first in silence, and then the server refuses what the form lets through, or the other way round.

## Where a model lives

In the domain package of the product, which both sides import. Keep the names of all the collections in one closed list there, and take a name from it, in a model and everywhere else: then a name is written once, and two collections with one name are seen at once.

```ts
export enum Collection {
	Customers = "customers",
	Orders = "orders",
	OrderLines = "order-lines",
	OrderNotes = "order-notes",
	Services = "services",
}
```

The package takes any string as a name, since every product has its own list, and keeps the literal: the type of `orderModel.name` is `Collection.Orders`. The name is the last segment of the address of the collection, `…/orders`. What stands before it is given by the server, and a model says nothing of it: a tenant is not a field of an entity.

## What a model derives

| Derived | What it is | What it is for |
|---|---|---|
| `createSchema` | exactly `z.object(fields)` | the body of a creation |
| `patchSchema` | the same fields, all optional, without their defaults | the body of a change: a field that wasn't sent is left alone |
| `schema` | `fields`, `managed`, and `id`, `createdAt`, `updatedAt`, with `deletedAt` when `softDelete` is on | the whole record |
| `querySchema` | the declared `query` | the parameters of a list, for `Mutable` alone |

A default is a rule of a creation. `patchSchema` takes `.default()` off, or a change of one field would return the others to their defaults. It takes off only the outermost one: write `.default()` as the last call of the field, `z.boolean().default(true)`, and not `z.boolean().default(true).nullish()`.

## What goes into `fields`

The fields a creation takes, and nothing else. They are the public contract of the API, not the columns of the table:

- **Never put a secret or an internal column into a model,** neither into `fields` nor into `managed`: the hash of a password, a token, the identifier of a customer in a payment service. It would get into the types of the front end, and into the body of a creation or into an answer, and nothing would fail. Keep it in the table alone: the table may have more columns than the model has fields.
- **Write only checks that need nothing from outside:** a form, a length, a bound, a pattern, a rule over two fields. Whether a number is taken or a slot is free is checked by the server, not by a schema: a model runs in a browser too.
- **Don't write the system fields** — `id`, `createdAt`, `updatedAt`, `deletedAt`: they are added.
- **A message of a check is a code, not a phrase:** `node_modules/@verstat/contract/docs/errors.md`.

## `managed`: the fields a form doesn't own

**Don't put into `fields` what the server changes, and not a person in a form: declare it in `managed`.** Such are a status set by an action of its own, such as paying an invoice, a link made by a separate step, who made the record, a counter. A managed field comes in an answer, and neither a creation nor a change takes it. In `fields` it could be replaced by an ordinary change of the record, past the action and its checks.

```ts
export const serviceModel = defineModel({
	name: Collection.Services,
	fields: {
		title: z.string().trim().min(1).max(100),
		price: zPrice,
		isActive: z.boolean().default(true),
	},
	managed: { createdBy: z.uuid().nullish() },
	sync: { kind: SyncKind.Catalog },
	softDelete: true,
});
```

The question that tells such a field: when it is sent in a change, what should happen? If it is applied, and a form just doesn't ask for it, it belongs to `fields`, and hiding it is a matter of the form. If it is never applied, it belongs to `managed`.

A managed field sent in a change is cut off by the schema in silence, so check a body by the schema of the model, and write what the schema gave, not what came.

## `restricted`: a field that takes a permission to be read

A map from a field to the permission without which its value is masked. It is a declaration, and the server carries it out: **the flag by itself hides nothing,** and until the server masks the value, everybody who reads the record gets it. The permission is a string: the project declares its permissions and checks them.

```ts
restricted: { phone: Permission.CustomerContactsRead },
```

The declaration stands in the model, and not in a route, because two sides read it. What the project does by it:

- the server masks the value in one place on the way out, for every endpoint, those not written yet included;
- a masked value is never written back: the server refuses a change of the field from whoever can't read it, or the mask would replace the value;
- nobody filters or searches by a value they can't read: that is reading it by guessing;
- the interface shows the mask, and doesn't let the field be edited.

It says nothing of the permission to write, which guards the route.

## `naturalKey`: the key of a record in another system

The field by which a record brought from another system is known there, such as an article number. The product's own `id` doesn't outlive a new import, so such records are looked up by this key. Declare it only on a field whose uniqueness the database holds, by a `UNIQUE` constraint: whoever builds an index by the key takes the first record of two, and says nothing. An entity that lives only in the product has none.

## `readonly`: the records are made by a mechanism

`readonly: true` says that an import or a computation makes the records, and nobody edits them. The flag declares it and stops nothing by itself: `createSchema` and `patchSchema` are derived all the same. The code that mounts routes, writes or opens a form checks `model.readonly`, and refuses.

## `softDelete`

`softDelete: true` adds `deletedAt` to the record. By the same flag the server decides how it deletes: it marks the record, and leaves marked ones out of the lists.

## `sync`: the kind of synchronization

It says whose cache a change makes stale, and it is always written. It describes the collection, and does nothing by itself: the package has no way to tell a front end that a collection has changed.

| Kind | Choose it when | A list takes |
|---|---|---|
| `SyncKind.Catalog` | the collection is small, is read as a whole, and serves as a reference: services, employees, customers | no parameters |
| `SyncKind.Mutable` | the collection grows without an end, and is read in slices: orders by a period | `query`, required and bounded |
| `SyncKind.Child` | the records live inside a parent, and lie in its answer: the lines of an order | no parameters |
| `SyncKind.None` | none of these: read from the network every time | no parameters |

A report, such as the turnover of a month, is not an entity, and has no model: it has no row with an `id`, and nobody creates or deletes it. Write its endpoint by hand.

### A `Mutable` entity declares its request

`query` and `filters` are required for it, and don't compile with any other kind.

```ts
const DAY_MS = 24 * 60 * 60 * 1000;

const withinDays = (from: string, to: string, days: number): boolean =>
	Date.parse(to) - Date.parse(from) <= days * DAY_MS;

export const orderModel = defineModel({
	name: Collection.Orders,
	fields: {
		receivedAt: zIsoDateTime,
		note: z.string().trim().max(1000).nullish(),
	},
	managed: { status: z.enum(enumValues(OrderStatus)) },
	sync: { kind: SyncKind.Mutable },
	query: z
		.object({
			dateFrom: zIsoDateTime,
			dateTo: zIsoDateTime,
			status: z.array(z.enum(enumValues(OrderStatus))).optional(),
		})
		.refine((query) => withinDays(query.dateFrom, query.dateTo, 92), {
			message: ValidationErrorCode.MaxPeriodExceeded,
			params: { maxDays: 92 },
		}),
	filters: { dateRange: "receivedAt", exact: { status: "status" }, search: ["note"] },
});
```

- **Bound it.** The volume of an answer is held by required parameters with limits of their own, such as a period no longer than three months. Don't make every parameter optional: a list without bounds is the whole table.
- `filters` says how the parameters become conditions of the query to the database: `dateRange`, one column between two bounds, or `overlap`, two columns of a period that crosses them, one of the two; `exact`, a parameter equal to a column, and an array in it means any of its values; `search`, the columns searched by a text. The names of the columns are checked by the types; the names of the bounds aren't: write `dateFrom` and `dateTo`.
- With `search`, `querySchema` takes an optional `search` by itself. Don't declare it in `query`.

### Which method reads the list

`listMethodOf(model)` gives it: `GET` for `Catalog` and `Child`, and `QUERY` (RFC 10008) with the parameters as a body of JSON for `Mutable` and `None`, always, with an empty object when there are no parameters. Ask the function on both sides, and don't write the method by hand: a `GET` sent to a route of `QUERY` is a 404 that no compiler catches.

- A client sends `Content-Type: application/json` with every `QUERY`: without it a server may take the body for an empty one, and lose the parameters without an error.
- CORS has to allow the method: name `QUERY` in the list of the allowed methods.
- An endpoint outside the models that reads by parameters is best a `QUERY` too, so that there is one form of a reading by parameters.

## `parent`: nesting

`parent` puts an entity under another collection: `…/orders/:parentId/order-lines`. It is apart from the kind: any kind may have a parent, and only `Child` has to.

```ts
export const orderLineModel = defineModel({
	name: Collection.OrderLines,
	parent: Collection.Orders,
	fields: { title: z.string().trim().min(1), amount: zPrice },
	sync: { kind: SyncKind.Child },
});
```

A child entity lives only inside its parent: it is read and changed by the parent's address, and has no list of its own across the parents. The parent may be of any kind. Whether the children go into the answer of the parent is decided for each entity when it is designed:

- **they do: `Child`.** Then they are in **every** answer of the parent — in the list, in one record, and in the answers to its creation and its change. Nothing in an answer says that the children were left out of it: whoever goes on with the parent that a creation or a change returned would take it for one that has none. When the parent is a catalog, a change of a child makes the parent's cache stale;
- **they don't: `None` with a `parent`.** They are read only by their own address, and their change touches nothing else.

What can't be nested, and the types don't catch:

- **a `Catalog` under a parent that isn't a catalog:** to read it whole, one would have to go over every parent, and such a parent has no whole list;
- **a second level:** an address has one parent, so a parent has no parent of its own.

## A description that contradicts itself

`defineModel` throws when a field is both in `fields` and in `managed`, and when `restricted` or `naturalKey` names a field that doesn't exist. The types catch most of it earlier.

## The tests a project keeps

- **The model and the table.** The table is written by hand, with its own types, indexes and keys. Keep a test that goes over the models and checks that every field of `schema` is a column of the table. Without it a field added to a model alone is lost without an error.
- **The rules of nesting.** Go over all the models of the domain package: the parent of each nested one exists and has no parent of its own, and no `Catalog` has a parent that isn't a catalog.
- **The method of the list.** Compare what a client sends with what the server mounts, the path and the method, for every model.

## Code that works with any model

Take `AnyModel` as the parameter, and ask the model rather than its name: `model.sync.kind`, `model.parent`, `model.readonly`, `model.managed`, `model.restricted`. These keys are there in every model, so nothing has to be checked for. A neutral description of the fields is given by `z.toJSONSchema(model.createSchema, { io: "input" })`, with `domain` on the values of `@verstat/values`, such as money and a phone.
