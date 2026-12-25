import type { AnyModel } from "@verstat/contract";
import { type Column, getTableColumns, type Table } from "drizzle-orm";
import type { BaseRepository } from "./base.repository.js";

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
 * A `null` stays `null`: "there is no phone" and "there is one, but not for you" are different facts,
 * and to put the second in place of the first is to lie to the interface.
 *
 * Only a string has a mask. A number, a list or an object without the permission **throws**: the
 * model has promised to close the field, and there is nothing to put in its place. It is a mistake of
 * the code, a 500 at the first request, and not a value that leaves in silence. A service leaves such
 * a field out in `toEntity`.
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
		if (value === null || value === undefined) continue;
		if (typeof value !== "string") {
			throw new Error(
				`The field "${field}" of "${model.name}" is restricted, and there is no mask for a value ` +
					"that isn't a string: leave it out in `toEntity` for whoever has no permission to read it.",
			);
		}

		// A copy is made only when something is masked: a list of a thousand records would make a
		// thousand objects for nothing.
		masked ??= { ...(entity as Record<string, unknown>) };
		masked[field] = maskValue(value);
	}

	return (masked as TEntity) ?? entity;
}

/**
 * The fields of a change that whoever asks can't read. The server doesn't write them: a form that was
 * given a mask sends the mask back, and it would take the place of the value. A key with `undefined`
 * changes nothing, and isn't counted.
 */
export function unreadableFields(
	model: AnyModel,
	data: unknown,
	permissions: readonly string[],
): string[] {
	return Object.entries(model.restricted).flatMap(([field, permission]) => {
		if (permission === undefined || permissions.includes(permission)) return [];
		return (data as Record<string, unknown>)[field] === undefined ? [] : [field];
	});
}

/**
 * Refuses a list that is filtered or searched by a restricted field: the mask hides the value in the
 * answer, and such a list tells it by trial. The permission doesn't matter: the parameters of a list
 * are the same for all who ask.
 *
 * A model names a field, and `FilterConfig` a column, so the two are compared by the name that the
 * column has in the table of Drizzle. A field that has another name there isn't recognized.
 */
export function refuseRestrictedFilters<TQuery, TOwner>(
	model: AnyModel,
	repository: BaseRepository<Table, TQuery, TOwner>,
): void {
	const restricted = Object.keys(model.restricted);
	if (restricted.length === 0) return;

	// Both are protected, for the subclasses of a repository. The brackets reach them, and the base
	// gives no public name for what nobody outside has to ask.
	// biome-ignore lint/complexity/useLiteralKeys: a dot doesn't reach a protected member
	const columns = getTableColumns(repository["table"]) as Record<string, Column>;
	// biome-ignore lint/complexity/useLiteralKeys: a dot doesn't reach a protected member
	const { dateRange, overlap = [], exact = {}, search = [] } = repository["filterConfig"] ?? {};
	const filtered = [dateRange, ...overlap, ...Object.values(exact), ...search];

	for (const field of restricted) {
		const column = columns[field];
		if (column === undefined || !filtered.includes(column)) continue;
		throw new Error(
			`The field "${field}" of "${model.name}" is restricted, and can't be in the filters of its ` +
				"list: that would tell its value by trial. Take its column out of `FilterConfig`, and " +
				"make a query of its own for those who may read the field.",
		);
	}
}
