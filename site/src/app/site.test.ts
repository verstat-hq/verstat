import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import methodPackage from "../../../packages/method/package.json";
import { isPublished } from "./site";
import { STRUCTURE, structureOf } from "./structure";

/** What the pages say of a package: a command to install it, or that it isn't published yet. */
describe("a package on npm", () => {
	const manifests = import.meta.glob<{ private?: boolean }>("../../../packages/*/package.json", {
		eager: true,
		import: "default",
	});

	it.each(
		Object.entries(manifests).map(([path, { private: waits = false }]) => ({
			name: path.split("/").at(-2) ?? "",
			published: !waits,
		})),
	)("$name: $published, by its manifest", ({ name, published }) => {
		expect(isPublished(name)).toBe(published);
	});

	it("is not a package the repository doesn't have", () => {
		expect(isPublished("no-such-package")).toBe(false);
	});
});

describe("the workspaces of a build", () => {
	beforeEach(() => vi.resetModules());
	afterEach(() => vi.unstubAllEnvs());

	it("are all there in next", async () => {
		const { SITE_STRUCTURE } = await import("./site");
		expect(SITE_STRUCTURE).toEqual(STRUCTURE);
	});

	it("are those of the packages on npm in a release", async () => {
		vi.stubEnv("VITE_SITE_CHANNEL", "release");
		const { SITE_STRUCTURE } = await import("./site");
		expect(SITE_STRUCTURE).toEqual(
			STRUCTURE.filter((workspace) => !workspace.package || isPublished(workspace.package)),
		);
	});

	it("are left out by their package, and the framework as a whole stays", () => {
		const left = structureOf((name) => name !== "values").map((workspace) => workspace.id);
		expect(left).toContain("verstat");
		expect(left).not.toContain("values");
		expect(left).toHaveLength(STRUCTURE.length - 1);
	});
});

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
