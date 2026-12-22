import { describe, expect, it } from "vitest";
import { upgradeNoteOf } from "./upgradeNotes";

describe("the upgrade note of a version", () => {
	it("is linked where the build has it", () => {
		const notes = ["../../../../../packages/method/docs/upgrades/0.1.1.md"];

		expect(upgradeNoteOf("method", "0.1.1", notes)).toBe("packages/method/docs/upgrades/0.1.1.md");
		expect(upgradeNoteOf("method", "0.1.10", notes)).toBeUndefined();
		expect(upgradeNoteOf("ui", "0.1.1", notes)).toBeUndefined();
	});

	it("reads the notes of this repository", () => {
		expect(upgradeNoteOf("method", "0.1.0")).toBe("packages/method/docs/upgrades/0.1.0.md");
	});
});
