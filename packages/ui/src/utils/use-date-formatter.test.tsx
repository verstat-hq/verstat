// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { putDeviceIn } from "../../test/device-zone.js";
import { uiLocales } from "../locales/index.js";
import { DateFormatterProvider, useDateFormatter } from "./use-date-formatter.js";

/**
 * The time zone and the language of the dates of the kit.
 *
 * The zone a product sets is the one every date is in, whatever the device is; where none is set,
 * the zone is the device's. The language is the one of i18n, unless the provider is given `locale`.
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

afterEach(cleanup);

function InKyiv({ children }: { children: React.ReactNode }): React.ReactElement {
	return <DateFormatterProvider timeZone="Europe/Kyiv">{children}</DateFormatterProvider>;
}

/** 23:30 on July 15 in Kyiv, 05:30 on July 16 in Tokyo. */
const NEAR_MIDNIGHT = "2026-07-15T20:30:00.000Z";

describe("DateFormatterProvider — the time zone", () => {
	putDeviceIn("Asia/Tokyo");

	it("the zone given is taken, whatever the device is", () => {
		const { result } = renderHook(() => useDateFormatter(), { wrapper: InKyiv });

		expect(result.current.timeZone).toBe("Europe/Kyiv");
		expect(result.current.formatDate(NEAR_MIDNIGHT)).toBe("15 лип. 2026 р.");
		expect(result.current.formatTime(NEAR_MIDNIGHT)).toBe("23:30");
	});

	it("a provider without timeZone gives the zone of the device", () => {
		const { result } = renderHook(() => useDateFormatter(), {
			wrapper: ({ children }) => <DateFormatterProvider>{children}</DateFormatterProvider>,
		});

		expect(result.current.timeZone).toBe("Asia/Tokyo");
		expect(result.current.formatDate(NEAR_MIDNIGHT)).toBe("16 лип. 2026 р.");
		expect(result.current.formatTime(NEAR_MIDNIGHT)).toBe("05:30");
	});

	it("without a provider, the zone is the device's and the language is the one of i18n", () => {
		const { result } = renderHook(() => useDateFormatter());

		expect(result.current.timeZone).toBe("Asia/Tokyo");
		expect(result.current.locale).toBe("uk");
		expect(result.current.formatDateTime(NEAR_MIDNIGHT)).toBe("16 лип. 2026 р., 05:30");
	});

	it("a provider without timeZone inside another keeps the zone of the outer one", () => {
		// It is there for another language: the zone set for the application stays in force.
		const { result } = renderHook(() => useDateFormatter(), {
			wrapper: ({ children }) => (
				<InKyiv>
					<DateFormatterProvider locale="en">{children}</DateFormatterProvider>
				</InKyiv>
			),
		});

		expect(result.current.timeZone).toBe("Europe/Kyiv");
		expect(result.current.formatDateTime(NEAR_MIDNIGHT)).toBe("Jul 15, 2026, 23:30");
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
