---
type: guide
description: The columns that tables share, from @verstat/server/columns — the identifier, the moments of a record and the mark of a soft deletion, and the columns that turn a value of the contract into a type of PostgreSQL and back, money, instant and duration — with the type of each in the SQL of a migration and in the code, what they refuse, and which value takes which column. Read before you declare a table.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/migrations.md, node_modules/@verstat/server/docs/repository-and-service.md, node_modules/@verstat/values/docs/MAP.md]
---

# The columns of a table

```ts
import { createdAt, deletedAt, duration, id, instant, money, updatedAt } from "@verstat/server/columns";
import { pgTable, text } from "drizzle-orm/pg-core";

export const repairs = pgTable("repairs", {
	id: id(),
	userId: text("user_id").notNull(),
	title: text("title").notNull(),
	price: money("price").notNull(),
	receivedAt: instant("received_at").notNull(),
	duration: duration("duration"),
	deletedAt: deletedAt(),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});
```

| Column | In the migration | In the code | Who sets it |
|---|---|---|---|
| `id()` | `id TEXT PRIMARY KEY` | `string` | the application, a UUID v7 |
| `createdAt()` | `created_at TIMESTAMPTZ(3) NOT NULL` | `Date` | the application, at a creation |
| `updatedAt()` | `updated_at TIMESTAMPTZ(3) NOT NULL` | `Date` | the application, at a creation and every change |
| `deletedAt()` | `deleted_at TIMESTAMPTZ(3)` | `Date \| null` | the repository, at a soft deletion |
| `money("price")` | `price NUMERIC(14, 2)` | `Money`, `"800.00"` | the data |
| `instant("received_at")` | `received_at TIMESTAMPTZ(3)` | `IsoDateTime`, `"2026-08-16T09:30:00.000Z"` | the data |
| `duration("duration")` | `duration INTERVAL` | `IsoDuration`, `"PT1H30M"` | the data |

The first four have their names. The last three take a name, and are chained like any column of Drizzle: `.notNull()`, `.default(…)`.

## The columns every record has

- **The values are made by the application,** and not by `now()` or `gen_random_uuid()` of the database: a system has one clock, and an identifier is known before the insertion. So a row put in by plain SQL has to bring them itself.
- An identifier is a UUID v7: it begins with the time, so new records lie next to each other in the index. Take one beforehand by `newEntityId()`, when another record written in the same unit of work has to refer to it.
- `updatedAt` moves at every change made through Drizzle.
- A service writes `createdAt` and `updatedAt` out as strings, in `toEntity`: `toIsoDateTime(row.createdAt.toISOString())`.

## The columns of values

They are the one place where a value of the contract becomes a value of PostgreSQL. Above the table — in a repository, a service, an answer — there is only the type of `@verstat/values`.

- **A wrong value throws** on its way in and on its way out, and nothing is rounded in silence. The schema of the model has checked the data of a request before that, so such an error is a mistake in the code or in the data of the database.
- **`money`** keeps no currency: it belongs to whoever the amount is of, such as the company, and isn't repeated in every row. An amount goes in with its two digits, up to twelve before them. A sum counted by the database comes back right when the expression is read by the column: `` sql`sum(${repairs.price})`.mapWith(repairs.price) ``.
- **`instant`** is a moment of the domain that comes from a request, such as the start of a visit. A moment that the server sets by itself, such as the end of a visit, goes into the same column: `toIsoDateTime(new Date().toISOString())`.
- **`duration`** is written in one form, whatever came: `PT90M` is kept as `PT1H30M`. A duration in months or a negative one can't be read: `IsoDuration` has neither.

## Other values

| Value | Column of Drizzle |
|---|---|
| a day without a time, `PlainDate` | `date("day", { mode: "string" })` |
| a value of an enum | `text("status").$type<Status>()`, with a `CHECK` in the migration |
| a list or an object | `jsonb("tags").$type<string[]>()` |

**A moment always has a time zone:** `timestamptz` in the migration, `withTimezone: true` in a plain `timestamp` of Drizzle. Without it PostgreSQL drops the zone of what comes, and gives the value back in the zone of the process: nothing fails, and every value is off by the offset.
