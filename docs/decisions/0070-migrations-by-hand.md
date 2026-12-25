---
type: decision
description: The migrations of a project are files of SQL written by hand in its own directory, applied by a small runner of the framework, one transaction for each and a ledger in the database — and not generated from the tables of Drizzle; an applied migration can't be changed, and what is guarded is its SQL and not the file, so its comments can be reworded; a comment after code on the same line is refused, so that the guard never has to cut a line. Read before changing the runner, its ledger or the form of a migration.
status: accepted
date: 2026-08-29
related: [docs/decisions/0067-base-of-a-server.md, docs/decisions/0069-postgresql-alone.md, packages/server/docs/migrations.md, packages/server/docs/testing.md]
---

# 0070. Migrations are written by hand, and what is guarded is their SQL

## Context

Every project has a database of its own, and its tables change with every release. Something has to bring each database up to date, in order, once, and to notice when what was applied is no longer what is written.

## Options

### Generated from the tables of the code

- The tables are written once.
- A generator writes the difference of two schemas, and not a change: it knows nothing of the data that have to be moved, nor of the reasons. What it wrote is read and mended by hand anyway.

### Written by hand

- A migration says what it does and why, in the comments beside the SQL. It moves data, sets constraints and indexes, and names them.
- A table is written twice, in SQL and in Drizzle. Something has to compare the two.

### What is guarded: the whole file, or its SQL

- The whole file: one fingerprint, and no reading of SQL. A word mended in a comment of an applied migration then stops a deployment, over a change that touches no table; and whoever knows that never mends a comment again.
- The SQL without its comments: they can be made clearer later. The runner has to tell a comment from code, and a mistake there would make the guard blind.

### A comment after code on the same line: cut off, or refused

- Cut off: the writer is free. To find where the code of a line ends is to parse SQL, and each case missed takes a piece of SQL out of the fingerprint, in silence.
- Refused, with the file and the line: one rule of writing, and nothing to cut.

## Decision

- **Migrations are SQL, written by hand,** in one directory of the application, with a row of numbers of its own. The runner takes the directory as a parameter: a guess would apply the wrong thing.
- **The runner is in the framework,** `@verstat/server/migrator`, since a copy of it in every project would drift apart. It takes a query over one connection, and knows no driver.
- **Each file is a transaction,** and the ledger, `schema_migrations`, is written in the same one: a file that failed leaves neither its tables nor its line.
- **The ledger keeps two fingerprints.** That of the SQL without comments and empty lines is the guard: when it has changed, the run stops and names the file. That of the whole file only informs: the run brings it up to date, and says whose comments changed.
- **A comment takes a line of its own.** The runner refuses one after code. It follows literals, so that `--` inside `'…'` isn't taken for a comment.
- **The database is compared with the code by a test of the project,** and not by the runner: `packages/server/docs/testing.md` has one.

## Consequences

- What is applied is never rewritten: a mistake is mended by the next migration.
- A comment inside the body of a function has to take a line of its own too, and a block comment counts as SQL: the runner knows no `/* … */` and no `$$`.
- What PostgreSQL refuses inside a transaction, such as `CREATE INDEX CONCURRENTLY`, can't be a migration.
- There is no way back: a migration that undoes another is written like any other.
- Two runs at once aren't kept apart, and a file deleted after it was applied isn't noticed.
