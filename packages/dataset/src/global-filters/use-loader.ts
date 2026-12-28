import { useDataKey } from "@verstat/api-client";
import { useDateFormatter } from "@verstat/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GlobalFilters, LoadValues, NoFilters } from "./define.js";
import { toLoadValues } from "./rules.js";
import type { GlobalFilterState } from "./use-global-filters.js";

export interface UseLoaderOptions<F extends GlobalFilters> {
	/**
	 * The global filters whose values go into the reading. Without them the component reads without
	 * parameters, and `loadData` gets an empty object.
	 *
	 * It is the state and not the declaration: several readings may have one state of the filters, as
	 * the widgets of a dashboard under one panel.
	 */
	filters?: GlobalFilterState<F>;
	/**
	 * Every reading of the component, its only way to the network.
	 *
	 * It is called on every occasion: the start, a change of a global filter, `reload()`, another
	 * owner of the data. The values of all filters come **as one object**, with a period in moments
	 * already, and the component itself gives them to the `getList` of its hooks: only it knows which
	 * filter goes into which reading. A parameter that the API of an entity doesn't take won't
	 * compile in the call of `getList`.
	 *
	 * It has to name **everything** the component is enriched with: the lookups are read again after
	 * a change too, or a line with a customer added on the way will be shown without the customer.
	 */
	loadData: (values: NoInfer<LoadValues<F>>) => Promise<unknown> | readonly Promise<unknown>[];
	/**
	 * Whether it may read. While it is `false` nothing goes to the network: neither the start, nor a
	 * change of a filter, nor `reload()`. As soon as it is `true`, a reading starts.
	 *
	 * It is for whoever prepares something before the first reading: while the global filters aren't
	 * prepared there is nothing to ask for. By default `true`.
	 */
	ready?: boolean;
}

/** How the last reading ended. A new object for each: by it one learns that a reading is over. */
export interface LoadOutcome {
	/** The meaning of the filters it was read by, `GlobalFilterState.key`. */
	filterKey: string;
	/**
	 * The failure of `loadData` itself: it threw, or gave back a promise that was rejected. The
	 * failures of the hooks of entities don't come here: a hook doesn't throw, and keeps the error
	 * itself.
	 */
	error: unknown;
}

export interface Loader {
	/** Reads everything again with the present filters. It ends together with the readings. */
	reload: () => Promise<void>;
	/** `loadData` is running: from a call to the end of the **last** of the calls. */
	isLoading: boolean;
	/** How the last reading ended; `null`, none has ended yet. */
	outcome: LoadOutcome | null;
}

/** A component without global filters: the meaning of its value never changes. */
const NO_FILTER_KEY = "{}";
const NO_FILTERS: NoFilters = {};

/**
 * The reading of a component: `loadData` on every occasion, and the flag of the loading.
 *
 * - **An occasion gives no query:** the present values are taken, so the choice of the person isn't
 *   lost after a change in a preview.
 * - **A period turns into dates at the moment of the call,** in the zone of
 *   `DateFormatterProvider`: a screen that lived through midnight reads the new day.
 * - **Only the last call puts the flag out:** two quick changes of a period don't put it out at the
 *   first answer.
 * - **The owner of the data is an occasion too,** `useDataKey`: while it isn't known, the hooks of
 *   the data read nothing.
 * - **The reading waits until it may,** `ready`: before that nothing is asked for.
 */
export function useLoader<F extends GlobalFilters = NoFilters>(
	options: UseLoaderOptions<F>,
): Loader {
	const { timeZone } = useDateFormatter();
	const dataKey = useDataKey();
	const [isLoading, setIsLoading] = useState(false);
	const [outcome, setOutcome] = useState<LoadOutcome | null>(null);
	const calls = useRef(0);

	// References, and not dependencies: `loadData` comes as a new function at every render, which
	// isn't a reason to read again.
	const latest = useRef({ options, timeZone });
	latest.current = { options, timeZone };

	const reload = useCallback(async (): Promise<void> => {
		// Not ready, so there is nothing to read by: the occasion isn't lost, and the reading starts by
		// itself as soon as it may.
		if (latest.current.options.ready === false) return;

		const call = ++calls.current;
		setIsLoading(true);
		const { options: current, timeZone: zone } = latest.current;
		const state = current.filters;
		let error: unknown = null;
		try {
			// The values as one object: `loadData` decides how to give them to the readings.
			const values = toLoadValues(
				state?.filter ?? {},
				state?.filters ?? NO_FILTERS,
				zone,
			) as LoadValues<F>;
			const pending = current.loadData(values);
			// It waits for all, and not until the first failure: the flag goes out when there is nothing
			// left to read.
			const results = await Promise.allSettled(Array.isArray(pending) ? pending : [pending]);
			for (const result of results) {
				if (result.status === "rejected") error ??= result.reason;
			}
		} catch (thrown) {
			error = thrown;
		}
		if (call !== calls.current) return;

		// `loadData` doesn't tell the channel of errors about a failure of its own: the developer sees
		// it here.
		if (error) console.error("@verstat/dataset: loadData failed.", error);
		setIsLoading(false);
		setOutcome({ filterKey: state?.key ?? NO_FILTER_KEY, error });
	}, []);

	const filterKey = options.filters?.key ?? NO_FILTER_KEY;
	const ready = options.ready ?? true;
	// The occasion is the meaning of a filter, and not the dates: those are counted at the moment of
	// the call. The owner of the data is an occasion too: while it isn't known the hooks of the data
	// read nothing, and the first call is spent for nothing. So is the readiness: without it `reload`
	// does nothing, and with it reads for the first time.
	// biome-ignore lint/correctness/useExhaustiveDependencies: filterKey, dataKey and ready are occasions to read again, and reload takes the values itself
	useEffect(() => {
		void reload();
	}, [filterKey, dataKey, ready, reload]);

	return { reload, isLoading, outcome };
}
