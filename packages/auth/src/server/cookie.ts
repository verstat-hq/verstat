import { trustsProxy } from "@verstat/server";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { SESSION_TTL_MS } from "./session-store.js";

/*
 * The cookie of a session belongs to one host always, and over HTTPS has the prefix `__Host-` too.
 *
 * Why the prefix. A cookie of one host doesn't go to the neighboring subdomains by itself, but a
 * neighboring subdomain can plant one of its own: a page on any `*.example.com` sets a cookie of the
 * same name for `Domain=example.com` with a narrow path, the browser sends it first, and the request
 * goes under somebody else's session. A cookie with the prefix `__Host-` is taken by a browser only
 * for one host, with `Secure` and `Path=/`, so it can't be planted from a neighbor, and over HTTPS the
 * server doesn't read a cookie without the prefix at all.
 *
 * Over HTTP there is no prefix: `__Host-` demands `Secure`, and development goes over
 * `http://localhost`. There is nobody to plant a cookie there.
 *
 * So one cookie for a whole domain, for a front end and an API on different subdomains, can't be: the
 * prefix excludes it.
 */

/**
 * Whether a request came over HTTPS, as the browser sees it, and not the process.
 *
 * For Node behind a reverse proxy the two differ: the proxy takes TLS off and goes to the process
 * over `http`, so `c.req.url` is wrong, and the cookie would go out without `Secure` and without the
 * prefix. Nothing fails then: the cookie can just be seen on an open channel.
 *
 * The sign is taken from `X-Forwarded-Proto`, but only when the application has said so, by
 * `trustProxy` of `configureServer`. The header comes from the client: without a proxy that
 * overwrites it, any request could call itself protected. So neither of two simpler ways will do:
 *
 * - to believe the header always: it is forged by one line;
 * - to look at `NODE_ENV` or at the mode of the build: it is wrong both ways. A server in production
 *   without a proxy would send `Secure` over `http`, the cookie wouldn't be kept, and nobody could
 *   sign in; one in development over `https` wouldn't send it.
 *
 * A list of values, `https, http`, is read by its first one, that of the proxy nearest to the client.
 */
function isSecureRequest(c: Context): boolean {
	if (new URL(c.req.url).protocol === "https:") return true;
	if (!trustsProxy()) return false;
	return c.req.header("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase() === "https";
}

/** The cookie of a session under the name of the project: to read, to set, to remove. */
export interface SessionCookie {
	read(c: Context): string | undefined;
	set(c: Context, token: string): void;
	clear(c: Context): void;
}

/**
 * The name comes from the project, `cookieName` of `createAuth`: a cookie of the same name from a
 * neighbor on the same host would come beside the real one, and the server would take the first. It
 * shows in development too: `localhost` is one for all the projects of a machine, and a cookie doesn't
 * tell the ports apart.
 */
export function createSessionCookie(name: string): SessionCookie {
	return {
		read(c) {
			// Over HTTPS only with the prefix: a neighboring subdomain could have planted one without it.
			return isSecureRequest(c) ? getCookie(c, name, "host") : getCookie(c, name);
		},
		set(c, token) {
			const attributes = {
				httpOnly: true,
				sameSite: "Lax",
				path: "/",
				maxAge: SESSION_TTL_MS / 1000,
			} as const;
			if (!isSecureRequest(c)) {
				setCookie(c, name, token, attributes);
				return;
			}
			// `prefix: "host"` sets `Secure` and `Path=/`, and drops `Domain`, by itself.
			setCookie(c, name, token, { ...attributes, prefix: "host" });
			// A cookie without the prefix isn't read any more, so it isn't left to the browser.
			deleteCookie(c, name, { path: "/" });
		},
		clear(c) {
			if (isSecureRequest(c)) deleteCookie(c, name, { prefix: "host" });
			deleteCookie(c, name, { path: "/" });
		},
	};
}
