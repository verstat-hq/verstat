import { afterAll, beforeAll, expect } from "vitest";

/**
 * Puts the device of a file of tests, or of one `describe`, in a time zone, and brings back the one
 * it had afterwards.
 *
 * A test of a time zone needs the device in another zone than the field: taken as it is, the zone
 * of a run may be the one of the field, and a defect that takes the time of the device would pass.
 * The zone is checked too, for the same reason: if the process didn't take it, the cases would
 * pass, defect or not.
 */
export function putDeviceIn(timeZone: string): void {
	let before: string | undefined;

	beforeAll(() => {
		before = process.env.TZ;
		process.env.TZ = timeZone;
		// The platform may know a zone by another of its names, such as `Europe/Kiev`.
		const platformName = new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone;
		expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(platformName);
	});

	afterAll(() => {
		if (before === undefined) Reflect.deleteProperty(process.env, "TZ");
		else process.env.TZ = before;
	});
}
