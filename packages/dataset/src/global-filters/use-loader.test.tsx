// @vitest-environment happy-dom
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { DataKeyProvider } from "@verstat/api-client";
import { SemanticPeriod } from "@verstat/values";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatasetProvider } from "../DatasetProvider.js";
import { defineGlobalFilters, entityFilter, periodFilter } from "./define.js";
import { type GlobalFilterState, useGlobalFilters } from "./use-global-filters.js";
import { type Loader, useLoader } from "./use-loader.js";

/** A dashboard: one panel, a period and a branch, for all widgets. */
const dashboardFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.ThisMonth }),
	branch: entityFilter("branches"),
});

type Load = (values: unknown) => readonly Promise<unknown>[];

const settle = () => act(async () => {});

type DashboardFilters = GlobalFilterState<typeof dashboardFilters>;

function Widget({ filters, load }: { filters: DashboardFilters; load: Load }) {
	useLoader({ filters, loadData: load });
	return null;
}

/** The widgets under a common panel: each has its own reading, and the values are the same. */
function Dashboard({ view, loads }: { view: { filters: DashboardFilters }; loads: Load[] }) {
	view.filters = useGlobalFilters(dashboardFilters, { scope: "dashboard" });
	return loads.map((load, index) => (
		// biome-ignore lint/suspicious/noArrayIndexKey: the widgets never change their places
		<Widget key={index} filters={view.filters} load={load} />
	));
}

/** A reading without filters. */
function Catalog({ load }: { load: Load }) {
	useLoader({ loadData: load });
	return null;
}

/** Mounts a reading without filters, and gives what the hook says now. */
function mount(load: Load): { readonly loader: Loader } {
	const { result } = renderHook(() => useLoader({ loadData: load }), { wrapper: DatasetProvider });
	return {
		get loader() {
			return result.current;
		},
	};
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("useLoader", () => {
	it("one state of the filters, several readings: a change of a filter reads each again", async () => {
		const orders = vi.fn<Load>(() => [Promise.resolve(null)]);
		const payments = vi.fn<Load>(() => [Promise.resolve(null)]);
		const view = {} as { filters: DashboardFilters };
		render(<Dashboard view={view} loads={[orders, payments]} />, { wrapper: DatasetProvider });
		await settle();

		act(() => view.filters.setFilter({ branch: "s1" }));
		await settle();

		expect(orders).toHaveBeenCalledTimes(2);
		expect(payments).toHaveBeenCalledTimes(2);
		expect(orders.mock.calls.at(-1)?.[0]).toMatchObject({
			branch: "s1",
			period: { from: expect.any(String), to: expect.any(String) },
		});
		expect(payments.mock.calls.at(-1)?.[0]).toEqual(orders.mock.calls.at(-1)?.[0]);
	});

	it("without global filters the reading gets an empty object, and still runs at the start", async () => {
		const load = vi.fn<Load>(() => [Promise.resolve(null)]);
		const view = mount(load);
		await settle();

		expect(load).toHaveBeenCalledTimes(1);
		expect(load.mock.calls[0]?.[0]).toEqual({});

		await act(() => view.loader.reload());
		expect(load).toHaveBeenCalledTimes(2);
	});

	it("another owner of the data reads anew, and a render by itself is no occasion", async () => {
		const load = vi.fn<Load>(() => [Promise.resolve(null)]);
		const under = (owner: string | null) => (
			<DataKeyProvider value={owner}>
				<Catalog load={load} />
			</DataKeyProvider>
		);
		const { rerender } = render(under(null), { wrapper: DatasetProvider });
		await settle();
		expect(load).toHaveBeenCalledTimes(1);

		rerender(under("cmp_1"));
		await settle();
		expect(load).toHaveBeenCalledTimes(2);

		rerender(under("cmp_1"));
		await settle();
		expect(load).toHaveBeenCalledTimes(2);
	});

	describe("how a reading ended", () => {
		it("a new outcome for each reading that ended; before the first one, empty", async () => {
			const view = mount(() => [Promise.resolve(null)]);
			expect(view.loader.outcome).toBeNull();

			await settle();
			const first = view.loader.outcome;
			expect(first).toEqual({ filterKey: "{}", error: null });

			await act(() => view.loader.reload());
			expect(view.loader.outcome).toEqual(first);
			expect(view.loader.outcome).not.toBe(first);
		});

		it("the outcome remembers by which filters it was read", async () => {
			const { result } = renderHook(
				() => {
					const filters = useGlobalFilters(dashboardFilters, { scope: "dashboard" });
					return {
						filters,
						loader: useLoader({ filters, loadData: () => Promise.resolve(null) }),
					};
				},
				{ wrapper: DatasetProvider },
			);
			await settle();
			const before = result.current.loader.outcome?.filterKey;

			act(() => result.current.filters.setFilter({ branch: "s1" }));
			await settle();

			expect(result.current.loader.outcome?.filterKey).toBe(result.current.filters.key);
			expect(result.current.loader.outcome?.filterKey).not.toBe(before);
		});

		it.each([
			[
				"threw",
				() => {
					throw new Error("failed");
				},
			],
			["gave a rejection", () => [Promise.resolve(null), Promise.reject(new Error("failed"))]],
		] as const)(
			"loadData %s: the failure is in the outcome, and the flag of the loading is out",
			async (_name, load) => {
				const log = vi.spyOn(console, "error").mockImplementation(() => {});
				const view = mount(load as Load);
				await settle();

				expect(view.loader.outcome?.error).toEqual(new Error("failed"));
				expect(view.loader.isLoading).toBe(false);
				expect(log).toHaveBeenCalledTimes(1);
			},
		);

		it("a reading that a new one overtook gives no outcome", async () => {
			vi.spyOn(console, "error").mockImplementation(() => {});
			const pending: Array<{ resolve: () => void; reject: (reason: Error) => void }> = [];
			const view = mount(() => [
				new Promise<void>((resolve, reject) => pending.push({ resolve, reject })),
			]);
			act(() => void view.loader.reload());

			pending[0]?.reject(new Error("outdated"));
			await settle();
			expect(view.loader.outcome).toBeNull();

			pending[1]?.resolve();
			await settle();
			expect(view.loader.outcome?.error).toBeNull();
		});
	});
});
