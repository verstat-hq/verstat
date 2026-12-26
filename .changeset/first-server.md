---
"@verstat/server": patch
---

The first release: the base of a server, which stores records in PostgreSQL and gives them through an API.

**What changes.** The package is published for the first time. `createApi` gives a project an application of Hono with everything that has to stand before the routes, in the right order: the trusted origins, the guard against foreign sites, the place for the project's sign-in and one form of errors. `BaseRepository` and `BaseService` keep the records of an entity, described by a model of `@verstat/contract`, always within those of one owner, and `runAtomic` saves several of them together. Beside them stand the columns that tables share, `@verstat/server/columns`, a runner of migrations written in SQL, `@verstat/server/migrator`, and a schema of its own in a real PostgreSQL for every file of tests, `@verstat/server/testing`. The package knows nothing of sign-in, tenants and roles: the project plugs each in, or says that it has none. Its digest holds five rules: a server is put together by `createApi`; a query of one's own keeps the owner in; the data of a request are checked by the model; several records are saved by `runAtomic`; a field that not everybody may see is declared in `restricted`.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. No other package needs it, so a project that doesn't take it has nothing to add.

**What to do.** Nothing, unless the user asks to add the package. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/server/docs/install.md`. It needs Node.js 24, a PostgreSQL, `@verstat/contract` and `@verstat/values`, and from the project Hono, Drizzle and zod. In a project that already has a server, don't rewrite it in the installation: a part can be taken alone, and the order of the move is the user's decision.

**How to check.** As the last section of that procedure says: a record is created and read back, a wrong body is refused with a code for each field, the project's type check and its tests pass, and `verstat check` finds the import of the digest.
