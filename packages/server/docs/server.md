---
type: module
description: What @verstat/server gives and how a project uses it — the base of a server that stores records in PostgreSQL and gives them through an API, with createApi, a repository and a service, the columns, the runner of migrations and the stand for tests — with the boundary of the package, its layers, and an entity written whole, from its table to the running server. Read before you make a server, or add an entity to one.
related: [node_modules/@verstat/server/docs/api.md, node_modules/@verstat/server/docs/owner.md, node_modules/@verstat/server/docs/repository-and-service.md, node_modules/@verstat/server/docs/access.md, node_modules/@verstat/server/docs/columns.md, node_modules/@verstat/server/docs/migrations.md, node_modules/@verstat/server/docs/errors.md, node_modules/@verstat/server/docs/testing.md, node_modules/@verstat/server/docs/install.md, node_modules/@verstat/contract/docs/models.md]
---

# @verstat/server

A server takes this package to store records in a database and to give them through an API. An entity is described once, by its model of `@verstat/contract`; the package has the work that is the same for every entity: the reading and the writing within the records of one owner, the check of a request, one form of errors, and the guards in the right order.

It stands on Hono, Drizzle and PostgreSQL, and hides none of them: a route is a route of Hono, a table is a table of Drizzle, and whatever the base doesn't do is written with them as usual.

## The boundary of the package

- It gives the frame of an API, the access to the records of a table, the operations over an entity, the columns that tables share, the runner of migrations, and a stand for tests.
- It never knows who uses the server. Sign-in is plugged into `createApi`: `node_modules/@verstat/server/docs/api.md`. The owner of the records — a person, a company, whatever a project has — is plugged into the repository: `node_modules/@verstat/server/docs/owner.md`. A project with neither says so in two words, `"none"` and `sharedRows`.
- It counts no permissions. It asks for one by its name, and hides a field without it; who has which, the project decides: `node_modules/@verstat/server/docs/access.md`.
- It has no tables and no entity of its own. The connection to the database, the environment of the process and the port are the application's.
- It has no jobs in the background, no files, no messages, no pages of a list and no sorting on the server.

## The layers

```
the application     createApi, then its routes by .route()
   │
a route             checks the request by validate, asks for a permission, calls a service
   │
a service           BaseService: list, getById, create, patch, delete, and the hooks
   │                turns a row into what the API gives, and masks it
a repository        BaseRepository: the SQL, always within the records of one owner
   │
a table             pgTable with the columns of @verstat/server/columns
```

Each layer knows only the one below it. A service knows nothing of HTTP, so a job or a script calls it the same way as a route.

## Interface

| What | Names |
|---|---|
| The frame of an API | `createApi`, `GuardedApiOptions`, `PublicApiOptions`, `ApiAuth` |
| A route | `collectionRoute`, `CollectionRoutePath`, `validate`, `notFoundResponse` |
| Behind a proxy | `configureServer`, `ServerConfig`, `trustsProxy`, `clientAddress` |
| A limit of requests | `createRateLimit`, `createRateCounter`, `RateLimitOptions`, `RateVerdict` |
| The parts `createApi` is made of | `createApiCors`, `API_METHODS`, `createCrossSiteGuard`, `createErrorHandler` |
| Records | `BaseRepository`, `FilterConfig`, `BaseService`, `RowsOf`, `sharedRows` |
| Several records at once | `runAtomic`, `newEntityId` |
| Permissions and masks | `requirePermission`, `applyFieldMask`, `maskValue` |
| Errors | `AppError`, `throwIfIssues`, `isForeignKeyViolation`, `isUniqueViolation`, `violatedConstraint` |
| The types of the database | `ServerDb`, `DbStatement`, `DbResolver` |
| Another entry, `@verstat/server/columns` | the columns: `node_modules/@verstat/server/docs/columns.md` |
| Another entry, `@verstat/server/migrator` | the migrations: `node_modules/@verstat/server/docs/migrations.md` |
| Another entry, `@verstat/server/testing` | the stand for tests: `node_modules/@verstat/server/docs/testing.md` |

`ServerDb` is any database of Drizzle over PostgreSQL, and the handle of its transaction too. `DbStatement` is a statement of Drizzle that isn't executed yet. `DbResolver` is the type of a function that gives the database by the context of a request, for a part of a server that is plugged in and doesn't make the connection.

## An entity, whole

The model lives in the domain package of the project, and a front end reads it too:

