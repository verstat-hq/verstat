import { z } from "zod";
import type { GlobalFilters } from "./define.js";

/**
 * A global filter at work: it narrows what is read on the server.
 *
 * Pure functions, without React: the rules by the declaration, the order of the sources, the
 * difference for the address, the coding of the address, and the translation into the values of
 * `loadData`. The hooks `useGlobalFilters` and `useLoader` only join them with the address and the
 * reading.
 */

/** What is known about the filters of a component, derived from its declaration. */
export interface FilterRules {
	/**
	 * The schema of what is read from the address: the declared filters, all optional, and `null`
	 * allowed. The address holds the difference from the start, and `null` there is a value that the
	 * person cleared. The schema is `null` when no filters are declared, and then no key of a filter
	 * is written at all.
	 */
	schema: z.ZodType<Record<string, unknown>> | null;
	/** The required filters: they are never empty, and a cleared one goes back to the start. */
	required: ReadonlySet<string>;
	/** The values to start with from the declaration, the weakest source. */
	defaults: Readonly<Record<string, unknown>>;
}

/** The rules by the declaration of the filters. */
export function filterRulesOf(filters: GlobalFilters): FilterRules {
	const entries = Object.entries(filters);
	if (entries.length === 0) return { schema: null, required: new Set(), defaults: {} };

	const shape = Object.fromEntries(
		entries.map(([key, declared]) => [key, declared.schema.nullable().optional()]),
	);
	const required = new Set(entries.filter(([, declared]) => declared.required).map(([key]) => key));
	const defaults = Object.fromEntries(
		entries
			.filter(([, declared]) => declared.initial != null)
			.map(([key, declared]) => [key, declared.initial]),
	);
	return { schema: z.object(shape), required, defaults };
}

/* ================================
 * The order of the sources
 * ================================ */

/**
 * The sources of the value of a filter, from the weakest to the strongest; the declaration is
 * weaker than all.
 */
export interface FilterSources {
	/**
	 * The value to start with of the place of the call, `initial`, over the one of the declaration.
	 */
	initial: Record<string, unknown>;
	/** The choice of the person from the address, checked by the schema already. */
	address: Record<string, unknown>;
	/** What the props fix: the person can't change it. */
	fixed: Record<string, unknown>;
}

/** Without the fields equal to `undefined`: an optional prop that wasn't given sets nothing. */
export function definedOnly(values: object | undefined): Record<string, unknown> {
	return Object.fromEntries(
		Object.entries(values ?? {}).filter(([, value]) => value !== undefined),
	);
}

/**
 * The value of a filter by the order "prop → address → `initial` → declaration".
 *
 * A required filter is never empty: when the person cleared it, the first value that isn't empty is
 * taken from the same sources. There is always at least one, since a required filter can't be
 * declared without a value to start with.
 */
export function resolveFilter(sources: FilterSources, rules: FilterRules): Record<string, unknown> {
	const value: Record<string, unknown> = {
		...rules.defaults,
		...sources.initial,
		...sources.address,
		...sources.fixed,
	};

	for (const key of rules.required) {
		if (value[key] != null) continue;
		value[key] =
			[sources.fixed[key], sources.address[key], sources.initial[key], rules.defaults[key]].find(
				(candidate) => candidate != null,
			) ?? null;
	}
	return value;
}

/**
 * The difference between the choice of the person and the start: that is what is written into the
 * address.
 *
 * The value to start with doesn't get into the address: a link and a refresh bring back only what
 * the person changed. A field cleared over the start is written as `null`. An empty required filter
 * isn't written at all, since it goes back to the start anyway.
 */
export function filterDiff(
	value: Record<string, unknown>,
	start: Record<string, unknown>,
	rules: FilterRules,
): Record<string, unknown> {
	const diff: Record<string, unknown> = {};
	for (const key of new Set([...Object.keys(value), ...Object.keys(start)])) {
		const next = value[key] ?? null;
		if (stableKey(next) === stableKey(start[key] ?? null)) continue;
		if (rules.required.has(key) && next === null) continue;
		diff[key] = next;
	}
	return diff;
}

/**
 * The key of a value to compare by: values of the same meaning give the same text, whatever the
 * order of their fields.
 */
export function stableKey(value: unknown): string {
	return JSON.stringify(value, (_key, nested: unknown) =>
		nested && typeof nested === "object" && !Array.isArray(nested)
			? Object.fromEntries(Object.entries(nested).sort(([a], [b]) => (a < b ? -1 : 1)))
			: nested,
	);
}

/* ================================
 * The address
 * ================================ */

/**
 * A filter as a text for the address: JSON → UTF-8 → base64url.
 *
 * - **UTF-8 before base64:** `btoa` fails on anything outside of Latin letters, and a filter may
 *   hold a text, the search on the server;
 * - **base64url, and not base64:** `+` in a query turns into a space, and the object breaks with no
 *   word about it.
 */
export function encodeFilter(value: Record<string, unknown>): string {
	let binary = "";
	for (const byte of new TextEncoder().encode(JSON.stringify(value))) {
		binary += String.fromCharCode(byte);
	}
	return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/**
 * The text from the address back into a filter, checked by the schema.
 *
 * An address can be changed by hand, so a broken text is an ordinary case and not an exception:
 * everything that couldn't be read or didn't pass the schema is `null`, and the screen opens with
 * the value to start with.
 */
export function decodeFilter(
	text: string | null,
	rules: FilterRules,
): Record<string, unknown> | null {
	if (!text || !rules.schema) return null;
	try {
		const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
		const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
		const parsed = rules.schema.safeParse(
			JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)),
		);
		return parsed.success ? definedOnly(parsed.data) : null;
	} catch {
		return null;
	}
}

/* ================================
 * The reading
 * ================================ */

/**
 * A filter as the values for `loadData`, in one object.
 *
 * Each filter translates its own value, and does it **here, at the moment of the call**: a period
 * turns from a meaning into moments from "today" in the zone of the screen. A translation at a
 * render would freeze the day, and a screen left open past midnight would read yesterday as
 * "today". A filter that isn't set doesn't get into the values.
 *
 * How to give the values to the readings is decided by `loadData` of the component: only it knows
 * which filter goes into which `getList`.
 *
 * @param now The moment to count from, a parameter for the tests; it isn't passed in the product.
 */
export function toLoadValues(
	filter: Record<string, unknown>,
	filters: GlobalFilters,
	timeZone: string,
	now: Date = new Date(),
): Record<string, unknown> {
	const values: Record<string, unknown> = {};
	for (const [key, declared] of Object.entries(filters)) {
		const value = filter[key];
		if (value == null) continue;
		values[key] = declared.toLoad(value, timeZone, now);
	}
	return values;
}
