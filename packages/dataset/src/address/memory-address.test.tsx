// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useAddress } from "./address.js";

// Nobody connected an address here, which is the very case the memory is for.

afterEach(cleanup);

const params = (text: string) => new URLSearchParams(text);

describe("the address of an application without a router", () => {
	it("works without being connected, and the address bar doesn't change", () => {
		const before = window.location.href;
		const { result } = renderHook(() => useAddress());

		act(() => result.current.navigate(params("orders.preview=o1"), { replace: false, mark: "m" }));

		expect(result.current.search.get("orders.preview")).toBe("o1");
		expect(result.current.mark).toBe("m");
		expect(window.location.href).toBe(before);
	});

	it("back brings the entry before with its mark, and doesn't go beyond the beginning", () => {
		const { result } = renderHook(() => useAddress());
		act(() => result.current.navigate(params("a=1"), { replace: true, mark: null }));
		act(() => result.current.navigate(params("a=1&b=2"), { replace: false, mark: "b" }));

		act(() => result.current.back());
		expect(result.current.search.toString()).toBe("a=1");
		expect(result.current.mark).toBeNull();

		act(() => result.current.back());
		expect(result.current.search.toString()).toBe("a=1");
	});

	it("one for all: the filters and a preview read the address apart, and see the same", () => {
		const filters = renderHook(() => useAddress());
		const overlays = renderHook(() => useAddress());

		act(() => filters.result.current.navigate(params("q=1"), { replace: true, mark: null }));

		expect(overlays.result.current.search.get("q")).toBe("1");
	});

	it("left the screen, and came back to a clean one", () => {
		const first = renderHook(() => useAddress());
		act(() => first.result.current.navigate(params("q=1"), { replace: false, mark: null }));
		first.unmount();

		const second = renderHook(() => useAddress());
		expect(second.result.current.search.toString()).toBe("");
	});
});
