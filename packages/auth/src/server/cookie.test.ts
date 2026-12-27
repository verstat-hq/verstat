import { configureServer } from "@verstat/server";
import { Hono } from "hono";
import { afterEach, describe, expect, it } from "vitest";
import { createSessionCookie } from "./cookie.js";

/**
 * The attributes of the cookie of a session. No database is needed: what is checked is what `set`
 * puts into the header, and what `read` takes from it.
 *
 * **Why a test.** Every property of a cookie breaks in silence, and not where it is changed. The
 * prefix `__Host-` holds back a cookie planted from a neighboring subdomain, where other projects may
 * stand: without it a request could go under somebody else's session, and from the outside that looks
 * like an application that works. `Secure` behind a proxy hangs on `trustProxy`: the process sees
 * `http`, and without the leave to believe the header the flag and the prefix just vanish, and the
 * cookie goes over an open channel.
 */
function appWith(config: { name?: string; trustProxy?: boolean }) {
	configureServer({ trustProxy: config.trustProxy });
	const cookie = createSessionCookie(config.name ?? "session");
	return new Hono()
		.get("/set", (c) => {
			cookie.set(c, "token-value");
			return c.body(null, 204);
		})
		.get("/clear", (c) => {
			cookie.clear(c);
			return c.body(null, 204);
		})
		.get("/read", (c) => c.text(cookie.read(c) ?? "none"));
}

type Attrs = Map<string, string | true>;

/** Every `Set-Cookie` of an answer, by its name and its attributes; a bare flag gets `true`. */
async function setCookies(
	config: { name?: string; trustProxy?: boolean },
	url: string,
	headers: Record<string, string> = {},
): Promise<Map<string, Attrs>> {
	const res = await appWith(config).request(url, { headers });
	const cookies = new Map<string, Attrs>();
	for (const header of res.headers.getSetCookie()) {
		const [pair = "", ...parts] = header.split(";");
		const [cookieName = "", ...value] = pair.trim().split("=");
		const attrs: Attrs = new Map([["value", value.join("=")]]);
		for (const part of parts) {
			const [rawKey = "", ...rest] = part.trim().split("=");
			attrs.set(rawKey.toLowerCase(), rest.length > 0 ? rest.join("=") : true);
		}
		cookies.set(cookieName, attrs);
	}
	return cookies;
}

async function read(url: string, cookie: string, headers: Record<string, string> = {}) {
	const res = await appWith({ name: "notes_session", trustProxy: true }).request(url, {
		headers: { cookie, ...headers },
	});
	return res.text();
}

afterEach(() => {
	// The setting is one for the module, or what one test sets would leak into the next.
	configureServer({});
});

describe("over HTTPS: __Host-", () => {
	it("the name has the prefix, with Secure, Path=/ and no Domain", async () => {
		const cookies = await setCookies({ name: "notes_session" }, "https://notes.example.com/set");
		const session = cookies.get("__Host-notes_session");
		expect(session?.get("value")).toBe("token-value");
		expect(session?.has("secure")).toBe(true);
		expect(session?.get("path")).toBe("/");
		expect(session?.has("domain")).toBe(false);
		expect(session?.has("httponly")).toBe(true);
		expect(session?.get("samesite")).toBe("Lax");
	});

	it("setting it removes a former cookie without the prefix too: that one isn't read any more", async () => {
		const cookies = await setCookies({ name: "notes_session" }, "https://notes.example.com/set");
		expect(cookies.get("notes_session")?.get("max-age")).toBe("0");
	});

	it("behind a proxy, trustProxy with X-Forwarded-Proto=https gives the prefix", async () => {
		const cookies = await setCookies({ trustProxy: true }, "http://127.0.0.1:3000/set", {
			"x-forwarded-proto": "https",
		});
		expect(cookies.get("__Host-session")?.has("secure")).toBe(true);
	});

	it("only a cookie with the prefix is read: one planted without it is no session", async () => {
		// A neighboring subdomain sets `notes_session` for the whole domain with a narrow path, and the
		// browser sends it first. With the prefix it can't be set, and without it the server doesn't read it.
		const forwarded = { "x-forwarded-proto": "https" };
		expect(
			await read(
				"http://127.0.0.1:3000/read",
				"notes_session=tossed; __Host-notes_session=mine",
				forwarded,
			),
		).toBe("mine");
		expect(await read("http://127.0.0.1:3000/read", "notes_session=tossed", forwarded)).toBe(
			"none",
		);
	});

	it("removing takes away both, the one with the prefix and the former one", async () => {
		const cookies = await setCookies({ name: "notes_session" }, "https://notes.example.com/clear");
		expect(cookies.get("__Host-notes_session")?.get("max-age")).toBe("0");
		expect(cookies.get("__Host-notes_session")?.has("secure")).toBe(true);
		expect(cookies.get("notes_session")?.get("max-age")).toBe("0");
	});
});

describe("over HTTP: development on one machine", () => {
	it("no prefix and no Secure: __Host- demands Secure, and http has none", async () => {
		const cookies = await setCookies({}, "http://localhost:3000/set");
		const session = cookies.get("session");
		expect(session?.get("value")).toBe("token-value");
		expect(session?.has("secure")).toBe(false);
		expect(session?.has("domain")).toBe(false);
		expect(cookies.has("__Host-session")).toBe(false);
	});

	it("a cookie without the prefix is read", async () => {
		expect(await read("http://localhost:3000/read", "notes_session=mine")).toBe("mine");
	});
});

describe("the flag Secure and the prefix behind a proxy", () => {
	it("a direct https has Secure without any trustProxy", async () => {
		const cookies = await setCookies({}, "https://notes.example.com/set");
		expect(cookies.get("__Host-session")?.has("secure")).toBe(true);
	});

	it("the same header WITHOUT trustProxy is ignored", async () => {
		// Anybody can send the header: to believe it with no proxy before the process is to give Secure
		// at the client's request.
		const cookies = await setCookies({ trustProxy: false }, "http://127.0.0.1:3000/set", {
			"x-forwarded-proto": "https",
		});
		expect(cookies.get("session")?.has("secure")).toBe(false);
		expect(cookies.has("__Host-session")).toBe(false);
	});

	it("a list of protocols from a chain of proxies is read by its first value", async () => {
		const cookies = await setCookies({ trustProxy: true }, "http://127.0.0.1:3000/set", {
			"x-forwarded-proto": "https, http",
		});
		expect(cookies.get("__Host-session")?.has("secure")).toBe(true);
	});

	it("http behind a proxy stays without Secure and without the prefix", async () => {
		const cookies = await setCookies({ trustProxy: true }, "http://127.0.0.1:3000/set", {
			"x-forwarded-proto": "http",
		});
		expect(cookies.get("session")?.has("secure")).toBe(false);
	});
});
