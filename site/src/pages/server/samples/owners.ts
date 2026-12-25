import type { RowsOf } from "@verstat/server";
import { type Column, eq, sql } from "drizzle-orm";

/** The person who signed in, as the guard of the server has put them into the context. */
export interface Person {
	userId: string;
}

/** Everybody who signed in sees every service; who made a new one is written down. */
export const workshopRows: RowsOf<Person> = {
	visible: () => sql`true`,
	stamp: ({ userId }) => ({ createdBy: userId }),
};

/** A record is seen by its author alone. */
export const personalRows = (author: Column): RowsOf<Person> => ({
	visible: ({ userId }) => eq(author, userId),
	stamp: ({ userId }) => ({ createdBy: userId }),
});
