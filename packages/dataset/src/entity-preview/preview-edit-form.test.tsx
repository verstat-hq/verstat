// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	type PreviewEditHost,
	PreviewEditHostContext,
	usePreviewEditForm,
} from "./preview-edit-form.js";

/**
 * The form of editing of a preview: without a host it lives inside the preview, and with one it
 * lives there. The preview doesn't know the difference: the result of the hook is the one of
 * `useOverlayState`.
 */

afterEach(cleanup);

function withHost(host: PreviewEditHost | null) {
	return ({ children }: { children: React.ReactNode }) => (
		<PreviewEditHostContext.Provider value={host}>{children}</PreviewEditHostContext.Provider>
	);
}

describe("usePreviewEditForm", () => {
	it("without a host, an ordinary overlay inside the preview", () => {
		const { result } = renderHook(() => usePreviewEditForm());

		act(() => result.current.open());
		expect(result.current.isActive).toBe(true);

		act(() => result.current.close());
		expect(result.current.isActive).toBe(false);
	});

	it("the host `null` is inside the preview too: a preview from a preview doesn't inherit the host of another", () => {
		const { result } = renderHook(() => usePreviewEditForm(), { wrapper: withHost(null) });

		act(() => result.current.open());

		expect(result.current.isActive).toBe(true);
	});

	it("with a host the opening and the closing go to it, and the overlay follows it", () => {
		const host = { isOpen: false, open: vi.fn(), close: vi.fn() };
		const { result, rerender } = renderHook(() => usePreviewEditForm(), {
			wrapper: ({ children }: { children: React.ReactNode }) => (
				<PreviewEditHostContext.Provider value={{ ...host }}>
					{children}
				</PreviewEditHostContext.Provider>
			),
		});

		act(() => result.current.open());
		expect(host.open).toHaveBeenCalledTimes(1);
		// The overlay didn't open itself: the host decides whether it is open.
		expect(result.current.isActive).toBe(false);

		host.isOpen = true;
		rerender();
		expect(result.current.isActive).toBe(true);

		act(() => result.current.close());
		expect(host.close).toHaveBeenCalledTimes(1);
		// It closes at once, without waiting for the host: a step back in a browser is asynchronous.
		expect(result.current.isActive).toBe(false);
	});
});
