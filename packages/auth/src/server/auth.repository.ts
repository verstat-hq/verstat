import { newEntityId, runAtomic, type ServerDb } from "@verstat/server";
import { and, eq, sql } from "drizzle-orm";
import { type UserRow, userIdentities, users } from "../schema/index.js";

export interface PasswordCredentials {
	identityId: string;
	passwordHash: string;
}

/** The number of the lock under which a user is created. One of its own, so as to meet no other. */
const REGISTRATION_LOCK = 0x61757468;

/** The users and their ways to sign in. Not a `BaseRepository`: these aren't records with an owner. */
export class AuthRepository {
	constructor(private readonly db: ServerDb) {}

	async findUserByEmail(email: string): Promise<UserRow | undefined> {
		const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
		return user;
	}

	async findUserById(id: string): Promise<UserRow | undefined> {
		const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
		return user;
	}

	async findPasswordCredentials(userId: string): Promise<PasswordCredentials | undefined> {
		const [identity] = await this.db
			.select()
			.from(userIdentities)
			.where(and(eq(userIdentities.userId, userId), eq(userIdentities.provider, "password")))
			.limit(1);
		if (!identity?.passwordHash) return undefined;
		return { identityId: identity.id, passwordHash: identity.passwordHash };
	}

	/**
	 * A user and their password as one unit of work.
	 *
	 * The first user in an empty table becomes the administrator of the platform. The lock puts the
	 * registrations in a line: without it, two at once would both see an empty table, and both get the
	 * flag. It is held until the end of the transaction, and an insertion after it already reads what
	 * the one before has written.
	 */
	async createUserWithPassword(email: string, passwordHash: string): Promise<UserRow> {
		const userId = newEntityId();
		const [, inserted] = await runAtomic(this.db, (d) => [
			d.execute(sql`SELECT pg_advisory_xact_lock(${REGISTRATION_LOCK})`),
			d
				.insert(users)
				.values({
					id: userId,
					email,
					isPlatformAdmin: sql`(SELECT COUNT(*) = 0 FROM users)`,
				})
				.returning(),
			d.insert(userIdentities).values({ userId, provider: "password", passwordHash }),
		]);
		return (inserted as [UserRow])[0];
	}

	async updatePasswordHash(identityId: string, passwordHash: string): Promise<void> {
		await this.db
			.update(userIdentities)
			.set({ passwordHash })
			.where(eq(userIdentities.id, identityId));
	}

	/**
	 * Replaces a hash only if the expected one is still in the database. `false`: the hash is another
	 * one already, and nothing is written.
	 *
	 * It is for making a hash anew when a person signs in: what is written is the hash of the password
	 * they have just typed, and between the check and the writing the password could have been changed.
	 */
	async replacePasswordHash(
		identityId: string,
		expectedHash: string,
		nextHash: string,
	): Promise<boolean> {
		const replaced = await this.db
			.update(userIdentities)
			.set({ passwordHash: nextHash })
			.where(and(eq(userIdentities.id, identityId), eq(userIdentities.passwordHash, expectedHash)))
			.returning({ id: userIdentities.id });
		return replaced.length > 0;
	}

	/** `undefined`: there is no such user any more. */
	async updateUserName(userId: string, name: string): Promise<UserRow | undefined> {
		const [updated] = await this.db
			.update(users)
			.set({ name, updatedAt: new Date() })
			.where(eq(users.id, userId))
			.returning();
		return updated;
	}
}
