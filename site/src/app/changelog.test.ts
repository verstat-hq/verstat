import { describe, expect, it } from "vitest";
import { changesOf, itemsOf, sectionOf } from "./changelog";

const SAMPLE = `# @verstat/method

## 0.1.10

### Patch Changes

- 1234567: Not the version asked for.

## 0.1.1

### Patch Changes

- 20f187b: The project's own rules ask only for what the agent can't learn elsewhere.
- 9bf49ac: \`verstat check\` warns about a placeholder of the template.

## 0.1.0

### Minor Changes

- The agent's rules.
`;

describe("the changelog of a version", () => {
	it("takes the section of the version, up to the next one", () => {
		expect(sectionOf(SAMPLE, "0.1.1")).toContain("20f187b");
		expect(sectionOf(SAMPLE, "0.1.1")).not.toContain("1234567");
		expect(sectionOf(SAMPLE, "0.1.1")).not.toContain("The agent's rules");
		expect(sectionOf(SAMPLE, "0.2.0")).toBeUndefined();
	});

	it("gives its items without the hashes of the commits", () => {
		expect(itemsOf(sectionOf(SAMPLE, "0.1.1") ?? "")).toEqual([
			"The project's own rules ask only for what the agent can't learn elsewhere.",
			"`verstat check` warns about a placeholder of the template.",
		]);
		expect(itemsOf(sectionOf(SAMPLE, "0.1.0") ?? "")).toEqual(["The agent's rules."]);
	});

	it("gathers the packages that have the version, by name", () => {
		const changes = changesOf("0.1.1", {
			"../../../packages/ui/CHANGELOG.md": SAMPLE.replace("@verstat/method", "@verstat/ui"),
			"../../../packages/method/CHANGELOG.md": SAMPLE,
			"../../../packages/values/CHANGELOG.md": "# @verstat/values\n\n## 0.1.2\n\n- A change.\n",
		});

		expect(changes.map((change) => change.packageName)).toEqual(["method", "ui"]);
	});

	it("reads the changelogs of this repository", () => {
		expect(changesOf("0.1.0").map((change) => change.packageName)).toContain("method");
	});
});
