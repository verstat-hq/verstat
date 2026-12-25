import { type OverlayStateResult, useOverlayState } from "@verstat/ui";
import { useEffect, useMemo, useSyncExternalStore } from "react";

/**
 * Where a person is, in the hash of the address: `#/orders?open=1042`, `#/reports/test`. An open
 * window is a part of it, so the same address opens the same screen on both kits.
 */
export interface Route {
	module: string;
	tab: string | undefined;
	params: URLSearchParams;
}

const HOME = "#/orders";

const readHash = () => (window.location.hash.startsWith("#/") ? window.location.hash : HOME);

function subscribe(onChange: () => void): () => void {
	window.addEventListener("hashchange", onChange);
	return () => window.removeEventListener("hashchange", onChange);
}

export function parseRoute(hash: string): Route {
	const [path = "", query = ""] = hash.replace(/^#\//, "").split("?");
	const [module = "orders", tab] = path.split("/");
	return { module: module || "orders", tab, params: new URLSearchParams(query) };
}

export function useHash(): string {
	return useSyncExternalStore(subscribe, readHash);
}

export function useRoute(): Route {
	const hash = useHash();
	return useMemo(() => parseRoute(hash), [hash]);
}

/** Goes to an address; `null` in a parameter takes it out, and what isn't named stays. */
export function go(path: string, params: Record<string, string | null> = {}): void {
	const next = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) if (value !== null) next.set(key, value);
	const query = next.toString();
	window.location.hash = `/${path}${query ? `?${query}` : ""}`;
}

/** Changes the parameters of the present address: opens or closes a window over the same screen. */
export function patchParams(params: Record<string, string | null>): void {
	const { module, tab, params: current } = parseRoute(readHash());
	const merged: Record<string, string | null> = { ...Object.fromEntries(current), ...params };
	go(tab ? `${module}/${tab}` : module, merged);
}

/**
 * A window whose opening is a parameter of the address: `useRouteWindow("open")` is open while the
 * address has `open=…`, and keeps its content until the closing animation is over.
 */
export function useRouteWindow(name: string): OverlayStateResult<string> {
	const value = useRoute().params.get(name);
	const { open, close, ...overlay } = useOverlayState<string>();

	// biome-ignore lint/correctness/useExhaustiveDependencies: only the address opens and closes it
	useEffect(() => {
		if (value) open(value);
		else close();
	}, [value]);

	return {
		...overlay,
		open: (data) => patchParams({ [name]: data }),
		close: () => patchParams({ [name]: null }),
	};
}
