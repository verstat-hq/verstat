---
type: guide
description: The frame of an API by createApi — what it puts before the routes and in what order, auth and open, the place where a project plugs in a sign-in, that of @verstat/auth or its own, a server open to everybody, the trusted origins of a front end, the address of a collection from its model, the check of a request by validate, the way a list is read, the type of the application for the client of Hono, a server behind a proxy, a limit of requests, and an API put together without createApi. Read before you make an application, plug a sign-in into it, or mount a route.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/access.md, node_modules/@verstat/server/docs/errors.md, node_modules/@verstat/contract/docs/models.md]
---

# The frame of an API

`createApi` makes an application of Hono with everything that has to stand before the routes. The routes are added after it, by a chain of `.route()`. Here with a sign-in of the project plugged in:

```ts
export const createApp = (db: ServerDb) =>
	createApi({
		trustedOrigins: ["http://localhost:5173"],
		auth: { guard, routes: signInRoutes(db) },
		open: ["/api/health", "/api/schedule/*"],
	})
		.route("/api/health", healthRoutes)
		.route("/api/schedule", scheduleRoutes(db))
		.route(collectionRoute("/api", serviceModel), servicesRoutes(db));
```

What it puts there, in this order, for every address of `/api/*`:

1. CORS for the trusted origins, with the cookie of a session and the method `QUERY`.
2. The guard against foreign sites: a request that changes something, sent by a browser from another site or from a neighboring subdomain, gets a 403. A cookie with `SameSite=Lax` isn't enough by itself, since all the subdomains of a domain are one site for it.
3. The guard that the project gives in `auth`, but for the routes of its sign-in and the addresses of `open`.

Whatever is thrown becomes an answer in the form of the contract, and an unknown address answers `ROUTE_NOT_FOUND`: `node_modules/@verstat/server/docs/errors.md`.

**The order is the reason for the function: don't put it together by hand.** A middleware of Hono acts only on what is mounted after it, so a guard put after a route leaves the route open, and nothing tells of it: no error of the build, and no failed test. **Only `/api/*` is guarded:** a route mounted outside it, such as `/files`, is open.

## The place for a sign-in

The package has no sign-in: no people, no passwords, no sessions. `auth` is the place where a project plugs one in, and `createApi` only puts it where it belongs. It has to be given, one way or the other: an open server is a decision, and not a setting forgotten.

**By an email and a password,** take `@verstat/auth`, a package of its own: `createAuth` gives both parts below. Install it at the version of the project's other `@verstat` packages, by its `docs/install.md`; when npm doesn't have it at that version, it isn't published there yet. **In any other way** — by another service, by a token of a company, by a sign-in that the project already has — write the parts yourself:


- **`guard`** — a middleware that lets in whoever is signed in, puts into the context who it is, and throws `UNAUTHORIZED` for the rest. What it checks — a cookie of a session, a token, an answer of another server — is its own matter.
- **`routes`** — the routes of that sign-in, mounted at `/api/auth`. The guard doesn't stand on them, or nobody could sign in; a route there that needs a signed-in person checks it itself. Leave `routes` out where another server signs people in.

A guard of your own, over the sessions of the project:

```ts
// src/guard.ts
import { ErrorCode } from "@verstat/contract";
import { AppError } from "@verstat/server";
import { createMiddleware } from "hono/factory";
import { permissionsOf, personOfSession } from "./sessions.js";

export interface PersonEnv {
	Variables: { userId: string; permissions: string[] };
}

export const guard = createMiddleware<PersonEnv>(async (c, next) => {
	const person = await personOfSession(c);
	if (!person) throw new AppError(ErrorCode.Unauthorized, 401);
	c.set("userId", person.id);
	c.set("permissions", await permissionsOf(person));
	await next();
});
```

A route that reads the context names its type: `new Hono<PersonEnv>()`.

**`open`** goes with the guard, and lists the addresses that it doesn't stand on: one address, `"/api/health"`, or all under one, `"/api/schedule/*"`, itself included. An address that isn't there is closed, so a line forgotten gives a 401 and not a leak. To a stranger an unknown address answers 401 as well: the server doesn't tell them what it has.

**`auth: "none"`** says that nothing is plugged in: the server answers everybody who reaches it. `open` doesn't compile then.

## The trusted origins

