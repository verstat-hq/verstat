/**
 * How the collection of an entity is synchronized: whether it is kept as a whole, and with whom.
 * It says nothing of the address: nesting is an independent field of the model, `parent`.
 *
 * The list answers exactly one question, "whose cache does a change make stale": its own
 * (`Catalog`), its parent's, if the parent has one (`Child`), or nobody's (`Mutable`, `None`). No
 * value is added here in advance: a value no entity needs attracts entities it doesn't fit. A
 * report, such as the turnover up to now, isn't described by a model at all: it has neither a row
 * with an `id` nor changes.
 *
 * It describes a collection, and does nothing: nothing in the contract tells a side that a
 * collection has changed.
 */
export enum SyncKind {
	/** Read as a whole, with no parameters, so a copy of it is good until the collection changes. */
	Catalog = "catalog",
	/** Read in slices by a required, bounded query, and never as a whole. */
	Mutable = "mutable",
	/** Not kept, and takes no parameters: an ordinary collection, always read from the network. */
	None = "none",
	/** Lives inside its parent: its records lie in the answer of the parent. */
	Child = "child",
}
