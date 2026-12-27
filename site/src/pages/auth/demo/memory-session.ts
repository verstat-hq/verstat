import { ApiError } from "@verstat/api-client";
import { AuthErrorCode, type AuthUser } from "@verstat/auth";
import type { SessionPort } from "@verstat/auth/client";
import { TransportErrorCode } from "@verstat/contract";
import { type IsoDateTime, toIsoDateTime } from "@verstat/values";

/** The password of the made-up account: the page tells it to the reader. */
export const DEMO_EMAIL = "olena@example.com";
export const DEMO_PASSWORD = "demo-password";

interface Account {
	user: AuthUser;
	password: string;
}

function newUser(email: string, name: string | null, createdAt: IsoDateTime): AuthUser {
	return { id: email, email, name, isPlatformAdmin: false, createdAt };
}

/**
 * A server of sign-in inside the page: accounts in memory, one browser, and nothing that leaves the
 * page. A reader may end its session, or make it silent, to see what the screens say then.
 */
export class MemorySession implements Required<SessionPort> {
	isReachable = true;
	delay = 400;
	private current: Account | null = null;
	private readonly accounts = new Map<string, Account>([
		[
			DEMO_EMAIL,
			{
				user: newUser(DEMO_EMAIL, "Olena", toIsoDateTime("2026-09-01T10:00:00.000Z")),
				password: DEMO_PASSWORD,
			},
		],
	]);

	/** The session ends on the server, as after a change of the password on another device. */
	endSession(): void {
		this.current = null;
	}

	async me(): Promise<AuthUser | null> {
		await this.answer();
		return this.current?.user ?? null;
	}

	async login(email: string, password: string): Promise<AuthUser> {
		await this.answer();
		const account = this.accounts.get(email);
		if (account?.password !== password) throw refusal(AuthErrorCode.InvalidCredentials, 401);
		this.current = account;
		return account.user;
	}

	async logout(): Promise<void> {
		await this.answer();
		this.current = null;
	}

	async register(email: string, password: string): Promise<AuthUser> {
		await this.answer();
		if (this.accounts.has(email)) throw refusal(AuthErrorCode.EmailTaken, 409);
		const user = newUser(email, null, toIsoDateTime(new Date().toISOString()));
		this.current = { user, password };
		this.accounts.set(email, this.current);
		return user;
	}

	async updateProfile(name: string): Promise<AuthUser> {
		const account = await this.signedIn();
		account.user = { ...account.user, name };
		return account.user;
	}

	async changePassword(currentPassword: string, newPassword: string): Promise<void> {
		const account = await this.signedIn();
		if (account.password !== currentPassword) {
			throw refusal(AuthErrorCode.InvalidCredentials, 401);
		}
		account.password = newPassword;
	}

	private async signedIn(): Promise<Account> {
		await this.answer();
		if (!this.current) throw refusal("UNAUTHORIZED", 401);
		return this.current;
	}

	private async answer(): Promise<void> {
		await new Promise((resolve) => setTimeout(resolve, this.delay));
		if (!this.isReachable) throw refusal(TransportErrorCode.NetworkError);
	}
}

function refusal(code: string, status?: number): ApiError {
	return new ApiError(code, code, status);
}
