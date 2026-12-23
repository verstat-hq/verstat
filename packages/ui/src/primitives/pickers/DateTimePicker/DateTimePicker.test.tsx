// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { toIsoDateTime } from "@verstat/values";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { putDeviceIn } from "../../../../test/device-zone.js";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import { DateTimePicker } from "./DateTimePicker.js";

/**
 * The time zone of the field: its text, its calendar and the days of its bounds.
 *
 * The device is put in Tokyo for this file, and the field counts in New York: 02:00 UTC on July 16
 * is still July 15 in New York, and already July 16 in Tokyo and in Kyiv, the zone of the provider.
 */

const FIELD_ZONE = "America/New_York";
const PROVIDER_ZONE = "Europe/Kyiv";

putDeviceIn("Asia/Tokyo");

/** 22:00 on July 15 in New York, 05:00 on July 16 in Kyiv, 11:00 on July 16 in Tokyo. */
const NEAR_MIDNIGHT = toIsoDateTime("2026-07-16T02:00:00.000Z");

/** A moment of July 15 in every zone of the tests: the grid opens on July 2026. */
const VALUE = toIsoDateTime("2026-07-15T12:00:00.000Z");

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

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

/** The provider of dates in Kyiv, under the environment of a desktop: the panel is a popover. */
function InKyiv({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			<DateFormatterProvider timeZone={PROVIDER_ZONE}>{children}</DateFormatterProvider>
		</EnvironmentContext.Provider>
	);
}

/** Whether the cell of a day, `YYYY-MM-DD`, is disabled in the grid. */
function isDayDisabled(container: HTMLElement, day: string): boolean {
	const cell = container.querySelector(`td[data-day="${day}"]`);
	if (cell === null) throw new Error(`The grid has no cell of ${day}`);
	return cell.getAttribute("data-disabled") === "true";
}

/** The days the grid on the page marks as today. The panel of a field is in a portal. */
function markedDays(): (string | null)[] {
	return Array.from(document.querySelectorAll("td[data-today]"), (cell) =>
		cell.getAttribute("data-day"),
	);
}

/**
 * Written after a defect: the day of a bound was taken from the moment in the time zone of the
 * device, not of the field. Near midnight the two zones are on different days, and the field
 * disabled a day its bound allows, or allowed a day past its bound.
 */
describe("DateTimePicker — the days of the bounds in the zone of the field", () => {
	it("minDate: the day of the bound in the field's own timeZone can be chosen", () => {
		const { container } = render(
			<DateTimePicker
				variant="inline"
				value={VALUE}
				timeZone={FIELD_ZONE}
				minDate={NEAR_MIDNIGHT}
			/>,
			{ wrapper: InKyiv },
		);

		expect(isDayDisabled(container, "2026-07-14")).toBe(true);
		expect(isDayDisabled(container, "2026-07-15")).toBe(false);
	});

	it("maxDate: without timeZone, the day after the bound in the provider's zone is disabled", () => {
		const { container } = render(
			<DateFormatterProvider timeZone={FIELD_ZONE}>
				<DateTimePicker variant="inline" value={VALUE} maxDate={NEAR_MIDNIGHT} />
			</DateFormatterProvider>,
		);

		expect(isDayDisabled(container, "2026-07-15")).toBe(false);
		expect(isDayDisabled(container, "2026-07-16")).toBe(true);
	});
});

/**
 * Written after a defect: a field given its own `timeZone` showed the wall clock of that zone in
 * its panel, but wrote the moment in its field in the zone of the provider, so the field and the
 * panel named different hours, and near midnight different days.
 */
describe("DateTimePicker — the text of the field in the zone of its calendar", () => {
	function fieldText(container: HTMLElement): string | undefined {
		return container.querySelector("input")?.value;
	}

	it("a field given timeZone writes its moment in that zone, not the provider's", () => {
		const { container } = render(<DateTimePicker value={NEAR_MIDNIGHT} timeZone={FIELD_ZONE} />, {
			wrapper: InKyiv,
		});

		expect(fieldText(container)).toBe("15 лип. 2026 р., 22:00");
	});

	it("without timeZone, the moment is written in the zone of the provider", () => {
		const { container } = render(<DateTimePicker value={NEAR_MIDNIGHT} />, { wrapper: InKyiv });

		expect(fieldText(container)).toBe("16 лип. 2026 р., 05:00");
	});

	it.each([
		// The clocks of New York go forward on March 8, 2026, at 02:00, and back on November 1.
		["before the clocks go forward", "2026-03-08T06:30:00.000Z", "8 бер. 2026 р., 01:30"],
		["after they go forward", "2026-03-08T07:30:00.000Z", "8 бер. 2026 р., 03:30"],
		["before the clocks go back", "2026-11-01T03:30:00.000Z", "31 жовт. 2026 р., 23:30"],
		["after they go back", "2026-11-02T04:30:00.000Z", "1 лист. 2026 р., 23:30"],
	])("summer time of the field: %s", (_name, moment, text) => {
		const { container } = render(
			<DateTimePicker value={toIsoDateTime(moment)} timeZone={FIELD_ZONE} />,
			{ wrapper: InKyiv },
		);

		expect(fieldText(container)).toBe(text);
	});
});

/**
 * Written after a defect: the calendar of the panel took today from the clock of the device, and
 * "Today" chose a day that hadn't come yet in the zone of the field.
 */
describe("DateTimePicker — today in the zone of the field", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"], now: new Date(NEAR_MIDNIGHT) });
	});

	it("the calendar of the panel marks today of the field, not of the provider or the device", () => {
		render(<DateTimePicker value={VALUE} timeZone={FIELD_ZONE} />, { wrapper: InKyiv });
		// The field is inside its picker: a click on it opens the panel.
		fireEvent.click(screen.getByRole("textbox"));

		expect(markedDays()).toEqual(["2026-07-15"]);
	});

	it("“Today” gives the wall time on the field's today", () => {
		const onChange = vi.fn();
		render(<DateTimePicker variant="inline" timeZone={FIELD_ZONE} onChange={onChange} />, {
			wrapper: InKyiv,
		});

		fireEvent.click(screen.getByRole("button", { name: "Сьогодні" }));

		// 09:00, the time of an empty field, on July 15 in New York.
		expect(onChange).toHaveBeenCalledWith("2026-07-15T13:00:00.000Z");
	});

	it("without a provider and without timeZone, the field counts in the zone of the device", () => {
		const { container } = render(
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
				<DateTimePicker value={NEAR_MIDNIGHT} />
			</EnvironmentContext.Provider>,
		);

		expect(container.querySelector("input")?.value).toBe("16 лип. 2026 р., 11:00");
	});
});
