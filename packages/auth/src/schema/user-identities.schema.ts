import { createdAt, id, updatedAt } from "@verstat/server/columns";
import { pgTable, text, unique } from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";

export const AUTH_PROVIDERS = ["password", "google"] as const;
export type AuthProviderName = (typeof AUTH_PROVIDERS)[number];

/** The ways to sign in of a user: how they prove that they are who they are. */
export const userIdentities = pgTable(
	"user_identities",
	{
		id: id(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		provider: text("provider", { enum: AUTH_PROVIDERS }).notNull(),
		// For a provider of OAuth, its own identifier of the person, such as `sub` of Google. NULL for a
		// password.
		providerUserId: text("provider_user_id"),
		// `pbkdf2-sha256$<iterations>$<salt>$<hash>`, only where the provider is `password`.
		passwordHash: text("password_hash"),
		createdAt: createdAt(),
		updatedAt: updatedAt(),
	},
	(t) => [
		unique("uq_user_identities_user_provider").on(t.userId, t.provider),
		unique("uq_user_identities_provider_external").on(t.provider, t.providerUserId),
	],
);

export type UserIdentityRow = typeof userIdentities.$inferSelect;
