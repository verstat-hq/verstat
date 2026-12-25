import type { AnyModel } from "@verstat/contract";

// The values of the fields that a model declares `restricted` are masked here, on the way out.
//
// There is one layer for all entities, and it isn't a part of how one of them is written out: the
// rule has to hold for the endpoints that don't exist yet too, or the first new route would give
// the true value. A mask takes the place of the value, and isn't a hint for an interface: what
// leaves the server is already `+38••••••567`, so there is nothing to find in the tools of a browser.

/** A dot and not `*`: it isn't taken for a part of a nickname or an e-mail. */
const MASK_CHAR = "•";

/** How many characters stay open on each side. */
const VISIBLE_HEAD = 3;
const VISIBLE_TAIL = 3;

/**
 * The length of the mask of a value no longer than what would stay open.
 *
 * It is fixed: a mask as long as the original would tell its length, and of a short value the length
 * is a good part of the secret.
 */
const SHORT_VALUE_MASK_LENGTH = 6;

/**
 * A mask of a part: the first three characters and the last three are seen.
 *
 * That is enough to recognize a value one already knows, such as the number of a caller, and too
 * little to use it. A value no longer than the open part is hidden whole, or the "mask" would be the
 * original.
 */
export function maskValue(value: string): string {
	if (value.length <= VISIBLE_HEAD + VISIBLE_TAIL) {
		return MASK_CHAR.repeat(SHORT_VALUE_MASK_LENGTH);
	}

	const hidden = value.length - VISIBLE_HEAD - VISIBLE_TAIL;
	return value.slice(0, VISIBLE_HEAD) + MASK_CHAR.repeat(hidden) + value.slice(-VISIBLE_TAIL);
}

/**
 * Masks the fields of an entity by what its model declares.
 *
 * **It fails closed.** The permissions are given as a list, and an empty one means "none", that is,
 * a mask. A call forgotten in a new endpoint gives masked values and not true ones: the mistake is
 * seen, and it isn't a leak.
 *
 * Only strings are masked. A `null` stays `null`: "there is no phone" and "there is one, but not for
 * you" are different facts, and to put the second in place of the first is to lie to the interface.
 */
export function applyFieldMask<TEntity>(
	model: AnyModel,
	entity: TEntity,
	permissions: readonly string[],
): TEntity {
	const restricted = Object.entries(model.restricted);
	if (restricted.length === 0) return entity;

	let masked: Record<string, unknown> | undefined;

	for (const [field, permission] of restricted) {
		if (permission === undefined || permissions.includes(permission)) continue;

		const value = (entity as Record<string, unknown>)[field];
		if (typeof value !== "string") continue;

		// A copy is made only when something is masked: a list of a thousand records would make a
		// thousand objects for nothing.
		masked ??= { ...(entity as Record<string, unknown>) };
		masked[field] = maskValue(value);
	}

	return (masked as TEntity) ?? entity;
}
