import { describe, expect, it } from "vitest";
import * as fixtures from "../testing/model-fixtures.js";
import type { AnyModel } from "./define-model.js";
import { SyncKind } from "./sync-kind.js";

/**
 * The guard of the rules of nesting. The axes `sync.kind` and `parent` are independent, but not
 * every combination of them makes sense, and the types can't say which: `defineModel` sees the
 * literal of the name of the parent's collection, and not its model. Only a list of models can be
 * checked, and this test does it for the fixtures, which cover both axes by their design.
 *
 * The rules belong to `defineModel`, and not to the entities of a product: they are the same in any
 * of them.
 */

/** A value of the module is a model when it has what `defineModel` derives. */
function isModel(value: unknown): value is AnyModel {
	return (
		typeof value === "object" &&
		value !== null &&
		"sync" in value &&
		"schema" in value &&
		"createSchema" in value &&
		"patchSchema" in value
	);
}

// The list is gathered by the form of the values, and not named: a new fixture comes under the rules
// by the very fact of its export.
const models = Object.values(fixtures as Record<string, unknown>).filter(isModel);
const byName = new Map(models.map((m) => [m.name, m]));
const nested = models.filter((m) => m.parent !== undefined);

/** The kinds that are kept: they have a catalog that a nested entity can be a part of. */
const CACHEABLE = new Set<SyncKind>([SyncKind.Catalog, SyncKind.Child]);

describe("the rules of nesting of the models", () => {
	// A check of the check: if the form of a model changed and models were no longer recognized, every
	// rule below would hold for nothing, so the test has to fail here, and not go green in silence.
	it("the list is gathered: the module gives models, and some of them are nested", () => {
		expect(models.length).toBeGreaterThan(0);
		expect(byName.size).toBe(models.length); // the names of the collections are unique
		expect(nested.length).toBeGreaterThan(0);
	});

	it("both branches are covered: nesting with a cache and without one", () => {
		// Otherwise the rule "a kept child only under a kept parent" would be checked for nothing:
		// without a `Child` its condition never holds.
		expect(nested.some((m) => m.sync.kind === SyncKind.Child)).toBe(true);
		expect(nested.some((m) => !CACHEABLE.has(m.sync.kind))).toBe(true);
	});

	it.each(nested)("$name: its parent is an existing model", (model) => {
		expect(byName.get(model.parent as never)).toBeDefined();
	});

	// Stricter than the rule: only a `Catalog` can't stand under a parent that isn't kept, and a
	// `Child` may have a parent of any kind. The fixtures keep to the stricter form.
	it.each(nested)("$name: a kept child only under a kept parent", (model) => {
		if (!CACHEABLE.has(model.sync.kind)) return; // any parent will do for one that isn't kept

		const parent = byName.get(model.parent as never);
		expect(parent && CACHEABLE.has(parent.sync.kind)).toBe(true);
	});

	it.each(nested)(
		"$name: nesting has one level, and the parent has no parent of its own",
		(model) => {
			const parent = byName.get(model.parent as never);
			// An address is `…/{parent}/{parentId}/{name}`: it has no second level.
			expect(parent?.parent).toBeUndefined();
		},
	);

	it("there is no Child without a parent: it would have nothing to live in", () => {
		const orphanChildren = models.filter(
			(m) => m.sync.kind === SyncKind.Child && m.parent === undefined,
		);
		expect(orphanChildren).toEqual([]);
	});
});
