// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { toIsoDateTime } from "@verstat/values";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import { DateTimePicker } from "./DateTimePicker.js";

/**
 * The days of `minDate` and `maxDate`.
 *
 * The test was written after a defect: the day of a bound was taken from the moment in the time
 * zone of the device, not of the field. Near midnight the two zones are on different days, and the
 * field disabled a day its bound allows, or allowed a day past its bound.
 *
 * The device is put in Tokyo for this file, and the field counts in New York: 02:00 UTC on July 16
 * is still July 15 in New York, and already July 16 in Tokyo. The zone of the process is set rather
 * than taken as it is: a run on a device in the zone of the field would hide the defect.
 */

const DEVICE_ZONE = "Asia/Tokyo";
const FIELD_ZONE = "America/New_York";

/** 22:00 on July 15 in New York, 11:00 on July 16 in Tokyo. */
const NEAR_MIDNIGHT = toIsoDateTime("2026-07-16T02:00:00.000Z");

/** A moment of July 15 in both zones: the grid opens on July 2026. */
const VALUE = toIsoDateTime("2026-07-15T12:00:00.000Z");

let zoneBefore: string | undefined;

beforeAll(() => {
	zoneBefore = process.env.TZ;
	process.env.TZ = DEVICE_ZONE;
});

afterAll(() => {
	if (zoneBefore === undefined) Reflect.deleteProperty(process.env, "TZ");
	else process.env.TZ = zoneBefore;
});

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

/** Whether the cell of a day, `YYYY-MM-DD`, is disabled in the grid. */
function isDayDisabled(container: HTMLElement, day: string): boolean {
	const cell = container.querySelector(`td[data-day="${day}"]`);
	if (cell === null) throw new Error(`The grid has no cell of ${day}`);
	return cell.getAttribute("data-disabled") === "true";
}

describe("DateTimePicker — the days of the bounds in the zone of the field", () => {
	it("the device is in the zone the test needs", () => {
		// A guard of the test itself: if the zone of the process didn't change, the cases below
		// would pass on a device in the zone of the field, defect or not.
		expect(new Date(2026, 6, 16).toISOString()).toBe("2026-07-15T15:00:00.000Z");
	});

	it("minDate: the day of the bound in the field's own timeZone can be chosen", () => {
		const { container } = render(
			<DateFormatterProvider timeZone="Europe/Kyiv">
				<DateTimePicker
					variant="inline"
					value={VALUE}
					timeZone={FIELD_ZONE}
					minDate={NEAR_MIDNIGHT}
				/>
			</DateFormatterProvider>,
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
