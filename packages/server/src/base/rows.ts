import type { SQL } from "drizzle-orm";

/**
 * Whose the records of a table are: the socket through which the base classes learn of the owner.
 *
 * They don't know who that may be — the person who signed in, a tenant, or whatever a project
 * thinks of. There is no list of owners, on purpose: a new one is a new implementation of `RowsOf`,
 * and the base classes don't change for it.
 *
 * `TOwner` is what the owner is named by in a call. Each has a type of its own, so the compiler
 * doesn't let one be given in place of another.
 */
export interface RowsOf<TOwner> {
	/**
	 * Which records are visible. The condition goes into every query — a reading, a change and a
	 * deletion — so a record of somebody else isn't found anywhere. It is a condition and not a
	 * column with a value, since one owner may have records with several values at once.
	 */
	visible(owner: TOwner): SQL;
	/** The columns of the owner for a new record. They win over the values of the request. */
	stamp(owner: TOwner): Record<string, unknown>;
}
