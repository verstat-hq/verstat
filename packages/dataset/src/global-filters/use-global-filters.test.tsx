// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DatasetProvider } from "../DatasetProvider.js";
import { defineGlobalFilters, entityFilter, textFilter } from "./define.js";
import { useGlobalFilters } from "./use-global-filters.js";

afterEach(cleanup);

const orderFilters = defineGlobalFilters({
	search: textFilter({ initial: "paint" }),
	customer: entityFilter("customers"),
	branch: entityFilter("branches"),
});

function mount() {
	return renderHook(() => useGlobalFilters(orderFilters, { scope: "orders" }), {
		wrapper: DatasetProvider,
	}).result;
}

describe("useGlobalFilters", () => {
	it("two changes of one handler add up, and don't wipe each other", () => {
		const result = mount();
		// A handler keeps the state of its render: the second call sees the filters before the first one.
		act(() => {
			const { setFilter } = result.current;
			setFilter({ customer: "c1" });
			setFilter({ branch: "b1" });
		});

		expect(result.current.filter).toEqual({ search: "paint", customer: "c1", branch: "b1" });
	});

	it("a change after a reset in the same handler starts from the start", () => {
		const result = mount();
		act(() => result.current.setFilter({ search: "roof", customer: "c1" }));
		act(() => {
			const { resetFilter, setFilter } = result.current;
			resetFilter();
			setFilter({ branch: "b1" });
		});

		expect(result.current.filter).toEqual({ search: "paint", branch: "b1" });
	});

	it("the next handler starts from the new state", async () => {
		const result = mount();
		await act(async () => result.current.setFilter({ customer: "c1" }));
		await act(async () => result.current.setFilter({ customer: null }));

		expect(result.current.filter).toEqual({ search: "paint" });
	});
});
