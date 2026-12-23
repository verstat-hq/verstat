import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import methodPackage from "../../../packages/method/package.json";

/** The links to the repository, which a build of a release keeps for good. */
describe("the address of a file of the repository", () => {
	const REPOSITORY = "https://github.com/verstat-hq/verstat/blob";

	beforeEach(() => vi.resetModules());
	afterEach(() => vi.unstubAllEnvs());

	it("is at the tag of the release, one for all packages", async () => {
		vi.stubEnv("VITE_SITE_CHANNEL", "release");
		const { sourceUrl } = await import("./site");
		expect(sourceUrl("packages/ui/docs/install.md")).toBe(
			`${REPOSITORY}/v${methodPackage.version}/packages/ui/docs/install.md`,
		);
	});

	it("is in main for next", async () => {
		const { sourceUrl } = await import("./site");
		expect(sourceUrl("AGENTS.md")).toBe(`${REPOSITORY}/main/AGENTS.md`);
	});
});
