import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { check } from "../src/check.js";
import {
	all,
	BASE,
	buildMaps,
	cleanup,
	doc,
	type Files,
	found,
	link,
	project,
	run,
	write,
} from "./fixture.js";

afterAll(cleanup);

describe("paths in the agent's rules", () => {
	it("pass when every path in AGENTS.md and in the rules exists", async () => {
		const root = project({
			"AGENTS.md":
				"# The project\n\n@node_modules/@verstat/method/AGENTS.md\n@docs/MAP.md\n\nThe registry is `docs/ids.md`; packages are in `packages/<name>`; tests match `src/**/*.test.ts`; the scope is `@verstat/method`.\n\n```sh\ncat docs/gone.md\n```\n",
			"docs/rules/testing.md": doc(
				{ type: "rule", description: "Testing." },
				"# Testing\n\nRead `node_modules/@verstat/method/AGENTS.md` and `docs/ids.md#relations`.\n",
			),
		});
		expect(found(await run(root), "rule-paths")).toEqual([]);
	});

	it("fail when a path in AGENTS.md or in a rule doesn't exist", async () => {
		const root = project({
			"AGENTS.md":
				"# The project\n\n@node_modules/@verstat/method/AGENTS.md\n@docs/MAP.md\n\nSee `docs/guides/testing.md`.\n",
			"docs/rules/testing.md": doc(
				{ type: "rule", description: "Testing." },
				"# Testing\n\nRun `scripts/test.sh`.\n",
			),
		});
		expect(found(await run(root), "rule-paths")).toEqual([
			"AGENTS.md:6 `docs/guides/testing.md` doesn't exist",
			"docs/rules/testing.md:8 `scripts/test.sh` doesn't exist",
		]);
	});
});

describe("what the agent reads at the start of a session", () => {
	it("passes within the limit, and is counted in the output", async () => {
		const result = await run(project());
		expect(found(result, "startup")).toEqual([]);
		expect(result.startup.characters).toBeGreaterThan(0);
		expect(result.startup.limit).toBe(40_000);
	});

	it("fails over startup.maxCharacters, naming the files it counted", async () => {
		const root = project({
			"verstat.config.json": JSON.stringify({ startup: { maxCharacters: 100 } }),
		});
		const result = await run(root);
		const [problem] = found(result, "startup");
		expect(problem).toMatch(
			/^CLAUDE\.md at the start of a session the agent reads [\d,]+ characters, over the limit of 100 \(`startup.maxCharacters`\): CLAUDE\.md 11, AGENTS\.md \d+, node_modules\/@verstat\/method\/AGENTS\.md 39, docs\/MAP\.md \d+$/,
		);
	});
});

describe("the import lines", () => {
	it("pass when AGENTS.md imports every installed digest and the root map, and CLAUDE.md imports AGENTS.md", async () => {
		expect(found(await run(project()), "imports")).toEqual([]);
	});

	it("fail when a digest or the root map is not imported", async () => {
		const root = project({
			"AGENTS.md":
				"# The project\n\nThe rules: @node_modules/@verstat/method/AGENTS.md\n`@docs/MAP.md`\n@docs/gone.md\n",
			"node_modules/@verstat/ui/package.json": JSON.stringify({
				name: "@verstat/ui",
				version: "0.1.0",
			}),
			"node_modules/@verstat/ui/AGENTS.md": "# The rules of ui\n",
		});
		expect(found(await run(root), "imports")).toEqual([
			"AGENTS.md AGENTS.md doesn't import the root map: add the line `@docs/MAP.md`",
			"AGENTS.md AGENTS.md doesn't import the rules of the installed @verstat/method: add the line `@node_modules/@verstat/method/AGENTS.md`",
			"AGENTS.md AGENTS.md doesn't import the rules of the installed @verstat/ui: add the line `@node_modules/@verstat/ui/AGENTS.md`",
			"AGENTS.md:5 the import @docs/gone.md leads nowhere",
		]);
	});

	it("fail when CLAUDE.md doesn't import AGENTS.md, or there is no AGENTS.md", async () => {
		expect(
			found(await run(project({ "CLAUDE.md": "# The project\n\nRead AGENTS.md.\n" })), "imports"),
		).toEqual([
			"CLAUDE.md CLAUDE.md doesn't import AGENTS.md, so Claude Code doesn't read it: make CLAUDE.md the one line `@AGENTS.md`",
		]);
		expect(found(await run(project({ "AGENTS.md": null, "CLAUDE.md": null })), "imports")).toEqual([
			" the project has no AGENTS.md at its root: the entry of the agent, which imports the rules of Verstat",
		]);
	});
});

