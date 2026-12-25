import type { AnyModel, CollectionName } from "@verstat/contract";
import type { z } from "zod";

/**
 * A record that came from the server: the **output** of the schema. Its defaults are filled in, and
 * its branded types are there, such as `Money` and `IsoDuration`.
 */
export type InferEntity<M extends AnyModel> = z.infer<M["schema"]>;

/**
 * The body of a creation or of a change: the **input** of the schema, and not its output.
 *
 * - A field with `.default()` is optional in the input, and required in the output. A form gathers a
 *   body from the fields it shows, and a field with a default that it doesn't show isn't sent.
 * - A field with `.transform()` has its raw type in the input, `string`, and the branded one in the
 *   output, `Money`. A control gives a string, and it is the receiver who parses it: the server
 *   checks the body by the schema, so the sender has nothing to convert.
 *
 * The server takes the output, `z.infer` of the same schema: it gets a body after the check.
 */
export type InferCreate<M extends AnyModel> = z.input<M["createSchema"]>;
export type InferPatch<M extends AnyModel> = z.input<M["patchSchema"]>;
export type InferQuery<M extends AnyModel> = M["querySchema"] extends z.ZodTypeAny
	? z.infer<M["querySchema"]>
	: never;

/**
 * What a list is addressed by: the owner (`PlaceOf`) and the parent. `parentEntityId` is required
 * for a nested collection, of whatever kind, and isn't there for a flat one: `parent` of the model
 * tells them apart.
 */
export type ListIds<M extends AnyModel, TOwner extends object> = M["parent"] extends CollectionName
	? TOwner & { parentEntityId: string }
	: TOwner;

/** What one record is addressed by. */
export type ItemIds<M extends AnyModel, TOwner extends object> = ListIds<M, TOwner> & {
	entityId: string;
};
