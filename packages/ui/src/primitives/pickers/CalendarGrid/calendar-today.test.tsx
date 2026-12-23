// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { putDeviceIn } from "../../../../test/device-zone.js";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import { CalendarGrid, type CalendarGridProps } from "./CalendarGrid.js";

/**
 * Today of the grid: the day highlighted, the month it opens on and the "Today" button.
 *
 * The test was written after a defect: all three were taken from the clock of the device. Near
 * midnight the device and the tenant are on different days, and at the end of a month in different
 * months, so the grid highlighted and selected a day that hadn't come yet for the tenant, or one
 * that was over.
 *
 * The device is put in a zone other than the provider's, and the clock is stopped at a moment when
 * the two are on different days.
 */

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
	vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const onSelect = vi.fn<(day: Date | undefined) => void>();

beforeEach(() => {
	onSelect.mockClear();
});

/** A grid of one day under a provider in `providerZone`, or without a provider at all. */
function renderGrid(providerZone: string | null, props: Partial<CalendarGridProps> = {}) {
	const grid = (
		<CalendarGrid
			{...({ mode: "single", selected: undefined, onSelect, ...props } as CalendarGridProps)}
		/>
	);
	const under = (children: React.ReactElement): React.ReactElement =>
		providerZone === null ? (
			children
		) : (
			<DateFormatterProvider timeZone={providerZone}>{children}</DateFormatterProvider>
		);
	return render(under(grid)).container;
}

/** The days the grid marks as today, `YYYY-MM-DD`; the days of the neighboring months included. */
function markedDays(container: HTMLElement): (string | null)[] {
	return Array.from(container.querySelectorAll("td[data-today]"), (cell) =>
		cell.getAttribute("data-day"),
	);
}

/** The day `YYYY-MM-DD` the last call of `onSelect` gave, by the calendar of a cell. */
function selectedDay(): Date {
	const day = onSelect.mock.lastCall?.[0];
	if (!day) throw new Error("No day was selected");
	return day;
}

function pressToday(): void {
	fireEvent.click(screen.getByRole("button", { name: "Today" }));
}

function clickDay(container: HTMLElement, day: string): void {
	const button = container.querySelector(`td[data-day="${day}"] button`);
	if (button === null) throw new Error(`The grid has no button of ${day}`);
	fireEvent.click(button);
}

describe("CalendarGrid — today in the zone of the provider, the device ahead of it", () => {
	putDeviceIn("Asia/Tokyo");

	beforeEach(() => {
		// 23:00 on July 31 in Kyiv, 05:00 on August 1 in Tokyo.
		vi.setSystemTime("2026-07-31T20:00:00.000Z");
	});

	it("opens on the month of the tenant's today, and highlights that day", () => {
		const container = renderGrid("Europe/Kyiv");

		expect(screen.getByText("July 2026")).toBeDefined();
		expect(markedDays(container)).toEqual(["2026-07-31"]);
	});

	it("“Today” selects the tenant's today, the same value its cell gives", () => {
		const container = renderGrid("Europe/Kyiv");

		pressToday();
		const byButton = selectedDay();
		clickDay(container, "2026-07-31");

		expect(byButton).toEqual(new Date(2026, 6, 31));
		expect(selectedDay()).toEqual(byButton);
	});

	it("“Today” asks the bounds about the tenant's today: it is on when the last day is today", () => {
		const lastDay = new Date(2026, 6, 31);
		renderGrid("Europe/Kyiv", {
			disabled: (day: Date) => day > lastDay,
			endMonth: lastDay,
		});

		pressToday();

		expect(selectedDay()).toEqual(lastDay);
	});

	it("without a provider, today is the device's", () => {
		const container = renderGrid(null);

		expect(screen.getByText("August 2026")).toBeDefined();
		expect(markedDays(container)).toEqual(["2026-08-01"]);
	});

	it("`today` given by the consumer is the one of the button and of the first month too", () => {
		const container = renderGrid("Europe/Kyiv", { today: new Date(2025, 0, 15, 14, 30) });

		expect(screen.getByText("January 2025")).toBeDefined();
		expect(markedDays(container)).toEqual(["2025-01-15"]);
		pressToday();
		expect(selectedDay()).toEqual(new Date(2025, 0, 15));
	});
});

