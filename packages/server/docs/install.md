---
type: guide
description: How the agent adds @verstat/server to a project — the package at the exact version of the project's other Verstat packages, with @verstat/contract, @verstat/values, Hono, Drizzle and zod, the driver of PostgreSQL, the import of the digest of its rules, the questions to ask before — who signs in, whose the records are, where the database is — the first migration and the first entity, and how to check that it works. Read when the user asks to make a server on Verstat, or to add the base of a server to a project.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/api.md, node_modules/@verstat/server/docs/owner.md, node_modules/@verstat/server/docs/migrations.md, node_modules/@verstat/server/docs/testing.md, node_modules/@verstat/contract/docs/install.md]
---

# Installing @verstat/server in a project

`@verstat/server` is the base of a server that stores records in PostgreSQL and gives them through an API. It needs Node.js 24 or newer. The entities are described by the models of `@verstat/contract`.

## 1. What to ask first

Ask the user, in one message and with your recommendations, what the project doesn't show:

- **who may use the server:** people who sign in, and by what, or everybody who reaches it. For an email and a password there is `@verstat/auth`;
- **whose the records are:** each person's own, a company's, or shared by all;
- **where the database is** in development, for the tests and in production. The project needs a PostgreSQL; don't install one, and don't make a database, before the user agrees.

## 2. The package

1. Add it to the package of the server as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/server@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
2. Add `@verstat/contract` and `@verstat/values` too, by `node_modules/@verstat/contract/docs/install.md` and `node_modules/@verstat/values/docs/install.md`, where the project doesn't have them.
3. Hono, Drizzle and zod come from the project: they are peer dependencies, because a second copy of any of them would split the types and the checks by class. Add those it doesn't have, each at its major: `pnpm add hono@4 drizzle-orm@0.45 zod@4`. Hono 5 fits too, so leave it where the project has it. If the project has another major that the package doesn't take, tell the user before you change it.
4. Add the driver of PostgreSQL: `pnpm add pg@8`, and its types, `pnpm add --save-dev @types/pg`. The package itself takes `pg` only in the stand for tests; a server on another driver of Drizzle for PostgreSQL needs it there alone.
5. Add the runtime of Hono, such as `@hono/node-server` for Node.js. The package doesn't choose it.
6. The package is ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`, and `"strict": true` is needed for the types of the models. Set `"skipLibCheck": true`: the declarations of Drizzle name the drivers of every database it knows, and don't compile without them.
7. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/server/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads how a server is put together and how its records are kept apart; where `@verstat/method` is installed, `verstat check` fails without the line.

## 3. The setup

1. **The database.** The address comes from the environment, such as `DATABASE_URL`, and never from the code. Give the tests an address of their own: `node_modules/@verstat/server/docs/testing.md`.
2. **The migrations.** Make the directory and the command that applies them: `node_modules/@verstat/server/docs/migrations.md`.
3. **The application,** by `createApi`: `node_modules/@verstat/server/docs/api.md`. With sign-in, take that of `@verstat/auth`, or write its guard first. Write `auth: "none"` only when the user has said that the server is open to everybody.
4. **The owner of the records,** a `RowsOf`, or `sharedRows`: `node_modules/@verstat/server/docs/owner.md`.
5. **Behind a proxy,** call `configureServer({ trustProxy: true })` at the start, and only when the proxy sets `X-Forwarded-For` itself.

In a project that already has a server, don't rewrite it in the installation: that is work of its own, and its order is the user's decision. A part, such as the columns or the runner of migrations, can be taken alone. A project that already keeps a table named `schema_migrations` by another tool can't take the runner as it is: the ledger has the same name and other columns.

## 4. Check

1. Write one entity whole, by `node_modules/@verstat/server/docs/server.md`, apply its migration, and start the server.
2. Create a record, read the list, and send a wrong body: the refusal has a code for each field.
3. With sign-in, ask for the list without it: the answer is 401. With an owner, ask for a record of another by its id: the answer is 404.
4. Run the project's type check and its tests, with the database.
