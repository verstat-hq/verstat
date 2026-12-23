import { describe, expect, it } from "vitest";
import { compareVersions, parseVersions } from "./list";
import { newerRelease, pageOf, switcherNames } from "./versions";

describe("the versions of the site", () => {
	it("reads the list of versions, and nothing else", () => {
		expect(parseVersions({ latest: "0.1.3", releases: ["0.1.3", "0.1.2"], next: true })).toEqual({
			latest: "0.1.3",
			releases: ["0.1.3", "0.1.2"],
			next: true,
		});
		expect(parseVersions({ latest: "0.1.3", releases: ["0.1.3"] })?.next).toBe(false);
		expect(parseVersions({ releases: ["0.1.3"] })).toBeNull();
		expect(parseVersions({ latest: "0.1.3", releases: [3] })).toBeNull();
		expect(parseVersions("0.1.3")).toBeNull();
	});

	it("compares versions by their numbers, not as text", () => {
		expect(compareVersions("0.1.10", "0.1.9")).toBeGreaterThan(0);
		expect(compareVersions("0.2.0", "0.10.0")).toBeLessThan(0);
		expect(compareVersions("0.1.2", "0.1.2")).toBe(0);
	});

	it("offers next first, then the releases, and always the build itself", () => {
		const versions = { latest: "0.1.3", releases: ["0.1.3", "0.1.2"], next: true };

		expect(switcherNames(versions, "0.1.2")).toEqual(["next", "0.1.3", "0.1.2"]);
		expect(switcherNames(null, "next")).toEqual(["next"]);
		expect(switcherNames({ ...versions, next: false }, "0.1.4")).toEqual([
			"0.1.4",
			"0.1.3",
			"0.1.2",
		]);
	});

	it("reads the address of a page as its list has it, without the slash a static host adds", () => {
		expect(pageOf("/kit/dates/date-picker/")).toBe("/kit/dates/date-picker");
		expect(pageOf("/kit/dates/date-picker")).toBe("/kit/dates/date-picker");
		expect(pageOf("/")).toBe("/");
	});

	it("points an older release to the latest, and nothing else", () => {
		const versions = { latest: "0.1.3", releases: ["0.1.3", "0.1.2"], next: true };

		expect(newerRelease(versions, "release", "0.1.2")).toBe("0.1.3");
		expect(newerRelease(versions, "release", "0.1.3")).toBeNull();
		expect(newerRelease(versions, "next", "0.1.2")).toBeNull();
		expect(newerRelease(null, "release", "0.1.2")).toBeNull();
	});
});
