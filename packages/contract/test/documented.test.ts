import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as contract from "../src/index.js";
import * as fixtures from "../src/testing/index.js";

// The agent of a project learns what the package gives from its documents, not from its code. A
// code or a function that the documents don't name doesn't exist for it.

function document(name: string): string {
	return readFileSync(fileURLToPath(new URL(`../docs/${name}`, import.meta.url)), "utf8");
}

describe("the documents name what the package gives", () => {
	it.each(Object.keys(contract))("%s is in contract.md", (name) => {
		expect(document("contract.md")).toContain(`\`${name}\``);
	});

	it.each(Object.keys(fixtures))("the model for tests %s is in contract.md", (name) => {
		expect(document("contract.md")).toContain(`\`${name}\``);
	});

	it.each([
		...Object.values(contract.ErrorCode),
		...Object.values(contract.ValidationErrorCode),
		...Object.values(contract.TransportErrorCode),
	])("the code %s is in errors.md", (code) => {
		expect(document("errors.md")).toContain(`\`${code}\``);
	});

	it.each(Object.keys(contract.SyncKind))("the kind %s is in models.md", (kind) => {
		expect(document("models.md")).toContain(`\`SyncKind.${kind}\``);
	});
});
