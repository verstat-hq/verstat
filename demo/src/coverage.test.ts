import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as kit from "@verstat/ui";
import { describe, expect, it } from "vitest";

const APP = join(import.meta.dirname, "app");

const sources = readdirSync(APP, { recursive: true, encoding: "utf8" })
	.filter((name) => /\.tsx?$/.test(name) && !/\.test\./.test(name))
	.map((name) => readFileSync(join(APP, name), "utf8"));
const code = sources.join("\n");

/** Every name the application imports from the kit, types aside. */
const imported = new Set(
	sources.flatMap((source) =>
		[...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@verstat\/ui"/g)].flatMap((match) =>
			(match[1] ?? "")
				.split(",")
				.map((name) => name.trim())
				.filter((name) => name && !name.startsWith("type "))
				.map((name) => name.split(/\s+as\s+/)[0] ?? name),
		),
	),
);

/** What a component of the kit draws by itself, so that a screen has no need of it: the one that draws it. */
const DRAWN_BY: Readonly<Record<string, string>> = { PreviewActionBar: "PreviewShell" };

/** A function, or what `forwardRef` and `memo` make. A context of React isn't one: its provider is. */
const isComponent = (value: unknown): value is object =>
	typeof value === "function" ||
	(typeof value === "object" &&
		value !== null &&
		"$$typeof" in value &&
		value.$$typeof !== Symbol.for("react.context"));

const components = Object.entries(kit).filter(
	([name, value]) => /^[A-Z][a-z]/.test(name) && isComponent(value),
);

// The demo shows the kit whole: a component added to the kit fails here until the demo has a use for it.
describe("the application is built on the whole kit", () => {
	it("knows what the kit exports", () => {
		expect(components.length).toBeGreaterThan(50);
	});

	it.each(components.map(([name]) => name))("uses the component %s", (name) => {
		expect(imported).toContain(DRAWN_BY[name] ?? name);
	});

	it.each(Object.keys(kit).filter((name) => /^use[A-Z]/.test(name)))("uses the hook %s", (name) => {
		expect(imported).toContain(name);
	});

	// `Card.Header`, `FormSection.FullWidth`: the parts a component carries.
	it.each(
		components.flatMap(([name, value]) =>
			Object.entries(value)
				.filter(([part, member]) => /^[A-Z][a-z]/.test(part) && isComponent(member))
				.map(([part]) => `${name}.${part}`),
		),
	)("uses the part %s", (part) => {
		expect(code).toContain(`<${part}`);
	});
});
