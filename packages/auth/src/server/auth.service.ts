import { ErrorCode } from "@verstat/contract";
import { AppError, isUniqueViolation } from "@verstat/server";
import { toIsoDateTime } from "@verstat/values";
import type { UserRow } from "../schema/index.js";
import { AuthErrorCode } from "../shared/error-code.js";
import type { AuthUser } from "../shared/user.js";
import type { AuthRepository } from "./auth.repository.js";
import { hashPassword, verifyPassword } from "./password.js";
import type { SessionStore } from "./session-store.js";

export interface AuthResult {
	user: AuthUser;
	token: string;
}

export class AuthService {
	constructor(
		private readonly repository: AuthRepository,
		private readonly sessions: SessionStore,
	) {}

	async register(email: string, password: string): Promise<AuthResult> {
		const existing = await this.repository.findUserByEmail(email);
		if (existing) throw emailTaken();

		const passwordHash = await hashPassword(password);
		let user: UserRow;
		try {
			user = await this.repository.createUserWithPassword(email, passwordHash);
		} catch (err) {
			// Two registrations at once: the uniqueness of `users.email` stands behind the check above. It
			// is told by the code of the error and not by its text: Drizzle hides the error of the driver
			// in `cause`, and the text of its wrapper doesn't say "unique" at all, so the one that came
			// second would get a 500 and not a refusal.
			if (isUniqueViolation(err)) throw emailTaken();
			throw err;
		}
		const { token } = await this.sessions.create(user.id);
		return { user: toAuthUser(user), token };
	}

	async login(email: string, password: string): Promise<AuthResult> {
		const user = await this.repository.findUserByEmail(email);
		const credentials = user ? await this.repository.findPasswordCredentials(user.id) : undefined;

		if (!user || !credentials) {
			// The answer takes as long as a real check does, so the time doesn't tell whether there is such
			// an email.
			await hashPassword(password);
			throw invalidCredentials();
		}

		const check = await verifyPassword(password, credentials.passwordHash);
		if (!check.valid) throw invalidCredentials();

		// The hash under which this signing in is lawful: the one that was read, or the one that takes its
		// place below.
		let acceptedHash = credentials.passwordHash;

		// The number of iterations has grown since the hash was made, so it is made anew, unnoticed by the
		// person. The replacement has a condition: while the check was going on, the password could have
		// been changed, and writing without a condition would put the old one back over the new.
		if (check.needsRehash) {
			const rehashed = await hashPassword(password);
			const replaced = await this.repository.replacePasswordHash(
				credentials.identityId,
				credentials.passwordHash,
				rehashed,
			);
			if (replaced) acceptedHash = rehashed;
		}

		const { token } = await this.sessions.create(user.id);

		// A change of the password revokes the sessions that exist at its moment. A signing in that had read
		// the hash before the change gives out a session after the revoking, and it would outlive the very
		// change made against it. So the hash is read again after the session is given out: if it is another
		// one, the session is revoked and the signing in refused. The order "give out, then read again" covers
		// both cases: a session given out before the revoking is removed by the revoking itself, and one given
		// out after it by this check, since the new hash is written before the revoking.
		const current = await this.repository.findPasswordCredentials(user.id);
		if (current?.passwordHash !== acceptedHash) {
			await this.sessions.deleteByToken(token);
			throw invalidCredentials();
		}

		return { user: toAuthUser(user), token };
	}

	async logout(token: string): Promise<void> {
		await this.sessions.deleteByToken(token);
	}

	async me(userId: string): Promise<AuthUser> {
		const user = await this.repository.findUserById(userId);
		if (!user) throw new AppError(ErrorCode.Unauthorized, 401);
		return toAuthUser(user);
	}

	async updateProfile(userId: string, name: string): Promise<AuthUser> {
		const updated = await this.repository.updateUserName(userId, name);
		if (!updated) throw new AppError(ErrorCode.Unauthorized, 401);
		return toAuthUser(updated);
	}

	/**
	 * A change of the password revokes every session of the user but the one it is made from: a
	 * password is changed because of a leak too, and an access opened by the old one mustn't stay. The
	 * current session stays: whoever has just proved that they know the password mustn't be thrown out.
	 *
	 * The two writings aren't one transaction on purpose. `login` relies on the new hash being seen by
	 * others before the sessions are revoked; in a transaction both would be seen at once, and a session
	 * given out in between would outlive the change.
	 */
	async changePassword(
		userId: string,
		currentPassword: string,
		newPassword: string,
		currentSessionId: string,
	): Promise<void> {
		const credentials = await this.repository.findPasswordCredentials(userId);
		if (!credentials) throw invalidCredentials();

		const check = await verifyPassword(currentPassword, credentials.passwordHash);
		if (!check.valid) throw invalidCredentials();

		const newHash = await hashPassword(newPassword);
		await this.repository.updatePasswordHash(credentials.identityId, newHash);
		await this.sessions.deleteOthers(userId, currentSessionId);
	}
}

function emailTaken(): AppError {
	return new AppError(AuthErrorCode.EmailTaken, 409, "Email is already registered");
}

// One refusal for "no such email" and for "a wrong password": which of them it was isn't told.
function invalidCredentials(): AppError {
	return new AppError(AuthErrorCode.InvalidCredentials, 401, "Invalid email or password");
}

export function toAuthUser(user: UserRow): AuthUser {
	return {
		id: user.id,
		email: user.email,
		name: user.name,
		isPlatformAdmin: user.isPlatformAdmin,
		createdAt: toIsoDateTime(user.createdAt.toISOString()),
	};
}
