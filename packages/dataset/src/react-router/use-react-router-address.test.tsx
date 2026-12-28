// @vitest-environment happy-dom
import { act, cleanup, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { ScreenAddress } from "../address/address.js";
import { useReactRouterAddress } from "./index.js";

afterEach(cleanup);

const view = {} as { address: ScreenAddress };

function Screen() {
	view.address = useReactRouterAddress();
	return null;
}

/** A screen under a router; `state` is what somebody else put into the entry of the history. */
function mount(search = "", state?: unknown) {
	const router = createMemoryRouter([{ path: "/orders", Component: Screen }], {
		initialEntries: [{ pathname: "/orders", search, state }],
	});
	render(<RouterProvider router={router} />);
	return { view, router };
}

const params = (text: string) => new URLSearchParams(text);

describe("useReactRouterAddress", () => {
	it("reads the query; what was opened by a link has no mark", () => {
		const { view } = mount("?orders.preview=o7");

		expect(view.address.search.get("orders.preview")).toBe("o7");
		expect(view.address.mark).toBeNull();
	});

	it("a new entry gets the mark, and back brings the one before", async () => {
		const { view, router } = mount("?a=1");

		await act(async () => view.address.navigate(params("a=1&b=2"), { replace: false, mark: "b" }));
		expect(router.state.location.search).toBe("?a=1&b=2");
		expect(view.address.mark).toBe("b");

		await act(async () => view.address.back());
		expect(router.state.location.search).toBe("?a=1");
		expect(view.address.mark).toBeNull();
	});

	it("forward along the history the mark comes back together with its entry", async () => {
		const { view, router } = mount();
		await act(async () => view.address.navigate(params("b=2"), { replace: false, mark: "b" }));
		await act(async () => view.address.back());

		await act(async () => router.navigate(1));

		expect(view.address.search.get("b")).toBe("2");
		expect(view.address.mark).toBe("b");
	});

	it("a replacement doesn't lose the state of others, and a new entry doesn't take it", async () => {
		const { view, router } = mount("", { from: "menu" });

		await act(async () => view.address.navigate(params("q=1"), { replace: true, mark: null }));
		expect(router.state.location.state).toMatchObject({ from: "menu" });

		await act(async () => view.address.navigate(params("q=2"), { replace: false, mark: null }));
		expect(router.state.location.state).not.toHaveProperty("from");
	});
});
