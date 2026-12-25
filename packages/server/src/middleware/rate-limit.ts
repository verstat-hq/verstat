import { type ApiErrorResponse, ErrorCode } from "@verstat/contract";
import type { Context, MiddlewareHandler } from "hono";
import { createMiddleware } from "hono/factory";
import { trustsProxy } from "../configure.js";

/**
 * A limit of the requests from one address.
 *
 * The counter is a fixed window in the memory of the process. It isn't an exact account: it is a
 * ceiling that makes guessing a password or a code much dearer. A restart of the process sets it to
 * zero, and several processes count each for itself.
 */
export interface RateLimitOptions {
	/** How many requests one key may make in a window. */
	limit: number;
	windowMs: number;
	/** The key of a request; by default the address of the client, `clientAddress`. */
	key?: (c: Context) => string;
	now?: () => number;
}

export function createRateLimit(options: RateLimitOptions): MiddlewareHandler {
	const counter = createRateCounter(options);
	const keyOf = options.key ?? clientAddress;

	return createMiddleware(async (c, next) => {
		const verdict = counter.take(keyOf(c));
		if (!verdict.ok) {
			return c.json({ error: { code: ErrorCode.RateLimited } } satisfies ApiErrorResponse, 429, {
				"Retry-After": String(verdict.retryAfter),
			});
		}
		await next();
	});
}

/** What the counter says: let it through, or refuse and tell in how many seconds to come again. */
export type RateVerdict = { ok: true } | { ok: false; retryAfter: number };

/**
 * The same counter without a middleware, for a key that is known only inside a handler, such as the
 * account found by a token.
 */
export function createRateCounter(options: Pick<RateLimitOptions, "limit" | "windowMs" | "now">): {
	take(key: string): RateVerdict;
} {
	const counters = new Map<string, { count: number; resetAt: number }>();
	const now = options.now ?? Date.now;
	let sweptAt = 0;

	return {
		take(key: string): RateVerdict {
			const moment = now();
			// Windows that are over are swept out once in a window at most, so the map doesn't grow
			// without an end.
			if (moment - sweptAt >= options.windowMs) {
				for (const [entry, counter] of counters) {
					if (counter.resetAt <= moment) counters.delete(entry);
				}
				sweptAt = moment;
			}

			const counter = counters.get(key);
			if (!counter || counter.resetAt <= moment) {
				counters.set(key, { count: 1, resetAt: moment + options.windowMs });
				return { ok: true };
			}
			if (counter.count >= options.limit) {
				return { ok: false, retryAfter: Math.max(1, Math.ceil((counter.resetAt - moment) / 1000)) };
			}
			counter.count += 1;
			return { ok: true };
		},
	};
}

/**
 * The address of a client. Behind a proxy it is the last one in `X-Forwarded-For`: the nearest proxy
 * has added it, and all to the left of it came from the client. The header is believed only when the
 * application says so, by `trustProxy` of `configureServer`.
 *
 * Without a proxy only the runtime knows the address, and the package doesn't know the runtime: all
 * requests share one counter then, `"direct"`.
 */
export function clientAddress(c: Context): string {
	if (!trustsProxy()) return "direct";
	const forwarded = c.req.header("x-forwarded-for");
	const last = forwarded?.split(",").at(-1)?.trim();
	return last || "direct";
}
