/**
 * Whose the data of a collection are, and where they lie: the socket by which the data learn their
 * owner.
 *
 * The package doesn't know who that may be: a company, the person who signed in, a workspace. There
 * is no list of the kinds, on purpose: a new owner is a new object of this type in a project, and
 * nothing changes here for it.
 *
 * `TOwner` holds the identifiers of the owner. They go with every request beside `entityId`, so it
 * is an object and not a bare string.
 */
export interface PlaceOf<TOwner extends object> {
	/**
	 * A hook: the owner at this moment, from a context. `null` means that it isn't known yet, and it
	 * is too early to read: a request would go to a wrong address.
	 */
	useOwner(): TOwner | null;
	/** The start of the address: all that stands before the collection, or before its parent. */
	base(owner: TOwner): string;
}
