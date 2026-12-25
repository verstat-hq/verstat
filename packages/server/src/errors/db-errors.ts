// The errors of a database that mean something to a person.
//
// They are told by the SQLSTATE alone, and never by the words of a message: a server writes those in
// its own language (`lc_messages`). An error that isn't recognized turns a refusal by the rules into
// a failure: a 409 `ENTITY_IN_USE` or a 400 `RELATED_ENTITY_NOT_FOUND` becomes a 500.

/**
 * The SQLSTATE of a broken foreign key: PostgreSQL has **two**.
 *
 * `23503 foreign_key_violation` comes for a creation and a change that refer to nothing, and for a
 * deletion with `NO ACTION`. `ON DELETE RESTRICT` answers with a code of its own, `23001
 * restrict_violation` (measured on PostgreSQL 18.6). With the first one alone, every "can't be
 * deleted, others refer to it" would be a 500.
 */
const FOREIGN_KEY_VIOLATION_SQLSTATES = new Set(["23503", "23001"]);

/** The SQLSTATE, if the driver has put one there: `pg` gives it as a string in `error.code`. */
function sqlState(error: unknown): string | undefined {
	if (typeof error !== "object" || error === null) return undefined;
	const code = (error as { code?: unknown }).code;
	return typeof code === "string" ? code : undefined;
}

/**
 * The error of the driver: the error itself, or its `cause`. Drizzle wraps what the driver has
 * thrown, and keeps it there.
 */
function driverErrors(error: unknown): unknown[] {
	return error instanceof Error && error.cause !== undefined ? [error, error.cause] : [error];
}

/**
 * A broken foreign key. In a deletion it means that other rows refer to the record; in a creation or
 * a change, that the record refers to one that isn't there.
 */
export function isForeignKeyViolation(error: unknown): boolean {
	return driverErrors(error).some((candidate) => {
		const state = sqlState(candidate);
		return state !== undefined && FOREIGN_KEY_VIOLATION_SQLSTATES.has(state);
	});
}

/** The SQLSTATE of a broken uniqueness, `23505 unique_violation`. */
const UNIQUE_VIOLATION_SQLSTATE = "23505";

/**
 * A broken uniqueness: there is such a row already. For a service that checks beforehand it is a
 * race lost: the check passed, and a request beside it wrote the same value first.
 */
export function isUniqueViolation(error: unknown): boolean {
	return driverErrors(error).some((candidate) => sqlState(candidate) === UNIQUE_VIOLATION_SQLSTATE);
}

/**
 * The name of the constraint that was broken: `pg` puts it into `error.constraint`. By it a service
 * names the field that the constraint guards (`BaseService.uniqueConstraintFields`).
 */
export function violatedConstraint(error: unknown): string | undefined {
	for (const candidate of driverErrors(error)) {
		if (typeof candidate !== "object" || candidate === null) continue;
		const constraint = (candidate as { constraint?: unknown }).constraint;
		if (typeof constraint === "string") return constraint;
	}
	return undefined;
}
