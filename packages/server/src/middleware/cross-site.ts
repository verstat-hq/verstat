import { ErrorCode } from "@verstat/contract";
import type { MiddlewareHandler } from "hono";
import { createMiddleware } from "hono/factory";
import { AppError } from "../errors/app-error.js";

/**
 * The methods that change nothing: the guard lets them through.
 *
 * `QUERY` changes nothing either, and is left out on purpose: a foreign site can't send it without
 * the consent of CORS, and one's own front end passes the guard anyway. There is nothing to win by
 * weakening the guard for the meaning of a method.
 */
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Refuses the changing requests that a browser has sent from another site: a protection from CSRF.
 *
 * **Why, if a cookie is `SameSite=Lax` already.** For `Lax` a site is a registered domain, so all
 * the subdomains of `example.com` are one site. A page of `blog.example.com` can post a form to the
 * API of `shop.example.com`, and the browser adds the cookie of the shop. A route that takes JSON is
 * protected by the type of its body, which a form can't send; a `POST` without a body, such as a
 * sign-out, isn't.
 *
 * **How it decides.** A browser says itself where a request comes from: in `Sec-Fetch-Site`, and an
 * old one in `Origin`. A changing request gets a 403 when the browser says that it comes from another
 * site or a neighboring subdomain, and its `Origin` isn't among the trusted ones.
 *
 * **Whom it doesn't touch.** Requests without these headers: a tool of the command line, a test,
 * another server. They have no cookie of a browser, so there is nothing to forge in their name.
 *
 * **The trusted addresses** are those of the front end in development, where it has a port of its
 * own and a browser rightly says `same-site`. It is the same list that CORS has.
 */
export function createCrossSiteGuard(trustedOrigins: readonly string[]): MiddlewareHandler {
	const trusted = new Set(trustedOrigins);
	return createMiddleware(async (c, next) => {
		const allowed =
			SAFE_METHODS.has(c.req.method) ||
			isFromOwnSite({
				secFetchSite: c.req.header("sec-fetch-site"),
				origin: c.req.header("origin"),
				ownHost: new URL(c.req.url).host,
				trusted,
			});
		if (!allowed) {
			throw new AppError(ErrorCode.Forbidden, 403, "Cross-site request rejected");
		}
		await next();
	});
}

interface RequestSite {
	secFetchSite: string | undefined;
	origin: string | undefined;
	/**
	 * Its own host, without a scheme: behind a proxy the process sees `http` while the browser came by
	 * `https`, and a comparison of whole origins would fail on every request.
	 */
	ownHost: string;
	trusted: ReadonlySet<string>;
}

function isFromOwnSite({ secFetchSite, origin, ownHost, trusted }: RequestSite): boolean {
	if (origin !== undefined && trusted.has(origin)) return true;
	// A browser of today has said itself where the request comes from.
	if (secFetchSite !== undefined) return secFetchSite === "same-origin" || secFetchSite === "none";
	// No sign of a browser: it isn't one, and there is no cookie of one.
	if (origin === undefined) return true;
	// An old browser has sent `Origin` alone: it is ours only from our own host.
	return hostOf(origin) === ownHost;
}

/** The host of an `Origin`; there is none in `null` or in garbage. */
function hostOf(origin: string): string | undefined {
	try {
		return new URL(origin).host;
	} catch {
		return undefined;
	}
}
