import type { InferEntity } from "@verstat/api-client";
import type { AnyModel } from "@verstat/contract";
import { useRef } from "react";
import { type BuildResult, buildProjection } from "./build.js";
import type {
	AnyProjection,
	DerivedField,
	LookupValues,
	ProjectionItem,
	ProjectionSpec,
	ProjectionValues,
} from "./define.js";
import type { AnyProjectionFields, ProjectionFields } from "./fields.js";
import { isForbidden } from "./is-forbidden.js";
import type {
	Facets,
	LookupDeclaration,
	LookupInput,
	LookupInputOf,
	SourceInput,
} from "./types.js";

export interface UseProjectionInput<TLookups extends Record<string, LookupDeclaration>> {
	/** The main list with its flags: what the hook of an entity gives. */
	source: SourceInput<unknown>;
	/**
	 * The lookups, one for each that the projection declares. One from a query needs only its records
	 * and whether they are ready, `LookupInputOf`.
	 */
	lookups?: { [K in keyof TLookups]: LookupInputOf<TLookups[K]> };
}

export interface UseProjectionResult<TItem> {
	/**
	 * The base: the items of the projection, never changed. Filtering and sorting stand over it, and
	 * don't touch it.
	 */
	items: TItem[];
	/**
	 * The options of the filters, by every field that declares a filter in the description. A key is
	 * always there, also when there is no data.
	 */
	facets: Facets;
	/**
	 * The options and the membership of the records, by every field that declares a grouping: by them
	 * the records are laid out into groups without reading their values. For a field with a filter it
	 * is the same object as in `facets`. A key is always there.
	 */
	groupIndex: Facets;
	/**
	 * Whether everything has come. While it is false, `items` is empty, and that isn't "no data" but
	 * "too early".
	 *
	 * The flag has been here from the start, though the building is synchronous now: when the amount
	 * of data asks for a web worker, nothing changes for those who use it.
	 */
	isReady: boolean;
	/**
	 * A failure: the source or a lookup didn't come, or a derived field failed. Read it together with
	 * `isReady`:
	 *
	 * - not ready, there is nothing to show. Incomplete data isn't shown: a collection that lost a
	 *   column without a word looks as if it works, and lies;
	 * - ready, the data couldn't be **read again**, and `items` holds the former records, all of
	 *   them. A refusal by a permission is the exception: with it there are no records.
	 */
	error: unknown;
}

/** An empty base is a reference that stays: not being ready mustn't make new arrays. */
const NO_ITEMS: never[] = [];

/**
 * No description means neither options nor a search. The reference stays, since it is among those
 * the building depends on.
 */
const NO_FIELDS: AnyProjectionFields = {};

/**
 * Builds the items, the options of the filters and the index of the groups out of what the hooks of
 * the entities have read.
 *
 * **It is built anew by the references to the lists that came in.** The base is never changed in
 * place, so a new reference means new data, and the former one the same data. To build once more
 * after the same answer came again costs about a millisecond for ten thousand rows, and happens
 * after a change, where a reading was meant anyway.
 *
 * The result is kept in a `ref`, and not by `useMemo`: the number of lookups is known only when the
 * code runs, and a list of dependencies of a changing length is just the case where `useMemo` can't
 * be checked.
 *
 * The options of the filters and the text for the search are gathered by the description of the
 * fields, `fields`. Without it the projection is the same, with no options and an empty text for
 * the search.
 */
