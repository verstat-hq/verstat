import {
	type AnyProjectionFields,
	byId,
	DatasetProvider,
	type DerivedField,
	defineFields,
	defineGlobalFilters,
	defineProjection,
	type EntityPreviewProps,
	type EntityPreviewRegistry,
	encodeFilter,
	entityFilter,
	type FilterInput,
	GlobalFilterControl,
	type GlobalFilterItem,
	type GlobalFilters,
	GlobalFilterType,
	type LookupDeclaration,
	type LookupValues,
	type NoFilters,
	type OverlayFormProps,
	type ProjectionFields,
	type ProjectionItem,
	type ProjectionValues,
	periodFilter,
	type ScreenAddress,
	textField,
	textFilter,
	usePreviewEditForm,
} from "@verstat/dataset";
import { authorModel, authors, lookupOf, sourceOf } from "@verstat/dataset/testing";
// @vitest-environment happy-dom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DataKeyProvider, type InferEntity, type InferQuery } from "@verstat/api-client";
import { type AnyModel, defineModel, SyncKind } from "@verstat/contract";
import { AppLanguage } from "@verstat/i18n";
import { DateFormatterProvider } from "@verstat/ui";
import { type IsoDateTime, SemanticPeriod, zIsoDateTime } from "@verstat/values";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { isCollectionRead } from "./collection-reads.js";
import { setupTestI18n } from "./test/i18n.js";
import {
	type CollectionManager,
	type UseCollectionManagerOptions,
	useCollectionManager,
} from "./use-collection-manager.js";

/* ================================
 * The models and the declarations
 * ================================ */

/** The dates are required by the contract, and there is a search on the server. */
const repairModel = defineModel({
	name: "repairs",
	fields: { occurredAt: zIsoDateTime, note: z.string().nullish() },
	sync: { kind: SyncKind.Mutable },
	query: z.object({ dateFrom: zIsoDateTime, dateTo: zIsoDateTime }),
	filters: { dateRange: "occurredAt", search: ["note"] },
});

/** The dates are optional, and the customer narrows the records by an exact match. */
const orderModel = defineModel({
	name: "orders",
	fields: { placedAt: zIsoDateTime, customerId: z.string() },
	sync: { kind: SyncKind.Mutable },
	query: z.object({
		dateFrom: zIsoDateTime.optional(),
		dateTo: zIsoDateTime.optional(),
		customerId: z.string().optional(),
	}),
	filters: { dateRange: "placedAt", exact: { customerId: "customerId" } },
});

const repairProjection = defineProjection(repairModel, {})({ from: ["note"], derived: {} });
const orderProjection = defineProjection(orderModel, {})({ from: ["customerId"], derived: {} });
const authorProjection = defineProjection(authorModel, {})({ from: ["name"], derived: {} });

const repairFields = defineFields(repairProjection, { note: textField({ search: true }) });
const orderFields = defineFields(orderProjection, {});
const authorFields = defineFields(authorProjection, {
	name: textField({ search: true }),
});

/**
 * The labels of the fields: without them the manager can't put the columns of the table together.
 */
const repairLabels = { note: "Note" };
const authorLabels = { name: "Name" };

/** The period is required, "the last 7 days" by default; there is a search on the server. */
const repairFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.Last7Days }),
	search: textFilter(),
});

/**
 * The period is optional, and the customer narrows the records: on the page of a customer a prop
 * fixes it.
 */
const orderFilters = defineGlobalFilters({
	period: periodFilter(),
	customer: entityFilter("customers"),
});

/* ================================
 * The history of the browser in memory
 * ================================ */

interface Entry {
	search: string;
	mark: string | null;
}

/**
 * An address without a router: a stack of the entries of the history. It doesn't go forward, since
 * "back" is enough for the tests; a mark that lives through a return forward is kept by the adapter
 * of an application.
 */
function memoryHistory(initialSearch = "") {
	let entries: Entry[] = [{ search: initialSearch, mark: null }];
	const listeners = new Set<() => void>();
	const emit = () => {
		for (const listener of listeners) listener();
	};
	const subscribe = (listener: () => void) => {
		listeners.add(listener);
		return () => listeners.delete(listener);
	};
	const current = () => entries[entries.length - 1];

	const back = () => {
		if (entries.length > 1) entries = entries.slice(0, -1);
		emit();
	};

	const navigate: ScreenAddress["navigate"] = (search, { replace, mark }) => {
		const next = { search: search.toString(), mark };
		entries = replace ? [...entries.slice(0, -1), next] : [...entries, next];
		emit();
	};

	return {
		/** What the address of the screen is read and changed by. */
		source: { subscribe, current, navigate, back },
		/** The button "Back" of the browser. */
		back: () => act(back),
		/** Goes by a link: a new entry of the history without a mark. */
		open: (search: string) => {
			entries = [...entries, { search, mark: null }];
			emit();
		},
		get length() {
			return entries.length;
		},
		get mark() {
			return current()!.mark;
		},
		params: () => new URLSearchParams(current()!.search),
	};
}

/* ================================
 * The preview and the form
 * ================================ */

/**
 * A preview with a form of editing of its own; it tells of the form's changes to the one above it.
 */
function FakePreview({ entityId, open, onClose, onChanged }: EntityPreviewProps) {
	const editForm = usePreviewEditForm();
	return (
		<div data-testid="preview" data-open={String(open)} data-entity={entityId}>
			<button type="button" onClick={onClose}>
				close-preview
			</button>
			<button type="button" onClick={onChanged}>
				changed
			</button>
			<button type="button" onClick={editForm.open}>
				edit
			</button>
			{editForm.canRender && (
				<FakeForm
					id="edit"
					open={editForm.isActive}
					onExited={editForm.onExited}
					onSaved={() => {
						editForm.close();
						onChanged?.();
					}}
					onClose={(changed) => {
						editForm.close();
						if (changed) onChanged?.();
					}}
				/>
			)}
		</div>
	);
}

interface FakeFormProps extends OverlayFormProps {
	/**
	 * Whose form it is: the labels of the buttons of the form of editing have a prefix, and those of
	 * the form of creating have none.
	 */
	id?: string;
}

/**
 * A form as an engine of forms leads it: when it closes by itself it gives `onClose(changed)`, and
 * when it is taken off the page without being closed it tells of the change that it hasn't told of.
 */
