import { ErrorCode } from "@verstat/contract";
import { AppError } from "@verstat/server";
import { describe, expect, it } from "vitest";
import type { UserRow } from "../schema/index.js";
import { AuthErrorCode } from "../shared/error-code.js";
import type { AuthRepository, PasswordCredentials } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";
import { hashPassword } from "./password.js";
import type { SessionStore } from "./session-store.js";

// AuthRepository in memory. It behaves as the database does, the rule "the first user becomes the
// administrator of the platform" included.
class FakeAuthRepository {
	users: UserRow[] = [];
	identities = new Map<string, PasswordCredentials & { userId: string }>();
	private nextId = 1;

	async findUserByEmail(email: string): Promise<UserRow | undefined> {
		return this.users.find((u) => u.email === email);
	}

	async findUserById(id: string): Promise<UserRow | undefined> {
		return this.users.find((u) => u.id === id);
	}

	async findPasswordCredentials(userId: string): Promise<PasswordCredentials | undefined> {
		for (const identity of this.identities.values()) {
			if (identity.userId === userId) return identity;
		}
		return undefined;
	}

	async createUserWithPassword(email: string, passwordHash: string): Promise<UserRow> {
		if (this.users.some((u) => u.email === email)) {
			throw uniqueViolation();
		}
		const now = new Date();
		const user: UserRow = {
			id: `user-${this.nextId++}`,
			email,
			name: null,
			isPlatformAdmin: this.users.length === 0,
			emailVerifiedAt: null,
			createdAt: now,
			updatedAt: now,
		};
		this.users.push(user);
		const identityId = `identity-${user.id}`;
		this.identities.set(identityId, { identityId, userId: user.id, passwordHash });
		return user;
	}

	async updatePasswordHash(identityId: string, passwordHash: string): Promise<void> {
		const identity = this.identities.get(identityId);
		if (identity) identity.passwordHash = passwordHash;
	}

	async replacePasswordHash(
		identityId: string,
		expectedHash: string,
		nextHash: string,
	): Promise<boolean> {
		const identity = this.identities.get(identityId);
		if (!identity || identity.passwordHash !== expectedHash) return false;
		identity.passwordHash = nextHash;
		return true;
	}

	async updateUserName(userId: string, name: string): Promise<UserRow | undefined> {
		const user = this.users.find((u) => u.id === userId);
		if (user) user.name = name;
		return user;
	}
}

class FakeSessionStore {
	created: string[] = [];
	deleted: string[] = [];
	/** The calls "delete every session of the user but one". */
	deletedOthers: Array<{ userId: string; keepSessionId: string }> = [];

	/** What happens at the moment a session is given out: the gap that a parallel request falls into. */
	onCreate: (() => Promise<void>) | undefined;

	async create(userId: string) {
		await this.onCreate?.();
		this.created.push(userId);
		return { token: `token-for-${userId}`, session: { userId } };
	}

	async deleteByToken(token: string): Promise<void> {
		this.deleted.push(token);
	}

	async deleteOthers(userId: string, keepSessionId: string): Promise<void> {
		this.deletedOthers.push({ userId, keepSessionId });
	}
}

function createService() {
	const repository = new FakeAuthRepository();
	const sessions = new FakeSessionStore();
	const service = new AuthService(
		repository as unknown as AuthRepository,
		sessions as unknown as SessionStore,
	);
	return { service, repository, sessions };
}

/**
 * A broken uniqueness as it comes to the service: Drizzle wraps the error of the driver, the code of
 * PostgreSQL lies in `cause`, and the text of the wrapper has only the query.
 */
function uniqueViolation(): Error {
	const driverError = Object.assign(new Error("duplicate key value"), { code: "23505" });
	return new Error("Failed query: insert into users", { cause: driverError });
}

async function expectAppError(promise: Promise<unknown>, code: string): Promise<void> {
	const err = await promise.then(
		() => null,
		(e: unknown) => e,
	);
	expect(err).toBeInstanceOf(AppError);
	expect((err as AppError).code).toBe(code);
}

describe("AuthService.register", () => {
	it("creates a user and a session, and returns an AuthUser", async () => {
		const { service, sessions } = createService();
		const result = await service.register("owner@example.com", "secret-password");
		expect(result.user.email).toBe("owner@example.com");
		expect(result.token).toBeTruthy();
		expect(sessions.created).toHaveLength(1);
	});

	it("the first user is the administrator of the platform, the next ones aren't", async () => {
		const { service } = createService();
		const first = await service.register("owner@example.com", "secret-password");
		const second = await service.register("member@example.com", "secret-password");
		expect(first.user.isPlatformAdmin).toBe(true);
		expect(second.user.isPlatformAdmin).toBe(false);
	});

	it("an email for the second time → EMAIL_TAKEN", async () => {
		const { service } = createService();
		await service.register("owner@example.com", "secret-password");
		await expectAppError(
			service.register("owner@example.com", "another-password"),
			AuthErrorCode.EmailTaken,
		);
	});

	it("the second of two registrations at once → EMAIL_TAKEN, and not a 500", async () => {
		// Both requests passed the check beforehand, and it was the database that stopped the second.
		const { service, repository } = createService();
		await service.register("owner@example.com", "secret-password");
		repository.findUserByEmail = async () => undefined;

		await expectAppError(
			service.register("owner@example.com", "another-password"),
			AuthErrorCode.EmailTaken,
		);
	});

	it("any other error of the database at a registration goes up as it is", async () => {
		const { service, repository } = createService();
		const failure = new Error("connection terminated");
		repository.createUserWithPassword = async () => {
			throw failure;
		};

		await expect(service.register("owner@example.com", "secret-password")).rejects.toBe(failure);
	});

	it("doesn't keep the password as a plain text", async () => {
		const { service, repository } = createService();
		await service.register("owner@example.com", "secret-password");
		const [identity] = [...repository.identities.values()];
		expect(identity?.passwordHash).not.toContain("secret-password");
		expect(identity?.passwordHash).toMatch(/^pbkdf2-sha256\$/);
	});
});

