import type { AnyModel, CollectionName } from "@verstat/contract";

/**
 * What the address of a collection takes from its model: the name and the nesting, and nothing else.
 * The kind of synchronization doesn't change an address: a collection of any kind may be nested.
 */
export type EntityPathConfig =
	{ name: CollectionName; parent?: undefined } | { name: CollectionName; parent: CollectionName };

/** Takes it out of a model: by `parent`, and not by `sync.kind`. */
export function fromModel<M extends AnyModel>(model: M): EntityPathConfig {
	return model.parent !== undefined
		? { name: model.name, parent: model.parent }
		: { name: model.name };
}