```ts
// packages/domain/src/service.ts
import { defineModel, SyncKind } from "@verstat/contract";
import { zIsoDuration, zPrice } from "@verstat/values";
import { z } from "zod";
import { Collection } from "./collections.js";

export const serviceModel = defineModel({
	name: Collection.Services,
	fields: {
		title: z.string().trim().min(1).max(40),
		price: zPrice,
		duration: zIsoDuration.nullish(),
	},
	sync: { kind: SyncKind.Catalog },
});

export type Service = z.output<typeof serviceModel.schema>;
export type NewService = z.output<typeof serviceModel.createSchema>;
export type ServicePatch = z.output<typeof serviceModel.patchSchema>;
```

The table, and the migration that makes it:

```ts
// apps/server/src/db/schema.ts
import { createdAt, duration, id, money, updatedAt } from "@verstat/server/columns";
import { pgTable, text } from "drizzle-orm/pg-core";

export const services = pgTable("services", {
	id: id(),
	title: text("title").notNull(),
	price: money("price").notNull(),
	duration: duration("duration"),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});
```

```sql
-- apps/server/migrations/0001_services.sql
CREATE TABLE services (
	id TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	price NUMERIC(14, 2) NOT NULL,
	duration INTERVAL,
	created_at TIMESTAMPTZ(3) NOT NULL,
	updated_at TIMESTAMPTZ(3) NOT NULL
);
```

The service. Here everybody whom the server answers sees the same records, and `sharedRows` says so:

```ts
// apps/server/src/modules/services.service.ts
import { type NewService, type Service, type ServicePatch, serviceModel } from "@acme/domain";
import { BaseRepository, BaseService, type ServerDb, sharedRows } from "@verstat/server";
import { toIsoDateTime } from "@verstat/values";
import { services } from "../db/schema.js";

type ServiceRow = typeof services.$inferSelect;

export class ServicesService extends BaseService<
	Service,
	ServiceRow,
	NewService,
	ServicePatch,
	unknown,
	void
> {
	constructor(db: ServerDb) {
		super(new BaseRepository(db, services, sharedRows, services.id), db, serviceModel);
	}

	protected toEntity(row: ServiceRow): Service {
		return {
			...row,
			createdAt: toIsoDateTime(row.createdAt.toISOString()),
			updatedAt: toIsoDateTime(row.updatedAt.toISOString()),
		};
	}
}
```

The routes. A service is made for each request:

```ts
// apps/server/src/modules/services.routes.ts
import { serviceModel } from "@acme/domain";
import { type ServerDb, validate } from "@verstat/server";
import { Hono } from "hono";
import { ServicesService } from "./services.service.js";

export const servicesRoutes = (db: ServerDb) =>
	new Hono()
		.get("/", async (c) => c.json(await new ServicesService(db).list(), 200))
		.get("/:id", async (c) =>
			c.json(await new ServicesService(db).getById(undefined, c.req.param("id")), 200),
		)
		.post("/", validate("json", serviceModel.createSchema), async (c) =>
			c.json(await new ServicesService(db).create(undefined, c.req.valid("json")), 201),
		)
		.patch("/:id", validate("json", serviceModel.patchSchema), async (c) =>
			c.json(
				await new ServicesService(db).patch(undefined, c.req.param("id"), c.req.valid("json")),
				200,
			),
		)
		.delete("/:id", async (c) =>
			c.json(await new ServicesService(db).delete(undefined, c.req.param("id")), 200),
		);
```

The application, and its start:

```ts
// apps/server/src/app.ts
import { serviceModel } from "@acme/domain";
import { collectionRoute, createApi, type ServerDb } from "@verstat/server";
import { servicesRoutes } from "./modules/services.routes.js";

export const createApp = (db: ServerDb) =>
	createApi({ trustedOrigins: ["http://localhost:5173"], auth: "none" }).route(
		collectionRoute("/api", serviceModel),
		servicesRoutes(db),
	);

export type AppType = ReturnType<typeof createApp>;
```

```ts
// apps/server/src/main.ts
import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { createApp } from "./app.js";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

serve({ fetch: createApp(drizzle(pool)).fetch, port: 3000 });
```

`auth: "none"` opens the server to everybody who reaches it. A server with sign-in is made the same way, and closes itself: `node_modules/@verstat/server/docs/api.md`.

## Running

The package runs nothing by itself. It is installed by `node_modules/@verstat/server/docs/install.md`; the application makes the connection, applies the migrations before it starts, and serves `app.fetch` by a runtime of Hono, such as `@hono/node-server`.

## The tests a project keeps

- **The routes against a real database,** by the stand of `@verstat/server/testing`: a creation, a reading, a refusal of a wrong body, and a request by an id of somebody else's record.
- **The tables against the migrations.** The schema of Drizzle and the SQL are written apart, and nothing but a test compares them.
- Both are shown in `node_modules/@verstat/server/docs/testing.md`.
