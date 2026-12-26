// @vitest-environment happy-dom
import { act, cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { configureSkeleton, Skeleton, SkeletonGroup, type SkeletonMotion } from "./index.js";

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
	vi.useFakeTimers();
});

afterEach(() => {
	cleanup();
	configureSkeleton({});
	vi.useRealTimers();
});

/** How a group moves: the mark its styles go by. */
function motionOf(props: { motion?: SkeletonMotion } = {}): string | null | undefined {
	const { container, unmount } = render(<SkeletonGroup {...props} />);
	const motion = container.firstElementChild?.getAttribute("data-skeleton");
	unmount();
	return motion;
}

describe("SkeletonGroup — how it moves", () => {
	it("breathes, unless the application sets another way", () => {
		expect(motionOf()).toBe("breathe");

		configureSkeleton({ motion: "gleam" });
		expect(motionOf()).toBe("gleam");

		configureSkeleton({});
		expect(motionOf()).toBe("breathe");
	});

	it("takes a way of its own over that of the application", () => {
		configureSkeleton({ motion: "gleam" });

		expect(motionOf({ motion: "still" })).toBe("still");
	});
});

describe("SkeletonGroup — what a screen reader hears", () => {
	it("is one line, which comes with the skeleton and not before", () => {
		render(
			<SkeletonGroup label="Loading the orders">
				<Skeleton />
				<Skeleton shape="circle" />
			</SkeletonGroup>,
		);
		// The region is there from the start: words that come together with it may not be read out.
		const status = screen.getByRole("status");
		expect(status.textContent).toBe("");

		act(() => vi.advanceTimersByTime(199));
		expect(status.textContent).toBe("");

		act(() => vi.advanceTimersByTime(1));
		expect(status.textContent).toBe("Loading the orders");
	});

	it("is the common words by default, without what stands in the group", () => {
		render(
			<SkeletonGroup>
				<p>Revenue</p>
				<Skeleton />
			</SkeletonGroup>,
		);
		act(() => vi.advanceTimersByTime(200));

		expect(screen.getByRole("status").textContent).toBe(uiLocales.en.select.loading);
		expect(screen.getByText("Revenue").closest('[aria-hidden="true"]')).not.toBeNull();
	});
});