function FakeForm({ id = "form", open, onSaved, onClose, onExited }: FakeFormProps) {
	const label = (action: string) => (id === "form" ? action : `${id}-${action}`);
	const state = useRef({ changed: false, closed: false });
	const latestOnClose = useRef(onClose);
	latestOnClose.current = onClose;

	useEffect(
		() => () => {
			if (state.current.changed && !state.current.closed) latestOnClose.current(true);
		},
		[],
	);

	return (
		<div data-testid={id} data-open={String(open)}>
			<button type="button" onClick={onSaved}>
				{label("save")}
			</button>
			<button
				type="button"
				onClick={() => {
					state.current.closed = true;
					onClose(state.current.changed);
				}}
			>
				{label("cancel")}
			</button>
			{/* A customer was made by "+": the change is in the base, and there is nobody yet to tell
			    of it. */}
			<button
				type="button"
				onClick={() => {
					state.current.changed = true;
				}}
			>
				{label("plus")}
			</button>
			{/* The animation of closing is over: the overlay unmounts the form. */}
			<button type="button" onClick={onExited}>
				{label("exited")}
			</button>
		</div>
	);
}

/* ================================
 * The mounting
 * ================================ */

type Loader = (query: unknown) => readonly Promise<unknown>[];

/** A reading that succeeds at once. */
function resolvedLoader() {
	return vi.fn<Loader>(() => [Promise.resolve(null)]);
}

/** The last values of the filters that went into `loadData`. */
function lastValues(loadData: ReturnType<typeof resolvedLoader>): unknown {
	return loadData.mock.calls.at(-1)?.[0];
}

/** Waits until the readings that were started are over. */
const settle = () => act(async () => {});

const i18n = setupTestI18n();

/** What the tests need of a manager to change a filter, whatever types it has. */
interface WithFilters {
	globalFilters: {
		items: readonly GlobalFilterItem[];
		change: (key: string, value: unknown) => void;
		apply: () => void;
	};
}

/** Changes the global filters as a person does: the changes into the draft, and "Apply". */
function pick(manager: () => WithFilters, values: Record<string, unknown>): void {
	act(() => {
		for (const [key, value] of Object.entries(values)) manager().globalFilters.change(key, value);
	});
	act(() => manager().globalFilters.apply());
}

/** The description of a filter by its name, as what draws it gets it. */
function filterOf(manager: WithFilters, key: string): GlobalFilterItem {
	const item = manager.globalFilters.items.find((candidate) => candidate.key === key);
	if (!item) throw new Error(`There is no filter "${key}"`);
	return item;
}

let history: ReturnType<typeof memoryHistory>;

/** The address of the screen, out of the history in memory. */
function useMemoryAddress(): ScreenAddress {
	const { subscribe, current, navigate, back } = history.source;
	const entry = useSyncExternalStore(subscribe, current)!;
	return useMemo(
		() => ({ search: new URLSearchParams(entry.search), mark: entry.mark, navigate, back }),
		[entry, navigate, back],
	);
}

let previews: EntityPreviewRegistry;

function useHistory(search = "") {
	history = memoryHistory(search);
}

/** The providers of an application: the zone, the previews and the address. */
function Application({ children }: { children: React.ReactNode }) {
	return (
		<DateFormatterProvider timeZone="Europe/Kyiv">
			<DatasetProvider previews={previews} useAddress={useMemoryAddress}>
				{children}
			</DatasetProvider>
		</DateFormatterProvider>
	);
}

/** What the hook gives by its options, with the exact types. */
type ManagerOf<
	M extends AnyModel,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TDerived extends Record<string, DerivedField<InferEntity<M>, never, unknown>>,
	TFilters extends GlobalFilters,
	TFields extends ProjectionFields<ProjectionValues<M, TFrom, TDerived>>,
> = CollectionManager<ProjectionItem<M, TFrom, TDerived>, TFilters, TFields & AnyProjectionFields>;

/** Calls the hook, hands over what it gave, and renders the nodes of its overlays. */
function Harness<
	M extends AnyModel,
	TFrom extends readonly (keyof InferEntity<M> & string)[],
	TLookups extends Record<string, LookupDeclaration>,
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
	TFilters extends GlobalFilters,
	TFields extends ProjectionFields<ProjectionValues<M, TFrom, TDerived>>,
>({
	options,
	view,
}: {
	options: UseCollectionManagerOptions<M, TLookups, TFrom, TDerived, TFilters, TFields>;
	view: { current: ManagerOf<M, TFrom, TDerived, TFilters, TFields> };
}) {
	const manager = useCollectionManager(options);
	view.current = manager;
	return (
		<>
			{manager.preview.node}
			{manager.create.canRender && <FakeForm {...manager.create.formProps} />}
		</>
	);
}

/**
 * Mounts a manager. The parameters are the same as those of the hook: the test checks the derived
 * types too.
 */
function mount<
	M extends AnyModel,
	const TFrom extends readonly (keyof InferEntity<M> & string)[],
	TLookups extends Record<string, LookupDeclaration>,
	TDerived extends Record<string, DerivedField<InferEntity<M>, LookupValues<TLookups>, unknown>>,
	TFilters extends GlobalFilters = NoFilters,
	TFields extends ProjectionFields<ProjectionValues<M, TFrom, TDerived>> = ProjectionFields<
		ProjectionValues<M, TFrom, TDerived>
	>,
>(options: UseCollectionManagerOptions<M, TLookups, TFrom, TDerived, TFilters, TFields>) {
	const view = {} as { current: ManagerOf<M, TFrom, TDerived, TFilters, TFields> };

	// The provider sets the zone, as in an application: without it the kit would take the zone of the
	// device, and the tests with dates would depend on the machine.
	render(
		<Application>
			<Harness options={options} view={view} />
		</Application>,
	);
	return view;
}

/** What the collection of the orders gets from the props. */
interface OrderInputs {
	initial?: FilterInput<typeof orderFilters>;
	fixed?: FilterInput<typeof orderFilters>;
}

/** The options of the manager of the orders, with an input that can be replaced. */
function orders(loadData: Loader, inputs: OrderInputs = {}) {
	return {
		projection: orderProjection,
		fields: orderFields,
		// The description is empty: there is nothing to label.
		fieldLabels: {},
		filters: orderFilters,
		filterTexts: { period: { label: "Period" }, customer: { label: "Customer" } },
		source: sourceOf([]),
		loadData,
		...inputs,
	};
}

type OrderManager = ManagerOf<
	typeof orderModel,
	readonly ["customerId"],
	Record<never, never>,
	typeof orderFilters,
	typeof orderFields
>;

/** The orders of an owner of the data, such as a tenant: `null`, it isn't known yet. */
function ownedScreen(
	view: { current: OrderManager },
	options: ReturnType<typeof orders> & { loadFilterData: () => Promise<Record<never, never>> },
) {
	return (owner: string | null) => (
		<DataKeyProvider value={owner}>
			<Application>
				<Harness options={options} view={view} />
			</Application>
		</DataKeyProvider>
	);
}

