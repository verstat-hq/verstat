import type { InferEntity } from "@verstat/api-client";
import type { AnyModel, CollectionName } from "@verstat/contract";
import {
	type AnyProjectionFields,
	type DerivedField,
	type EnumTexts,
	type EnumValueLabels,
	type Facets,
	type FieldLabels,
	type FilterInput,
	type FilterTextsOf,
	type GlobalFilters,
	type LoadOutcome,
	type LoadValues,
	type LookupDeclaration,
	type LookupValues,
	type NoFilters,
	type OverlayFormProps,
	type ProjectionFields,
	type ProjectionItem,
	type ProjectionSpec,
	type ProjectionValues,
	type SortableField,
	type SortDirection,
	type SortKey,
	type UseProjectionInput,
	useEntityOverlays,
	useGlobalFilters,
	useLoader,
	useProjection,
	useStableValue,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import type { TableColumn } from "@verstat/ui";
import { useDateFormatter } from "@verstat/ui";
import { useCallback, useMemo } from "react";
import { type CardField, cardFieldsOf } from "./card-fields.js";
import type { AnyCellDisplays, CellDisplays } from "./cell-display.js";
import { trackReads } from "./collection-reads.js";
import { cellFormatsOf, tableColumnsOf } from "./table-columns.js";
import {
	type CollectionGlobalFilters,
	type LoadFilterData,
	useCollectionGlobalFilters,
} from "./use-collection-global-filters.js";

export interface UseCollectionManagerOptions<
	M extends AnyModel,
	TLookups extends Record<string, LookupDeclaration>,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
	TFilters extends GlobalFilters = NoFilters,
	TFields extends ProjectionFields<ProjectionValues<M, TFrom, TDerived>> = ProjectionFields<
		ProjectionValues<M, TFrom, TDerived>
	>,
> {
	/** Which projection to build. Its model names the collection of the preview by default. */
	projection: ProjectionSpec<M, TLookups, TFrom, TDerived>;
	/**
	 * The description of the fields of the collection: by it the engine gathers the options of the
	 * local filters, the index of the groups and the text of the search, and the manager puts
	 * together the columns of the table and the lines of the card. The exact type of the description,
	 * `defineFields`, checks the labels and the sorting to start with.
	 */
	fields: TFields;
	/**
	 * The labels of the fields, as ready texts of a translation, by the names of the fields: the
	 * description is a constant of a module and knows no translations. The filters, the sorting, the
	 * grouping, the headers of the columns and the lines of a card have the same ones. Every
	 * described field needs a label: to leave one out doesn't compile.
	 *
	 * Neither these labels nor the others need `useMemo`: the contents are compared.
	 */
	fieldLabels: NoInfer<FieldLabels<TFields>>;
	/**
	 * The labels of the values of the enumerations, for every such field, by its values: `{ status: {
	 * new: { label: t("new"), description: t("newHint") } } }`. They are ready texts of a
	 * translation, as the labels of the fields. A cell, an option of the filter, the header of a
	 * group and the sorting by a label have the same ones. Once given, they are given whole: to leave
	 * out a field or a value doesn't compile.
	 */
	valueLabels?: NoInfer<EnumValueLabels<TFields>>;
	/**
	 * The labels of the records with no value, by the names of the fields: `{ group:
	 * t("withoutGroup") }`. The option "Not specified" of a filter and the header of the group of the
	 * records with no value have the same ones. The fields that aren't here are called by the common
	 * "Not specified".
	 */
	emptyLabels?: NoInfer<Partial<FieldLabels<TFields>>>;
	/**
	 * The ways of its own to show a value, by the names of the fields: a sum with a currency, a
	 * status as a badge. `{ total: { format: money }, status: { render: (order) => <Badge … /> } }`.
	 * The fields that aren't here are shown as is usual for their type. In detail: `CellDisplay`.
	 *
	 * As a constant of a module or by `useMemo`: functions can't be compared by their contents, and a
	 * new object at every render would draw the visible rows anew.
	 */
	cells?: NoInfer<CellDisplays<TFields, ProjectionItem<M, TFrom, TDerived>>>;
	/**
	 * The sorting to start with, the keys that the shell begins with until the person changes them.
	 * Only a field described with `sort: true`: any other doesn't compile. Without it the records
	 * stand in the order they came in.
	 */
	initialSort?: readonly {
		readonly field: NoInfer<SortableField<TFields>>;
		readonly direction: SortDirection;
	}[];
	/**
	 * The global filters of the collection, its declaration. The type of a filter, whether it is
	 * required and its start come from it, and the address, `fixed` and `initial` are checked by it.
	 * Without a declaration the collection has no global filters, and `loadData` gets an empty
	 * object.
	 */
	filters?: TFilters;
	/**
	 * The area of the collection in the address: `<area>.q`, `.preview`, `.edit`, `.create`.
	 *
	 * By default it is the name of the collection of the model of the projection. It is given when
	 * there are two components of one model on the screen: a collection of tasks beside a board of
	 * tasks would otherwise share `tasks.q` with it.
	 */
	scope?: string;
	/** The main list, what the hook of the entity gives. */
	source: UseProjectionInput<TLookups>["source"];
	/** The lookups of the projection, one for each that is declared. */
	lookups?: UseProjectionInput<TLookups>["lookups"];
	/**
	 * Every reading of the collection, its only way to the network. The values of the global filters
	 * come as one object, with a period in moments, and the collection itself gives them to the
	 * `getList` of its hooks. In detail: `useLoader`.
	 */
	loadData: (
		values: NoInfer<LoadValues<TFilters>>,
	) => Promise<unknown> | readonly Promise<unknown>[];
	/**
	 * The labels of the global filters, as ready texts of a translation, by the keys of the
	 * declaration: `{ period: { label: t("period") } }`. The declaration is a constant of a module
	 * and knows no translations, and the component has `t`.
	 *
	 * Every declared filter has to have a label: without one the manager throws.
	 */
	filterTexts?: NoInfer<FilterTextsOf<TFilters>>;
	/**
	 * The loading of the data of the global filters, without which their controls don't work: the
	 * limits of a period, the options of a choice. What is inside isn't the manager's business: the
	 * component decides whether to take the data from its own lists or to go to the server for them.
	 * It may give back an object or a promise.
	 *
	 * Until the function has done its work the filters aren't ready, and `loadData` isn't called.
	 * Without the function there is nothing to prepare.
	 */
	loadFilterData?: NoInfer<LoadFilterData<TFilters>>;
	/**
	 * What the props of the component fix: it always goes into the reading, and the person doesn't
	 * change it. The type of the filters is derived only from the declaration, in detail:
	 * `useGlobalFilters`.
	 */
	fixed?: NoInfer<FilterInput<TFilters>>;
	/** The value to start with of the place of the call, over the one of the declaration. */
	initial?: NoInfer<FilterInput<TFilters>>;
	/**
	 * Whose preview opens by a row. By default, that of the collection of the model of the
	 * projection.
	 */
	preview?: CollectionName;
}

export interface CollectionManager<
	TItem,
	TFilters extends GlobalFilters,
	TFields extends AnyProjectionFields = AnyProjectionFields,
> {
	/** The base of the projection, see `useProjection`. */
	items: TItem[];
	facets: Facets;
	/** The index of the groups, see `useProjection`. */
	groupIndex: Facets;
	/**
	 * The description of the fields of the collection, the same as came in, with its exact type. The
	 * shell takes from it what is filtered and searched, and by its type checks the words of the
	 * directions: they are taken only for the fields that sort.
	 */
	fields: TFields;
	/**
	 * The labels of the fields, the same as came in: by them the shell names the filters, the sorting
	 * and the grouping.
	 */
	fieldLabels: Readonly<Record<string, string>>;
	/** The labels of the values of the enumerations, the same as came in; empty when none did. */
	valueLabels: EnumTexts;
	/** The labels of the records with no value, the same as came in; empty when none did. */
	emptyLabels: Readonly<Record<string, string>>;
	/**
	 * The settings of the table, its columns out of the description of the fields: every described
	 * field in the order of the description, with its label, its layout and the text of a cell by the
	 * type of the field, `tableColumnsOf`. The reference stays until the description, the labels, the
	 * language or the zone of `DateFormatterProvider` changes.
	 */
	tableColumns: readonly TableColumn<TItem>[];
	/**
	 * The settings of the card of a list, its lines out of the description of the fields: every
	 * described field in the order of the description, with its label and the same text of a value as
	 * in a cell of the table, `cardFieldsOf`. The reference stays, as with the columns.
	 */
	cardFields: readonly CardField<TItem>[];
	/**
	 * The ways of its own to show a value, the same as came in: the shell writes the totals by them.
	 */
	cells: AnyCellDisplays;
	/**
	 * The sorting to start with, the same as came in; empty without one. The shell begins with it.
	 */
	initialSort: readonly SortKey[];
	/** The base is built: there is something to show. */
	isReady: boolean;
	/**
	 * The failure of a reading. Without a base there is nothing to show; with one, it couldn't be
	 * read again, and `items` holds the former records, see `useProjection`.
	 */
	error: unknown;
	/** `loadData` is running: from a call to the end of the **last** of the calls. */
	isLoading: boolean;
	/** How the last reading ended: by it the shell tells of one that failed. */
	outcome: LoadOutcome | null;

	/**
	 * The global filters, everything about them in one place: the descriptions, what is applied, the
	 * draft, the readiness. They are changed only through the draft: `change`, and then `apply`.
	 */
	globalFilters: CollectionGlobalFilters<TFilters>;

	/**
	 * Reads everything again with the present filter. It ends together with the readings. When the
	 * global filters couldn't be prepared it prepares them anew, and the reading follows.
	 */
	reload: () => Promise<void>;

	preview: {
		/**
		 * Whether there is anything to open: the collection has a preview registered. If not, a record
		 * can't be pressed.
		 */
		canOpen: boolean;
		/** Opens the preview of a record: `<area>.preview` is written into the address. */
		open: (entityId: string) => void;
		/** Whose preview is open, by the address. `null`, it is closed. */
		openId: string | null;
		/** The node of the preview: it is rendered where the manager is called. */
		node: React.ReactNode;
	};
	create: {
		/** Opens the form of creating: `<area>.create` is written into the address. */
		open: () => void;
		/** The form is mounted, the animation of closing included. */
		canRender: boolean;
		formProps: OverlayFormProps;
	};
}

/**
 * A collection without global filters. The reference stays: the rules of the filter are counted
 * from it.
 */
const NO_FILTERS: NoFilters = {};

/** There is no sorting to start with: the records are in the order they came in. */
const NO_SORT: readonly SortKey[] = [];

/** No labels of values were given. The reference stays: the columns are counted from it. */
const NO_VALUE_LABELS: EnumTexts = {};
const NO_CELLS: AnyCellDisplays = {};

/**
 * There are no labels of its own for "Not specified". The reference stays: the options are counted
 * from it.
 */
const NO_EMPTY_LABELS: Readonly<Record<string, string>> = {};

/**
 * The manager of a collection: the common parts put together for a collection, a table on a wide
 * screen and a list on a phone.
 *
 * It decides nothing by itself, and only connects the parts:
 *
 * - **the global filters,** `useGlobalFilters`: the value by the order "prop → address → `initial`
 *   → declaration", with the choice of the person in the address;
 * - **the reading,** `useLoader`: `loadData` on every occasion with the present values, a period
 *   turned into dates at the moment of the call, and the flag until the last call;
 * - **the overlays,** `useEntityOverlays`: the preview, its form of editing and the form of
 *   creating in the address; a change inside reads the collection again;
 * - **the projection,** `useProjection`, with the description of the fields of the collection;
 * - **the settings of the table and of the card,** the columns and the lines of the card out of the
 *   description of the fields and the labels, `tableColumnsOf` and `cardFieldsOf`: the description
 *   has everything that may be needed, and the manager takes from it what the table and the card
 *   need.
 *
 * **One thing it keeps by itself,** the data of the global filters beyond the applied value: the
 * descriptions to draw them by, the readiness and the draft, `useCollectionGlobalFilters`. The
 * reading waits for that readiness: until the filters are prepared `loadData` isn't called.
 *
 * A board, a map or a planner puts the same parts together in its own way, by a hook of its own,
 * and not by a setting of this one.
 */
export function useCollectionManager<
	M extends AnyModel,
	const TFrom extends readonly (keyof InferEntity<M> & string)[],
	TLookups extends Record<string, LookupDeclaration>,
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
	TFilters extends GlobalFilters = NoFilters,
	TFields extends ProjectionFields<ProjectionValues<M, TFrom, TDerived>> = ProjectionFields<
		ProjectionValues<M, TFrom, TDerived>
	>,
>(
	options: UseCollectionManagerOptions<M, TLookups, TFrom, TDerived, TFilters, TFields>,
): CollectionManager<ProjectionItem<M, TFrom, TDerived>, TFilters, TFields & AnyProjectionFields> {
	const name = options.projection.model.name;
	const scope = options.scope ?? name;

	const globalFilters = useGlobalFilters((options.filters ?? NO_FILTERS) as TFilters, {
		scope,
		fixed: options.fixed,
		initial: options.initial,
	});
	// A failure of its own readings the collection tells of by itself, and the application needn't
	// show it, `isCollectionRead`.
	const { loadData, loadFilterData } = options;
	const track = <TResult>(load: () => TResult): TResult =>
		trackReads(readNamesOf(options.projection), load);
	const filterBoard = useCollectionGlobalFilters({
		state: globalFilters,
		texts: options.filterTexts,
		loadFilterData: loadFilterData && (() => track(loadFilterData)),
	});
	// The reading waits until all the parts that have to be prepared are ready. There is one such
	// part now, the global filters; another one will stand in this list too.
	const isPrepared = [filterBoard.isReady].every(Boolean);
	const loader = useLoader({
		filters: globalFilters,
		loadData: (values) => track(() => loadData(values)),
		ready: isPrepared,
	});
	const overlays = useEntityOverlays({
		scope,
		collection: options.preview ?? name,
		onChanged: () => void loader.reload(),
	});
	const projection = useProjection(
		options.projection,
		{ source: options.source, lookups: options.lookups },
		options.fields,
	);

	const { reload: readAgain } = loader;
	const { error: filtersError, retry: prepareFilters } = filterBoard;
	const reload = useCallback(async (): Promise<void> => {
		if (filtersError) prepareFilters();
		else await readAgain();
	}, [filtersError, prepareFilters, readAgain]);

	// The text of the cells is in the language of the interface, moments are in the zone of
	// `DateFormatterProvider`, and yes or no in the same words as in the filter and the groups. The
	// formatters are made once for a language and a zone.
	const { t, i18n } = useTranslation("collection");
	const { timeZone } = useDateFormatter();
	const yes = t("dataset:localFilters.yes");
	const no = t("dataset:localFilters.no");
	const valueLabels = useStableValue((options.valueLabels ?? NO_VALUE_LABELS) as EnumTexts);
	const emptyLabels = useStableValue(
		(options.emptyLabels ?? NO_EMPTY_LABELS) as Readonly<Record<string, string>>,
	);
	const cells = (options.cells ?? NO_CELLS) as AnyCellDisplays;
	const cellFormats = useMemo(
		() =>
			cellFormatsOf(i18n.language, timeZone, {
				yes,
				no,
				enums: valueLabels,
				more: (count) => t("moreLines", { count }),
				cells,
			}),
		[i18n.language, timeZone, yes, no, valueLabels, cells, t],
	);
	// That no label is missing was checked by the compiler, by the exact type of the description;
	// from here on they are just a dictionary.
	const fieldLabels = useStableValue(options.fieldLabels as Readonly<Record<string, string>>);
	const tableColumns = useMemo(
		() =>
			tableColumnsOf<ProjectionItem<M, TFrom, TDerived>>(
				options.fields as AnyProjectionFields,
				fieldLabels,
				cellFormats,
			),
		[options.fields, fieldLabels, cellFormats],
	);
	const cardFields = useMemo(
		() =>
			cardFieldsOf<ProjectionItem<M, TFrom, TDerived>>(
				options.fields as AnyProjectionFields,
				fieldLabels,
				cellFormats,
			),
		[options.fields, fieldLabels, cellFormats],
	);

	return {
		items: projection.items,
		facets: projection.facets,
		groupIndex: projection.groupIndex,
		fields: options.fields as TFields & AnyProjectionFields,
		fieldLabels,
		valueLabels,
		emptyLabels,
		tableColumns,
		cardFields,
		cells,
		initialSort: options.initialSort ?? NO_SORT,
		isReady: projection.isReady,
		// A failure of `loadData` itself counts until a new reading has begun: the hooks of the
		// entities put an error out at the beginning of one in the same way.
		error: projection.error ?? (loader.isLoading ? null : (loader.outcome?.error ?? null)),
		isLoading: loader.isLoading,
		outcome: loader.outcome,
		globalFilters: filterBoard,
		reload,
		preview: overlays.preview,
		create: overlays.create,
	};
}

/** The names of everything the projection reads: the records, and the lookups that have a model. */
function readNamesOf(spec: {
	model: AnyModel;
	lookups?: Record<string, LookupDeclaration>;
}): ReadonlySet<CollectionName> {
	const names = new Set<CollectionName>([spec.model.name]);
	for (const lookup of Object.values(spec.lookups ?? {})) {
		if ("model" in lookup) names.add(lookup.model.name);
	}
	return names;
}
