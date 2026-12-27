import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createIdentityStand, type IdentityStand } from "../test/identity-stand.js";
import { SESSION_TTL_MS, SessionStore } from "./session-store.js";

/**
 * The store of sessions on a real database, on the schema of the pattern.
 *
 * The rows are made by plain SQL: what is checked is what the store has done to the table, and that
 * mustn't depend on the same layer as the code that is checked.
 */
let stand: IdentityStand;

beforeAll(async () => {
	stand = await createIdentityStand();
});

afterAll(async () => {
	await stand.dispose();
});

const DAY_MS = 24 * 60 * 60 * 1000;

async function insertSession(userId: string, expiresAt: Date): Promise<string> {
	const id = `session-${Math.random().toString(36).slice(2, 10)}`;
	const now = new Date();
	await stand.raw(
		"INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $5)",
		[id, userId, `hash-${id}`, expiresAt, now],
	);
	return id;
}

async function sessionIds(): Promise<string[]> {
	const rows = await stand.raw<{ id: string }>("SELECT id FROM sessions");
	return rows.map((row) => row.id);
}

describe("SessionStore.deleteOthers: the change of a password", () => {
	it("deletes every session of the user but the one kept, and touches nobody else's", async () => {
		const owner = await stand.seedUser();
		const other = await stand.seedUser();
		const tomorrow = new Date(Date.now() + DAY_MS);
		const current = await insertSession(owner, tomorrow);
		const laptop = await insertSession(owner, tomorrow);
		const phone = await insertSession(owner, tomorrow);
		const someoneElse = await insertSession(other, tomorrow);

		await new SessionStore(stand.db).deleteOthers(owner, current);

		const ids = await sessionIds();
		expect(ids).toContain(current);
		expect(ids).not.toContain(laptop);
		expect(ids).not.toContain(phone);
		expect(ids).toContain(someoneElse);
	});
});

describe("SessionStore.create: the cleaning up of expired sessions", () => {
	it("deletes the expired sessions of everybody, and touches none that is alive", async () => {
		const owner = await stand.seedUser();
		const other = await stand.seedUser();
		const expiredOwn = await insertSession(owner, new Date(Date.now() - DAY_MS));
		const expiredOther = await insertSession(other, new Date(Date.now() - DAY_MS));
		const alive = await insertSession(other, new Date(Date.now() + DAY_MS));

		const { session } = await new SessionStore(stand.db).create(owner);

		const ids = await sessionIds();
		expect(ids).not.toContain(expiredOwn);
		expect(ids).not.toContain(expiredOther);
		expect(ids).toContain(alive);
		expect(ids).toContain(session.id);
	});
});

describe("SessionStore.validate: the prolonging", () => {
	/** Gives a session out, and moves its last prolonging into the past. */
	async function issuedAgo(agoMs: number): Promise<{ store: SessionStore; token: string }> {
		const store = new SessionStore(stand.db);
		const { token, session } = await store.create(await stand.seedUser());
		const then = new Date(Date.now() - agoMs);
		await stand.raw("UPDATE sessions SET updated_at = $1, expires_at = $2 WHERE id = $3", [
			then,
			new Date(then.getTime() + SESSION_TTL_MS),
			session.id,
		]);
		return { store, token };
	}

	it("after a day moves the term and says so, once", async () => {
		const { store, token } = await issuedAgo(2 * DAY_MS);

		const first = await store.validate(token);
		expect(first?.isRenewed).toBe(true);
		expect(first?.session.expiresAt.getTime()).toBeGreaterThan(Date.now() + 29 * DAY_MS);
		expect((await store.validate(token))?.isRenewed).toBe(false);
	});

	it("doesn't touch a fresh session, and doesn't take an expired one", async () => {
		const fresh = await issuedAgo(60_000);
		expect((await fresh.store.validate(fresh.token))?.isRenewed).toBe(false);

		const expired = await issuedAgo(SESSION_TTL_MS + DAY_MS);
		expect(await expired.store.validate(expired.token)).toBeNull();
	});
});