`trustedOrigins` are the addresses of the front end that are foreign to the server: in development the two have different ports. Give an empty list where a browser gets both from one address. Without the address of a front end in the list, its browser is refused every request but a plain reading.

Tools of the command line, tests and other servers send no headers of a browser, and the guard doesn't touch them.

## The address of a collection

`collectionRoute(base, model)` gives it from the model, the way a front end does: `/api/services`, and for a nested entity `/api/repairs/:parentId/repair-parts`. Don't write it by hand, or the two sides drift apart. `base` is all that stands before the collection, such as `/api/companies/:companyId`.

Hono infers the type of the application from the path, so `base` has to be a literal, and not a `string`.

## The check of a request

`validate(target, schema)` checks a part of a request by a schema of zod: `"json"`, `"query"`, `"param"`, `"form"`, `"header"` or `"cookie"`. The handler gets the checked value by `c.req.valid(target)`: with the defaults filled in, and without the fields that the schema doesn't know. A refusal is a `VALIDATION_ERROR` with a code for each field.

- Take the schemas from the model: `createSchema`, `patchSchema`, `querySchema`. A field that a person mustn't change, such as one of `managed` or the moment of the creation, isn't in them, so it is dropped before the handler.
- Read the body by `c.req.valid("json")` and not by `c.req.json()`: the second gives what came, unchecked. A service doesn't check it again: whatever has the name of a column is written, and `{ "status": "paid" }` in the body becomes the status of the record.
- A body of JSON needs `Content-Type: application/json`. Without it the body counts as empty, and every required field is refused.

## A list

The method of a list comes from the kind of the model, by `listMethodOf` of `@verstat/contract`: a catalog is read by `GET`, and a collection with parameters by `QUERY`, with the parameters in a body of JSON:

```ts
new Hono().on("QUERY", "/", validate("json", repairModel.querySchema), async (c) =>
	c.json(await new RepairsService(db).list(undefined, c.req.valid("json")), 200),
);
```

## The type of the application

`AppType`, `ReturnType<typeof createApp>`, holds every address, its body and its answer, for the client of Hono:

```ts
import type { AppType } from "@acme/server";
import { hc } from "hono/client";

const client = hc<AppType>("http://localhost:3000");
```

It is inferred only from a chain: `app.route(…)` on a line of its own, whose result is dropped, adds the route and not its type. Name the status in `c.json(value, 200)`, so that the client tells the answers apart. A front end that reads records by their models needs no such client: `@verstat/api-client` takes the addresses from the models.

## Behind a proxy

```ts
configureServer({ trustProxy: true });
```

It is called once at the start, before the application is made. It says that a proxy stands before the process and **overwrites** `X-Forwarded-*`, or adds the address of the client at the end of `X-Forwarded-For`. By default the headers aren't believed: anybody can send them. `trustsProxy()` gives the answer to a part of a server that needs it, such as one that sets a cookie with `Secure`.

## A limit of requests

`createRateLimit` is a middleware that lets a key make so many requests in a window, and then answers 429 `RATE_LIMITED` with `Retry-After`:

```ts
new Hono().post("/login", createRateLimit({ limit: 10, windowMs: 60_000 }), signIn);
```

- The key is the address of the client, `clientAddress`, unless `key` gives another. **Without `trustProxy` all requests share one key, `"direct"`:** the package doesn't know the runtime, and the headers aren't believed. A server with no proxy before it takes the address from its runtime, such as `getConnInfo` of `@hono/node-server`, and gives it by `key`.
- `createRateCounter` is the same count without a middleware, for a key known only inside a handler, such as an account found by a token: `take(key)` answers a `RateVerdict`, `{ ok: true }`, or `{ ok: false, retryAfter }` in seconds.
- The count is in the memory of the process: a restart clears it, and several processes count each for itself. It is a ceiling against guessing, and not an account of requests.

## Without `createApi`

Only where `createApi` doesn't fit — an application that is already put together, or one whose API doesn't live at `/api` — take the parts themselves: `createApiCors(origins)`, `createCrossSiteGuard(origins)`, `createErrorHandler()` for `app.onError`, and `notFoundResponse` for `app.notFound`. Keep the order, put every guard before the routes, and hold it by a test: a request without a sign-in to each route gets a 401. `API_METHODS` are the methods that CORS lets through.

`notFoundResponse(c)` is also the answer of a route that hides that there is something at the address, such as a public page by a key: it answers the same as an address that doesn't exist.
