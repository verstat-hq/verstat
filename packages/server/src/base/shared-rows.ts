import { sql } from "drizzle-orm";
import type { RowsOf } from "./rows.js";

/**
 * Shared records: they have no owner, and everyone whom the route has let in sees and changes them.
 *
 * They are named in so many words, so an owner forgotten stays an error of the build, and not a
 * table open to all. In the calls of a repository `undefined` stands in place of the owner.
 */
export const sharedRows: RowsOf<void> = {
	visible: () => sql`true`,
	stamp: () => ({}),
};