describe("placeholders of the template left in AGENTS.md", () => {
	const WARNING =
		"of the template is still here: write what it asks for in its place; an example of such text goes into a code span";

	it("warn about each placeholder in the prose, of any alphabet, and the check still passes", async () => {
		const long =
			"<The language of the project's documentation, its tools and commands, its own rules.>";
		const root = project({
			"AGENTS.md": [
				"# <Project name>",
				"",
				"<What the project is, in a sentence or two.> It is built on Verstat.",
				"",
				"@node_modules/@verstat/method/AGENTS.md",
				"@docs/MAP.md",
				"",
				"## <The project's rules>",
				"",
				long,
				"<Назва проєкту>",
				"",
			].join("\n"),
		});
		const result = await run(root);
		expect(found(result, "placeholders", "warning")).toEqual([
			`AGENTS.md:1 the placeholder <Project name> ${WARNING}`,
			`AGENTS.md:3 the placeholder <What the project is, in a sentence or two.> ${WARNING}`,
			`AGENTS.md:8 the placeholder <The project's rules> ${WARNING}`,
			`AGENTS.md:10 the placeholder ${long.slice(0, 46)}…> ${WARNING}`,
			`AGENTS.md:11 the placeholder <Назва проєкту> ${WARNING}`,
		]);
		expect(result.problems.filter((problem) => problem.level === "error")).toEqual([]);
	});

	it("pass over examples in code, HTML tags, autolinks, and brackets without a capital and a lowercase letter", async () => {
		const root = project({
			"AGENTS.md": [
				"# The project",
				"",
				"@node_modules/@verstat/method/AGENTS.md",
				"@docs/MAP.md",
				"",
				'A placeholder looks like `<Project name>`; <a id="rules"></a> is an anchor, <https://example.com> a link, and <TODO> has no lowercase letter.',
				"",
				"<!-- <Project name> -->",
				"",
				"```text",
				"<What the project is.>",
				"```",
				"",
			].join("\n"),
		});
		expect(found(await run(root), "placeholders", "warning")).toEqual([]);
	});
});

describe("the version of Verstat", () => {
	it("passes when every @verstat package is pinned to one exact version, the installed one", async () => {
		const root = project({
			"packages/app/package.json": JSON.stringify({
				dependencies: { "@verstat/method": "0.1.0", other: "^1.0.0" },
			}),
		});
		expect(found(await run(root), "version-pin")).toEqual([]);
	});

	it("fails on a range, on two versions, and on an installed version that differs from the pin", async () => {
		const root = project({
			"package.json": JSON.stringify({ devDependencies: { "@verstat/method": "0.2.0" } }),
			"packages/app/package.json": JSON.stringify({
				dependencies: { "@verstat/ui": "^0.2.0", "@verstat/kernel": "0.1.0" },
			}),
		});
		expect(found(await run(root), "version-pin")).toEqual([
			" the @verstat packages are at different versions, and they share one: 0.2.0 (@verstat/method in package.json); 0.1.0 (@verstat/kernel in packages/app/package.json)",
			"package.json @verstat/method 0.1.0 is installed, and package.json pins 0.2.0: install the dependencies",
			'packages/app/package.json @verstat/ui is "^0.2.0": pin it to an exact version, without ^ or ~, so that the rules change only through an update',
		]);
	});

	it("reports a newer version as a notice, which doesn't fail the check", async () => {
		const result = await run(project(), "0.2.0");
		expect(found(result, "version-update", "notice")).toEqual([
			" Verstat 0.2.0 is out, and the project is on 0.1.0: tell the user what changes, and update only after their yes — node_modules/@verstat/method/docs/update.md",
		]);
		expect(found(result, "version-update")).toEqual([]);
	});

	it("doesn't fail when the registry can't be reached", async () => {
		const result = await check(project(), {
			latestVersion: async () => {
				throw new Error("offline");
			},
		});
		expect(result.problems.filter((problem) => problem.level === "error")).toEqual([]);
		expect(found(result, "version-update", "notice")).toEqual([
			" couldn't learn whether a newer Verstat is out: the registry didn't answer",
		]);
	});
});