export function useProjection<
	M extends AnyModel,
	const TFrom extends readonly (keyof InferEntity<M> & string)[],
	TLookups extends Record<string, LookupDeclaration>,
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
>(
	spec: ProjectionSpec<M, TLookups, TFrom, TDerived>,
	input: UseProjectionInput<TLookups>,
	fields?: ProjectionFields<ProjectionValues<M, TFrom, TDerived>>,
): UseProjectionResult<ProjectionItem<M, TFrom, TDerived>> {
	const cache = useRef<Built | null>(null);
	const described = (fields ?? NO_FIELDS) as AnyProjectionFields;

	const lookupInputs = (input.lookups ?? {}) as Record<string, LookupInput<unknown>>;
	const declarations = Object.entries(spec.lookups ?? {});

	// Wait for everything: a collection built by half can't be told from one that has no data.
	let isReady = input.source.isLoadedList;
	let error: unknown = input.source.error ?? null;

	for (const [name] of declarations) {
		const lookup = lookupInputs[name];
		if (!lookup) {
			isReady = false;
			continue;
		}
		if (!lookup.isLoadedList) isReady = false;
		if (lookup.error && !error) error = lookup.error;
	}

	// The references that say whether the data changed. For a lookup by the identifier it is the
	// index of the hook, and for one that is grouped, its list.
	const deps: unknown[] = [spec, described, input.source.items];
	for (const [name, declaration] of declarations) {
		const lookup = lookupInputs[name];
		deps.push(declaration.strategy === "byId" ? lookup?.itemsById : lookup?.items);
	}

	// The base is empty, and the set of keys in facets is whole: a screen mustn't be laid out anew
	// because the data came.
	const nothing = (reason: unknown): UseProjectionResult<ProjectionItem<M, TFrom, TDerived>> => {
		const empty = buildEmpty(spec as AnyProjection, described);
		return {
			items: NO_ITEMS,
			facets: empty.facets,
			groupIndex: empty.groupIndex,
			isReady: false,
			error: reason,
		};
	};

	if (!isReady || isForbidden(error)) return nothing(error);

	if (!cache.current || !sameDeps(cache.current.deps, deps)) {
		cache.current = { deps, ...build(spec, input.source, lookupInputs, described) };
	}
	const { result, failure } = cache.current;
	if (!result) return nothing(failure);

	return {
		items: result.items as ProjectionItem<M, TFrom, TDerived>[],
		facets: result.facets,
		groupIndex: result.groupIndex,
		isReady: true,
		// The set is whole, but the last reading may have failed: the hook of an entity keeps the
		// former records then, and the collection shows them too.
		error,
	};
}

/** What was built by these references: a result, or the reason why there is none. */
interface Built {
	deps: unknown[];
	result: BuildResult | null;
	failure: unknown;
}

/**
 * Builds the projection. A failure of a derived field is a mistake of the author of the projection,
 * and there is no need to bring the whole screen down by it: it goes out in the same way as a
 * lookup that didn't come. A person is shown a common refusal, so the error itself is written to
 * the console, once for the same data.
 */
function build(
	spec: unknown,
	source: SourceInput<unknown>,
	lookups: Record<string, LookupInput<unknown>>,
	fields: AnyProjectionFields,
): Omit<Built, "deps"> {
	try {
		const result = buildProjection(
			spec as AnyProjection,
			{ source: source.items, lookups },
			fields,
		);
		return { result, failure: null };
	} catch (failure) {
		console.error("@verstat/dataset: the projection couldn't be built.", failure);
		return { result: null, failure };
	}
}

function sameDeps(previous: unknown[], next: unknown[]): boolean {
	if (previous.length !== next.length) return false;
	for (let index = 0; index < previous.length; index++) {
		if (previous[index] !== next[index]) return false;
	}
	return true;
}

/**
 * The form of the answer while nothing is ready: there are no records, and every declared filter is
 * in its place.
 *
 * It is built from an empty source, and not put together by hand, so that the set of keys and the
 * kinds of facets can't part from the real answer.
 */
function buildEmpty(spec: AnyProjection, fields: AnyProjectionFields): BuildResult {
	const lookups: Record<string, LookupInput<unknown>> = {};
	for (const name of Object.keys(spec.lookups)) {
		lookups[name] = {
			items: [],
			itemsById: new Map(),
			itemsByNaturalKey: new Map(),
			isLoadedList: false,
			error: null,
		};
	}
	return buildProjection(spec, { source: [], lookups }, fields);
}
