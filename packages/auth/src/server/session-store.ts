import { createHash, randomBytes } from "node:crypto";
import type { ServerDb } from "@verstat/server";
import { and, eq, lte, ne } from "drizzle-orm";
import { type SessionRow, sessions } from "../schema/index.js";

/** How long a session lives after the last visit: 30 days. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
/** A session is prolonged no more often than once a day. */
export const SESSION_RENEW_AFTER_MS = 24 * 60 * 60 * 1000;

/** The token of a session: 256 random bits. The cookie has the token, the database its SHA-256. */
function generateSessionToken(): string {
	return randomBytes(32).toString("hex");
}

function hashSessionToken(token: string): string {
	return createHash("sha256").update(token).digest("hex");
}

/** A session in force, and whether this request has prolonged it. */
export interface ValidSession {
	session: SessionRow;
	/**
	 * The term in the database has moved: the cookie of the browser has to be given out again, or it
	 * runs out at the old one.
	 */
	isRenewed: boolean;
}

/** The store of sessions: giving out, checking with prolonging, and revoking. */
export class SessionStore {
	constructor(private readonly db: ServerDb) {}

	async create(userId: string): Promise<{ token: string; session: SessionRow }> {
		const token = generateSessionToken();
		const tokenHash = hashSessionToken(token);
		const now = Date.now();
		await this.deleteExpired(now);
		const [session] = (await this.db
			.insert(sessions)
			.values({ userId, tokenHash, expiresAt: new Date(now + SESSION_TTL_MS) })
			.returning()) as [SessionRow];
		return { token, session };
	}

	/**
	 * The cleaning up when a session is given out. `validate` deletes an expired session only when
	 * somebody comes with it, and nobody comes with one that was left: without this, the table would
	 * gather every session that ended with a closed tab and not with a signing out. A session is given
	 * out seldom, at a signing in and a registration, and one `DELETE` over the table then costs less
	 * than a job of its own in the background. The bound is that of `validate`: a session has expired
	 * when its term isn't later than now.
	 */
	private async deleteExpired(now: number): Promise<void> {
		await this.db.delete(sessions).where(lte(sessions.expiresAt, new Date(now)));
	}

	/**
	 * Checks a session, and prolongs it when it is time: the database is written to no more often than
	 * once in `SESSION_RENEW_AFTER_MS`, by the row that has been read, with no query more.
	 */
	async validate(token: string): Promise<ValidSession | null> {
		const tokenHash = hashSessionToken(token);
		const [session] = await this.db
			.select()
			.from(sessions)
			.where(eq(sessions.tokenHash, tokenHash))
			.limit(1);
		if (!session) return null;

		const now = Date.now();
		if (session.expiresAt.getTime() <= now) {
			await this.db.delete(sessions).where(eq(sessions.id, session.id));
			return null;
		}
		if (now - session.updatedAt.getTime() > SESSION_RENEW_AFTER_MS) {
			const expiresAt = new Date(now + SESSION_TTL_MS);
			await this.db.update(sessions).set({ expiresAt }).where(eq(sessions.id, session.id));
			return { session: { ...session, expiresAt }, isRenewed: true };
		}
		return { session, isRenewed: false };
	}

	async deleteByToken(token: string): Promise<void> {
		const tokenHash = hashSessionToken(token);
		await this.db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
	}

	/**
	 * Deletes every session of a user but one, that from which they act now. It is for the change of a
	 * password: it is changed because of a leak too, and an access opened by the old one on somebody
	 * else's device mustn't outlive it.
	 */
	async deleteOthers(userId: string, keepSessionId: string): Promise<void> {
		await this.db
			.delete(sessions)
			.where(and(eq(sessions.userId, userId), ne(sessions.id, keepSessionId)));
	}
}
