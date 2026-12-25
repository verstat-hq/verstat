import { v7 as uuidv7 } from "uuid";

/**
 * A new identifier of an entity, a UUID v7.
 *
 * As a rule the column sets it by itself, `id()` of `columns.ts` calls this function, and an
 * application needn't know of it. It is needed where the value has to be known **before** the
 * insertion: a child created together with its parent in one unit of work refers to the `id` of the
 * parent.
 *
 * An application takes it from here and not from `uuid`: which version an identifier has is settled
 * in one place for all tables.
 */
export function newEntityId(): string {
	return uuidv7();
}
