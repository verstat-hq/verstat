// @vitest-environment happy-dom
import { cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { toIsoDateTime } from "@verstat/values";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { putDeviceIn } from "../../../../test/device-zone.js";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import type { DateTimeRange } from "../internal/range-draft.js";
import { DateTimeRangePicker } from "./DateTimeRangePicker.js";
import { useDateTimeRangeText } from "./use-date-time-range-text.js";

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

/**
 * Written after a defect: a picker given its own `timeZone` showed the wall clock of that zone in
 * its panel, but wrote the bounds in its field in the zone of the provider, so the field and the
 * panel named different hours.
 */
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

/**
 * The room for the text in the fields of the head of the panel, on a phone.
 *
 * Written after a defect: a field of the time was 120 px wide with 40 px of padding on each side,
 * and "23:59" at the 16 px of a phone needs 42 px: its last digit was cut. The tests have no
 * layout, so the padding is read from the classes.
 */
describe("DateTimeRangePicker — the fields of the head", () => {
	/** The width of "00:00" at 16 px in the font of the kit, 47 px in Chrome; it is the widest time. */
	const TIME_TEXT = 48;

	/** The size a class of Tailwind sets: `pl-9` is 36 px. */
	const step = (element: Element, prefix: string): number =>
		Number(element.className.match(new RegExp(`(?:^|\\s)${prefix}-(\\d+)(?:\\s|$)`))?.[1]) * 4;

	it("the time has room for its text beside its two icons", () => {
		const { container } = render(<DateTimeRangePicker variant="inline" value={PAIR} />, {
			wrapper: InKyiv,
		});
		const fields = Array.from(container.querySelectorAll("input"));
		expect(fields.map((field) => field.value)).toEqual([
			"15 лип. 2026 р.",
			"09:00",
			"16 лип. 2026 р.",
			"18:30",
		]);

		const paddings = fields.map((field) => [step(field, "pl"), step(field, "pr")]);
		expect(paddings).toEqual([
			[36, 36],
			[36, 32],
			[36, 36],
			[36, 32],
		]);
		// The width is on the box of the field; less the paddings and the borders, it is the room.
		const box = fields[1]!.closest('[class*="rem]"]');
		const width = 16 * Number(box?.className.match(/\bw-\[([\d.]+)rem\]/)?.[1]);
		expect(width - 36 - 32 - 2).toBeGreaterThanOrEqual(TIME_TEXT);
	});
});

/**
 * Today of the panel: the month its calendar opens on, the day highlighted there and in the
 * calendars of the two fields of its head.
 *
 * Written after a defect: they were taken from the clock of the device, while the periods of the
 * same panel were counted from today in the zone of the picker.
 */
describe("DateTimeRangePicker — today in the zone of the picker", () => {
	putDeviceIn("Asia/Tokyo");

	beforeEach(() => {
		// 22:00 on July 31 in New York; August 1 in Kyiv and in Tokyo.
		vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-01T02:00:00.000Z") });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/** The days marked as today inside an element. */
	function markedDays(root: ParentNode): (string | null)[] {
		return Array.from(root.querySelectorAll("td[data-today]"), (cell) =>
			cell.getAttribute("data-day"),
		);
	}

	it("an empty picker opens on the month of its own today, and marks that day", () => {
		const { container } = render(
			<DateTimeRangePicker variant="inline" numberOfMonths={1} timeZone="America/New_York" />,
			{ wrapper: InKyiv },
		);

		expect(screen.getByText("Липень 2026 р.")).toBeDefined();
		expect(markedDays(container)).toEqual(["2026-07-31"]);
	});

	it("the calendar of a date in the head marks the same day", () => {
		const { container } = render(
			<DateTimeRangePicker
				variant="inline"
				value={PAIR}
				numberOfMonths={1}
				timeZone="America/New_York"
			/>,
			{ wrapper: InKyiv },
		);

		// The first field of the head is the date of the start.
		fireEvent.click(container.querySelector("input")!);
		const panel = document.querySelector('[role="dialog"]');

		expect(panel).not.toBeNull();
		expect(markedDays(panel!)).toEqual(["2026-07-31"]);
	});

	it("without a provider, an empty picker opens on the month of the device", () => {
		render(
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
				<DateTimeRangePicker variant="inline" numberOfMonths={1} />
			</EnvironmentContext.Provider>,
		);

		expect(screen.getByText("Серпень 2026 р.")).toBeDefined();
	});
});