describe("a Verstat package whose source is in the repository", () => {
	const METHOD = {
		"node_modules/@verstat/method": null,
		"package.json": JSON.stringify({ devDependencies: { "@verstat/method": "workspace:*" } }),
		"packages/method/package.json": JSON.stringify({ name: "@verstat/method", version: "0.3.0" }),
		"packages/method/AGENTS.md":
			"# The method\n\nFull text: `node_modules/@verstat/method/docs/rules/gate.md`\n",
		"packages/method/README.md": "# For npm\n",
		"packages/method/docs/rules/gate.md": doc(
			{
				type: "rule",
				description: "The gate.",
				related: "[node_modules/@verstat/method/docs/install.md, docs/rules/testing.md]",
			},
			"# The gate\n\nA project keeps its rules in `docs/rules/` and runs `node_modules/@verstat/method/docs/install.md`.\n",
		),
		"packages/method/docs/install.md": doc({ type: "guide", description: "Installing." }),
		"packages/method/docs/upgrades/0.3.0.md": doc({
			type: "guide",
			description: "Moving to 0.3.0.",
		}),
		"verstat.config.json": JSON.stringify({ map: { exclude: ["packages/*/README.md"] } }),
	};

	it("gets its own map, by the paths a project sees, and the root map links to it", async () => {
		const root = project(METHOD, { map: false });
		link(root, "@verstat/method", "packages/method");
		buildMaps(root);
		expect(readFileSync(join(root, "packages/method/docs/MAP.md"), "utf8")).toContain(
			"- `node_modules/@verstat/method/docs/install.md` — Installing.\n- `node_modules/@verstat/method/docs/rules/gate.md` — The gate.\n",
		);
		expect(readFileSync(join(root, "docs/MAP.md"), "utf8")).toContain(
			"## Verstat packages\n\n- `node_modules/@verstat/method/docs/MAP.md` — Every document of @verstat/method",
		);
		const result = await run(root);
		expect(result.problems).toEqual([]);
	});

	it("is checked only for its paths into Verstat packages", async () => {
		const root = project(METHOD, { map: false });
		link(root, "@verstat/method", "packages/method");
		write(root, {
			"packages/method/AGENTS.md":
				"# The method\n\nFull text: `node_modules/@verstat/method/docs/rules/gone.md`\n",
		});
		buildMaps(root);
		expect(found(await run(root), "rule-paths")).toEqual([
			"packages/method/AGENTS.md:3 `node_modules/@verstat/method/docs/rules/gone.md` doesn't exist",
		]);
	});

	it("fails when it has no documents, though it has a digest and a readme", async () => {
		const root = project(
			{
				...METHOD,
				"packages/method/AGENTS.md": "# The method\n\nThe digest of the rules.\n",
				"packages/method/docs/rules/gate.md": null,
				"packages/method/docs/install.md": null,
				"packages/method/docs/upgrades/0.3.0.md": null,
			},
			{ map: false },
		);
		link(root, "@verstat/method", "packages/method");
		buildMaps(root);
		expect(all(await run(root))).toEqual([
			"error [packages] packages/method/package.json: @verstat/method has no documents: a Verstat package ships its documents, each with a header, and the map of them that `verstat map` builds",
		]);
	});

	it("fails when it has no install.md and no upgrade note of its version", async () => {
		const root = project(
			{
				...METHOD,
				"packages/method/AGENTS.md": "# The method\n\nThe digest of the rules.\n",
				"packages/method/docs/install.md": null,
				"packages/method/docs/upgrades/0.3.0.md": null,
				"packages/method/docs/upgrades/0.2.0.md": doc({
					type: "guide",
					description: "Moving to 0.2.0.",
				}),
			},
			{ map: false },
		);
		link(root, "@verstat/method", "packages/method");
		buildMaps(root);
		expect(found(await run(root), "packages")).toEqual([
			"packages/method/package.json @verstat/method has no docs/install.md: every Verstat package says how an agent installs it in a project",
			"packages/method/package.json @verstat/method 0.3.0 has no upgrade note, docs/upgrades/0.3.0.md: every version of a Verstat package has one, which the release writes from the changesets",
		]);
	});

	const KERNEL = {
		"packages/kernel/package.json": JSON.stringify({ name: "@verstat/kernel", version: "0.3.0" }),
	};
	const NOT_INSTALLED = (name: string) =>
		`packages/${name}/package.json the source of @verstat/${name} is here, and the root doesn't install it from here: add it to the dependencies of the root package.json from the workspace, such as "workspace:*", so that its documents are checked and mapped as the package's`;

	it("fails when the root doesn't install it from its source", async () => {
		const root = project({ ...METHOD, ...KERNEL }, { map: false });
		link(root, "@verstat/method", "packages/method");
		buildMaps(root);
		expect(found(await run(root), "packages")).toEqual([NOT_INSTALLED("kernel")]);
	});

	it("fails too before the root installs anything", async () => {
		const root = project({ ...METHOD, ...KERNEL });
		expect(found(await run(root), "packages")).toEqual([
			NOT_INSTALLED("kernel"),
			NOT_INSTALLED("method"),
		]);
	});
});

