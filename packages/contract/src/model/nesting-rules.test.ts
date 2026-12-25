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

/** What the rule of the kinds looks at in a model. */
type Placed = Pick<AnyModel, "name" | "parent"> & { sync: { kind: SyncKind } };

/** The kinds that aren't kept: a collection of theirs has no whole list. */
const NOT_KEPT = new Set<SyncKind>([SyncKind.Mutable, SyncKind.None]);

/**
 * The names of the models that stand under a parent they can't have. A catalog is read as a whole,
 * and under a parent that isn't kept one would have to go over every parent, of which there is no
 * whole list. A nested entity of any other kind may have a parent of any kind.
 */
function misplaced(list: readonly Placed[]): string[] {
	const kinds = new Map<string, SyncKind>(list.map((m) => [m.name, m.sync.kind]));
	return list
		.filter((m) => {
			const parentKind = m.parent === undefined ? undefined : kinds.get(m.parent);
			return (
				m.sync.kind === SyncKind.Catalog && parentKind !== undefined && NOT_KEPT.has(parentKind)
			);
		})
		.map((m) => m.name);
}

describe("the rules of nesting of the models", () => {
	// A check of the check: if the form of a model changed and models were no longer recognized, every
	// rule below would hold for nothing, so the test has to fail here, and not go green in silence.
	it("the list is gathered: the module gives models, and some of them are nested", () => {
		expect(models.length).toBeGreaterThan(0);
		expect(byName.size).toBe(models.length); // the names of the collections are unique
		expect(nested.length).toBeGreaterThan(0);
	});

	it("both branches are covered: a catalog is refused under a parent that isn't kept, and nothing else is", () => {
		// No fixture is a nested catalog, so on the fixtures alone the rule would hold for nothing:
		// here it goes over every kind under a parent of every kind.
		const kinds = Object.values(SyncKind);
		const refused = kinds.flatMap((parentKind) =>
			misplaced([
				{ name: "parent", parent: undefined, sync: { kind: parentKind } },
				...kinds.map((kind) => ({
					name: `${kind} under ${parentKind}`,
					parent: "parent",
					sync: { kind },
				})),
			]),
		);

		expect(refused).toEqual(["catalog under mutable", "catalog under none"]);
	});

	it.each(nested)("$name: its parent is an existing model", (model) => {
		expect(byName.get(model.parent as never)).toBeDefined();
	});

	it.each(nested)("$name: a catalog doesn't stand under a parent that isn't kept", (model) => {
		expect(misplaced(models)).not.toContain(model.name);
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
