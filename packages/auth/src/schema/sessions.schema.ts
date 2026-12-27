import { createdAt, id, updatedAt } from "@verstat/server/columns";
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";

/**
 * The sessions. Only the SHA-256 of a token is in the database, so a leaked dump gives no live
 * session.
 */
export const sessions = pgTable(
	"sessions",
	{
		id: id(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		tokenHash: text("token_hash").notNull().unique(),
		expiresAt: timestamp("expires_at", { withTimezone: true, precision: 3 }).notNull(),
		createdAt: createdAt(),
		// The moment when the session was last prolonged.
		updatedAt: updatedAt(),
	},
	(t) => [index("idx_sessions_user_id").on(t.userId)],
);

export type SessionRow = typeof sessions.$inferSelect;
