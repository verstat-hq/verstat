/** The options of a call of a repository: the signal that cancels the request. */
export interface RepositoryRequestOptions {
	signal?: AbortSignal;
}

/**
 * The key of the fields counted in the browser.
 *
 * All that `mapEntity` counted and the server doesn't have lies under this one key, and a repository
 * takes it out of every body it sends. So `create({ ...entity })` can't send a counted title to the
 * server, even when a screen has spread the whole record.
 */
export const COMPUTED_KEY = "__computed";

/** The part that a record gets from `mapEntity`: the counted fields under their key. */
export type Computed<C> = { readonly [COMPUTED_KEY]: C };

/**
 * Adds to a record what is counted from it, such as a title for a choice. It is called once for
 * every record that leaves a repository, read or just saved.
 *
 * **Not for the time zone of a date.** That belongs to the wire, and has to be the same in a body
 * and in an answer: its place is the `ApiClient`. What is on the wire goes there, and what is in the
 * domain goes here.
 */
export type EntityMapper<E> = (entity: E) => E;

export interface RepositoryOptions<E> {
	/**
	 * The one place for the fields that every screen would otherwise count by itself. Without it a
	 * repository gives the objects of an answer as they are.
	 */
	mapEntity?: EntityMapper<E>;
}
