import type { ApiErrorReport } from "@verstat/api-client";
import type { CollectionName } from "@verstat/contract";

/** The readings of collections that go on now, each with the names of what it reads. */
const active = new Set<{ names: ReadonlySet<CollectionName> }>();

/**
 * Starts a reading of a collection, and remembers it until all of its requests are over. It gives
 * exactly what the function gave: a promise, several, or a ready value.
 */
export function trackReads<TResult>(
	names: ReadonlySet<CollectionName>,
	load: () => TResult,
): TResult {
	const read = { names };
	active.add(read);
	const end = () => active.delete(read);

	let result: TResult;
	try {
		result = load();
	} catch (thrown) {
		end();
		throw thrown;
	}
	void Promise.allSettled(Array.isArray(result) ? result : [result]).then(end);
	return result;
}

/**
 * Whether the collection will tell of this failure by itself, in the place of the records or by a
 * message with "Try again".
 *
 * It is for the handler `onError` of `configureApiClient`: a failure of every hook comes there, and
 * without the check a person would see about one failure the message of the collection, and one
 * more for each lookup.
 *
 * ```ts
 * onError: (report) => {
 *   if (isCollectionRead(report)) return;
 *   showError(report);
 * }
 * ```
 *
 * It knows by the name: whether a collection that has this entity, as its records or as a lookup,
 * is being read now. A lookup from a query has no name, and the application tells of its failure.
 */
export function isCollectionRead({
	operation,
	collection,
}: Pick<ApiErrorReport, "operation" | "collection">): boolean {
	if (operation !== "list") return false;
	for (const read of active) {
		if (read.names.has(collection)) return true;
	}
	return false;
}
