import { spawnSync } from "node:child_process";
import {
	mkdirSync,
	mkdtempSync,
	realpathSync,
	rmSync,
	symlinkSync,
	unlinkSync,
	writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const packageDir = fileURLToPath(new URL("..", import.meta.url));
// The Biome of this repository, pinned in its root `package.json`: the plugin is tested with the
// version the repository lints with.
const biome = join(
	dirname(createRequire(import.meta.url).resolve("@biomejs/biome/package.json")),
	"bin",
	"biome",
);

// The path a project gives in its `biome.json`, through `node_modules`.
const PLUGIN = "./node_modules/@verstat/values/biome/no-device-timezone.grit";

const SAMPLES: Record<string, string> = {
	// Each of the four methods, one to a line, in the code of an application.
	"apps/web/device.ts": [
		'const at = new Date("2026-12-18T10:00:00.000Z");',
		'export const text = at.toLocaleString("uk");',
		"export const day = at.toLocaleDateString();",
		'export const time = at.toLocaleTimeString("en", { hour: "2-digit" });',
		"export const offset = at.getTimezoneOffset();",
		"",
	].join("\n"),
	// A formatter with an explicit time zone, in the code of an application.
	"apps/web/zone.ts": [
		'const kyiv = new Intl.DateTimeFormat("uk", { timeZone: "Europe/Kyiv" });',
		'export const shown = kyiv.format(new Date("2026-12-18T10:00:00.000Z"));',
		"",
	].join("\n"),
	// A package that implements a formatter: the override leaves it out.
	"packages/formatter/format.ts": [
		'export const formatted = new Date().toLocaleString("uk", { timeZone: "Europe/Kyiv" });',
		"",
	].join("\n"),
};

interface Hit {
	file: string;
	line: number;
	message: string;
}

let project: string;
let hits: Hit[];
let output: string;

beforeAll(() => {
	project = realpathSync(mkdtempSync(join(tmpdir(), "verstat-values-biome-")));
	// pnpm installs a package as a symbolic link in `node_modules`, and so does this test.
	mkdirSync(join(project, "node_modules", "@verstat"), { recursive: true });
	symlinkSync(packageDir, join(project, "node_modules", "@verstat", "values"), "dir");
	writeFileSync(
		join(project, "biome.json"),
		JSON.stringify({ overrides: [{ includes: ["apps/**"], plugins: [PLUGIN] }] }),
	);
	for (const [file, code] of Object.entries(SAMPLES)) {
		mkdirSync(dirname(join(project, file)), { recursive: true });
		writeFileSync(join(project, file), code);
	}

	// The reporter for GitHub writes a diagnostic as a line: `::error title=plugin,file=…,line=…::…`.
	// Biome 2.6 writes the path of the file from the root of the disk, and 2.5 from the project.
	const lint = spawnSync(process.execPath, [biome, "lint", "--reporter=github", "."], {
		cwd: project,
		encoding: "utf8",
	});
	output = `${lint.stdout}${lint.stderr}`;
	hits = [
		...lint.stdout.matchAll(/^::error title=plugin,file=([^,]+),line=(\d+),[^:]*::(.*)$/gm),
	].map(([, file = "", line = "", message = ""]) => ({
		file: relative(project, resolve(project, file)),
		line: Number(line),
		message,
	}));
});

afterAll(() => {
	// The link goes first, so that removing the project can't reach the package.
	unlinkSync(join(project, "node_modules", "@verstat", "values"));
	rmSync(project, { recursive: true, force: true });
});

describe("the plugin of Biome against the time zone of the device", () => {
	it("is found through the link in node_modules, and catches each of the four methods", () => {
		expect(
			hits.filter(({ file }) => file === "apps/web/device.ts").map(({ line }) => line),
			output,
		).toEqual([2, 3, 4, 5]);
	});

	it("says why, and names what to write instead", () => {
		expect(hits.length, output).toBeGreaterThan(0);
		for (const { message } of hits) {
			expect(message).toContain("The time zone of the device");
			for (const replacement of [
				"useDateFormatter",
				"todayInZone",
				"dayRangeToUtc",
				"zonedWallTimeToUtc",
			]) {
				expect(message).toContain(replacement);
			}
		}
	});

	it("leaves Intl.DateTimeFormat with an explicit time zone alone", () => {
		expect(hits.filter(({ file }) => file === "apps/web/zone.ts")).toEqual([]);
	});

	it("checks only the code the override names, not a package that implements a formatter", () => {
		expect(hits.filter(({ file }) => file.startsWith("packages/"))).toEqual([]);
	});
});