describe("AuthService.login", () => {
	it("the right password → a session and an AuthUser", async () => {
		const { service } = createService();
		await service.register("owner@example.com", "secret-password");
		const result = await service.login("owner@example.com", "secret-password");
		expect(result.user.email).toBe("owner@example.com");
		expect(result.token).toBeTruthy();
	});

	it("a wrong password → INVALID_CREDENTIALS", async () => {
		const { service } = createService();
		await service.register("owner@example.com", "secret-password");
		await expectAppError(
			service.login("owner@example.com", "wrong-password"),
			AuthErrorCode.InvalidCredentials,
		);
	});

	it("an email that isn't there → the same INVALID_CREDENTIALS, which doesn't tell so", async () => {
		const { service } = createService();
		await expectAppError(
			service.login("nobody@example.com", "secret-password"),
			AuthErrorCode.InvalidCredentials,
		);
	});

	it("a hash with an old number of iterations is made anew, unnoticed", async () => {
		const { service, repository } = createService();
		const user = await repository.createUserWithPassword(
			"owner@example.com",
			await hashPassword("secret-password", 50_000),
		);
		await service.login("owner@example.com", "secret-password");
		const credentials = await repository.findPasswordCredentials(user.id);
		expect(credentials?.passwordHash).toMatch(/^pbkdf2-sha256\$100000\$/);
	});

	it("the password was changed during the signing in: the session is revoked, the entry refused", async () => {
		// The signing in has read the old hash and checked the password; the change of the password wrote
		// the new hash and revoked the sessions before the signing in gave out its own.
		const { service, repository, sessions } = createService();
		const { user } = await service.register("owner@example.com", "old-password");
		const newHash = await hashPassword("new-password");
		sessions.onCreate = async () => {
			sessions.onCreate = undefined;
			await repository.updatePasswordHash(`identity-${user.id}`, newHash);
		};

		await expectAppError(
			service.login("owner@example.com", "old-password"),
			AuthErrorCode.InvalidCredentials,
		);

		expect(sessions.deleted).toEqual([`token-for-${user.id}`]);
		const credentials = await repository.findPasswordCredentials(user.id);
		expect(credentials?.passwordHash).toBe(newHash);
	});

	it("making a hash anew doesn't put the old password back over the new one", async () => {
		// The hash is old by its number of iterations, and the password was changed between the check and
		// the writing.
		const { service, repository, sessions } = createService();
		const user = await repository.createUserWithPassword(
			"owner@example.com",
			await hashPassword("old-password", 50_000),
		);
		const newHash = await hashPassword("new-password");
		const replace = repository.replacePasswordHash.bind(repository);
		repository.replacePasswordHash = async (identityId, expectedHash, nextHash) => {
			await repository.updatePasswordHash(identityId, newHash);
			return replace(identityId, expectedHash, nextHash);
		};

		await expectAppError(
			service.login("owner@example.com", "old-password"),
			AuthErrorCode.InvalidCredentials,
		);

		const credentials = await repository.findPasswordCredentials(user.id);
		expect(credentials?.passwordHash).toBe(newHash);
		expect(sessions.deleted).toHaveLength(1);
	});
});

describe("AuthService.logout / me", () => {
	it("logout deletes the session by its token", async () => {
		const { service, sessions } = createService();
		await service.logout("some-token");
		expect(sessions.deleted).toEqual(["some-token"]);
	});

	it("me returns a user by the id, and UNAUTHORIZED for one that is gone", async () => {
		const { service } = createService();
		const { user } = await service.register("owner@example.com", "secret-password");
		expect((await service.me(user.id)).email).toBe("owner@example.com");
		await expectAppError(service.me("missing-id"), ErrorCode.Unauthorized);
	});
});

describe("AuthService.updateProfile / changePassword", () => {
	it("updateProfile changes the name of the user, and answers UNAUTHORIZED for one that is gone", async () => {
		const { service } = createService();
		const { user } = await service.register("owner@example.com", "secret-password");
		const updated = await service.updateProfile(user.id, "Olena Koval");
		expect(updated.name).toBe("Olena Koval");
		await expectAppError(service.updateProfile("missing-id", "Olena"), ErrorCode.Unauthorized);
	});

	it("changePassword with a wrong old password throws INVALID_CREDENTIALS", async () => {
		const { service, sessions } = createService();
		const { user } = await service.register("owner@example.com", "secret-password");
		await expectAppError(
			service.changePassword(user.id, "wrong-old-password", "new-secret-123", "session-current"),
			AuthErrorCode.InvalidCredentials,
		);
		// A refusal revokes nothing: the sessions live until the password has been changed.
		expect(sessions.deletedOthers).toEqual([]);
	});

	it("changePassword with the right password succeeds, and the new one is in force", async () => {
		const { service } = createService();
		const { user } = await service.register("owner@example.com", "secret-password");
		await service.changePassword(user.id, "secret-password", "new-secret-123", "session-current");
		const loginRes = await service.login("owner@example.com", "new-secret-123");
		expect(loginRes.user.id).toBe(user.id);
	});

	it("changePassword revokes every session of the user but the current one", async () => {
		const { service, sessions } = createService();
		const { user } = await service.register("owner@example.com", "secret-password");
		await service.changePassword(user.id, "secret-password", "new-secret-123", "session-current");
		expect(sessions.deletedOthers).toEqual([{ userId: user.id, keepSessionId: "session-current" }]);
	});
});
