import type { AnyModel } from "./define-model.js";
import { SyncKind } from "./sync-kind.js";

/** The HTTP method by which the list of a collection is read. */
export type ListMethod = "GET" | "QUERY";

/**
 * The method of reading a list, by the kind of synchronization of the model.
 *
 * `Catalog` and `Child` are read by `GET`: their reading takes no parameters. `Mutable` and `None`
 * are **always** read by `QUERY` with a body of JSON, with one parameter and with none at all: one
 * form of reading for the whole class of entities, without "this one by `GET`, that one by
 * `QUERY`".
 *
 * One rule for both sides: a front end picks the method by it, and a server mounts the route by it,
 * so a test can compare the two. A new kind of synchronization doesn't compile without a decision
 * here.
 */
export function listMethodOf(model: Pick<AnyModel, "sync">): ListMethod {
	const kind = model.sync.kind;
	switch (kind) {
		case SyncKind.Catalog:
		case SyncKind.Child:
			return "GET";
		case SyncKind.Mutable:
		case SyncKind.None:
			return "QUERY";
		default: {
			const unknownKind: never = kind;
			throw new Error(`Unknown sync kind: ${String(unknownKind)}`);
		}
	}
}
