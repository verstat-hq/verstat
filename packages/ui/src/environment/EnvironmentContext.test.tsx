// @vitest-environment happy-dom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { detectEnvironmentState } from "./detector.js";
import { EnvironmentProvider } from "./EnvironmentContext.js";
import type { EnvironmentState, LayoutMode } from "./types.js";
import { useLayoutMode } from "./useLayoutMode.js";

afterEach(cleanup);

/** A state of the environment in the given layout mode. */
function inMode(layoutMode: LayoutMode): EnvironmentState {
	return { ...detectEnvironmentState(), layoutMode };
}

/** The layout mode the root of the document carries for the kit's styles, or null. */
function rootMode(): string | null {
	return document.documentElement.getAttribute("data-layout-mode");
}

/** What the application is worked with, as the root carries it for the kit's styles, or null. */
function rootHand(): string | null {
	return document.documentElement.getAttribute("data-hand");
}

function ShowMode() {
	return <span data-testid="mode">{useLayoutMode()}</span>;
}

/** A provider of a phone, with a provider of a desktop inside it while `inner` holds. */
function Nested({ inner }: { inner: boolean }) {
	return (
		<EnvironmentProvider initialState={inMode("mobile")}>
			{inner && (
				<EnvironmentProvider initialState={inMode("desktop")}>
					<ShowMode />
				</EnvironmentProvider>
			)}
		</EnvironmentProvider>
	);
}

describe("EnvironmentProvider — the layout mode and the hand on the root of the document", () => {
	it("puts the layout mode on the root, and takes it off when it unmounts", () => {
		const { unmount } = render(
			<EnvironmentProvider initialState={inMode("mobile")}>
				<ShowMode />
			</EnvironmentProvider>,
		);

		expect(rootMode()).toBe("mobile");
		expect(rootHand()).toBe("finger");

		unmount();

		expect(rootMode()).toBeNull();
		expect(rootHand()).toBeNull();
	});

	it("follows a change of the layout mode", async () => {
		const width = window.innerWidth;
		try {
			render(
				<EnvironmentProvider>
					<ShowMode />
				</EnvironmentProvider>,
			);
			expect(rootMode()).toBe("desktop");
			expect(rootHand()).toBe("mouse");

			// A window narrower than 768 px, of a device that the user agent doesn't name: a phone.
			Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
			act(() => {
				window.dispatchEvent(new Event("resize"));
			});

			await waitFor(() => expect(rootMode()).toBe("mobile"));
			expect(rootHand()).toBe("finger");
			expect(screen.getByTestId("mode").textContent).toBe("mobile");
		} finally {
			Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
		}
	});

	it("a provider inside another leaves the root to the outer one, and gives its mode to its own tree", () => {
		const { rerender } = render(<Nested inner />);

		expect(rootMode()).toBe("mobile");
		expect(screen.getByTestId("mode").textContent).toBe("desktop");

		rerender(<Nested inner={false} />);

		expect(rootMode()).toBe("mobile");
	});

	it("of two providers side by side, the first keeps the root until it unmounts", () => {
		const first = render(
			<EnvironmentProvider initialState={inMode("mobile")}>
				<span />
			</EnvironmentProvider>,
		);
		const second = render(
			<EnvironmentProvider initialState={inMode("desktop")}>
				<span />
			</EnvironmentProvider>,
		);

		expect(rootMode()).toBe("mobile");

		second.unmount();
		expect(rootMode()).toBe("mobile");

		first.unmount();
		expect(rootMode()).toBeNull();
	});
});
