import type { DbStatement, ServerDb } from "./types.js";

/**
 * A unit of work: several statements that are carried out together, all of them or none.
 *
 * **Why a callback.** A transaction lives on **one** connection of the pool. A statement built from
 * `db` and not from the handle of the transaction takes another connection, and runs outside it: the
 * types agree, since `ServerDb` is the common ancestor of both, the tests of the application pass,
 * and nothing is atomic any more. The callback gives the holder of the connection a name: the
 * statements are built from the parameter `d`, and not from the caller's own `this.db`.
 *
 * **Why they run one after another.** They share one connection, and their order matters: a record
 * that the next one refers to has to be there first.
 *
 * An empty list is allowed: there is nothing to write, and nothing changes.
 *
 * The result is a list with the result of **each statement**, in the order they were built in: the
 * rows created by the first one are `results[0]`.
 */
export async function runAtomic(
	db: ServerDb,
	build: (d: ServerDb) => readonly DbStatement[],
): Promise<unknown[]> {
	return db.transaction(async (tx) => {
		const results: unknown[] = [];
		// Built from `tx`, the handle that holds the connection of the transaction. A statement of
		// Drizzle does nothing until it is awaited, so they run here, one by one.
		for (const statement of build(tx)) {
			results.push(await statement);
		}
		return results;
	});
}
