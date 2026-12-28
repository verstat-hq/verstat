// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DatasetProvider } from "../DatasetProvider.js";
import { type ScreenAddress, useAddress, writeAddress } from "./address.js";

afterEach(cleanup);

function mount(): { readonly address: ScreenAddress } {
	const { result } = renderHook(() => useAddress(), { wrapper: DatasetProvider });
	return {
		get address() {
			return result.current;
		},
	};
}

describe("writeAddress", () => {
	it("two changes of one handler add up, and don't wipe each other", () => {
		const view = mount();
		// A handler keeps the address of its render: a second call sees the old one.
		act(() => {
			const { address } = view;
			writeAddress(address, { "orders.q": "a" }, null);
			writeAddress(address, { "orders.preview": "o1" }, "orders.preview");
		});

		expect(view.address.search.toString()).toBe("orders.q=a&orders.preview=o1");
		expect(view.address.mark).toBe("orders.preview");
	});

	it("a change after an opening in the same handler takes the mark off, as in another one", () => {
		const view = mount();
		act(() => {
			const { address } = view;
			writeAddress(address, { "orders.preview": "o1" }, "orders.preview");
			writeAddress(address, { "orders.q": "a" }, null);
		});

		expect(view.address.search.get("orders.preview")).toBe("o1");
		expect(view.address.mark).toBeNull();
	});

	it("the next handler starts from the new address", async () => {
		const view = mount();
		await act(async () => writeAddress(view.address, { a: "1" }, null));
		await act(async () => writeAddress(view.address, { a: null, b: "2" }, null));

		expect(view.address.search.toString()).toBe("b=2");
	});
});
