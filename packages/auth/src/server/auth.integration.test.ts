import { AppError } from "@verstat/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthErrorCode } from "../shared/error-code.js";
import { createIdentityStand, type IdentityStand } from "../test/identity-stand.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";
import { SessionStore } from "./session-store.js";

/**
 * Signing in and registering on a real database, on the schema of the pattern.
 *
 * The tests of the service beside this file stand on a stub of the repository, and an error of the
 * database has to be made up there. Here it is a real one: what is checked is that the service knows
 * a refusal of PostgreSQL wrapped by Drizzle, which a stub can't prove.
 */
let stand: IdentityStand;

beforeAll(async () => {
	stand = await createIdentityStand();
});

afterAll(async () => {
	await stand.dispose();
});

function serviceOver(repository: AuthRepository): AuthService {
	return new AuthService(repository, new SessionStore(stand.db));
}

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
	const error = await promise.then(
		() => undefined,
		(reason: unknown) => reason,
	);
	return error instanceof AppError ? error.code : undefined;
}

describe("AuthService.register: two at once on a real database", () => {
	it("a writing stopped by the uniqueness of the email answers EMAIL_TAKEN", async () => {
		const repository = new AuthRepository(stand.db);
		await serviceOver(repository).register("race@stand.test", "secret-password");

		// The check beforehand "doesn't see" the email taken: so it looks to the one that came second.
		const blind = new AuthRepository(stand.db);
		blind.findUserByEmail = async () => undefined;

		expect(await codeOf(serviceOver(blind).register("race@stand.test", "other-password"))).toBe(
			AuthErrorCode.EmailTaken,
		);
	});

	it("of two registrations of one email at once exactly one passes", async () => {
		const service = serviceOver(new AuthRepository(stand.db));

		const results = await Promise.allSettled([
			service.register("twins@stand.test", "secret-password"),
			service.register("twins@stand.test", "secret-password"),
		]);

		const rejected = results.filter((result) => result.status === "rejected");
		expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
		expect(rejected).toHaveLength(1);
		expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(AppError);
		expect(((rejected[0] as PromiseRejectedResult).reason as AppError).code).toBe(
			AuthErrorCode.EmailTaken,
		);

		const rows = await stand.raw("SELECT id FROM users WHERE email = $1", ["twins@stand.test"]);
		expect(rows).toHaveLength(1);
	});
});

describe("AuthRepository.replacePasswordHash", () => {
	it("replaces the hash while the expected one is there, and refuses when it is another one", async () => {
		const repository = new AuthRepository(stand.db);
		const user = await repository.createUserWithPassword("rehash@stand.test", "hash-old");
		const credentials = await repository.findPasswordCredentials(user.id);
		if (!credentials) throw new Error("a user just created has no password");

		expect(
			await repository.replacePasswordHash(credentials.identityId, "hash-old", "hash-rehashed"),
		).toBe(true);
		expect(
			await repository.replacePasswordHash(credentials.identityId, "hash-old", "hash-stale"),
		).toBe(false);

		expect((await repository.findPasswordCredentials(user.id))?.passwordHash).toBe("hash-rehashed");
	});
});

describe("AuthService.login: the password is changed in the middle", () => {
	it("a session given out after the change doesn't stay in the database", async () => {
		const repository = new AuthRepository(stand.db);
		const sessions = new SessionStore(stand.db);
		const service = new AuthService(repository, sessions);
		const { user } = await service.register("midway@stand.test", "old-password");
		await stand.raw("DELETE FROM sessions WHERE user_id = $1", [user.id]);

		// The change comes exactly between the check of the password and the giving out of a session.
		const create = sessions.create.bind(sessions);
		sessions.create = async (userId: string) => {
			sessions.create = create;
			const credentials = await repository.findPasswordCredentials(userId);
			if (!credentials) throw new Error("the password vanished in the middle of the test");
			await repository.updatePasswordHash(credentials.identityId, "hash-of-new-password");
			return create(userId);
		};

		expect(await codeOf(service.login("midway@stand.test", "old-password"))).toBe(
			AuthErrorCode.InvalidCredentials,
		);
		expect(await stand.raw("SELECT id FROM sessions WHERE user_id = $1", [user.id])).toHaveLength(
			0,
		);
	});
});
