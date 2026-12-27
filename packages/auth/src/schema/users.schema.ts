import { createdAt, id, updatedAt } from "@verstat/server/columns";
import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** Who a person is. How they prove it is in `user_identities`. */
export const users = pgTable("users", {
	id: id(),
	email: text("email").notNull().unique(),
	name: text("name"),
	// The administrator of the platform. Not a role inside a company or a workspace of the project.
	isPlatformAdmin: boolean("is_platform_admin").notNull().default(false),
	// Made ready for the providers of OAuth. Nothing fills it while there is no way to send an email.
	emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true, precision: 3 }),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});

export type UserRow = typeof users.$inferSelect;
