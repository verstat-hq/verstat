---
type: decision
description: The server of the framework stands on one database, PostgreSQL, and uses it whole — because what two databases have in common is the weakest of their transactions; a unit of work is a transaction, whose statements are built from the connection handed over and run in order; the values of a record are made by the application, with UUID v7 for identifiers, and the columns keep money, moments and durations in the types of PostgreSQL; and the tests run on a real server, and fail without one. Read before changing the access to the database, a shared column, runAtomic or the stand for tests.
status: accepted
date: 2026-08-21
related: [docs/decisions/0036-dates-and-times.md, docs/decisions/0037-money.md, docs/decisions/0067-base-of-a-server.md, docs/decisions/0070-migrations-by-hand.md, packages/server/docs/repository-and-service.md, packages/server/docs/columns.md, packages/server/docs/testing.md]
---

# 0069. One database, PostgreSQL, used whole and tested for real

## Context

The base of a server has to write several records at once, search without regard to case, keep money exact, and tell a refusal by the rules from a failure. Each of these is decided by the database. The question was whether the framework should let a project choose the database, and what the base may rely on.

## Options

### Several databases behind one interface

- A project chooses where it lives.
- What two databases have in common is the weakest of them. Drizzle has no common table for them, and the drivers no common transaction: some take only a list of statements prepared beforehand, others a transaction with a connection of its own. A project on a stronger one would get the limits of a weaker one.
- Every table, stand and set of migrations twice, for good.

### PostgreSQL alone

- Transactions, `numeric`, `timestamptz`, `interval`, `jsonb`, `ILIKE`, partial indexes: the base and the project use them without looking back.
- A project needs a PostgreSQL, for development and for the tests too, and somebody who takes care of it.

### A statement of the repository: executed at once, or handed over

- Executed at once, a mutation is simple to call, and can't be put into a transaction with another.
- Built from the repository's own `db` and handed over, it fits a list, and runs **past** the transaction: a pool gives it another connection. The types agree, a test on one connection passes, and nothing is atomic.
- Built from a connection that the caller hands over, it can only go where it was told to.

### The tests: a stub, a database in the process, or a real server

- A stub repeats what the author believes of the database.
- A database in the process of the test starts without anything installed, and has one connection: it can't see a statement that went past a transaction, the mistake it would be there for.
- A real server needs to be there. The tests see what the application will.

## Decision

- **The database is PostgreSQL, and there is no layer over it.** The driver is the project's: the base asks for a `PgDatabase` of Drizzle, the common ancestor of a database and of the handle of a transaction.
- **A unit of work is a transaction,** `runAtomic(db, (d) => [...])`. Every mutation of a repository takes `d` first, and is built from it. The statements run one after another, since they share a connection, and a record has to be there before the one that refers to it.
- **The values of a record are made by the application,** and not by defaults of the database: one clock, and an identifier known before the insertion.
- **An identifier is a UUID v7, kept as a text.** Its beginning is the time, so new records lie together in an index, unlike those of v4; it can't be guessed from the one before it, unlike a number. As a text it reads the same in the code, in SQL and in a dump, and costs more space than the type `uuid`.
- **A column turns a value of the contract into a type of PostgreSQL, in one place:** money into `numeric(14, 2)`, a moment into `timestamptz(3)`, a duration into `interval`. Above the table there is only the form of the contract ([0036](0036-dates-and-times.md), [0037](0037-money.md)). A value that can't be read or written throws.
- **An error of the database is told by its SQLSTATE,** and never by its words, which a server writes in its own language. A broken foreign key has two: `23503`, and `23001` for `ON DELETE RESTRICT`.
- **The tests run on a real PostgreSQL,** in a schema of their own for every file, over a pool of two connections. Without a server they fail, and say what is missing: a test that was skipped looks green. The tests of the package name the database by `TEST_DATABASE_URL`, with a local one by default; the package itself holds no address.

## Consequences

- The framework can't be used on another database, and says so.
- The gate of this repository needs a PostgreSQL, on a machine and in CI: `README.md` says how to name it.
- Whoever writes a statement inside `runAtomic` from `this.db` still breaks it, and no type stops them. The order of the arguments, the documents and the second connection of the stand are what is there against it.
- `updatedAt` moves only when a change goes through Drizzle, and a row put in by plain SQL has to bring its values.
