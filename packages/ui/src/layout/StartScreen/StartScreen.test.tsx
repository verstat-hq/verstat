// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { configureBrand } from "../../brand/brand.js";
import { uiLocales } from "../../locales/index.js";
import { StartScreen } from "./StartScreen.js";

beforeAll(() => {
	configureBrand({ name: "Acme", storagePrefix: "acme" });
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

describe("StartScreen", () => {
	it("shows the brand with a line, and says that it is loading", () => {
		const { container } = render(<StartScreen />);
		expect(screen.getByText("Acme")).toBeTruthy();
		expect(container.querySelector("[data-loading-bar]")).toBeTruthy();
		expect(screen.getByRole("status").textContent).toBe("Loading…");
	});

	it("takes something else in place of the logo, or nothing", () => {
		const { rerender } = render(<StartScreen logo={<b>Mine</b>} />);
		expect(screen.getByText("Mine")).toBeTruthy();
		expect(screen.queryByText("Acme")).toBeNull();
		rerender(<StartScreen logo={null} />);
		expect(screen.getByRole("main").children).toHaveLength(2);
	});
});
