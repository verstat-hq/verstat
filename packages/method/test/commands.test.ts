import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { gate } from "../src/gate.js";
import { type Io, main } from "../src/main.js";
import { cleanup, doc, project, write } from "./fixture.js";

afterAll(cleanup);

const offline = { latestVersion: async () => undefined };

/** A runner that records the commands and fails the one named. */
function recorder(failing?: string): { ran: string[]; run: (command: string) => number } {
	const ran: string[] = [];
	return {
		ran,
		run: (command) => {
			ran.push(command);
			return command === failing ? 1 : 0;
		},
	};
}

function io(cwd: string): Io & { output: () => string; errors: () => string } {
	let out = "";
	let err = "";
	return {
		cwd,
		out: (text) => {
			out += text;
		},
		err: (text) => {
			err += text;
		},
		output: () => out,
		errors: () => err,
	};
}

describe("verstat gate", () => {
	const SCRIPTS = {
		"package.json": JSON.stringify({
			devDependencies: { "@verstat/method": "0.1.0" },
			scripts: { build: "build", lint: "lint", test: "test", check: "check" },
		}),
		"verstat.config.json": JSON.stringify({
			gate: { commands: ["first command", "second command"] },
		}),
	};

	it("runs verstat check, then the check, test and build scripts, then gate.commands, and passes", async () => {
		const root = project(SCRIPTS);
		const { ran, run } = recorder();
		const out = io(root);
		const status = await gate(root, out.out, { ...offline, run });
		expect(status).toBe(0);
		expect(ran).toEqual([
			"npm run check",
			"npm run test",
			"npm run build",
			"first command",
			"second command",
		]);
		expect(out.output()).toMatch(
			/^▸ verstat check\n.*✓ the check passed\n▸ npm run check\n.*✓ the gate passed\n$/s,
		);
	});

	it("runs the scripts through the project's package manager", async () => {
		const root = project({ ...SCRIPTS, "pnpm-lock.yaml": "lockfileVersion: '9.0'\n" });
		const { ran, run } = recorder();
		await gate(root, () => {}, { ...offline, run });
		expect(ran.slice(0, 3)).toEqual(["pnpm run check", "pnpm run test", "pnpm run build"]);
	});

	it("stops at the first command that fails", async () => {
		const root = project(SCRIPTS);
		const { ran, run } = recorder("npm run test");
		const out = io(root);
		const status = await gate(root, out.out, { ...offline, run });
		expect(status).toBe(1);
		expect(ran).toEqual(["npm run check", "npm run test"]);
		expect(out.output()).toMatch(/✗ the gate failed at `npm run test`\n$/);
	});

	it("doesn't run the scripts when verstat check fails", async () => {
		const root = project(SCRIPTS);
		write(root, { "docs/a.md": "# No header\n" });
		const { ran, run } = recorder();
		const out = io(root);
		expect(await gate(root, out.out, { ...offline, run })).toBe(1);
		expect(ran).toEqual([]);
		expect(out.output()).toMatch(/✗ the gate failed at `verstat check`\n$/);
	});

	it("runs a command of gate.commands through the shell, and fails on its exit code", async () => {
		const root = project({
			"verstat.config.json": JSON.stringify({ gate: { commands: ['node -e "process.exit(3)"'] } }),
		});
		expect(await gate(root, () => {}, offline)).toBe(1);
	});
});

describe("verstat", () => {
	it("prints the usage on --help, and exits with 2 on wrong usage", async () => {
		const help = io(".");
		expect(await main(["--help"], help)).toBe(0);
		expect(help.output()).toMatch(/^Usage: verstat <command>/);
		const none = io(".");
		expect(await main([], none)).toBe(2);
		expect(none.errors()).toMatch(/^Usage: verstat <command>/);
		const unknown = io(".");
		expect(await main(["install"], unknown)).toBe(2);
		expect(unknown.errors()).toMatch(/^verstat: unknown arguments: install/);
		expect(await main(["check", "--fix"], io("."))).toBe(2);
	});

	it("prints its version", async () => {
		const version = io(".");
		expect(await main(["--version"], version)).toBe(0);
		expect(version.output()).toMatch(/^\d+\.\d+\.\d+/);
	});

	it("map writes the maps, and check then passes with 0", async () => {
		const root = project(
			{ "docs/guides/a.md": doc({ type: "guide", description: "A." }) },
			{ map: false },
		);
		const map = io(root);
		expect(await main(["map"], map, offline)).toBe(0);
		expect(map.output()).toBe(
			"wrote docs/MAP.md\nwrote docs/guides/MAP.md\n✓ 2 maps updated, 0 unchanged\n",
		);
		expect(readFileSync(join(root, "docs/guides/MAP.md"), "utf8")).toBe(
			[
				"---",
				"type: map",
				"description: Every document of docs/guides/, with what it is about and when to read it. Read it to find a document of this section.",
				"---",
				"",
				"# Map of docs/guides/",
				"",
				"Built by `verstat map` from the headers of the documents. Don't edit it by hand: change a header and run `verstat map`.",
				"",
				"- `docs/guides/a.md` — A.",
				"",
			].join("\n"),
		);
		const checked = io(root);
		expect(await main(["check"], checked, offline)).toBe(0);
		expect(checked.output()).toMatch(/\n✓ the check passed\n$/);
	});

	it("map removes the map of an emptied section", async () => {
		const root = project({ "docs/guides/a.md": doc({ type: "guide", description: "A." }) });
		write(root, { "docs/guides/a.md": null });
		const map = io(root);
		expect(await main(["map"], map, offline)).toBe(0);
		expect(map.output()).toContain("removed docs/guides/MAP.md\n");
		expect(existsSync(join(root, "docs/guides/MAP.md"))).toBe(false);
	});

	it("check exits with 1 and names each problem", async () => {
		const root = project({ "docs/a.md": "# No header\n" });
		const checked = io(root);
		expect(await main(["check"], checked, offline)).toBe(1);
		expect(checked.output()).toContain(
			"✗ docs/a.md:1 — no header: a document starts with a header between two `---` lines, with `type` and `description` [headers]\n",
		);
		expect(checked.output()).toMatch(/\n✗ the check failed: 1 error\n$/);
	});
});
