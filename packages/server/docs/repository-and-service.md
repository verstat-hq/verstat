---
type: guide
description: The repository and the service of an entity — BaseRepository with its owner, soft deletion, filters of a list and a nested entity, BaseService with list, getById, create, patch and delete, the hooks around a writing, what each operation answers and what it guarantees, how a reference to another record is checked, how several records are written at once by runAtomic, and read-only models. Read before you write a service, add a filter to a list, or write several tables in one operation.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/owner.md, node_modules/@verstat/server/docs/access.md, node_modules/@verstat/server/docs/errors.md, node_modules/@verstat/contract/docs/models.md]
---

# The repository and the service of an entity

The repository has the SQL, and the service has the operations of an entity: what the API answers, the errors, the mask and the hooks. A route calls a service, and a service calls repositories.

## The repository

```ts
new BaseRepository<typeof repairs, RepairQuery, PersonalOwner>(
	db,
	repairs,
	personalRows(repairs.userId),
	repairs.id,
	repairs.deletedAt,
	{
		dateRange: repairs.receivedAt,
		exact: { status: repairs.status },
		search: [repairs.title, repairs.note],
	},
);
```

| Argument | What it says |
|---|---|
| `db` | the database of the application |
| `table` | the table of Drizzle |
| `rows` | whose the records are: `node_modules/@verstat/server/docs/owner.md` |
| `idColumn` | the column of the identifier |
| `deletedAtColumn` | the mark of a soft deletion, for a model with `softDelete`; without it a deletion is a `DELETE` |
| `filterConfig` | the columns of the parameters of a list |
| `parentColumn` | the reference to the parent, for a nested entity |

With `deletedAtColumn` a deletion sets `deletedAt` and `updatedAt`, and a record marked so is seen by no method: it isn't in a list, isn't found by its id, and can't be changed or deleted again. The columns have to be named so in the table of Drizzle.

### A query of your own

It is a method of a subclass. **Put the owner into it by yourself,** `this.rows.visible(owner)`: the conditions of the base aren't added to a query that the base doesn't build, and one that forgot the owner gives away the records of everybody, with nothing to tell of it.

```ts
class RepairsRepository extends BaseRepository<typeof repairs, RepairQuery, PersonalOwner> {
	async openCount(owner: PersonalOwner): Promise<number> {
		return this.db.$count(
			repairs,
			and(this.rows.visible(owner), isNull(repairs.deletedAt), eq(repairs.status, "open")),
		);
	}
}
```

- A table with a soft deletion needs its condition too, as here.
- A creation of your own writes the owner in, `{ ...data, ...this.rows.stamp(owner) }`, and takes `d` as its first argument, like those of the base: "Several records at once", below.
- The owner is in it for a shared table as well: `sharedRows` lets everything through, and the query stays right on the day the table gets an owner.

## The filters of a list

The parameters come from the `querySchema` of the model, already checked, and `FilterConfig` names the column of each. The model has the same in `filters`, by the names of the fields; the server gives the columns.

| Key | Condition |
|---|---|
| `dateRange` | a column from `dateFrom` to `dateTo`, both included |
| `overlap` | two columns of a period that crosses the one from `dateFrom` to `dateTo`, both included |
| `exact` | a parameter equal to a column; an array means any of its values, and an empty one, like a missing parameter, no condition |
| `search` | the text of `search` anywhere in one of the columns, whatever the case; `%` and `_` are plain characters |

- Each bound of `dateRange` and `overlap` works by itself: with `dateFrom` alone the period has no end, with `dateTo` alone no beginning, and without both the list comes whole. A collection that grows without an end needs both, required in the `query` of the model.
- The column of a field that the model declares `restricted` can't be named: the service isn't made then, since a list that can be searched by the field tells the hidden value by trial. `node_modules/@verstat/server/docs/access.md`.
- The bounds are moments. For a column of a day, `date`, or for another rule write a method of your own.
- There is no order and no pages: the rows come as PostgreSQL gives them. The front end sorts, or a method of your own does.

## The service

`BaseService<TEntity, TRow, TCreate, TPatch, TQuery, TOwner>` needs one method, `toEntity`: from a row of the table to what the API gives. Leave out there whatever isn't for the API, such as a column with a secret. `node_modules/@verstat/server/docs/server.md` has a service whole.

