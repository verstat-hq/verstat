import type { AuthUser } from "@verstat/auth";
import type { SessionPort } from "@verstat/auth/client";
import { sessions, type users } from "@verstat/auth/schema";
import { type AuthEnv, createAuth, personalRows } from "@verstat/auth/server";
import { createApi, type ServerDb } from "@verstat/server";
import { Hono } from "hono";
import { hc } from "hono/client";
import { describe, expect, expectTypeOf, it } from "vitest";

// The types as a project gets them: from the built package, by its own name, and not from the
// sources. The two can differ. The compiler unrolls an inferred type into the declarations, and
// something can be lost on the way that no test of the sources sees.

const app = createApi({
	trustedOrigins: [],
	auth: createAuth({
		getDb: (): ServerDb => {
			throw new Error("no database is needed in these checks");
		},
	}),
}).route(
	"/api/whoami",
	new Hono<AuthEnv>().get("/", (c) => c.json({ data: c.get("userId") }, 200)),
);
const client = hc<typeof app>("http://localhost");

describe("the declarations of the built package", () => {
	it("tell a client the body of every request of sign-in, and not `any`", () => {
		type Body<T extends (...args: never[]) => unknown> = Parameters<T>[0] extends {
			json: infer TBody;
		}
			? TBody
			: never;
		const { auth } = client.api;
		type Credentials = { email: string; password: string };

		expectTypeOf<Body<typeof auth.register.$post>>().toEqualTypeOf<Credentials>();
		expectTypeOf<Body<typeof auth.login.$post>>().toEqualTypeOf<Credentials>();
		expectTypeOf<Body<typeof auth.profile.$patch>>().toEqualTypeOf<{ name: string }>();
		expectTypeOf<Body<(typeof auth)["change-password"]["$post"]>>().toEqualTypeOf<{
			currentPassword: string;
			newPassword: string;
			options?: Record<string, unknown> | undefined;
		}>();

		// @ts-expect-error — a password is a string
		const wrong = () => client.api.auth.login.$post({ json: { email: "a@b.c", password: 1 } });
		expect(wrong).toBeTypeOf("function");
	});

	it("tell a client who has signed in", () => {
		const me = async () => (await client.api.auth.me.$get()).json();
		expectTypeOf<Awaited<ReturnType<typeof me>>["data"]>().toEqualTypeOf<AuthUser>();
	});

	it("give a handler the user of the session", () => {
		const me = async () => (await client.api.whoami.$get()).json();
		expectTypeOf<Awaited<ReturnType<typeof me>>>().toEqualTypeOf<{ data: string }>();
	});

	it("give the tables and the owner of the records", () => {
		expectTypeOf<typeof users.$inferSelect>().toEqualTypeOf<{
			id: string;
			email: string;
			name: string | null;
			isPlatformAdmin: boolean;
			emailVerifiedAt: Date | null;
			createdAt: Date;
			updatedAt: Date;
		}>();
		const own = personalRows(sessions.userId);
		expectTypeOf(own.visible).parameter(0).toEqualTypeOf<{ userId: string }>();
		expect(own.stamp({ userId: "u1" })).toEqual({ userId: "u1" });
	});

	it("let a port of a project have a user of its own, and leave out what its server can't do", () => {
		interface AppUser {
			id: string;
			role: "owner" | "guest";
		}
		const port: SessionPort<AppUser> = {
			me: async () => null,
			login: async () => ({ id: "u1", role: "owner" }),
			logout: async () => {},
		};
		expect(port.register).toBeUndefined();
	});

	it("close what the guard of sign-in stands on, and leave the way in open", async () => {
		const status = async (path: string, method = "GET") =>
			(await app.request(path, { method })).status;
		expect(await status("/api/whoami")).toBe(401);
		expect(await status("/api/auth/me")).toBe(401);
		expect(await status("/api/auth/login", "POST")).toBe(400);
	});
});
