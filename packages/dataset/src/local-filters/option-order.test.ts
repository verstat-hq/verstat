import { describe, expect, it } from "vitest";
import { defineFields, enumField, referenceField } from "../projection/fields.js";
import { Genre } from "../projection/fixtures.js";
import { bookListProjection, buildBookList, type ReferenceValue } from "./fixtures.js";
import { filterOptionsFor, localFilterItemsOf, localFilterOptionsOf } from "./items.js";
import { orderedOptionsOf } from "./option-order.js";
import { ANY_OF_EMPTY_KEY, anyOfFilter } from "./types/any-of.js";
import type { LocalFilterDeclaration, LocalFilterOption } from "./types/define.js";

/**
 * The order of the options of "any of": by the name or by the number, which a person changes, or that
 * of the project, which they don't.
 */

const texts = { language: "en", yes: "Yes", no: "No", empty: "Not specified" };

/** The item of the filter by the author and its options, for a declaration. */
function authorBy(filter: true | LocalFilterDeclaration) {
	const fields = defineFields(bookListProjection, {
		author: referenceField({ key: "id", label: "label", filter: filter as true }),
	});
	const { facets } = buildBookList(fields);
	const [item] = localFilterItemsOf(fields, { author: "Author" });
	const options = filterOptionsFor(localFilterOptionsOf(fields, facets, texts), "author");
	return { item, options };
}

const labels = (options: readonly LocalFilterOption[]) => options.map((option) => option.label);

describe("the order the options start in", () => {
	it("is by the name when nothing is said, and a person may change it", () => {
		const { item, options } = authorBy(true);
		expect(item?.order).toBe("label");
		expect(labels(options)).toEqual([...labels(options)].sort((a, b) => a.localeCompare(b, "en")));
	});

	it("is by the number when the declaration says so", () => {
		expect(authorBy(anyOfFilter({ order: "count" })).item?.order).toBe("count");
	});

	it("is that of the project by a comparison, and there is nothing for a person to change", () => {
		const backwards = anyOfFilter<ReferenceValue>({
			order: (a, b) => b.value.label.localeCompare(a.value.label, "en"),
		});
		const { item, options } = authorBy(backwards);

		expect(item).not.toHaveProperty("order");
		expect(labels(options)).toEqual(labels(authorBy(true).options).reverse());
	});

	it("is that of the values for an enumeration, unless its field or its filter asks for another", () => {
		const orderOf = (options: Parameters<typeof enumField>[0]) =>
			localFilterItemsOf(defineFields(bookListProjection, { genre: enumField(options as never) }), {
				genre: "Genre",
			})[0]?.order;
		const values = Object.values(Genre);

		expect(orderOf({ values, filter: true })).toBeUndefined();
		expect(orderOf({ values, filter: true, order: "label" })).toBe("label");
		expect(orderOf({ values, filter: anyOfFilter({ order: "count" }) })).toBe("count");
	});
});

describe("orderedOptionsOf", () => {
	const option = (key: string, label: string, count: number, slot: number): LocalFilterOption => ({
		key,
		label,
		count,
		slot,
	});
	const byName = [
		option("a", "Anna", 1, 0),
		option("b", "Borys", 5, 1),
		option("c", "Clara", 5, 2),
		option(ANY_OF_EMPTY_KEY, "Not specified", 9, 3),
	];

	it("leaves the options as they came by the name, by the same reference", () => {
		expect(orderedOptionsOf(byName, "label")).toBe(byName);
		expect(orderedOptionsOf(byName, undefined)).toBe(byName);
	});

	it("goes by the number from the most, equal ones by the name, and what isn't specified stays the last", () => {
		expect(labels(orderedOptionsOf(byName, "count"))).toEqual([
			"Borys",
			"Clara",
			"Anna",
			"Not specified",
		]);
		expect(labels(byName)[0]).toBe("Anna");
	});
});
