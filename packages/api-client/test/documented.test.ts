import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as apiClient from "../src/index.js";

// The agent of a project learns what the package gives from its documents, not from its code. A
// function or a type that the documents don't name doesn't exist for it.

const src = fileURLToPath(new URL("../src", import.meta.url));

function document(name: string): string {
	return readFileSync(fileURLToPath(new URL(`../docs/${name}`, import.meta.url)), "utf8");
}

/** Every public name, the types included: each goes out by a list of an `index.ts`. */
const publicNames = readdirSync(src, { recursive: true, encoding: "utf8" })
	.filter((path) => path.endsWith("index.ts"))
	.flatMap((path) => [
		...readFileSync(join(src, path), "utf8").matchAll(/^export (?:type )?\{([^}]*)\}/gm),
	])
	.flatMap(([, names = ""]) => names.split(","))
	.map((name) => name.trim().replace(/^type /, ""))
	.filter((name) => name !== "");

describe("the documents name what the package gives", () => {
	it("the names are gathered whole: every value that the package exports is among them", () => {
		expect(publicNames).toEqual(expect.arrayContaining(Object.keys(apiClient)));
	});

	it.each(publicNames)("%s is in api-client.md", (name) => {
		expect(document("api-client.md")).toContain(`\`${name}\``);
	});
});

describe("the setup has one place", () => {
	it("the handler of the channel isn't set past configureApiClient", () => {
		expect(publicNames).toContain("configureApiClient");
		expect(publicNames).not.toContain("setApiErrorHandler");
		expect(publicNames).not.toContain("setApiClient");
	});
});