describe("CalendarGrid — today in the zone of the provider, the device behind it", () => {
	putDeviceIn("America/New_York");

	it("opens on the tenant's new month while the device is still in the old one", () => {
		// 01:00 on August 1 in Kyiv, 18:00 on July 31 in New York.
		vi.setSystemTime("2026-07-31T22:00:00.000Z");
		const container = renderGrid("Europe/Kyiv");

		expect(screen.getByText("August 2026")).toBeDefined();
		expect(markedDays(container)).toEqual(["2026-08-01"]);
		pressToday();
		expect(selectedDay()).toEqual(new Date(2026, 7, 1));
	});

	it.each([
		// The clocks of Kyiv go forward on March 29, 2026, and back on October 25.
		["the day the clocks go forward, 00:30", "2026-03-28T22:30:00.000Z", "2026-03-29"],
		["the day after it, 00:30 by the new offset", "2026-03-29T21:30:00.000Z", "2026-03-30"],
		["the day the clocks go back, 23:30", "2026-10-25T21:30:00.000Z", "2026-10-25"],
		["the day after it, 00:30", "2026-10-25T22:30:00.000Z", "2026-10-26"],
	])("summer time: %s", (_name, now, day) => {
		vi.setSystemTime(now);
		const container = renderGrid("Europe/Kyiv");

		expect(markedDays(container)).toEqual([day]);
		pressToday();
		const byButton = selectedDay();
		clickDay(container, day);
		expect(selectedDay()).toEqual(byButton);
	});
});

describe("CalendarGrid — a device whose clocks skip midnight", () => {
	// In Santiago, September 6, 2026 starts at 01:00: there is no midnight, and a cell of that day
	// is the first moment there is.
	putDeviceIn("America/Santiago");

	it("“Today” and the cell of that day give one value", () => {
		vi.setSystemTime("2026-09-06T08:00:00.000Z");
		const container = renderGrid("Europe/Kyiv");

		expect(markedDays(container)).toEqual(["2026-09-06"]);
		pressToday();
		const byButton = selectedDay();
		clickDay(container, "2026-09-06");
		expect(selectedDay()).toEqual(byButton);
	});
});

/**
 * The `timeZone` of `react-day-picker`: with it the cells are midnights of that zone rather than of
 * the device, so today, the first month and the arrows of the caption are counted in it too.
 */
describe("CalendarGrid — with the `timeZone` of the library", () => {
	putDeviceIn("Asia/Tokyo");

	beforeEach(() => {
		// 22:00 on July 31 in New York, August 1 in Kyiv and in Tokyo.
		vi.setSystemTime("2026-08-01T02:00:00.000Z");
	});

	it("today, the first month and the button are in it, not in the zone of the provider", () => {
		const container = renderGrid("Europe/Kyiv", { timeZone: "America/New_York" });

		expect(screen.getByText("July 2026")).toBeDefined();
		expect(markedDays(container)).toEqual(["2026-07-31"]);

		pressToday();
		const byButton = selectedDay();
		// The start of July 31 in New York.
		expect(byButton.getTime()).toBe(Date.parse("2026-07-31T04:00:00.000Z"));
		clickDay(container, "2026-07-31");
		expect(selectedDay().getTime()).toBe(byButton.getTime());
	});

	it("a month given as a moment of that zone keeps the arrows of its caption", () => {
		// The start of July in New York is 13:00 of July 1 in Tokyo; its end is August in Tokyo.
		renderGrid("Europe/Kyiv", {
			timeZone: "America/New_York",
			defaultMonth: new Date("2026-08-01T02:00:00.000Z"),
		});

		expect(screen.getByText("July 2026")).toBeDefined();
		fireEvent.click(screen.getByRole("button", { name: "Next month" }));
		expect(screen.getByText("August 2026")).toBeDefined();
	});
});
