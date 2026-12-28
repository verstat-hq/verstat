import { spawnSync } from "node:child_process";
import {
	cpSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// A project has the package in `node_modules`, and there Vitest leaves it to Node. In this
// repository the package is a link to its folder, goes through Vite, and the trap isn't seen. So the
// test makes a project of its own, with a copy of the built package.

const packageDir = fileURLToPath(new URL("..", import.meta.url));

/** The configuration of Vitest that the document gives to a project. */
function documentedConfig(): string {
	const document = readFileSync(join(packageDir, "docs", "install.md"), "utf8");
	const block = [...document.matchAll(/```ts\n([\s\S]*?)```/g)]
		.map(([, code = ""]) => code)
		.find((code) => code.includes("vitest/config"));
	if (block === undefined) throw new Error("install.md has no configuration of Vitest");
	return block;
}

const TEST = `
import { cleanup, render } from "@testing-library/react";
import { useReactRouterAddress } from "@verstat/dataset/react-router";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";

function Screen() {
	return createElement("p", null, useReactRouterAddress().search.get("orders.preview"));
}

it("reads the address of the router of the project", () => {
	const router = { initialEntries: ["/orders?orders.preview=o7"] };
	const { container } = render(createElement(MemoryRouter, router, createElement(Screen)));
	expect(container.textContent).toBe("o7");
	cleanup();
});
`;

let project = "";

beforeAll(() => {
	project = realpathSync(mkdtempSync(join(tmpdir(), "verstat-dataset-")));
	const modules = join(project, "node_modules");
	const copy = join(modules, "@verstat", "dataset");
	mkdirSync(copy, { recursive: true });
	cpSync(join(packageDir, "dist"), join(copy, "dist"), { recursive: true });
	cpSync(join(packageDir, "package.json"), join(copy, "package.json"));
	mkdirSync(join(modules, "@testing-library"));
	for (const name of [
		"@testing-library/react",
		"happy-dom",
		"react",
		"react-dom",
		"react-router",
		"vitest",
	]) {
		symlinkSync(realpathSync(join(packageDir, "node_modules", name)), join(modules, name), "dir");
	}
	writeFileSync(join(project, "package.json"), '{ "type": "module" }\n');
	writeFileSync(join(project, "address.test.js"), TEST);
});

afterAll(() => rmSync(project, { recursive: true, force: true }));

/** Runs the test of the project as the project would, by a process of its own. */
function runWith(config: string) {
	writeFileSync(join(project, "vitest.config.ts"), config);
	const vitest = join(project, "node_modules", "vitest", "vitest.mjs");
	const run = spawnSync(process.execPath, [vitest, "run", "--environment", "happy-dom"], {
		cwd: project,
		encoding: "utf8",
		// What the outer Vitest tells its own processes isn't for the inner one.
		env: Object.fromEntries(
			Object.entries(process.env).filter(([name]) => !/^(VITEST|NODE_ENV|TEST$)/.test(name)),
		),
	});
	return { status: run.status, output: stripVTControlCharacters(run.stdout + run.stderr) };
}

describe("the adapter of React Router in the tests of a project", () => {
	it("finds the router with the configuration of install.md", () => {
		const { status, output } = runWith(documentedConfig());

		expect(output).toContain("1 passed");
		expect(status).toBe(0);
	});

	// When this one fails, React Router or Vitest has got over it, and the document can lose the line.
	it("doesn't find it without that, by the error that install.md names", () => {
		const { status, output } = runWith("export default {};\n");

		expect(output).toContain(
			"useLocation() may be used only in the context of a <Router> component",
		);
		expect(status).toBe(1);
	});
});
