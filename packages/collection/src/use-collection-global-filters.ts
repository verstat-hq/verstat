import { useDataKey } from "@verstat/api-client";
import {
	type EntityFilterTexts,
	type FilterData,
	type FilterTextsOf,
	type FilterValues,
	type GlobalFilterItem,
	type GlobalFilterState,
	type GlobalFilters,
	stableKey,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { canApplyDraft, changedKeysOf } from "./filter-draft.js";

/**
 * The function that loads the data of the filters: it may give them back at once, or as a promise.
 */
export type LoadFilterData<F extends GlobalFilters> = () => FilterData<F> | Promise<FilterData<F>>;

export interface UseCollectionGlobalFiltersOptions<F extends GlobalFilters> {
	/** The applied values with the address, `useGlobalFilters`. */
	state: GlobalFilterState<F>;
	/** The labels of the filters, as ready texts of a translation. */
	texts: FilterTextsOf<F> | undefined;
	/**
	 * The loading of the data of the filters. Without it there is nothing to prepare, and the filters
	 * are ready at once.
	 */
	loadFilterData: LoadFilterData<F> | undefined;
}

/**
 * The data of the global filters of a collection, everything the shell draws.
 *
 * What draws them gets it by props, and decides nothing by itself.
 */
export interface CollectionGlobalFilters<F extends GlobalFilters> {
	/**
	 * The descriptions of the filters in the order they are declared. Empty, the collection has none.
	 */
	items: GlobalFilterItem[];
	/** The applied values, those the reading was made by. */
	applied: FilterValues<F>;
	/** The values being changed: the applied ones and the changes that aren't saved. */
	draft: FilterValues<F>;
	/**
	 * The filters are prepared: the function that loads their data has done its work. While it is
	 * `false`, the records aren't read at all.
	 */
	isReady: boolean;
	/**
	 * The failure of the loading function. With it the filters aren't ready until `retry` is called.
	 * A failure for the sake of another language alone doesn't come here: the filters stay as they
	 * were.
	 */
	error: unknown;
	/** Prepares the filters anew, after a failure of the loading function. */
	retry: () => void;
	/** Which filters are changed against what is applied. */
	changedKeys: ReadonlySet<string>;
	/** How many filters are changed against what is applied. */
	changeCount: number;
	/**
	 * Whether it can be applied: there are changes, the filters are ready, and no required one is
	 * empty.
	 */
	canApply: boolean;
	/** A change in the draft. It doesn't go to the server. */
	change: (key: string, value: unknown) => void;
	/** Applies the draft: one entry in the address, one reading. */
	apply: () => void;
	/** Sets the changes back to the applied value. */
	reset: () => void;
}

function nameOf(texts: object | undefined, key: string, id: string): string | null | undefined {
	return (texts as Record<string, EntityFilterTexts | undefined> | undefined)?.[key]?.nameOf?.(id);
}

interface Prepared {
	/** Whose data the filters were prepared for, `useDataKey`; `null`, they weren't yet. */
	owner: string | null;
	isReady: boolean;
	data: Readonly<Record<string, unknown>>;
	error: unknown;
}

interface Edits {
	/** The meaning of the applied value that the changes were made over. */
	appliedKey: string;
	values: Readonly<Record<string, unknown>>;
}

/** The changes made over this applied value; those over another one belong to nothing any more. */
function valuesOver(edits: Edits, appliedKey: string): Readonly<Record<string, unknown>> {
	return edits.appliedKey === appliedKey ? edits.values : NO_EDITS;
}

const NO_DATA: Readonly<Record<string, unknown>> = {};
const NO_EDITS: Readonly<Record<string, unknown>> = {};
const PREPARING: Prepared = { owner: null, isReady: false, data: NO_DATA, error: null };

/**
 * The state and the data of the global filters of a collection: the descriptions, the readiness,
 * and the draft over the applied value.
 *
 * The applied value with the address is a common part, `useGlobalFilters` of `@verstat/dataset`.
 * The readiness and the draft are written here, for a collection: how to make a common part out of
 * them will be seen with the next component that needs them.
 *
 * - **The preparing** calls the function that loads the data of the filters, given by the component
 *   of the collection. What is inside of it, a list at hand or a request to the server, isn't the
 *   hook's business. Until it has done its work the filters aren't ready;
 * - **the descriptions** are the declaration, the labels of the component and the prepared data,
 *   put together into a list to be drawn;
 * - **the draft** is the changes over what is applied: "apply" writes them into the address as one
 *   entry, and "reset" brings the applied value back.
 */
export function useCollectionGlobalFilters<F extends GlobalFilters>(
	options: UseCollectionGlobalFiltersOptions<F>,
): CollectionGlobalFilters<F> {
	const { state } = options;
	const dataKey = useDataKey();
	const { language } = useTranslation().i18n;

	/* ---- The preparing ---- */

	// A reference, and not a dependency: the function comes as a new one at every render, which isn't
	// a reason to prepare anew.
	const latestLoad = useRef(options.loadFilterData);
	latestLoad.current = options.loadFilterData;
	const hasLoader = options.loadFilterData !== undefined;

	const [latestPrepared, setPrepared] = useState<Prepared>(PREPARING);
	// What was prepared for another owner is good for nothing from the very render the owner changes
	// in: a flag put out by an effect would come late, and the records would be read once for nothing.
	const prepared = hasLoader && latestPrepared.owner === dataKey ? latestPrepared : PREPARING;
	const isReady = !hasLoader || prepared.isReady;
	const calls = useRef(0);
	const [attempt, setAttempt] = useState(0);
	const retry = useCallback(() => setAttempt((current) => current + 1), []);

	// The owner of the data is an occasion to prepare anew: another one has other options. So is a
	// change of the language: the labels of the options are ready texts. There are no options yet
	// that depend on the chosen values, so the values are no occasion.
	const preparedIn = useRef(language);
	// biome-ignore lint/correctness/useExhaustiveDependencies: dataKey, attempt and language are occasions to prepare anew, and the effect takes the function by a reference
	useEffect(() => {
		const load = latestLoad.current;
		if (!load) return;

		const call = ++calls.current;
		// For the sake of the language alone the filters don't go out, and the records aren't read
		// again: the former labels stay until the new ones come, and also when they couldn't be loaded.
		const isOtherLanguage = preparedIn.current !== language;
		preparedIn.current = language;
		const staysReady = (current: Prepared): boolean =>
			isOtherLanguage && current.isReady && current.owner === dataKey;
		setPrepared((current) => (staysReady(current) ? current : { ...PREPARING, owner: dataKey }));
		// The wrapper takes both a ready object and a promise, and turns what the function itself
		// throws into a failure: the filters don't become ready then, and the failure is seen.
		Promise.resolve()
			.then(() => load())
			.then(
				(data) => {
					if (call !== calls.current) return;
					setPrepared({
						owner: dataKey,
						isReady: true,
						data: (data ?? NO_DATA) as Prepared["data"],
						error: null,
					});
				},
				(error: unknown) => {
					if (call !== calls.current) return;
					// Nobody else will say it when the filters stay as they are: the developer sees it here.
					console.error("@verstat/collection: loadFilterData failed.", error);
					setPrepared((current) =>
						staysReady(current)
							? current
							: { owner: dataKey, isReady: false, data: NO_DATA, error },
					);
				},
			);
	}, [dataKey, hasLoader, attempt, language]);

	/* ---- The descriptions ---- */

	// The labels come as a new object at every render: the descriptions are to be put together anew
	// by the meaning, and not by the reference.
	const textsKey = stableKey(options.texts ?? {});
	const latestTexts = useRef(options.texts);
	latestTexts.current = options.texts;

	// biome-ignore lint/correctness/useExhaustiveDependencies: textsKey is the meaning of the labels, which are taken by a reference
	const items = useMemo((): GlobalFilterItem[] => {
		const texts = (latestTexts.current ?? {}) as Record<
			string,
			Partial<EntityFilterTexts> | undefined
		>;

		return Object.entries(state.filters).map(([key, declared]) => {
			const text = texts[key];
			// A filter without a name can't be drawn, and the key shown in place of a label with no word
			// about it would look like finished work.
			if (!text?.label) {
				throw new Error(
					`@verstat/collection: the global filter "${key}" has no label. Add it to filterTexts of the manager of the collection.`,
				);
			}

			return {
				key,
				type: declared.type,
				control: declared.control,
				label: text.label,
				placeholder: text.placeholder,
				required: declared.required,
				fixed: state.fixedKeys.has(key),
				data: prepared.data[key],
				...(declared.collection
					? {
							collection: declared.collection,
							// The name goes through a reference: a lookup comes later than the descriptions, and
							// the function of the first render would see no records in it.
							nameOf: (id: string) => nameOf(latestTexts.current, key, id),
						}
					: {}),
			};
		});
	}, [state.filters, state.fixedKeys, prepared.data, textsKey]);

	/* ---- The draft ---- */

	const [edits, setEdits] = useState<Edits>({ appliedKey: state.key, values: NO_EDITS });
	// The changes live while the applied value is the same. Once it has changed, after "apply" or
	// from outside, by "Back" and by an opened link, the changes belong to nothing any more.
	const editValues = valuesOver(edits, state.key);
	// The last changes, also before the next render: a handler may change a filter and apply it at
	// once.
	const latestEdits = useRef(edits);
	const writeEdits = useCallback((next: Edits) => {
		latestEdits.current = next;
		setEdits(next);
	}, []);

	const applied = state.filter as Readonly<Record<string, unknown>>;
	const draft = useMemo(() => ({ ...applied, ...editValues }), [applied, editValues]);
	const changed = useMemo(
		() => changedKeysOf(editValues, applied, state.fixedKeys),
		[editValues, applied, state.fixedKeys],
	);
	const changedKeys = useMemo(() => new Set(changed), [changed]);
	const canApply = canApplyDraft(state.filters, draft, changed.length, isReady);

	const { key: appliedKey, filters, fixedKeys, setFilter } = state;

	const change = useCallback(
		(key: string, value: unknown) => {
			if (fixedKeys.has(key)) return;
			writeEdits({
				appliedKey,
				values: { ...valuesOver(latestEdits.current, appliedKey), [key]: value ?? null },
			});
		},
		[appliedKey, fixedKeys, writeEdits],
	);

	const reset = useCallback(
		() => writeEdits({ appliedKey, values: NO_EDITS }),
		[appliedKey, writeEdits],
	);

	const apply = useCallback(() => {
		const values = valuesOver(latestEdits.current, appliedKey);
		const keys = changedKeysOf(values, applied, fixedKeys);
		if (!canApplyDraft(filters, { ...applied, ...values }, keys.length, isReady)) return;
		const patch: Record<string, unknown> = {};
		for (const key of keys) patch[key] = values[key] ?? null;
		setFilter(patch as FilterValues<F>);
		writeEdits({ appliedKey, values: NO_EDITS });
	}, [filters, applied, fixedKeys, isReady, setFilter, appliedKey, writeEdits]);

	return {
		items,
		applied: state.filter,
		draft: draft as FilterValues<F>,
		isReady,
		error: prepared.error,
		retry,
		changedKeys,
		changeCount: changed.length,
		canApply,
		change,
		apply,
		reset,
	};
}
