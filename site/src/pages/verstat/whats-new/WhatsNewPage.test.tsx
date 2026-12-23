// @vitest-environment happy-dom
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PackageChanges } from "../../../app/changelog";
import { consoleErrors, expectClean, openPage } from "../../../testing/site-pages";

/**
 * What's new without the changelogs of this repository: the page says so when no package has an
 * entry of the version, and when a package has an entry with no change listed in it. It takes the
 * lines of an entry as they are, the same line twice too.
 */

vi.setConfig({ testTimeout: 30_000 });

const changes = vi.hoisted(() => ({ value: [] as PackageChanges[] }));

vi.mock("../../../app/changelog", () => ({ changesOf: () => changes.value }));

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("what's new", () => {
	it("says that no package has an entry of the version", async () => {
		changes.value = [];
		await openPage("/verstat/whats-new", "en");

		expectClean();
		expect(document.querySelector("main")?.textContent).toContain(
			"No changelog of the packages has an entry of version",
		);
		expect(document.querySelectorAll("main article section").length).toBe(2);
	});

	it("says that the entry of a package lists no change", async () => {
		changes.value = [{ packageName: "values", items: [] }];
		await openPage("/verstat/whats-new", "en");

		expectClean();
		expect(document.querySelector("main")?.textContent).toContain(
			"The changelog of this package lists no change in this version.",
		);
	});

	it("shows an entry with the same line twice, as a changelog may have", async () => {
		changes.value = [{ packageName: "ui", items: ["The same line.", "The same line."] }];
		await openPage("/verstat/whats-new", "en");

		expectClean();
		expect(document.querySelectorAll("main article section li").length).toBe(2);
	});
});
