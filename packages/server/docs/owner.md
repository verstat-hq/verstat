---
type: guide
description: Whose the records of a table are, by RowsOf — an object of the project that says which records an owner sees and what is written into a new one — with the person who signed in, an owner of several sets of records at once, and records shared by everybody, sharedRows; how the owner comes to a service from a request, and what the base classes hold by it. Read before you declare the first repository of a server, or when a server gets a new kind of owner.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/repository-and-service.md, node_modules/@verstat/server/docs/access.md]
---

# Whose the records are

The records of a table belong to somebody: the person who signed in, a company, a warehouse. The package doesn't know which of them, and has no list of the kinds. A project answers two questions, by an object of the type `RowsOf`: which records an owner sees, and what to write into a new one.

```ts
// src/personal-rows.ts
import type { RowsOf } from "@verstat/server";
import { type Column, eq } from "drizzle-orm";

/** The records of the person who signed in. */
export interface PersonalOwner {
	userId: string;
}

export const personalRows = (userId: Column): RowsOf<PersonalOwner> => ({
	visible: (owner) => eq(userId, owner.userId),
	stamp: (owner) => ({ userId: owner.userId }),
});
```

- **`visible`** gives the condition that goes into every query of the repository: a reading, a change and a deletion. A record of somebody else isn't found by any of them, though its id is known.
- **`stamp`** gives the columns of the owner for a new record, by their names in the table of Drizzle. They win over the data of a request, so nobody creates a record in another's name.

Every repository names its owner, the third argument:

```ts
new BaseRepository(db, notes, personalRows(notes.userId), notes.id);
```

With the sign-in of `@verstat/auth` this owner is ready: `personalRows` of `@verstat/auth/server`.

The owner can't be left out: a repository without it doesn't compile. The type of the owner goes through the repository and the service to every call, and an owner of another kind doesn't compile either. Give the owner a type with named fields, as above: two owners that are both a plain `string` look the same to the compiler.

## From a request to a service

The owner comes from the context, where the guard that the project gave to `createApi` has put it, and never from the body or the address alone:

```ts
new Hono<PersonEnv>().get("/", async (c) =>
	c.json(await new NotesService(db).list({ userId: c.get("userId") }), 200),
);
```

Where the owner is in the address, as in `/api/companies/:companyId/orders`, a middleware of the project checks first that whoever has come belongs to that company. `RowsOf` keeps a request within the records of the owner it is given; whether it may be given, only the project knows.

## An owner with several sets of records

`visible` gives a condition, and not a column with a value, since one owner may see more than one set. Here a keeper sees several warehouses, and a new parcel goes into the one that is open on the screen:

```ts
interface Keeper {
	warehouseIds: string[];
	currentId: string;
}

const keeperRows: RowsOf<Keeper> = {
	visible: ({ warehouseIds }) => inArray(parcels.warehouseId, warehouseIds),
	stamp: ({ currentId }) => ({ warehouseId: currentId }),
};
```

A company or a workspace is declared in the same way: it is one more owner that a project has thought of, and no part of the package asks for it.

## Records without an owner

`sharedRows` is for a table that belongs to nobody: everybody whom the route lets in sees and changes all of it.

```ts
new BaseRepository(db, services, sharedRows, services.id);
```

It is said in so many words, so an owner forgotten stays an error of the build, and not a table open to all. In the calls `undefined` stands in place of the owner: `service.getById(undefined, id)`. The parameter of the type of the owner in `BaseService` is `void`.

One server may have several owners at once, one in each repository: the notes of a person beside a shared catalog.

## What the base doesn't check

A reference to another record. A foreign key says that the record is there, and not that it belongs to the same owner: a person who knows the id of somebody else's customer can write it into their own order. Look the reference up by its own repository, with the same owner, before the writing: `node_modules/@verstat/server/docs/repository-and-service.md`.
