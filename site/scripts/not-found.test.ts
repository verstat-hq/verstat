// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import page from "../root/404.html?raw";

/**
 * `root/404.html`, which a static host gives for every address without a file: where it leads, and
 * what it says. Its script is taken out of the page and run against a site made of a few answers.
 */

const script = /<script>([\s\S]*?)<\/script>/.exec(page)?.[1] ?? "";
const body = /<body>([\s\S]*?)<script>/.exec(page)?.[1] ?? "";

const RELEASED = { latest: "0.1.3", releases: ["0.1.3", "0.1.2"], next: true };

/** Opens an address the site at `root` has no file for. */
async function open(address: string, { root = "/verstat/", versions = RELEASED as object } = {}) {
	document.body.innerHTML = body;
	const files: Record<string, unknown> = {
		[`${root}versions.json`]: versions,
		[`${root}0.1.3/routes.json`]: ["/verstat/about", "/kit/input/input"],
		[`${root}next/routes.json`]: ["/verstat/about", "/kit/input/input", "/kit/input/new-one"],
	};
	const { pathname, search, hash } = new URL(address, "https://example.com");
	const led: string[] = [];
	const location = { pathname, search, hash, replace: (to: string) => led.push(to) };
	const fetch = async (path: string) => ({
		ok: path in files,
		json: async () => files[path],
	});
	await new Function("location", "fetch", "document", `return ${script.trim()}`)(
		location,
		fetch,
		document,
	);
	const main = document.querySelector("main");
	return {
		led,
		shown: main?.hidden === false,
		text: main?.textContent ?? "",
		href: document.querySelector("a")?.getAttribute("href") ?? null,
	};
}

describe("an address the site has no file for", () => {
	it("without a version leads to the same page of the latest release", async () => {
		const { led, shown } = await open("/verstat/kit/input/input?size=2#cases");

		expect(led).toEqual(["/verstat/0.1.3/kit/input/input/?size=2#cases"]);
		expect(shown).toBe(false);
	});

	it("leads there on a domain of its own too, where the site is at the root", async () => {
		expect((await open("/kit/input/input/", { root: "/" })).led).toEqual([
			"/0.1.3/kit/input/input/",
		]);
	});

	it("leads to next while no release has a site", async () => {
		const versions = { latest: null, releases: [], next: true };

		expect((await open("/verstat/kit/input/input", { versions })).led).toEqual([
			"/verstat/next/kit/input/input/",
		]);
	});

	it("says that the latest release has no such page, with a link to its first one", async () => {
		const { led, shown, href } = await open("/verstat/kit/input/new-one");

		expect(led).toEqual([]);
		expect(shown).toBe(true);
		expect(href).toBe("/verstat/0.1.3/");
	});

	it("in a build stays with that build", async () => {
		const { led, text, href } = await open("/verstat/0.1.2/kit/input/new-one");

		expect(led).toEqual([]);
		expect(text).toContain("0.1.2");
		expect(href).toBe("/verstat/0.1.2/");
	});

	it("of a version without a site leads to the latest by a link", async () => {
		const { led, text, href } = await open("/verstat/0.1.0/verstat/about");

		expect(led).toEqual([]);
		expect(text).toContain("0.1.0");
		expect(href).toBe("/verstat/0.1.3/");
	});

	it("says so, with no link, where there is no list of versions", async () => {
		const { led, shown, href } = await open("/elsewhere/page");

		expect(led).toEqual([]);
		expect(shown).toBe(true);
		expect(href).toBeNull();
	});
});
