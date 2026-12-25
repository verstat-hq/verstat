// One door to the data, `useEntity`: it holds the records of a collection, and reads and saves them.
// Beside it stand `useReadRunner` and `useMutationRunner`, for a method of an entity that isn't one
// of the usual ones, and `useResetOnKeyChange`, which clears what they hold when the owner of the
// data changes. The hooks of certain entities, such as `useOrders`, live in the project.

export {
	type MutationFlags,
	type MutationKind,
	type MutationRunner,
	type ReadRunner,
	useMutationRunner,
	useReadRunner,
	useResetOnKeyChange,
} from "./lifecycle.js";
export { type UseEntityOptions, type UseEntityResult, useEntity } from "./use-entity.js";
