import type { AnyModel } from "@verstat/contract";

/**
 * The address of a collection comes from its model, by the formula a front end uses too: a segment
 * is the name of the collection, and a nested one stands under the record of its `parent`. Neither
 * side writes the address by hand, so the two can't drift apart.
 *
 * The start of the address is said by whoever mounts the route: `/api`, or a prefix under which the
 * records of one owner live.
 *
 * The type is a literal: Hono infers the type of an application from the strings of its paths, and
 * with a plain `string` here its client would know no address at all.
 */
export type CollectionRoutePath<TBase extends string, M extends AnyModel> = M extends {
	parent: infer P extends string;
	name: infer N extends string;
}
	? `${TBase}/${P}/:parentId/${N}`
	: M extends { name: infer N extends string }
		? `${TBase}/${N}`
		: never;

export function collectionRoute<TBase extends string, M extends AnyModel>(
	base: TBase,
	model: M,
): CollectionRoutePath<TBase, M> {
	const path =
		model.parent === undefined
			? `${base}/${model.name}`
			: `${base}/${model.parent}/:parentId/${model.name}`;

	return path as CollectionRoutePath<TBase, M>;
}
