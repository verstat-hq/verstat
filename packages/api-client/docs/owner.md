---
type: guide
description: Whose the data of a collection are, by PlaceOf — an object of the project with a hook that gives the owner at this moment and a function that gives the start of the address — with a company as an example, the data of the person who signed in, and an API where nobody owns anything; what happens while the owner isn't known, what a change of the owner does to the hooks, and how to read the data of another owner. Read before you declare the first collection of an application, or when an application gets a new kind of owner.
related: [node_modules/@verstat/api-client/docs/api-client.md, node_modules/@verstat/api-client/docs/reading-and-saving.md, node_modules/@verstat/api-client/docs/server.md]
---

# Whose the data are

The records of a collection belong to somebody: a company, a workspace, the person who signed in. The package doesn't know which of them, and has no list of the kinds. A project answers two questions, by an object of the type `PlaceOf`: who the owner is at this moment, and what the address of their data starts with.

```ts
// company.ts
import type { PlaceOf } from "@verstat/api-client";
import { createContext, useContext } from "react";

export interface CompanyOwner {
	companyId: string;
}

export const CompanyContext = createContext<string | null>(null);

export const companyPlace: PlaceOf<CompanyOwner> = {
	useOwner: () => {
		const companyId = useContext(CompanyContext);
		return companyId ? { companyId } : null;
	},
	base: ({ companyId }) => `/api/companies/${companyId}`,
};
```

Every collection names its place, the second argument of `ApiModule`:

```ts
new ApiModule(orderModel, companyPlace); // /api/companies/7/orders
```

- `useOwner` is a hook, so it may read a context. It gives an object with the identifiers of the owner, or `null` while the owner isn't known.
- `base` gives all that stands before the collection, or before its parent. The rest comes from the model.
- The type of the owner goes through all the layers, to the calls of an `ApiModule` and of a repository. A collection without a place, or a call with the identifiers of another owner, doesn't compile.
- Keep only plain identifiers in the owner: the hooks compare one owner with another as JSON.

## Other owners

**The person who signed in.** The server knows them by the session, so the address may hold nothing of them. The owner is still an identifier, so that another person doesn't get what the former one has read:

```ts
export const personalPlace: PlaceOf<{ userId: string }> = {
	useOwner: () => {
		const user = useUser();
		return user ? { userId: user.id } : null;
	},
	base: () => "/api/me",
};
```

With the sign-in of `@verstat/auth` this place is ready: `personalPlace` of `@verstat/auth/client`.

**Nobody.** An API with one set of data for everybody has an owner with no identifiers. It is known at once:

```ts
export const sharedPlace: PlaceOf<object> = {
	useOwner: () => ({}),
	base: () => "/api",
};
```

An application may have several places at once, one collection in each: the records of a company beside the settings of a person.

## While the owner isn't known

A hook of an entity with `null` for an owner sends nothing. A reading returns `null` with no error: an application that is still starting. A writing returns `null` too, and is an error, `INTERNAL_ERROR`, "the owner is not known here": a form that saves was shown too early.

## When the owner changes

A person goes from one company to another without leaving the screen. The hooks see it by themselves:

- what was read is cleared in the same render, with the flags and the errors, so the records of one company are never drawn under another;
- a reading on its way is cancelled;
- the methods get new references, and the effect of the screen that has `getList` among its dependencies reads again.

So a screen does nothing for it. A method of your own needs `useResetOnKeyChange`: `node_modules/@verstat/api-client/docs/methods.md`. A component that loads without a hook of an entity takes `useDataKey`: `node_modules/@verstat/api-client/docs/reading-and-saving.md`.

## The data of another owner

The option `owner` reads the data of somebody else than the one at this moment, such as in a list where every row is a company:

```ts
const orders = useEntity(ordersRepository, { owner: { companyId: row.id } });
```

Whether it is allowed is decided by the server: an address is no permission.
