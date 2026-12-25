import {
	type IsoDateTime,
	type IsoDuration,
	isoDurationToMs,
	type Money,
	minorToMoney,
	moneyToMinor,
	msToIsoDuration,
	toIsoDateTime,
} from "@verstat/values";
import { customType, text, timestamp } from "drizzle-orm/pg-core";
import { newEntityId } from "./ids.js";

// The columns shared by tables. Their values are made by the application and not by the database,
// with no `now()` in the DDL, so that a system has one clock.

/** The primary key: a UUID v7, kept as a text. */
export const id = () => text("id").primaryKey().$defaultFn(newEntityId);

/**
 * The moments of a record: a `timestamptz` with milliseconds, a `Date` in the code.
 *
 * `withTimezone: true` has to be in every declaration of a moment. Without it PostgreSQL drops the
 * zone of what comes, and gives back a `Date` in the zone of the process: nothing fails, and every
 * value is off by the offset.
 */
export const createdAt = () =>
	timestamp("created_at", { withTimezone: true, precision: 3 })
		.notNull()
		.$defaultFn(() => new Date());

export const updatedAt = () =>
	timestamp("updated_at", { withTimezone: true, precision: 3 })
		.notNull()
		.$defaultFn(() => new Date())
		.$onUpdateFn(() => new Date());

/** The mark of a soft deletion, only for the entities with `softDelete: true` in their model. */
export const deletedAt = () => timestamp("deleted_at", { withTimezone: true, precision: 3 });

/** An `interval` in the default form of PostgreSQL: `26:00:00.5`, `1 day 02:00:00`. */
const POSTGRES_INTERVAL = /^(?:(\d+) days?)?(?: ?(\d+):(\d{2}):(\d{2}(?:\.\d+)?))?$/;

function postgresIntervalToMs(value: string): number | null {
	const match = POSTGRES_INTERVAL.exec(value);
	if (!match || match[0] === "") return null;
	const [, days = "0", hours = "0", minutes = "0", seconds = "0"] = match;
	return Math.round(
		((Number(days) * 24 + Number(hours)) * 60 + Number(minutes)) * 60_000 + Number(seconds) * 1000,
	);
}

/**
 * A duration: an `interval` in the database, an ISO 8601 duration in the application.
 *
 * This column is the only place where one becomes the other. Above it — in a repository, a service,
 * an answer and a front end — a duration is an `IsoDuration`, so there is no unit to mistake.
 *
 * PostgreSQL takes a literal of ISO 8601, `PT1H30M`, as it is. What it gives back depends on the
 * `intervalstyle` of the server: `01:30:00` by default, `PT1H30M` with `iso_8601`. Both are read, so
 * the database needs no setting. Months, years and a negative value can't be said by an
 * `IsoDuration`: reading them fails.
 */
export const duration = customType<{ data: IsoDuration; driverData: string }>({
	dataType() {
		return "interval";
	},
	toDriver(value) {
		// A schema has checked the value on its way in. A wrong one comes only from code that went
		// past the contract, and has to fail here, and not to settle in the table as a zero.
		const ms = isoDurationToMs(value);
		if (ms === null) {
			throw new Error(`Not an ISO 8601 duration, can't be stored: ${String(value)}`);
		}
		// Through milliseconds and not as it came: a value has one way to be written, or `PT90M` and
		// `PT1H30M` would be two different texts for one duration.
		return msToIsoDuration(ms) as string;
	},
	fromDriver(value) {
		const iso = msToIsoDuration(isoDurationToMs(value) ?? postgresIntervalToMs(value));
		if (iso === null) {
			throw new Error(`The database holds a duration that can't be read: ${JSON.stringify(value)}`);
		}
		return iso;
	},
});

/**
 * An exact moment: a `timestamptz(3)` in the database, an `IsoDateTime` in the application.
 *
 * It isn't the same as `createdAt()` beside it. That one is set by the application, and a service
 * writes it out as a string. A moment of the domain, such as the start of a visit, comes from the
 * body of a request, already as the string declared in the model by `zIsoDateTime`. A plain
 * `timestamp` would give a `Date` back, and every service would have to turn it into a string; here
 * it happens in one place.
 *
 * The driver gives a `Date` and not a number, and `JSON.stringify` writes a `Date` as ISO too: a
 * column that let the `Date` through would look right in every answer, and only its type would lie.
 */
export const instant = customType<{ data: IsoDateTime; driverData: Date }>({
	dataType() {
		return "timestamptz(3)";
	},
	toDriver(value) {
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) {
			throw new Error(`Not a moment of time, can't be stored: ${String(value)}`);
		}
		return date;
	},
	fromDriver(value) {
		// `new Date(…)` copies a `Date`, and reads a string or a number too, if somebody has changed
		// how the driver parses the type.
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) {
			throw new Error(`The database holds a moment that can't be read: ${String(value)}`);
		}
		return toIsoDateTime(date.toISOString());
	},
});

/**
 * An amount of money: a `numeric(14, 2)` in the database, a decimal string, `"800.00"`, in the
 * application.
 *
 * `double precision` isn't fit for money: a binary fraction loses cents in a sum and in a product.
 * The column has no currency: that belongs to whoever the amount is of, and a currency written
 * beside each price would be a second source that has to agree with the first one always.
 *
 * The driver gives a `numeric` as a string, so that a `double` loses nothing. It is read through
 * minor units, in whole numbers.
 */
export const money = customType<{ data: Money; driverData: string | number }>({
	dataType() {
		return "numeric(14, 2)";
	},
	toDriver(value) {
		const minor = moneyToMinor(value);
		if (minor === null) {
			throw new Error(`Not an amount of money, can't be stored: ${String(value)}`);
		}
		// The amount with its two digits, and not the minor units: in a `numeric(14, 2)` they would
		// be a sum a hundred times greater.
		return minorToMoney(minor) as string;
	},
	fromDriver(value) {
		// A number comes only if somebody has changed how the driver parses `numeric`. It is the value
		// of the column too, and not cents.
		const decimal = typeof value === "number" ? String(value) : value;
		const amount = minorToMoney(moneyToMinor(decimal));
		if (amount === null) {
			throw new Error(`The database holds an amount that can't be read: ${String(value)}`);
		}
		return amount;
	},
});
