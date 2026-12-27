import type { ApiErrorResponse, ApiResponse } from "@verstat/contract";
import { createApi } from "@verstat/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthErrorCode } from "../shared/error-code.js";
import type { AuthUser } from "../shared/user.js";
import { createIdentityStand, type IdentityStand } from "../test/identity-stand.js";
import { AuthRepository } from "./auth.repository.js";
import type { PasswordChanged } from "./auth.routes.js";
import { type AuthConfig, createAuth } from "./create-auth.js";

/** Sign-in as a project puts it together: a real database, the real guard, cookies. */
let stand: IdentityStand;

beforeAll(async () => {
	stand = await createIdentityStand();
});

afterAll(async () => {
	await stand.dispose();
});

function appWith(config: Partial<AuthConfig> = {}) {
	const app = createApi({
		trustedOrigins: [],
		auth: createAuth({ getDb: () => stand.db, ...config }),
	});
	return (method: string, path: string, body?: unknown, cookie = "") =>
		app.request(`/api/auth${path}`, {
			method,
			headers: { "content-type": "application/json", cookie },
			body: body === undefined ? null : JSON.stringify(body),
		});
}

const cookieOf = (response: Response): string =>
	response.headers.get("set-cookie")?.split(";")[0] ?? "";

const PASSWORD = "stand-pass-1";
let counter = 0;

/** A new user: their email and the cookie of their session. */
async function register(send: ReturnType<typeof appWith>) {
	counter += 1;
	const email = `person-${counter}@stand.test`;
	const response = await send("POST", "/register", { email, password: PASSWORD });
	expect(response.status).toBe(201);
	const { data } = (await response.json()) as ApiResponse<AuthUser>;
	return { email, user: data, cookie: cookieOf(response) };
}

describe("the answers of sign-in", () => {
	it("all are in the form of the contract, and the signing out has a body too", async () => {
		const send = appWith();
		const { email, user, cookie } = await register(send);
		expect(user).toMatchObject({ email, name: null });

		const me = await (await send("GET", "/me", undefined, cookie)).json();
		expect(me).toEqual({ data: user, meta: {} });

		const renamed = await (await send("PATCH", "/profile", { name: " Olena " }, cookie)).json();
		expect(renamed).toEqual({ data: { ...user, name: "Olena" }, meta: {} });

		const logout = await send("POST", "/logout", {}, cookie);
		expect(logout.status).toBe(200);
		expect(await logout.json()).toEqual({ data: { success: true }, meta: {} });
		expect((await send("GET", "/me", undefined, cookie)).status).toBe(401);
	});

	it("a refusal of a field is a code, and not a phrase", async () => {
		const send = appWith();
		const { cookie } = await register(send);
		const response = await send("PATCH", "/profile", { name: " " }, cookie);
		expect(response.status).toBe(400);
		const { error } = (await response.json()) as ApiErrorResponse;
		expect(error.details).toEqual([{ field: "name", code: "REQUIRED" }]);
	});

	it("a password too short to be a new one is a wrong one at a signing in, and not a wrong field", async () => {
		const send = appWith();
		const { email } = await register(send);
		const password = "short";

		const signingIn = await send("POST", "/login", { email, password });
		expect(signingIn.status).toBe(401);
		const { error } = (await signingIn.json()) as ApiErrorResponse;
		expect(error.code).toBe(AuthErrorCode.InvalidCredentials);

		const registering = await send("POST", "/register", { email: `new-${email}`, password });
		expect(registering.status).toBe(400);
	});

	it("the cookie has the name of the project", async () => {
		const send = appWith({ cookieName: "notes_session" });
		expect((await register(send)).cookie).toMatch(/^notes_session=/);
	});
});

describe("the prolonging of a session", () => {
	it("gives the cookie out again: a term moved in the database isn't seen by a browser", async () => {
		const send = appWith();
		const { user, cookie } = await register(send);
		expect((await send("GET", "/me", undefined, cookie)).headers.get("set-cookie")).toBeNull();

		await stand.raw("UPDATE sessions SET updated_at = $1 WHERE user_id = $2", [
			new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
			user.id,
		]);
		const renewed = await send("GET", "/me", undefined, cookie);
		expect(cookieOf(renewed)).toBe(cookie);
		expect(renewed.headers.get("set-cookie")).toContain("Max-Age=2592000");
	});
});

describe("the change of the password", () => {
	const change = (options?: Record<string, unknown>) => ({
		currentPassword: PASSWORD,
		newPassword: "stand-pass-2",
		options,
	});

	it("tells of itself after the other sessions are revoked, and hands the answers over as they are", async () => {
		const events: Array<PasswordChanged & { otherSession: number }> = [];
		const send = appWith({
			onPasswordChanged: async (event) => {
				const other = await send("GET", "/me", undefined, laptop);
				events.push({ ...event, otherSession: other.status });
			},
		});
		const { email, user, cookie } = await register(send);
		const laptop = cookieOf(await send("POST", "/login", { email, password: PASSWORD }));

		const response = await send("POST", "/change-password", change({ keep: true }), cookie);

		expect(response.status).toBe(200);
		expect(events).toEqual([
			{ db: stand.db, userId: user.id, options: { keep: true }, otherSession: 401 },
		]);
		expect((await send("GET", "/me", undefined, cookie)).status).toBe(200);
	});

	it("a wrong current password tells nobody", async () => {
		let calls = 0;
		const send = appWith({
			onPasswordChanged: async () => {
				calls += 1;
			},
		});
		const { cookie } = await register(send);
		const body = { ...change(), currentPassword: "wrong-pass-1" };
		expect((await send("POST", "/change-password", body, cookie)).status).toBe(401);
		expect(calls).toBe(0);
	});

	it("a failure of the listener is a failure of the answer, and not a 'done'", async () => {
		const send = appWith({
			onPasswordChanged: async () => {
				throw new Error("the connections aren't revoked");
			},
		});
		const { cookie } = await register(send);
		expect((await send("POST", "/change-password", change(), cookie)).status).toBe(500);
	});
});

describe("the first administrator", () => {
	it("is one, even if the first registrations came at once", async () => {
		const empty = await createIdentityStand();
		try {
			const users = await Promise.all(
				Array.from({ length: 5 }, (_, i) =>
					new AuthRepository(empty.db).createUserWithPassword(`first-${i}@stand.test`, "hash"),
				),
			);
			expect(users.filter((user) => user.isPlatformAdmin)).toHaveLength(1);
		} finally {
			await empty.dispose();
		}
	});
});