/**
 * A project may have packages of its own under the name `@verstat/…`, as the repository a package
 * of Verstat is moved out of has until it is moved. There the method comes from the registry.
 */
describe("a project's own package with a name under @verstat/", () => {
	const manifest = (value: unknown) => `${JSON.stringify(value)}\n`;
	const registryPackage = (dir: string, name: string) => ({
		[`${dir}/node_modules/@verstat/${name}/package.json`]: manifest({
			name: `@verstat/${name}`,
			version: "0.1.0",
		}),
		[`${dir}/node_modules/@verstat/${name}/AGENTS.md`]: `# The rules of ${name}\n`,
	});
	const KERNEL = {
		"packages/kernel/package.json": manifest({ name: "@verstat/kernel", version: "0.0.0" }),
		"packages/kernel/AGENTS.md": "# The kernel\n\nRead `packages/kernel/README.md`.\n",
		"packages/kernel/README.md": doc({ type: "module", description: "The kernel." }),
		"packages/kernel/docs/money.md": doc(
			{ type: "guide", description: "Money in the kernel.", related: "[docs/ids.md]" },
			"# Money\n\nSee [the registry](../../../docs/ids.md).\n",
		),
	};
	const app = (dependencies: Record<string, string>) => ({
		"apps/web/package.json": manifest({ name: "web", dependencies }),
	});

	/** With pnpm: the application takes the package from the workspace, and the root doesn't have it. */
	const notAtRoot = (files: Files = {}) =>
		project({
			...KERNEL,
			...app({ "@verstat/ui": "0.1.0", "@verstat/kernel": "workspace:*" }),
			...registryPackage("apps/web", "ui"),
			...files,
		});

	/** The root takes the package from the workspace too. */
	const atRoot = (files: Files = {}) => {
		const root = project(
			{
				...KERNEL,
				...app({ "@verstat/kernel": "workspace:*" }),
				"package.json": manifest({
					devDependencies: { "@verstat/method": "0.1.0", "@verstat/kernel": "workspace:*" },
				}),
				...files,
			},
			{ map: false },
		);
		link(root, "@verstat/kernel", "packages/kernel");
		buildMaps(root);
		return root;
	};

	/** Workspaces of npm: no `workspace:`, and every package of theirs is linked at the root. */
	const npmWorkspaces = (files: Files = {}) => {
		const root = project(
			{
				...KERNEL,
				...app({ "@verstat/ui": "0.1.0", "@verstat/kernel": "*" }),
				"package.json": manifest({
					workspaces: ["apps/*", "packages/*"],
					devDependencies: { "@verstat/method": "0.1.0" },
				}),
				"node_modules/@verstat/ui/package.json": manifest({
					name: "@verstat/ui",
					version: "0.1.0",
				}),
				"node_modules/@verstat/ui/AGENTS.md": "# The rules of ui\n",
				"AGENTS.md":
					"# The project\n\n@node_modules/@verstat/method/AGENTS.md\n@node_modules/@verstat/ui/AGENTS.md\n@docs/MAP.md\n",
				...files,
			},
			{ map: false },
		);
		link(root, "@verstat/kernel", "packages/kernel");
		buildMaps(root);
		return root;
	};

	describe.each([
		["pnpm, the root doesn't have it", notAtRoot],
		["the root takes it from the workspace", atRoot],
		["the workspaces of npm", npmWorkspaces],
	])("%s", (_, make) => {
		it("needs nothing that a package of Verstat ships, no exact version and no import line", async () => {
			expect(all(await run(make()))).toEqual([]);
		});

		it("has its documents on the map of their section, not on a map of its own", () => {
			const root = make();
			expect(readFileSync(join(root, "packages/MAP.md"), "utf8")).toContain(
				"- `packages/kernel/README.md` — The kernel.\n- `packages/kernel/docs/money.md` — Money in the kernel.\n",
			);
			expect(existsSync(join(root, "packages/kernel/docs/MAP.md"))).toBe(false);
			expect(readFileSync(join(root, "docs/MAP.md"), "utf8")).not.toContain("@verstat/kernel");
		});

		it("has its documents checked as the project's own", async () => {
			const root = make({
				"packages/kernel/AGENTS.md": "# The kernel\n\nRead `packages/kernel/gone.md`.\n",
				"packages/kernel/docs/money.md": "# Money\n\nSee [the registry](../../docs/ids.md).\n",
			});
			expect(all(await run(root)).map((problem) => problem.split(" ").slice(0, 3))).toEqual([
				["error", "[rule-paths]", "packages/kernel/AGENTS.md:3"],
				["error", "[headers]", "packages/kernel/docs/money.md:1"],
				["error", "[links]", "packages/kernel/docs/money.md:3"],
			]);
		});

		it("leaves the packages from the registry at one exact version", async () => {
			const root = make(app({ "@verstat/ui": "^0.1.0", "@verstat/values": "0.2.0" }));
			expect(found(await run(root), "version-pin")).toEqual([
				" the @verstat packages are at different versions, and they share one: 0.2.0 (@verstat/values in apps/web/package.json); 0.1.0 (@verstat/method in package.json)",
				'apps/web/package.json @verstat/ui is "^0.1.0": pin it to an exact version, without ^ or ~, so that the rules change only through an update',
			]);
		});
	});

	it("leaves the import lines of the packages from the registry required", async () => {
		const root = npmWorkspaces({ "AGENTS.md": BASE["AGENTS.md"] ?? null });
		expect(all(await run(root))).toEqual([
			"error [imports] AGENTS.md: AGENTS.md doesn't import the rules of the installed @verstat/ui: add the line `@node_modules/@verstat/ui/AGENTS.md`",
		]);
	});

	it("lets the project learn of a newer version", async () => {
		expect(found(await run(atRoot(), "0.2.0"), "version-update", "notice")).toHaveLength(1);
	});
});