/**
 * The options of the manager of the repairs: a required period with a start from the declaration.
 */
function repairs(loadData: Loader = resolvedLoader()) {
	return {
		projection: repairProjection,
		fields: repairFields,
		fieldLabels: repairLabels,
		filters: repairFilters,
		filterTexts: { period: { label: "Period" }, search: { label: "Search" } },
		source: sourceOf([]),
		loadData,
	};
}

/** A manager of the orders with an area of its own in the address. */
function useOrders(scope: string) {
	return useCollectionManager({ ...orders(resolvedLoader()), scope });
}

interface TwoConsumers {
	list: ReturnType<typeof useOrders>;
	board: ReturnType<typeof useOrders>;
}

/** Two consumers of one model on one screen. */
function ListAndBoard({ views }: { views: TwoConsumers }) {
	views.list = useOrders("orders-list");
	views.board = useOrders("orders-board");
	return null;
}

/** A collection whose labels are a new object at every render; `seen` gathers its columns. */
function FreshLabels({ tick, seen }: { tick: number; seen: Set<unknown> }) {
	const manager = useCollectionManager({
		projection: authorProjection,
		fields: authorFields,
		fieldLabels: { ...authorLabels },
		source: useMemo(() => sourceOf(authors), []),
		loadData: useMemo(() => resolvedLoader(), []),
	});
	seen.add(manager.tableColumns);
	return <output>{tick}</output>;
}

