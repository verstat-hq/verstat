import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { Context } from "hono";

/**
 * A statement of Drizzle that is ready and not executed.
 *
 * A query builder of Drizzle is lazy: no SQL is sent until it is awaited. The type says just that,
 * "something that can be awaited", as a unit of work needs nothing more (see `runAtomic`).
 */
export type DbStatement = PromiseLike<unknown>;

/**
 * The connection to the database, as the base classes ask for it.
 *
 * It is **wider** than `NodePgDatabase` on purpose: `PgDatabase` is the common ancestor of a
 * database and of the handle of a transaction, so `runAtomic` can hand over that handle, and an
 * application may take another driver of PostgreSQL.
 *
 * The schema is erased on purpose too: the package knows no table of the application. So the
 * relational API, `db.query.x.findFirst`, isn't there: it is typed by the whole schema. The ordinary
 * query builder is typed in full: `select().from(orders)` takes the types from the table, and not
 * from the database.
 */
export type ServerDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

/**
 * How to get the connection from the context of a request. The application knows it, as it makes the
 * pool; whatever is plugged into a server, such as sign-in, takes it as a parameter.
 */
export type DbResolver = (c: Context) => ServerDb;
