// @vitest-environment happy-dom
import { cleanup, render, renderHook } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { toIsoDateTime } from "@verstat/values";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import type { DateTimeRange } from "../internal/range-draft.js";
import { DateTimeRangePicker } from "./DateTimeRangePicker.js";
import { useDateTimeRangeText } from "./use-date-time-range-text.js";

/**
 * The text of a pair of dates in the zone of the picker.
 *
 * The test was written after a defect: a picker given its own `timeZone` showed the wall clock of
 * that zone in its panel, but wrote the bounds in its field in the zone of the provider, so the
 * field and the panel named different hours.
 */

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

/**
 * The provider of dates in Kyiv: the zone of the picker below differs from it. The environment of
 * a desktop above it, from which the picker takes its form.
 */
function InKyiv({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			<DateFormatterProvider timeZone="Europe/Kyiv">{children}</DateFormatterProvider>
		</EnvironmentContext.Provider>
	);
}

/** 09:00 on July 15 and 18:30 on July 16 in Kyiv; 02:00 and 11:30 in New York. */
const PAIR: DateTimeRange = [
	toIsoDateTime("2026-07-15T06:00:00.000Z"),
	toIsoDateTime("2026-07-16T15:30:00.000Z"),
];

describe("DateTimeRangePicker — the text of a pair in its own time zone", () => {
	it("a picker given timeZone writes the bounds in its field in that zone, not the provider's", () => {
		const { container } = render(<DateTimeRangePicker value={PAIR} timeZone="America/New_York" />, {
			wrapper: InKyiv,
		});

		expect(container.querySelector("input")?.value).toBe(
			"15 лип. 2026 р., 02:00 — 16 лип. 2026 р., 11:30",
		);
	});

	it("useDateTimeRangeText writes a pair in the zone of its options", () => {
		const { result } = renderHook(() => useDateTimeRangeText({ timeZone: "America/New_York" }), {
			wrapper: InKyiv,
		});

		expect(result.current(PAIR)).toBe("15 лип. 2026 р., 02:00 — 16 лип. 2026 р., 11:30");
	});

	it("without timeZone, a pair is written in the zone of the provider", () => {
		const { result } = renderHook(() => useDateTimeRangeText(), { wrapper: InKyiv });

		expect(result.current(PAIR)).toBe("15 лип. 2026 р., 09:00 — 16 лип. 2026 р., 18:30");
	});
});
