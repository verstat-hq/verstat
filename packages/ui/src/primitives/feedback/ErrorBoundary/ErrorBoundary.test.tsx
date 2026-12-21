// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { ErrorBoundary } from "./ErrorBoundary.js";

/**
 * The kit only shows the error: how the application recovers is the product's, and it
 * comes through `onReload` and `onResetCache`.
 */

function Broken(): never {
	throw new Error("The render failed");
}

const labels = { reloadLabel: "Reload", resetLabel: "Reset" };

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
	// The boundary and React report the caught error to the console; the test expects it.
	vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("ErrorBoundary — recovery is the product's", () => {
	it("without onResetCache, the default fallback has no reset button", () => {
		render(
			<ErrorBoundary {...labels}>
				<Broken />
			</ErrorBoundary>,
		);

		expect(screen.getByRole("alert").textContent).toContain("The render failed");
		expect(screen.queryByRole("button", { name: "Reset" })).toBeNull();
		expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Reload"]);
	});

	it("advises clearing the cache only where the screen offers it", () => {
		const { unmount } = render(
			<ErrorBoundary>
				<Broken />
			</ErrorBoundary>,
		);
		expect(screen.getByRole("alert").textContent).toContain(
			uiLocales.en.errorBoundary.descriptionWithoutReset,
		);
		expect(screen.getByRole("alert").textContent).not.toContain("clearing the cache");
		unmount();

		render(
			<ErrorBoundary onResetCache={() => {}}>
				<Broken />
			</ErrorBoundary>,
		);
		expect(screen.getByRole("alert").textContent).toContain(uiLocales.en.errorBoundary.description);
	});

	it("passes onReload and onResetCache to the default fallback, and clears nothing itself", () => {
		const reload = vi.spyOn(window.location, "reload").mockImplementation(() => {});
		const onReload = vi.fn();
		const onResetCache = vi.fn();
		sessionStorage.setItem("draft", "kept");
		render(
			<ErrorBoundary {...labels} onReload={onReload} onResetCache={onResetCache}>
				<Broken />
			</ErrorBoundary>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Reset" }));
		expect(onResetCache).toHaveBeenCalledOnce();
		expect(onReload).not.toHaveBeenCalled();

		fireEvent.click(screen.getByRole("button", { name: "Reload" }));
		expect(onReload).toHaveBeenCalledOnce();
		expect(onResetCache).toHaveBeenCalledOnce();

		expect(reload).not.toHaveBeenCalled();
		expect(sessionStorage.getItem("draft")).toBe("kept");
		sessionStorage.removeItem("draft");
	});

	it("without onReload, the reload button calls window.location.reload()", () => {
		const reload = vi.spyOn(window.location, "reload").mockImplementation(() => {});
		render(
			<ErrorBoundary {...labels}>
				<Broken />
			</ErrorBoundary>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Reload" }));

		expect(reload).toHaveBeenCalledOnce();
	});
});
