import { useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import type { ScreenAddress } from "../address/address.js";

/** The key of the mark in the `state` of an entry of the history. */
const MARK = "collectionMark";

/**
 * The state of an entry of the history as an object: it has keys of others, and a replacement
 * doesn't lose them.
 */
function stateOf(state: unknown): Record<string, unknown> {
	return state !== null && typeof state === "object" ? (state as Record<string, unknown>) : {};
}

/**
 * The address of the page over React Router: the choice of the global filters, `orders.q`, the open
 * preview, `orders.preview`, and the forms live in it. It is connected at the root of the
 * application, `<DatasetProvider useAddress={useReactRouterAddress}>`.
 *
 * The mark lives in the `state` of an entry of the history: the browser keeps it together with the
 * entry, so the mark lives through a refresh of the page and a move forward along the history, as
 * the contract of `ScreenAddress` asks. A new entry gets only the mark: the state of the entry
 * before belongs to that one. A replacement keeps the keys of others, since they aren't ours.
 */
export function useReactRouterAddress(): ScreenAddress {
	const [search, setSearch] = useSearchParams();
	const { state } = useLocation();
	const navigate = useNavigate();
	const stored = stateOf(state)[MARK];
	const mark = typeof stored === "string" ? stored : null;

	return useMemo(
		() => ({
			search,
			mark,
			navigate: (next, { replace, mark: nextMark }) =>
				setSearch(next, {
					replace,
					state: replace ? { ...stateOf(state), [MARK]: nextMark } : { [MARK]: nextMark },
				}),
			back: () => void navigate(-1),
		}),
		[search, mark, state, setSearch, navigate],
	);
}
