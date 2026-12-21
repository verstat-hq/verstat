// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../locales/index.js";
import { DateFormatterProvider, useDateFormatter } from "./use-date-formatter.js";

/**
 * The time zone and the language of the dates of the kit.
 *
 * The kit has no default time zone: a silent one would show the hours of one place to everyone, so
 * the hook refuses to work outside its provider. The language is the one of i18n, unless the
 * provider is given `locale`.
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

function InKyiv({ children }: { children: React.ReactNode }): React.ReactElement {
	return <DateFormatterProvider timeZone="Europe/Kyiv">{children}</DateFormatterProvider>;
}

describe("useDateFormatter", () => {
	it("throws outside DateFormatterProvider, naming it, instead of taking a time zone by default", () => {
		// React reports the error of a render to the console too; the test needs only the throw.
		vi.spyOn(console, "error").mockImplementation(() => undefined);

		expect(() => renderHook(() => useDateFormatter())).toThrow("DateFormatterProvider");
	});

	it("takes the time zone of the provider", () => {
		const { result } = renderHook(() => useDateFormatter(), { wrapper: InKyiv });

		expect(result.current.timeZone).toBe("Europe/Kyiv");
		// 10:00 UTC on a summer day is 13:00 in Kyiv.
		expect(result.current.formatTime("2026-07-15T10:00:00.000Z")).toBe("13:00");
	});
});

describe("DateFormatterProvider — the language", () => {
	it("without locale, takes the language of i18n and follows its change", async () => {
		const { result } = renderHook(() => useDateFormatter(), { wrapper: InKyiv });

		expect(result.current.locale).toBe("uk");

		await act(async () => {
			await i18n.changeLanguage(AppLanguage.En);
		});

		expect(result.current.locale).toBe("en");
	});

	it("locale, when given, wins over the language of i18n", () => {
		const { result } = renderHook(() => useDateFormatter(), {
			wrapper: ({ children }) => (
				<DateFormatterProvider timeZone="Europe/Kyiv" locale="kk">
					{children}
				</DateFormatterProvider>
			),
		});

		expect(result.current.locale).toBe("kk");
	});
});
