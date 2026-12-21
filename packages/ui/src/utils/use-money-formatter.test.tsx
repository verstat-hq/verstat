// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../locales/index.js";
import { MoneyFormatterProvider, useMoneyFormatter } from "./use-money-formatter.js";

/**
 * The currency and the language of the amounts of the kit.
 *
 * The kit has no default currency: the hook refuses to work outside its provider. The language is
 * the one of i18n, unless the provider is given `locale`.
 */

let i18n: ReturnType<typeof setupI18n>;

beforeEach(() => {
	i18n = setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

function InEuro({ children }: { children: React.ReactNode }): React.ReactElement {
	return <MoneyFormatterProvider currency="EUR">{children}</MoneyFormatterProvider>;
}

describe("useMoneyFormatter", () => {
	it("throws outside MoneyFormatterProvider, naming it, instead of taking a currency by default", () => {
		// React reports the error of a render to the console too; the test needs only the throw.
		vi.spyOn(console, "error").mockImplementation(() => undefined);

		expect(() => renderHook(() => useMoneyFormatter())).toThrow("MoneyFormatterProvider");
	});
});

describe("MoneyFormatterProvider — the language", () => {
	it("without locale, takes the language of i18n and follows its change", async () => {
		const { result } = renderHook(() => useMoneyFormatter(), { wrapper: InEuro });

		expect(result.current.currency).toBe("EUR");
		expect(result.current.locale).toBe("uk");

		await act(async () => {
			await i18n.changeLanguage(AppLanguage.En);
		});

		expect(result.current.locale).toBe("en");
		expect(result.current.formatPrice("800.00")).toBe("€800.00");
	});
});
