// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react";
import type { ScrollToKeyResult, TableHandle } from "@verstat/ui";
import { describe, expect, it, vi } from "vitest";
import { type ShowOpenRecordInput, useShowOpenRecord } from "./use-show-open-record.js";

const NOTHING_COLLAPSED: ReadonlySet<string> = new Set();
const ROWS: readonly unknown[] = [{ id: "v-1" }, { id: "v-2" }];

/** A table that answers with the given outcomes one after another. */
function tableAnswering(...results: ScrollToKeyResult[]) {
	const scrollToKey = vi.fn((): ScrollToKeyResult => results.shift() ?? { status: "shown" });
	const handle = { current: { scrollToTop: vi.fn(), scrollToKey } as TableHandle };
	return { handle, scrollToKey };
}

function setup(handle: { current: TableHandle }, initial: Partial<ShowOpenRecordInput> = {}) {
	const expandGroups = vi.fn();
	const props: ShowOpenRecordInput = {
		openId: null,
		isReady: true,
		rows: ROWS,
		collapsed: NOTHING_COLLAPSED,
		expandGroups,
		...initial,
	};
	const view = renderHook((input: ShowOpenRecordInput) => useShowOpenRecord(handle, input), {
		initialProps: props,
	});
	return { ...view, props, expandGroups };
}

describe("useShowOpenRecord", () => {
	it("shows the row of a preview opened by a link and highlights it once the base is ready, one time", () => {
		const { handle, scrollToKey } = tableAnswering({ status: "shown" });
		const { rerender, props } = setup(handle, { openId: "v-1", isReady: false });
		expect(scrollToKey).not.toHaveBeenCalled();

		rerender({ ...props, isReady: true });
		expect(scrollToKey).toHaveBeenCalledWith("v-1", { highlight: true });

		rerender({ ...props, isReady: true, rows: [...ROWS] });
		expect(scrollToKey).toHaveBeenCalledTimes(1);
	});

	it("doesn't move to the row of a preview opened by a press on it: it is before one's eyes", () => {
		const { handle, scrollToKey } = tableAnswering();
		const { result, rerender, props } = setup(handle);

		act(() => result.current("v-2"));
		rerender({ ...props, openId: "v-2" });

		expect(scrollToKey).not.toHaveBeenCalled();
	});

	it("expands the groups that the row is collapsed in, and moves again", () => {
		const { handle, scrollToKey } = tableAnswering(
			{ status: "collapsed", groupKeys: ["worker:1", "worker:1\u0000service:2"] },
			{ status: "shown" },
		);
		const { rerender, props, expandGroups } = setup(handle);

		rerender({ ...props, openId: "v-1" });
		expect(expandGroups).toHaveBeenCalledWith(["worker:1", "worker:1\u0000service:2"]);

		rerender({ ...props, openId: "v-1", collapsed: new Set() });
		expect(scrollToKey).toHaveBeenCalledTimes(2);
		expect(scrollToKey).toHaveBeenLastCalledWith("v-1", { highlight: true });
	});

	it("does nothing when the record isn't among the rows, and doesn't try again", () => {
		const { handle, scrollToKey } = tableAnswering({ status: "absent" });
		const { rerender, props, expandGroups } = setup(handle);

		rerender({ ...props, openId: "v-9" });
		rerender({ ...props, openId: "v-9", rows: [...ROWS] });

		expect(scrollToKey).toHaveBeenCalledTimes(1);
		expect(expandGroups).not.toHaveBeenCalled();
	});

	it("moves again to the same record opened by a link after it was closed, also when a press had opened it before", () => {
		const { handle, scrollToKey } = tableAnswering();
		const { result, rerender, props } = setup(handle);

		act(() => result.current("v-1"));
		rerender({ ...props, openId: "v-1" });
		rerender({ ...props, openId: null });
		rerender({ ...props, openId: "v-1" });

		expect(scrollToKey).toHaveBeenCalledTimes(1);
		expect(scrollToKey).toHaveBeenCalledWith("v-1", { highlight: true });
	});
});
