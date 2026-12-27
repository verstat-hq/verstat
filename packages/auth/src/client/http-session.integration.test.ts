import { ApiError, configureApiClient, FetchApiClient } from "@verstat/api-client";
import { createApi } from "@verstat/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createAuth } from "../server/create-auth.js";
import { AuthErrorCode } from "../shared/error-code.js";
import { createIdentityStand, type IdentityStand } from "../test/identity-stand.js";
import { httpSession } from "./http-session.js";

/**
 * The client of sign-in against the real routes: both halves live in one package, and the only place
 * where they can part, by an address or by the form of an answer, is here, before a test. `fetch` is
 * replaced by a call of the application, and carries the cookie as a browser does.
 */
let stand: IdentityStand;

beforeAll(async () => {
	stand = await createIdentityStand();
});

afterAll(async () => {
	await stand.dispose();
});

afterEach(() => {
	vi.unstubAllGlobals();
});

function browser() {
	const answers: Array<Record<string, unknown>> = [];
	const app = createApi({
		trustedOrigins: [],
		auth: createAuth({
			getDb: () => stand.db,
			onPasswordChanged: async ({ options }) => {
				answers.push(options);
			},
		}),
	});
	let cookie = "";
	vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
		const headers = { ...(init.headers as Record<string, string>), cookie };
		const response = await app.request(url, { ...init, headers });
		cookie = response.headers.get("set-cookie")?.split(";")[0] ?? cookie;
		return response;
	});
	const onUnauthorized = vi.fn();
	configureApiClient({
		client: new FetchApiClient({ baseUrl: "http://app.test", onUnauthorized }),
	});
	return { answers, onUnauthorized };
}

const { me, login, logout, register, updateProfile, changePassword } = httpSession as Required<
	typeof httpSession
>;

describe("httpSession against a real server", () => {
	it("a registration, the name, the change of the password, signing out and in", async () => {
		const { answers } = browser();
		expect(await me()).toBeNull();

		const user = await register("olena@stand.test", "stand-pass-1");
		expect(user).toMatchObject({ email: "olena@stand.test", name: null });
		expect(await me()).toEqual(user);
		expect((await updateProfile("Olena")).name).toBe("Olena");

		await changePassword("stand-pass-1", "stand-pass-2", { keep: true });
		expect(answers).toEqual([{ keep: true }]);

		await logout();
		expect(await me()).toBeNull();
		expect((await login("olena@stand.test", "stand-pass-2")).id).toBe(user.id);
	});

	it("a refusal comes by its code", async () => {
		browser();
		await register("petro@stand.test", "stand-pass-1");
		const refusal = login("petro@stand.test", "wrong-pass-1");
		await expect(refusal).rejects.toBeInstanceOf(ApiError);
		await expect(refusal).rejects.toMatchObject({ code: AuthErrorCode.InvalidCredentials });
		await expect(register("petro@stand.test", "stand-pass-1")).rejects.toMatchObject({
			code: AuthErrorCode.EmailTaken,
		});
	});
});
