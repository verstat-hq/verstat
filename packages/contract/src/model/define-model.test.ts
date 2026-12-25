import { expect, expectTypeOf, test } from "vitest";
import { z } from "zod";
import {
	catalogFixture,
	childFixture,
	mutableFixture,
	noneFixture,
} from "../testing/model-fixtures.js";
import type { CollectionName } from "./collection-name.js";
import { defineModel } from "./define-model.js";
import { SyncKind } from "./sync-kind.js";

test("defineModel narrows name and sync to their literals", () => {
	expectTypeOf(childFixture.name).toEqualTypeOf<"childItems">();
	expectTypeOf(childFixture.sync).toEqualTypeOf<{ kind: SyncKind.Child }>();

	expectTypeOf(catalogFixture.name).toEqualTypeOf<"catalogItems">();
	expectTypeOf(catalogFixture.sync).toEqualTypeOf<{ kind: SyncKind.Catalog }>();

	expectTypeOf(mutableFixture.name).toEqualTypeOf<"mutableItems">();
	expectTypeOf(mutableFixture.sync).toEqualTypeOf<{ kind: SyncKind.Mutable }>();

	expectTypeOf(noneFixture.name).toEqualTypeOf<"noneItems">();
	expectTypeOf(noneFixture.sync).toEqualTypeOf<{ kind: SyncKind.None }>();
});

test("parent is an axis of its own, not a part of sync", () => {
	// The same nesting with DIFFERENT kinds: the records of a Child lie in the answer of the parent,
	// those of a None are read only by their own address. That is what the axes were split for.
	expectTypeOf(childFixture.parent).toEqualTypeOf<"catalogItems">();
	expectTypeOf(noneFixture.parent).toEqualTypeOf<"mutableItems">();

	// The flat ones: the key is there, its value is undefined.
	expectTypeOf(catalogFixture.parent).toEqualTypeOf<undefined>();
	expectTypeOf(mutableFixture.parent).toEqualTypeOf<undefined>();
});

test("a nested model is told from a flat one by parent (the trap of an optional key)", () => {
	// This is what the types of a layer of data stand on. If `parent` became optional in the inferred
	// model, its type would turn into `… | undefined`, the condition would come to false for EVERY
	// model, and both branches would be the same, in silence, without an error of the build. This
	// test is the only guard against it.
	type Ids<M extends { parent: CollectionName | undefined }> = M["parent"] extends CollectionName
		? { id: string; parentEntityId: string }
		: { id: string };

	type Nested = { id: string; parentEntityId: string };
	type Flat = { id: string };

	expectTypeOf<Ids<typeof childFixture>>().toEqualTypeOf<Nested>();
	expectTypeOf<Ids<typeof noneFixture>>().toEqualTypeOf<Nested>();
	expectTypeOf<Ids<typeof catalogFixture>>().toEqualTypeOf<Flat>();
	expectTypeOf<Ids<typeof mutableFixture>>().toEqualTypeOf<Flat>();
});

test("only Mutable has a querySchema", () => {
	expectTypeOf(catalogFixture.querySchema).toEqualTypeOf<undefined>();
	expectTypeOf(childFixture.querySchema).toEqualTypeOf<undefined>();
	expectTypeOf(noneFixture.querySchema).toEqualTypeOf<undefined>();

	expect(mutableFixture.querySchema).toBeDefined();
});

test("readonly is there in any model, and off by default", () => {
	// The key is always there: a reader asks for `model.readonly` and doesn't check for the property,
	// or "the model doesn't say" couldn't be told from "it may be changed".
	expect(catalogFixture.readonly).toBe(false);
	expect(mutableFixture.readonly).toBe(false);
	expect(childFixture.readonly).toBe(false);
	expect(noneFixture.readonly).toBe(false);
});

test("naturalKey is there in any model, and there is none by default", () => {
	// The key is always there: a layer of data asks for `model.naturalKey` to decide whether to build
	// a second index of the list, and doesn't check for the property.
	expect(catalogFixture.naturalKey).toBeUndefined();
	expect(mutableFixture.naturalKey).toBeUndefined();
	expect(childFixture.naturalKey).toBeUndefined();
	expect(noneFixture.naturalKey).toBeUndefined();
});

test("a naturalKey on a field that doesn't exist is refused when the model is declared", () => {
	// The types catch such a misspelling first, but a model is also made in places without types. In
	// silence it would mean an empty index, that is "no record was found by the key", which looks
	// like an answer and not like an error.
	expect(() =>
		defineModel({
			name: "catalogItems" as CollectionName,
			fields: { title: z.string() },
			sync: { kind: SyncKind.Catalog },
			naturalKey: "externalId" as "title",
		}),
	).toThrow(/the natural key is declared on the unknown field "externalId"/);
});

test("readonly doesn't remove the schemas of writing, and that is a price paid on purpose", () => {
	const mirror = defineModel({
		name: "catalogItems" as CollectionName,
		fields: { title: z.string() },
		sync: { kind: SyncKind.Catalog },
		readonly: true,
	});

	expect(mirror.readonly).toBe(true);
	// The schemas stay derived: everything that works with `AnyModel` reads them. The ban is held by
	// the routes and the repository: see the comment on `readonly` in define-model.ts.
	expect(Object.keys(mirror.createSchema.shape)).toEqual(["title"]);
	expect(Object.keys(mirror.patchSchema.shape)).toEqual(["title"]);
});
