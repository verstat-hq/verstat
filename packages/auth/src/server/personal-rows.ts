import type { RowsOf } from "@verstat/server";
import { type Column, eq } from "drizzle-orm";

/** The person who has signed in, as the owner of their own records. */
export interface PersonalOwner {
	userId: string;
}

/**
 * Personal records: only the person who has signed in sees them and creates them.
 *
 * `column` is the column `user_id` of the table. In the table of Drizzle it has to be named `userId`.
 */
export const personalRows = (column: Column): RowsOf<PersonalOwner> => ({
	visible: ({ userId }) => eq(column, userId),
	stamp: ({ userId }) => ({ userId }),
});