| Operation | Answers | Refuses |
|---|---|---|
| `list(owner, query?)` | the records that fit | |
| `getById(owner, id, parentId?)` | the record | 404 |
| `create(owner, data)` | the record created | 400 for a reference to nothing, 409 for a value that is taken |
| `patch(owner, id, data, parentId?)` | the record changed; an empty change gives the record as it is | 403 for a restricted field that whoever asks can't read, 404, 400, 409 |
| `delete(owner, id, parentId?)` | `{ success: true }` | 404, and 409 when others refer to the record |

Every answer is `{ data, meta }`, with an empty `meta`. The codes of the refusals: `node_modules/@verstat/server/docs/errors.md`.

- Data that go into the table in another form than they come in the request are turned in `toInsert`, the way back from `toEntity`. The columns of `@verstat/server/columns` take the values of the contract as they are.
- **Make a service for each request.** `withAccess` keeps the permissions of whoever asks in the service: one service for all would give one person the permissions of another. `node_modules/@verstat/server/docs/access.md`.

## The hooks

| Hook | When | What for |
|---|---|---|
| `beforeCreate(owner, data)` | before the writing | a check of the domain, a reference |
| `beforePatch(owner, id, data)` | before the record is looked for | the same |
| `beforeDelete(owner, id)` | before the record is looked for | a condition of a deletion |
| `afterCreate(owner, entity)`, `afterPatch(owner, entity)` | after the writing | a message, a note in a log |

- A hook refuses by throwing `AppError`. One before a writing stops it; one after it can't take it back: the record is written already.
- `beforePatch` and `beforeDelete` run before it is known that the record is there and belongs to the owner. A hook that reads by the id reads through the repository, with the owner.
- The hooks after a writing get the record without the mask: they work inside the server.

**A reference to another record** is checked before the writing, by the repository of that record and with the same owner. The foreign key would find that the record is there, and not that it is somebody else's:

```ts
protected override async beforeCreate(owner: PersonalOwner, data: NewRepair): Promise<void> {
	const customer = await this.customers.findById(owner, data.customerId);
	if (!customer) this.throwRelatedEntityNotFound();
}
```

## A nested entity

With `parentColumn`, `getById`, `patch` and `delete` take the id of the parent from the address, and find the record only within it:

```ts
.delete("/:id", async (c) =>
	c.json(await parts.delete(owner(c), c.req.param("id"), c.req.param("parentId")), 200),
)
```

- **A creation** doesn't take it apart: put the parent into the data, `{ ...c.req.valid("json"), repairId: c.req.param("parentId") }`, and check in `beforeCreate` that the parent belongs to the owner.
- **A list** isn't kept within the parent. Name the column in `exact`, `{ repairId: parts.repairId }`, and give the id as a parameter: `list(owner, { repairId })`.
- The children that come inside the answer of their parent are gathered by the service of the parent, in one query by the ids of the parents; `presentEmbedded` puts their mask on: `node_modules/@verstat/server/docs/access.md`.

## Several records at once

An operation of the base is one statement. When one action saves several records, they have to be written all together or not at all: one after another, a failure in the middle leaves half of them. Make a unit of work by `runAtomic`:

```ts
async createWithParts(owner: PersonalOwner, data: NewRepair, parts: NewPart[]) {
	const id = newEntityId();
	const [created] = await runAtomic(this.db, (d) => [
		this.repository.create(d, owner, { ...data, id }),
		...parts.map((part) => this.parts.create(d, owner, { ...part, repairId: id })),
	]);
	return { data: this.present((created as RepairRow[])[0] as RepairRow), meta: {} };
}
```

- **Build every statement from `d`,** and not from `this.db`. `d` is the transaction. A statement built from `this.db` takes another connection and stays in the database when the rest is taken back; it compiles, and no test on a single connection sees it. That is why the mutations of a repository, `create`, `update` and `delete`, take `d` as their first argument.
- They return a statement that isn't executed yet; `runAtomic` executes them one after another, in the order of the list.
- Don't call `create` or `patch` of a service inside: they write at once, by their own connection.
- A child refers to its parent by an id known beforehand: `newEntityId()`.
- The result is a list with the result of each statement, in the same order.
- The errors of the database come out as they are. Turn them into refusals by `isUniqueViolation` and `isForeignKeyViolation`: `node_modules/@verstat/server/docs/errors.md`.

Where a statement depends on what the one before it has returned, take the transaction of Drizzle itself, `db.transaction(async (tx) => …)`, and give `tx` to the repositories.

## Read-only models

For a model with `readonly: true` — an import, a calculation — `create`, `patch` and `delete` throw. It is a mistake in the code of the server, a 500, and not a refusal: don't mount such routes. The mechanism that fills the table writes by its repository.