describe("a Verstat package from the registry", () => {
	it("is not checked for what it ships: without a map, it fails nothing in the project", async () => {
		const root = project({ "node_modules/@verstat/method/docs/MAP.md": null });
		const result = await run(root);
		expect(all(result)).toEqual([]);
		expect(readFileSync(join(root, "docs/MAP.md"), "utf8")).not.toContain("## Verstat packages");
	});
});

describe("the settings in verstat.config.json", () => {
	it("pass when every setting is known and of its type", async () => {
		const root = project({
			"verstat.config.json": JSON.stringify({
				map: { exclude: ["notes/**"] },
				startup: { maxCharacters: 30_000 },
				gate: { commands: ["pnpm lint"] },
			}),
		});
		expect(found(await run(root), "config")).toEqual([]);
	});

	it("fail on an unknown setting, and on a setting of the wrong type", async () => {
		const root = project({
			"verstat.config.json": JSON.stringify({
				maps: {},
				map: { exlude: [], exclude: "notes/**" },
				startup: { maxCharacters: 0 },
				gate: { commands: "pnpm lint" },
			}),
		});
		expect(found(await run(root), "config")).toEqual([
			"verstat.config.json unknown setting `maps`",
			"verstat.config.json unknown setting `map.exlude`",
			"verstat.config.json `map.exclude` must be a list of paths and patterns",
			"verstat.config.json `startup.maxCharacters` must be a positive whole number",
			"verstat.config.json `gate.commands` must be a list of commands",
		]);
	});

	it("fail when the settings or a group of them is not an object, or the file is not JSON", async () => {
		const list = project({ "verstat.config.json": "[]" });
		expect(found(await run(list), "config")).toEqual([
			"verstat.config.json the settings must be a JSON object",
		]);
		const group = project({ "verstat.config.json": JSON.stringify({ gate: ["pnpm lint"] }) });
		expect(found(await run(group), "config")).toEqual([
			"verstat.config.json `gate` must be an object",
		]);
		const broken = project({ "verstat.config.json": "{ map: }" });
		expect(found(await run(broken), "config")).toEqual([
			expect.stringMatching(/^verstat\.config\.json not valid JSON: /),
		]);
	});
});
