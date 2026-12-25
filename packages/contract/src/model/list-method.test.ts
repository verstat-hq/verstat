import { expect, test } from "vitest";
import {
	catalogFixture,
	childFixture,
	mutableFixture,
	noneFixture,
} from "../testing/model-fixtures.js";
import { listMethodOf } from "./list-method.js";

test("Catalog and Child are read by GET", () => {
	expect(listMethodOf(catalogFixture)).toBe("GET");
	expect(listMethodOf(childFixture)).toBe("GET");
});

test("Mutable and None are read by QUERY, without a contract of the request too", () => {
	expect(listMethodOf(mutableFixture)).toBe("QUERY");
	// A None has no contract of the request at all, and the method doesn't depend on it.
	expect(noneFixture.querySchema).toBeUndefined();
	expect(listMethodOf(noneFixture)).toBe("QUERY");
});
