// @vitest-environment happy-dom
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ROW_HIGHLIGHT_MS, RowHighlightLayer, useRowHighlight } from "./row-highlight.js";

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe("useRowHighlight", () => {
	it("highlights a record and ends; highlighting it again starts over with a new number", () => {
		const { result } = renderHook(() => useRowHighlight());
		expect(result.current.highlighted).toBeNull();

		act(() => result.current.highlight("v-1"));
		const first = result.current.highlighted;
		expect(first?.key).toBe("v-1");

		act(() => result.current.highlight("v-1"));
		const second = result.current.highlighted;
		expect(second?.run).toBeGreaterThan(first?.run ?? 0);

		act(() => result.current.done(second?.run ?? 0));
		expect(result.current.highlighted).toBeNull();
	});

	it("an earlier highlight that played out doesn't remove a later one", () => {
		const { result } = renderHook(() => useRowHighlight());

		act(() => result.current.highlight("v-1"));
		const first = result.current.highlighted?.run ?? 0;
		act(() => result.current.highlight("v-2"));

		act(() => result.current.done(first));
		expect(result.current.highlighted?.key).toBe("v-2");
	});
});

describe("RowHighlightLayer", () => {
	it("holds and fades, then reports that it played out", () => {
		vi.useFakeTimers();
		const onDone = vi.fn();
		const { container } = render(<RowHighlightLayer run={3} onDone={onDone} />);

		expect(container.querySelector("[data-vt-highlight]")).toBeTruthy();
		act(() => vi.advanceTimersByTime(ROW_HIGHLIGHT_MS - 1));
		expect(onDone).not.toHaveBeenCalled();

		act(() => vi.advanceTimersByTime(1));
		expect(onDone).toHaveBeenCalledWith(3);
	});
});
