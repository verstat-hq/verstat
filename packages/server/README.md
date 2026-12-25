# @verstat/server

The base of a server in the [Verstat](https://github.com/verstat-hq/verstat) framework: records are stored in PostgreSQL and given through an API. It stands on [Hono](https://hono.dev) and [Drizzle](https://orm.drizzle.team), and hides neither.

- `createApi` — an application of Hono with everything that has to stand before the routes, in the right order: CORS, the guard against foreign sites, a place for the sign-in of the project, one form of errors. With a sign-in plugged in, a route is closed unless its address is named as open.
- `BaseRepository` and `BaseService` — the records of a table, always within those of one owner, and the operations over an entity: a list with filters, a record, a creation, a change, a deletion, soft or not. The entity is described by a model of `@verstat/contract`.
- `RowsOf` — whose the records are: the person who signed in, a company, or whoever the project has. The package has no list of owners, and `sharedRows` is for records of nobody.
- `runAtomic` — several statements together, all or none.
- `requirePermission`, and masks for the fields that a model declares restricted.
- `@verstat/server/columns` — an identifier, the moments of a record, money, a moment and a duration, as columns of Drizzle.
- `@verstat/server/migrator` — the runner of migrations written by hand in SQL. It stops when the SQL of an applied one has changed, and lets its comments be reworded.
- `@verstat/server/testing` — a schema of its own in a real PostgreSQL for every file of tests.

It knows nothing of how people sign in, of tenants and of roles: each is plugged in by the project, or left out.

```ts
import { serviceModel } from "@acme/domain";
import { collectionRoute, createApi, type ServerDb } from "@verstat/server";
import { guard } from "./guard.js";
import { servicesRoutes } from "./services.routes.js";

export const createApp = (db: ServerDb) =>
	createApi({ trustedOrigins: ["http://localhost:5173"], auth: { guard } }).route(
		collectionRoute("/api", serviceModel),
		servicesRoutes(db),
	);

export type AppType = ReturnType<typeof createApp>;
```

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the base of a server of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. It needs Node.js 24, a PostgreSQL, and Hono 4 or 5, Drizzle ORM 0.45, zod 4 and `@verstat/contract` in the project.

## Contents

- `dist/` — the code, ES modules with their types.
- `AGENTS.md` — the digest of its rules, which a project imports into every session of its agent.
- `docs/server.md` — what the package gives, and an entity written whole; `docs/api.md` — the frame of an API; `docs/owner.md` — whose the records are; `docs/repository-and-service.md` — the operations, the filters, the hooks and a unit of work; `docs/access.md` — permissions and masks; `docs/columns.md` — the columns; `docs/migrations.md` — the migrations; `docs/errors.md` — the errors; `docs/testing.md` — tests on a real database; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.

## License

[MIT](LICENSE)