beforeEach(() => {
	useHistory();
	previews = { orders: FakePreview, repairs: FakePreview };
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

/* ================================
 * The tests
 * ================================ */

describe("useCollectionManager", () => {
	describe("the reading", () => {
		it("calls loadData once at the start, with the filter to start with", async () => {
			const loadData = resolvedLoader();
			mount(orders(loadData, { initial: { customer: "c1" } }));
			await settle();

			expect(loadData).toHaveBeenCalledTimes(1);
			expect(lastValues(loadData)).toEqual({ customer: "c1" });
		});

		it("reads anew with the new values when the filter changes", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();

			pick(() => view.current, { customer: "c2" });
			await settle();

			expect(loadData).toHaveBeenCalledTimes(2);
			expect(lastValues(loadData)).toEqual({ customer: "c2" });
		});

		it("gives the values of all the filters as one object, and loadData lays them out", async () => {
			const loadData = resolvedLoader();
			const pair = ["2026-09-01T00:00:00.000Z", "2026-09-30T20:59:59.999Z"] as [
				IsoDateTime,
				IsoDateTime,
			];
			mount(orders(loadData, { initial: { period: pair, customer: "c1" } }));
			await settle();

			expect(lastValues(loadData)).toEqual({
				period: { from: pair[0], to: pair[1] },
				customer: "c1",
			});
		});

		it("gives no values with an occasion to read again, so the choice of the person isn't lost", async () => {
			// If the request were put together anew after a change in the preview, only what the outside
			// gives would be left.
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { initial: { period: SemanticPeriod.ThisYear } }));
			await settle();
			pick(() => view.current, { customer: "c2" });
			await settle();
			const chosen = lastValues(loadData);

			act(() => view.current.preview.open("o1"));
			fireEvent.click(screen.getByText("changed"));
			await settle();

			expect(loadData).toHaveBeenCalledTimes(3);
			expect(lastValues(loadData)).toEqual(chosen);
			expect(lastValues(loadData)).toMatchObject({ customer: "c2" });
		});

		it("puts the flag of loading out only when the last call is over", async () => {
			// If any call that ended put it out, two quick changes would take the flag away at the first
			// answer.
			const pending: Array<() => void> = [];
			const loadData = vi.fn<Loader>(() => [new Promise<void>((resolve) => pending.push(resolve))]);
			const view = mount(orders(loadData));
			expect(view.current.isLoading).toBe(true);

			act(() => void view.current.reload());
			expect(pending).toHaveLength(2);

			pending[0]!();
			await settle();
			expect(view.current.isLoading).toBe(true);

			pending[1]!();
			await settle();
			expect(view.current.isLoading).toBe(false);
		});

		it("doesn't hold the flag for a failed reading, and shows the failure until the next one", async () => {
			vi.spyOn(console, "error").mockImplementation(() => {});
			const failure = new Error("failed inside of loadData");
			let pending: Promise<unknown> = Promise.reject(failure);
			const loadData = vi.fn<Loader>(() => [pending]);
			const view = mount(orders(loadData));
			await settle();

			expect(view.current.isLoading).toBe(false);
			expect(view.current.error).toBe(failure);

			let finish: () => void = () => {};
			pending = new Promise<void>((resolve) => {
				finish = resolve;
			});
			act(() => void view.current.reload());
			expect(view.current.error).toBeNull();

			finish();
			await settle();
			expect(view.current.error).toBeNull();
		});

		it("lets the collection tell of a failure of the records and the lookups while they are read, and not the application", async () => {
			let finish: () => void = () => {};
			const read = new Promise<void>((resolve) => {
				finish = resolve;
			});
			mount({
				projection: defineProjection(orderModel, { authors: byId(authorModel) })({
					from: ["customerId"],
					derived: {},
				}),
				fields: {},
				fieldLabels: {},
				source: sourceOf([]),
				lookups: { authors: lookupOf(authors) },
				loadData: () => [read],
			});

			const { name: author } = authorModel;
			expect(isCollectionRead({ operation: "list", collection: "orders" })).toBe(true);
			expect(isCollectionRead({ operation: "list", collection: author })).toBe(true);
			// Another entity and the saving of a record are the application's business.
			expect(isCollectionRead({ operation: "list", collection: "repairs" })).toBe(false);
			expect(isCollectionRead({ operation: "update", collection: "orders" })).toBe(false);

			finish();
			await settle();
			expect(isCollectionRead({ operation: "list", collection: "orders" })).toBe(false);
		});

		it('takes "today" at the moment of loadData, and not at a render: past midnight it is a new day', async () => {
			vi.useFakeTimers({ toFake: ["Date"] });
			// 05.10.2026, 23:30 in Kyiv.
			vi.setSystemTime(new Date("2026-10-05T20:30:00.000Z"));
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { initial: { period: SemanticPeriod.Today } }));
			await settle();
			expect(lastValues(loadData)).toEqual({
				period: { from: "2026-10-04T21:00:00.000Z", to: "2026-10-05T20:59:59.999Z" },
			});

			// The screen has lived through midnight without a single render, and still reads the new day.
			vi.setSystemTime(new Date("2026-10-05T21:30:00.000Z"));
			await act(() => view.current.reload());

			expect(lastValues(loadData)).toEqual({
				period: { from: "2026-10-05T21:00:00.000Z", to: "2026-10-06T20:59:59.999Z" },
			});
		});
	});

	describe("the order of the values and the address", () => {
		it("doesn't write the value to start with into the address, and writes a changed one as a difference", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { initial: { period: SemanticPeriod.ThisYear } }));
			await settle();
			expect(history.params().has("orders.q")).toBe(false);

			pick(() => view.current, { period: SemanticPeriod.PreviousYear });
			expect(history.params().get("orders.q")).toBe(
				encodeFilter({ period: SemanticPeriod.PreviousYear }),
			);

			pick(() => view.current, { period: SemanticPeriod.ThisYear });
			expect(history.params().has("orders.q")).toBe(false);
		});

		it("replaces the entry of the history by a change of the filter, and doesn't add one", async () => {
			const view = mount(orders(resolvedLoader()));
			pick(() => view.current, { customer: "c2" });

			expect(history.length).toBe(1);
		});

		it("doesn't share an address between two consumers of one model on the screen: each has an area of its own", async () => {
			// A collection of tasks beside a board of tasks would otherwise write into one `tasks.q`.
			const views = {} as TwoConsumers;
			render(<ListAndBoard views={views} />, { wrapper: Application });

			pick(() => views.list, { customer: "c2" });
			act(() => views.board.preview.open("o1"));

			expect(history.params().get("orders-list.q")).toBe(encodeFilter({ customer: "c2" }));
			expect(history.params().has("orders-board.q")).toBe(false);
			expect(views.board.globalFilters.applied.customer).toBeUndefined();
			expect(history.params().get("orders-board.preview")).toBe("o1");
			expect(history.params().has("orders-list.preview")).toBe(false);
		});

		it("puts the address over initial: a link doesn't roll the choice of the person back", async () => {
			useHistory(`orders.q=${encodeFilter({ period: SemanticPeriod.PreviousYear })}`);
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { initial: { period: SemanticPeriod.ThisYear } }));

			expect(view.current.globalFilters.applied.period).toBe(SemanticPeriod.PreviousYear);
		});

		it("puts a prop over the address, and the person doesn't change it", async () => {
			useHistory(`orders.q=${encodeFilter({ customer: "c2" })}`);
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { fixed: { customer: "c9" } }));
			await settle();

			expect(view.current.globalFilters.applied.customer).toBe("c9");
			expect(filterOf(view.current, "customer").fixed).toBe(true);
			expect(lastValues(loadData)).toEqual({ customer: "c9" });

			pick(() => view.current, { customer: "c3" });
			expect(view.current.globalFilters.applied.customer).toBe("c9");
		});

		it("fixes nothing by an optional prop that wasn't given", () => {
			const view = mount(orders(resolvedLoader(), { fixed: { customer: undefined } }));

			expect(view.current.globalFilters.items.some((item) => item.fixed)).toBe(false);
		});

		it("takes the value to start with for a broken address, and doesn't fail", async () => {
			useHistory("orders.q=@@@");
			const loadData = resolvedLoader();
			mount(orders(loadData, { initial: { customer: "c1" } }));
			await settle();

			expect(lastValues(loadData)).toEqual({ customer: "c1" });
		});

		it("carries letters that aren't Latin through the address into loadData in a search on the server", async () => {
			const loadData = resolvedLoader();
			const view = mount(repairs(loadData));
			pick(() => view.current, { search: "Їжак?" });
			await settle();

			expect(history.params().get("repairs.q")).toMatch(/^[A-Za-z0-9_-]+$/);
			expect(view.current.globalFilters.applied.search).toBe("Їжак?");
			expect(lastValues(loadData)).toMatchObject({ search: "Їжак?" });
		});

		it("takes what was cleared over the start out of the values", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { initial: { customer: "c1" } }));
			pick(() => view.current, { customer: null });
			await settle();

			expect(view.current.globalFilters.applied.customer).toBeNull();
			expect(lastValues(loadData)).toEqual({});
		});
	});

	describe("the period", () => {
		it("takes the value to start with of a required period from the declaration of the collection", async () => {
			const loadData = resolvedLoader();
			const view = mount(repairs(loadData));
			await settle();

			expect(view.current.globalFilters.applied.period).toBe(SemanticPeriod.Last7Days);
			expect(lastValues(loadData)).toMatchObject({
				period: { from: expect.any(String), to: expect.any(String) },
			});
			// The start isn't written into the address: a link restores only what was changed.
			expect(history.params().has("repairs.q")).toBe(false);
		});

		it("doesn't clear a required period: the one to start with stays", async () => {
			const view = mount(repairs());
			expect(filterOf(view.current, "period").required).toBe(true);

			pick(() => view.current, { period: null });

			expect(history.params().has("repairs.q")).toBe(false);
			expect(view.current.globalFilters.applied.period).toBe(SemanticPeriod.Last7Days);
		});

		it("has no optional period among the values when it isn't set", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();

			expect(filterOf(view.current, "period").required).toBe(false);
			expect(lastValues(loadData)).toEqual({});
		});

		it("gives a pair of dates to loadData in moments as it is", async () => {
			const loadData = resolvedLoader();
			const pair = ["2026-09-01T00:00:00.000Z", "2026-09-30T20:59:59.999Z"] as [
				IsoDateTime,
				IsoDateTime,
			];
			mount(orders(loadData, { initial: { period: pair } }));
			await settle();

			expect(lastValues(loadData)).toEqual({
				period: { from: "2026-09-01T00:00:00.000Z", to: "2026-09-30T20:59:59.999Z" },
			});
		});

		it("lets a prop fix the period", async () => {
			const view = mount(orders(resolvedLoader(), { fixed: { period: SemanticPeriod.ThisMonth } }));

			expect(filterOf(view.current, "period").fixed).toBe(true);
			pick(() => view.current, { period: SemanticPeriod.PreviousMonth });
			expect(view.current.globalFilters.applied.period).toBe(SemanticPeriod.ThisMonth);
		});
	});

	describe("the preview", () => {
		it('adds an entry to the history when it opens, and closes by "Back"', async () => {
			const view = mount(orders(resolvedLoader()));

			act(() => view.current.preview.open("o1"));
			expect(history.length).toBe(2);
			expect(history.params().get("orders.preview")).toBe("o1");
			expect(screen.getByTestId("preview").dataset.open).toBe("true");

			history.back();
			expect(history.length).toBe(1);
			expect(screen.getByTestId("preview").dataset.open).toBe("false");
		});

		it("steps back when it is closed from inside: the entries of the screen don't pile up", async () => {
			const view = mount(orders(resolvedLoader()));
			act(() => view.current.preview.open("o1"));

			fireEvent.click(screen.getByText("close-preview"));

			expect(history.length).toBe(1);
			expect(history.params().has("orders.preview")).toBe(false);
		});

		it("opens at once by a link, and takes the parameter away by a replacement when it closes", async () => {
			useHistory("orders.preview=o7");
			mount(orders(resolvedLoader()));
			expect(screen.getByTestId("preview").dataset.entity).toBe("o7");

			fireEvent.click(screen.getByText("close-preview"));

			// A step back would lead off the page: a link has no entry before it.
			expect(history.length).toBe(1);
			expect(history.params().has("orders.preview")).toBe(false);
		});

		it('changes the preview by another row while one is open, and "Back" leads to the screen', async () => {
			const view = mount(orders(resolvedLoader()));
			act(() => view.current.preview.open("o1"));
			act(() => view.current.preview.open("o2"));
			expect(history.length).toBe(2);
			expect(screen.getByTestId("preview").dataset.entity).toBe("o2");

			fireEvent.click(screen.getByText("close-preview"));
			expect(history.length).toBe(1);
		});

		it("doesn't roll back a filter changed under an open preview when it closes", async () => {
			const view = mount(orders(resolvedLoader()));
			act(() => view.current.preview.open("o1"));
			pick(() => view.current, { customer: "c5" });

			fireEvent.click(screen.getByText("close-preview"));

			expect(history.params().has("orders.preview")).toBe(false);
			expect(view.current.globalFilters.applied.customer).toBe("c5");
		});

		it("reads the collection again after a change in the preview", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.preview.open("o1"));

			fireEvent.click(screen.getByText("changed"));
			await settle();

			expect(loadData).toHaveBeenCalledTimes(2);
		});

		it("opens nothing, neither by a row nor by a link, when the collection has no preview", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			previews = {};
			useHistory("orders.preview=o7");
			const view = mount(orders(resolvedLoader()));
			await settle();

			expect(view.current.preview.canOpen).toBe(false);
			expect(view.current.preview.openId).toBeNull();
			act(() => view.current.preview.open("o1"));
			expect(history.length).toBe(1);
			expect(screen.queryByTestId("preview")).toBeNull();
			// The developer gets one warning, with the name of the collection.
			expect(warn).toHaveBeenCalledTimes(1);
			expect(String(warn.mock.calls[0]?.[0])).toContain("orders");
		});

		it("opens a preview that there is, with no warning", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			const view = mount(orders(resolvedLoader()));
			await settle();

			expect(view.current.preview.canOpen).toBe(true);
			expect(warn).not.toHaveBeenCalled();
		});
	});

	describe("the form of editing in the address", () => {
		it('writes orders.edit as a new entry when it opens; "Back" closes only the form', () => {
			const view = mount(orders(resolvedLoader()));
			act(() => view.current.preview.open("o1"));

			fireEvent.click(screen.getByText("edit"));
			expect(history.length).toBe(3);
			expect(history.params().get("orders.edit")).toBe("o1");
			expect(screen.getByTestId("edit").dataset.open).toBe("true");

			history.back();
			expect(history.params().has("orders.edit")).toBe(false);
			expect(screen.getByTestId("edit").dataset.open).toBe("false");
			// The preview stayed: only the entry of the form was taken off.
			expect(screen.getByTestId("preview").dataset.open).toBe("true");
		});

		it("steps back and reads nothing when it is closed by the cross without changes", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.preview.open("o1"));
			fireEvent.click(screen.getByText("edit"));

			fireEvent.click(screen.getByText("edit-cancel"));
			await settle();

			expect(history.length).toBe(2);
			expect(history.params().has("orders.edit")).toBe(false);
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it('tells of the changes inside by itself after "Back", the preview passes them up, and the collection is read again', async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.preview.open("o1"));
			fireEvent.click(screen.getByText("edit"));
			fireEvent.click(screen.getByText("edit-plus"));

			history.back();
			fireEvent.click(screen.getByText("edit-exited"));
			await settle();

			expect(screen.queryByTestId("edit")).toBeNull();
			expect(loadData).toHaveBeenCalledTimes(2);
			// "Back" has taken the entry of the form off already, and the preview is in its place with
			// its own entry.
			expect(history.length).toBe(2);
			expect(history.params().get("orders.preview")).toBe("o1");
		});

		it("opens both by a link with a preview and a form of editing", () => {
			useHistory("orders.preview=o7&orders.edit=o7");
			mount(orders(resolvedLoader()));

			expect(screen.getByTestId("preview").dataset.entity).toBe("o7");
			expect(screen.getByTestId("edit").dataset.open).toBe("true");
		});

		it("takes its form of editing out of the address with a closed preview", () => {
			useHistory("orders.preview=o7&orders.edit=o7");
			mount(orders(resolvedLoader()));

			fireEvent.click(screen.getByText("close-preview"));

			expect(history.params().toString()).toBe("");
		});

		it("means nothing without an open preview", () => {
			useHistory("orders.edit=o7");
			mount(orders(resolvedLoader()));

			expect(screen.queryByTestId("preview")).toBeNull();
			expect(screen.queryByTestId("edit")).toBeNull();
		});
	});

	describe("the form of creating", () => {
		it("opens by an entry in the address and in the history", () => {
			const view = mount(orders(resolvedLoader()));

			act(() => view.current.create.open());

			expect(history.length).toBe(2);
			expect(history.params().has("orders.create")).toBe(true);
			expect(screen.getByTestId("form").dataset.open).toBe("true");
		});

		it("closes by a saving, and reads everything again", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.create.open());

			fireEvent.click(screen.getByText("save"));
			await settle();

			expect(history.length).toBe(1);
			expect(screen.getByTestId("form").dataset.open).toBe("false");
			expect(loadData).toHaveBeenCalledTimes(2);
		});

		it("reads everything again when it is closed with changes inside", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.create.open());

			fireEvent.click(screen.getByText("plus"));
			fireEvent.click(screen.getByText("cancel"));
			await settle();

			expect(history.params().has("orders.create")).toBe(false);
			expect(loadData).toHaveBeenCalledTimes(2);
		});

		it('closes by "Back" without changes, and reads nothing', async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.create.open());

			history.back();
			fireEvent.click(screen.getByText("exited"));
			await settle();

			expect(screen.queryByTestId("form")).toBeNull();
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it('tells of a change by itself after "+" and "Back", and the collection is read again', async () => {
			// The manager closes the form by the prop `open` and reads nothing by itself: only the form
			// knows that a customer was made inside of it.
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.create.open());

			fireEvent.click(screen.getByText("plus"));
			history.back();
			expect(screen.getByTestId("form").dataset.open).toBe("false");
			fireEvent.click(screen.getByText("exited"));
			await settle();

			expect(loadData).toHaveBeenCalledTimes(2);
			// "Back" has taken the entry off already: a second step back would lead off the screen.
			expect(history.length).toBe(1);
		});

		it("reads nothing when it is closed without changes", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();
			act(() => view.current.create.open());

			fireEvent.click(screen.getByText("cancel"));
			await settle();

			expect(history.params().has("orders.create")).toBe(false);
			expect(loadData).toHaveBeenCalledTimes(1);
		});
	});

	describe("the types of the input, from the declaration of the filters of the collection", () => {
		it("doesn't compile with a filter that the collection hasn't declared", () => {
			// The compiler checks it: the function isn't called. The scheme of the address would drop an
			// unknown filter silently, and the collection would show everything in place of what was
			// narrowed.
			const probe = () => {
				const base = orders(resolvedLoader());
				// @ts-expect-error -- the collection of the orders has no filter by a product
				mount({ ...base, fixed: { product: "p1" } });
				// @ts-expect-error -- the collection has no pair of dates, the period took its place
				mount({ ...base, initial: { dateFrom: "2026-10-01T00:00:00.000Z" } });
				// @ts-expect-error -- there is no such named period
				mount({ ...base, initial: { period: "forever" } });
				mount({
					projection: authorProjection,
					fields: authorFields,
					source: sourceOf(authors),
					loadData: resolvedLoader(),
					// @ts-expect-error -- a collection without global filters has nothing to fix
					fixed: { name: "x" },
				});

				mount({ ...base, fixed: { customer: "c1" }, initial: { period: SemanticPeriod.ThisYear } });
			};
			expect(probe).toBeTypeOf("function");
		});

		it("doesn't compile with a value that the API doesn't take in a call of getList", () => {
			// The API limits the declaration through the types: `getList` has the type of the contract of
			// the query of its entity, and the values of the filters come into `loadData`.
			const getVisits = (query: InferQuery<typeof repairModel>) => Promise.resolve(query);
			const moment = "2026-10-01T00:00:00.000Z" as IsoDateTime;

			const probe = () => {
				// A required period is always there, so the dates are given without checks.
				mount({
					...repairs(),
					loadData: ({ period, search }) => [
						getVisits({ dateFrom: period.from, dateTo: period.to, search }),
					],
				});
				mount({
					...orders(resolvedLoader()),
					loadData: ({ period }) => [
						// @ts-expect-error -- an optional period may be unset, and the API requires the dates
						getVisits({ dateFrom: period.from, dateTo: period.to }),
					],
				});
				mount({
					...orders(resolvedLoader()),
					loadData: ({ customer }) => [
						// @ts-expect-error -- the repairs have no parameter of a customer: the API won't take
						// it
						getVisits({ dateFrom: moment, dateTo: moment, customer }),
					],
				});
			};
			expect(probe).toBeTypeOf("function");
		});
	});

	describe("a collection without global filters", () => {
		it("is read whole: loadData gets an empty object, and the filter has no address", async () => {
			const loadData = resolvedLoader();
			const view = mount({
				projection: authorProjection,
				fields: authorFields,
				fieldLabels: authorLabels,
				source: sourceOf(authors),
				loadData,
			});
			await settle();

			expect(lastValues(loadData)).toEqual({});
			expect(view.current.globalFilters.items).toEqual([]);
			expect(view.current.items).toHaveLength(authors.length);

			pick(() => view.current, {});
			expect(history.params().toString()).toBe("");
		});

		it("gathers the text of the search by the description of the fields", async () => {
			const view = mount({
				projection: authorProjection,
				fields: authorFields,
				fieldLabels: authorLabels,
				source: sourceOf(authors),
				loadData: resolvedLoader(),
			});
			await settle();

			expect(view.current.items[0]!.__search).toBe("iryna vilde");
		});

		it("gives the sorting to start with that came in, and an empty one without it", async () => {
			const sortableAuthorFields = defineFields(authorProjection, {
				name: textField({ search: true, sort: true }),
			});
			const initialSort = [{ field: "name", direction: "asc" }] as const;
			const sorted = mount({
				projection: authorProjection,
				fields: sortableAuthorFields,
				fieldLabels: authorLabels,
				initialSort,
				source: sourceOf(authors),
				loadData: resolvedLoader(),
			});
			const unsorted = mount({
				projection: authorProjection,
				fields: authorFields,
				fieldLabels: authorLabels,
				source: sourceOf(authors),
				loadData: resolvedLoader(),
			});
			await settle();

			expect(sorted.current.initialSort).toBe(initialSort);
			expect(unsorted.current.initialSort).toEqual([]);
		});

		it("makes the settings of the card, its lines out of the description of the fields with their labels", async () => {
			const view = mount({
				projection: authorProjection,
				fields: authorFields,
				fieldLabels: authorLabels,
				source: sourceOf(authors),
				loadData: resolvedLoader(),
			});
			await settle();

			expect(view.current.cardFields.map((field) => [field.key, field.label])).toEqual([
				["name", "Name"],
			]);
			expect(view.current.cardFields[0]!.text(view.current.items[0]!)).toEqual(["Iryna Vilde"]);
		});

		it("makes the settings of the table, its columns out of the description of the fields with their labels, and gives the labels to the shell", async () => {
			const view = mount({
				projection: authorProjection,
				fields: authorFields,
				fieldLabels: authorLabels,
				source: sourceOf(authors),
				loadData: resolvedLoader(),
			});
			await settle();

			expect(view.current.fieldLabels).toBe(authorLabels);
			expect(view.current.tableColumns.map((column) => [column.key, column.header])).toEqual([
				["name", "Name"],
			]);
		});

		it("refuses a described field without a label: the header of the column has nothing to come from", () => {
			expect(() =>
				mount({
					projection: authorProjection,
					fields: authorFields,
					// The compiler doesn't let it through; the refusal is for types that were cast.
					fieldLabels: {} as typeof authorLabels,
					source: sourceOf(authors),
					loadData: resolvedLoader(),
				}),
			).toThrow(/no label for the column "name"/);
		});

		it("has the labels and the sorting to start with checked by the compiler, by the exact type of the description", () => {
			// Only the types: the function isn't called.
			const check = () => {
				const base = {
					projection: authorProjection,
					fields: authorFields,
					source: sourceOf(authors),
					loadData: resolvedLoader(),
				};

				// @ts-expect-error -- a described field without a label
				mount({ ...base, fieldLabels: {} });
				// @ts-expect-error -- there are no labels at all
				mount(base);
				mount({
					...base,
					fieldLabels: authorLabels,
					// @ts-expect-error -- "name" is described without `sort: true`: it can't be the sorting
					// to start with
					initialSort: [{ field: "name", direction: "asc" }],
				});
			};
			expect(check).toBeTypeOf("function");
		});
	});

	describe("the global filters: the descriptions, the readiness, the draft", () => {
		it("puts the descriptions together out of the declaration and the labels of the component, in the order of the declaration", async () => {
			const view = mount(orders(resolvedLoader(), { fixed: { customer: "c1" } }));
			await settle();

			expect(view.current.globalFilters.items).toEqual([
				{
					key: "period",
					type: GlobalFilterType.Period,
					control: GlobalFilterControl.PeriodPicker,
					label: "Period",
					placeholder: undefined,
					required: false,
					fixed: false,
					data: undefined,
				},
				{
					key: "customer",
					type: GlobalFilterType.Entity,
					control: GlobalFilterControl.EntitySelect,
					label: "Customer",
					placeholder: undefined,
					required: false,
					fixed: true,
					data: undefined,
					// A select is found by the collection, and what is chosen is labelled by the name.
					collection: "customers",
					nameOf: expect.any(Function),
				},
			]);
		});

		it("takes the name of a chosen record from the last render: a lookup comes later", async () => {
			const names = new Map<string, string>();
			const view = mount({
				...orders(resolvedLoader(), { fixed: { customer: "c1" } }),
				filterTexts: {
					period: { label: "Period" },
					customer: { label: "Customer", nameOf: (id: string) => names.get(id) },
				},
			});
			await settle();
			const item = filterOf(view.current, "customer");
			expect(item.nameOf?.("c1")).toBeUndefined();

			names.set("c1", "Helen");
			expect(item.nameOf?.("c1")).toBe("Helen");
		});

		it("prepares the labels of the options anew when the language changes, and doesn't read the records again", async () => {
			const loadData = resolvedLoader();
			const loadFilterData = vi.fn(() => ({ period: {} }));
			const view = mount({ ...orders(loadData), loadFilterData });
			await settle();
			const calls = loadFilterData.mock.calls.length;

			await act(async () => {
				await i18n.changeLanguage(AppLanguage.Uk);
			});

			expect(loadFilterData).toHaveBeenCalledTimes(calls + 1);
			expect(view.current.globalFilters.isReady).toBe(true);
			expect(loadData).toHaveBeenCalledTimes(1);
			await act(async () => {
				await i18n.changeLanguage(AppLanguage.En);
			});
		});

		it("doesn't build the columns anew by labels that are a new object at every render", async () => {
			const seen = new Set<unknown>();
			const view = render(<FreshLabels tick={1} seen={seen} />, { wrapper: Application });
			await settle();
			view.rerender(<FreshLabels tick={2} seen={seen} />);
			view.rerender(<FreshLabels tick={3} seen={seen} />);

			expect(seen.size).toBe(1);
		});

		it("refuses a filter without a label, and doesn't show the key in place of the name", () => {
			vi.spyOn(console, "error").mockImplementation(() => {});

			expect(() => mount({ ...orders(resolvedLoader()), filterTexts: undefined })).toThrow(
				/the global filter "period" has no label/,
			);
		});

		it("has the filters ready at once without a loading function, and reads at the start", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));

			expect(view.current.globalFilters.isReady).toBe(true);
			await settle();
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it("doesn't call loadData until the data of the filters is loaded, and reads then", async () => {
			const loadData = resolvedLoader();
			let release: (data: { period: { min: IsoDateTime } }) => void = () => {};
			const loadFilterData = vi.fn(
				() =>
					new Promise<{ period: { min: IsoDateTime } }>((resolve) => {
						release = resolve;
					}),
			);
			const view = mount({ ...orders(loadData), loadFilterData });
			await settle();

			expect(loadFilterData).toHaveBeenCalledTimes(1);
			expect(view.current.globalFilters.isReady).toBe(false);
			expect(loadData).not.toHaveBeenCalled();

			// An occasion to read again before they are ready isn't lost, and doesn't go to the network
			// either.
			await act(() => view.current.reload());
			expect(loadData).not.toHaveBeenCalled();

			const min = "2026-01-01T00:00:00.000Z" as IsoDateTime;
			await act(async () => release({ period: { min } }));

			expect(view.current.globalFilters.isReady).toBe(true);
			expect(view.current.globalFilters.items[0]?.data).toEqual({ min });
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it("takes the data of the filters given back at once, without a promise", async () => {
			const loadData = resolvedLoader();
			const max = "2026-12-31T21:59:59.999Z" as IsoDateTime;
			const view = mount({ ...orders(loadData), loadFilterData: () => ({ period: { max } }) });
			await settle();

			expect(view.current.globalFilters.isReady).toBe(true);
			expect(view.current.globalFilters.items[0]?.data).toEqual({ max });
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it("isn't ready and reads nothing after a failure of the loading function, and shows the failure", async () => {
			const loadData = resolvedLoader();
			const failure = new Error("the options haven't come");
			const view = mount({
				...orders(loadData),
				loadFilterData: () => Promise.reject(failure),
			});
			await settle();

			expect(view.current.globalFilters.isReady).toBe(false);
			expect(view.current.globalFilters.error).toBe(failure);
			expect(loadData).not.toHaveBeenCalled();
		});

		it("prepares the filters anew and then reads, when it is read again after such a failure", async () => {
			const loadData = resolvedLoader();
			let isBroken = true;
			const loadFilterData = vi.fn(async () => {
				if (isBroken) throw new Error("the options haven't come");
				return {};
			});
			const view = mount({ ...orders(loadData), loadFilterData });
			await settle();
			expect(view.current.globalFilters.error).toBeTruthy();

			isBroken = false;
			await act(() => view.current.reload());
			await settle();

			expect(loadFilterData).toHaveBeenCalledTimes(2);
			expect(view.current.globalFilters.isReady).toBe(true);
			expect(view.current.globalFilters.error).toBeNull();
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it("reads once for another owner of the data, after the filters are prepared for them", async () => {
			const loadData = resolvedLoader();
			const loadFilterData = vi.fn(async () => ({}));
			const view = {} as { current: OrderManager };
			const screenOf = ownedScreen(view, { ...orders(loadData), loadFilterData });
			const { rerender } = render(screenOf("first"));
			await settle();
			expect(loadData).toHaveBeenCalledTimes(1);

			rerender(screenOf("second"));
			// The options of the former owner are good for nothing: the filters aren't ready at once.
			expect(view.current.globalFilters.isReady).toBe(false);
			expect(loadData).toHaveBeenCalledTimes(1);

			await settle();
			expect(loadFilterData).toHaveBeenCalledTimes(2);
			expect(view.current.globalFilters.isReady).toBe(true);
			expect(loadData).toHaveBeenCalledTimes(2);
		});

		it("prepares the filters for another owner also when the language changes with them", async () => {
			const loadData = resolvedLoader();
			const view = {} as { current: OrderManager };
			const screenOf = ownedScreen(view, { ...orders(loadData), loadFilterData: async () => ({}) });
			const { rerender } = render(screenOf("first"));
			await settle();

			act(() => {
				void i18n.changeLanguage(AppLanguage.Uk);
				rerender(screenOf("second"));
			});
			expect(view.current.globalFilters.isReady).toBe(false);
			await settle();
			expect(view.current.globalFilters.isReady).toBe(true);
			expect(loadData).toHaveBeenCalledTimes(2);

			await act(async () => {
				await i18n.changeLanguage(AppLanguage.En);
			});
		});

		it("keeps the filters when their data couldn't be loaded again for another language", async () => {
			const logged = vi.spyOn(console, "error").mockImplementation(() => {});
			const loadData = resolvedLoader();
			const failure = new Error("the options haven't come");
			let isBroken = false;
			const max = "2026-12-31T21:59:59.999Z" as IsoDateTime;
			const view = mount({
				...orders(loadData),
				loadFilterData: async () => {
					if (isBroken) throw failure;
					return { period: { max } };
				},
			});
			await settle();

			isBroken = true;
			await act(async () => {
				await i18n.changeLanguage(AppLanguage.Uk);
			});
			await settle();

			// The records and the filters are in use, and only the labels are in the former language.
			expect(view.current.globalFilters.isReady).toBe(true);
			expect(view.current.globalFilters.error).toBeNull();
			expect(view.current.globalFilters.items[0]?.data).toEqual({ max });
			expect(logged).toHaveBeenCalledWith(expect.stringContaining("loadFilterData"), failure);

			await act(async () => {
				await i18n.changeLanguage(AppLanguage.En);
			});
		});

		it("gathers a change in the draft: it goes neither into the address nor to the server", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();

			act(() => view.current.globalFilters.change("customer", "c2"));
			await settle();

			const { draft, applied, changeCount, canApply } = view.current.globalFilters;
			expect(draft).toEqual({ customer: "c2" });
			expect(applied).toEqual({});
			expect(changeCount).toBe(1);
			expect(canApply).toBe(true);
			expect(loadData).toHaveBeenCalledTimes(1);
			expect(history.params().toString()).toBe("");
		});

		it('makes the draft the applied value by "apply": one entry in the address, one reading', async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();

			act(() => {
				view.current.globalFilters.change("customer", "c2");
				view.current.globalFilters.change("period", SemanticPeriod.ThisMonth);
			});
			expect(view.current.globalFilters.changeCount).toBe(2);

			act(() => view.current.globalFilters.apply());
			await settle();

			expect(view.current.globalFilters.applied).toEqual({
				customer: "c2",
				period: SemanticPeriod.ThisMonth,
			});
			expect(view.current.globalFilters.changeCount).toBe(0);
			expect(view.current.globalFilters.canApply).toBe(false);
			expect(loadData).toHaveBeenCalledTimes(2);
			expect(lastValues(loadData)).toMatchObject({ customer: "c2" });
			expect(history.params().get("orders.q")).toBe(
				encodeFilter({ customer: "c2", period: SemanticPeriod.ThisMonth }),
			);
		});

		it("applies a change made in the same handler", async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData));
			await settle();

			act(() => {
				view.current.globalFilters.change("period", SemanticPeriod.PreviousYear);
				view.current.globalFilters.change("customer", "c2");
				view.current.globalFilters.apply();
			});
			await settle();

			const { applied, changeCount } = view.current.globalFilters;
			expect(applied).toEqual({ period: SemanticPeriod.PreviousYear, customer: "c2" });
			expect(changeCount).toBe(0);
			expect(loadData).toHaveBeenCalledTimes(2);
		});

		it('brings back the value that was there before the changes by "reset"', async () => {
			const loadData = resolvedLoader();
			const view = mount(orders(loadData, { initial: { customer: "c1" } }));
			await settle();

			act(() => view.current.globalFilters.change("customer", "c2"));
			expect(view.current.globalFilters.draft).toEqual({ customer: "c2" });

			act(() => view.current.globalFilters.reset());

			expect(view.current.globalFilters.draft).toEqual({ customer: "c1" });
			expect(view.current.globalFilters.changeCount).toBe(0);
			expect(loadData).toHaveBeenCalledTimes(1);
		});

		it("doesn't take a change that brought the applied value back as one", async () => {
			const view = mount(orders(resolvedLoader(), { initial: { customer: "c1" } }));
			await settle();

			act(() => view.current.globalFilters.change("customer", "c2"));
			act(() => view.current.globalFilters.change("customer", "c1"));

			expect(view.current.globalFilters.changeCount).toBe(0);
			expect(view.current.globalFilters.canApply).toBe(false);
		});

		it("doesn't change what the place has fixed in the draft", async () => {
			const view = mount(orders(resolvedLoader(), { fixed: { customer: "c1" } }));
			await settle();

			act(() => view.current.globalFilters.change("customer", "c2"));

			expect(view.current.globalFilters.draft).toEqual({ customer: "c1" });
			expect(view.current.globalFilters.changeCount).toBe(0);
		});

		it("can't apply a required filter that was cleared in the draft", async () => {
			const view = mount(repairs());
			await settle();

			act(() => view.current.globalFilters.change("period", null));

			expect(view.current.globalFilters.changeCount).toBe(1);
			expect(view.current.globalFilters.canApply).toBe(false);
		});

		it("drops the changes when the applied value has changed from outside", async () => {
			const view = mount(orders(resolvedLoader()));
			await settle();

			act(() => view.current.globalFilters.change("customer", "c2"));
			expect(view.current.globalFilters.changeCount).toBe(1);

			// The same way that a value comes by a link and by the button "Back".
			act(() => history.open(`orders.q=${encodeFilter({ period: SemanticPeriod.ThisMonth })}`));
			await settle();

			expect(view.current.globalFilters.changeCount).toBe(0);
			expect(view.current.globalFilters.draft).toEqual({ period: SemanticPeriod.ThisMonth });
		});

		it("has no descriptions in a collection without global filters", async () => {
			const view = mount({
				projection: authorProjection,
				fields: authorFields,
				fieldLabels: authorLabels,
				source: sourceOf(authors),
				loadData: resolvedLoader(),
			});
			await settle();

			expect(view.current.globalFilters.items).toEqual([]);
			expect(view.current.globalFilters.isReady).toBe(true);
		});
	});
});
