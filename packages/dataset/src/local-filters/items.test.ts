import { describe, expect, it } from "vitest";
import { anyOfFilter, booleanField, booleanFilter, referenceField } from "../index.js";
import { BOOLEAN_FALSE_SLOT, BOOLEAN_TRUE_SLOT, FacetKind } from "../projection/types.js";
import { bookFilterLabels, bookListFields, buildBookList } from "./fixtures.js";
import {
	filterOptionsFor,
	initialLocalFilterValuesOf,
	localFilterItemsOf,
	localFilterOptionsOf,
	withLocalCounts,
} from "./items.js";
import { type LocalFilterState, narrowLocally } from "./rules.js";
import { ANY_OF_EMPTY_KEY } from "./types/any-of.js";
import { BOOLEAN_NO, BOOLEAN_YES } from "./types/boolean.js";
import { LocalFilterControl, LocalFilterType } from "./types/define.js";

const { items, facets } = buildBookList();

const answers = { language: "uk", yes: "Yes", no: "No", empty: "Not specified" };

/** The fields with a filter, in the order they are declared. */
const FILTER_FIELDS = ["author", "publisher", "tags", "translated", "pages"];

describe("the order of the options", () => {
	it("numbers in labels go by their size, as in the sorting of the records: Group 2 before Group 10", () => {
		const field = referenceField({ key: "id", label: "label", filter: true });
		const found = [10, 2, 1].map((number) => ({
			key: `g-${number}`,
			value: { id: `g-${number}`, label: `Group ${number}` },
			count: 1,
		}));
		const members = { offsets: new Uint32Array(1), slots: new Uint32Array(), slotCount: 3 };
		const facets = { group: { kind: FacetKind.Options, options: found, members } };

		const options = localFilterOptionsOf({ group: field } as never, facets as never, answers);
		const labels = filterOptionsFor(options, "group").map((option) => option.label);
		expect(labels).toEqual(["Group 1", "Group 2", "Group 10"]);
	});
});

describe("localFilterItemsOf: the list of the filters", () => {
	const items = localFilterItemsOf(bookListFields, bookFilterLabels);
	const itemOf = (field: string) => {
		const item = items.find((candidate) => candidate.field === field);
		if (!item) throw new Error(`The list has no filter "${field}"`);
		return item;
	};

	it("takes the fields that declare a filter, in the order they are declared", () => {
		expect(items.map((item) => item.field)).toEqual(FILTER_FIELDS);
	});

	it("fields without a filter don't get into the list", () => {
		const fields = items.map((item) => item.field);

		expect(fields).not.toContain("title");
		expect(fields).not.toContain("isbn");
	});

	it("the label of a filter is a ready text from the component", () => {
		expect(itemOf("author").label).toBe("Author");
		expect(itemOf("translated").label).toBe("Translated");
	});

	it("the type of the filter comes from the declaration: a link and a list of links have the same", () => {
		expect(itemOf("author").type).toBe(LocalFilterType.AnyOf);
		expect(itemOf("tags").type).toBe(LocalFilterType.AnyOf);
		expect(itemOf("translated").type).toBe(LocalFilterType.Boolean);
	});

	it("with no control named, the default one of the type is taken", () => {
		// "Any of" is a group of checkboxes, and yes or no is segments.
		expect(itemOf("author").control).toBe(LocalFilterControl.CheckboxGroup);
		expect(itemOf("tags").control).toBe(LocalFilterControl.CheckboxGroup);
		expect(itemOf("translated").control).toBe(LocalFilterControl.SegmentedControl);
	});

	it("the control that the declaration names is stronger than the default", () => {
		const fields = {
			author: referenceField({
				key: "id",
				filter: anyOfFilter({ control: LocalFilterControl.Select }),
			}),
		};

		expect(localFilterItemsOf(fields, { author: "Author" })[0]!.control).toBe(
			LocalFilterControl.Select,
		);
	});

	it("a filter without a label is refused, and not called by the name of its field", () => {
		const { author: _author, ...rest } = bookFilterLabels;

		expect(() => localFilterItemsOf(bookListFields, rest)).toThrow(
			/filter by the field "author" has no label/,
		);
	});

	it("the list doesn't depend on the data: a description has only the field, the label, the type, the control and the order to start with", () => {
		// The function takes no data at all, so it has nothing to depend on. This holds that none got
		// into the description either: the options come apart.
		for (const { order, ...item } of items) {
			expect(Object.keys(item).sort()).toEqual(["control", "field", "label", "type"]);
			expect(order).toBe(item.type === LocalFilterType.AnyOf ? "label" : undefined);
		}
	});
});

describe("localFilterOptionsOf: the options", () => {
	const options = localFilterOptionsOf(bookListFields, facets, answers);

	it("the same fields have options as are in the list of the filters, and no others", () => {
		expect(Object.keys(options)).toEqual(FILTER_FIELDS);
	});

	it("the option of a link has the label of the field the description names, and the number of the projection", () => {
		const facet = facets.author;
		if (facet!.kind !== FacetKind.Options)
			throw new Error("a list of options was expected for the author");

		expect(options.author!.length).toBe(facet!.options.length);
		for (const option of options.author!) {
			const source = facet!.options.find((candidate) => candidate.key === option.key);
			if (!source) throw new Error(`The option "${option.key}" isn't among those gathered`);
			expect(option.label).toBe((source.value as { label: string }).label);
			expect(option.count).toBe(source.count);
		}
	});

	it("a link without a field for the label: an option is called by its key", () => {
		for (const option of options.publisher!.filter((option) => option.key !== ANY_OF_EMPTY_KEY)) {
			expect(option.label).toBe(option.key);
		}
	});

	it("the options stand by the alphabet of their labels, and Not specified is last", () => {
		const names = options.tags!.map((option) => option.label);
		const values = names.slice(0, -1);

		expect(values).toEqual([...values].sort((a, b) => a.localeCompare(b)));
		expect(values.length).toBeGreaterThan(1);
		expect(names.at(-1)).toBe("Not specified");
	});

	it("the fields with empty records have Not specified, with their number and the place after the last option", () => {
		// Three books have no publisher and one has no tags; every book has an author.
		for (const [name, count] of [
			["publisher", 3],
			["tags", 1],
		] as const) {
			const facet = facets[name]!;
			if (facet.kind !== FacetKind.Options)
				throw new Error(`A list of options was expected for "${name}"`);
			const empty = options[name]!.at(-1);

			expect(empty, name).toEqual({
				key: ANY_OF_EMPTY_KEY,
				label: "Not specified",
				count,
				slot: facet.members.slotCount,
			});
		}
		expect(options.author!.some((option) => option.key === ANY_OF_EMPTY_KEY)).toBe(false);
	});

	it("a field's own label for Not specified replaces the common one", () => {
		const own = localFilterOptionsOf(bookListFields, facets, answers, undefined, {
			publisher: "Without a publisher",
		});

		expect(own.publisher!.at(-1)?.label).toBe("Without a publisher");
		expect(own.tags!.at(-1)?.label).toBe("Not specified");
	});

	it("yes or no is two answers with the labels of the component and the numbers of the projection", () => {
		const facet = facets.translated;
		if (facet!.kind !== FacetKind.Boolean)
			throw new Error("the numbers of the answers were expected for translated");

		expect(options.translated).toEqual([
			{ key: BOOLEAN_YES, label: "Yes", count: facet!.trueCount, slot: BOOLEAN_TRUE_SLOT },
			{ key: BOOLEAN_NO, label: "No", count: facet!.falseCount, slot: BOOLEAN_FALSE_SLOT },
		]);
	});

	it("there is no data yet: no field has options, and the list of the filters is whole", () => {
		const empty = localFilterOptionsOf(bookListFields, {}, answers);

		expect(empty).toEqual({});
		expect(localFilterItemsOf(bookListFields, bookFilterLabels)).toHaveLength(FILTER_FIELDS.length);
	});
});

describe("withLocalCounts: the numbers of narrowed records", () => {
	const options = localFilterOptionsOf(bookListFields, facets, answers);
	const narrowed = (state: Partial<LocalFilterState>) =>
		withLocalCounts(
			options,
			narrowLocally(items, bookListFields, facets, { search: "", values: {}, ...state }).counts,
		);
	const lem = { author: { type: LocalFilterType.AnyOf, keys: ["a-2"] } } as const;

	it("with nothing narrowed the options are the same, by the same reference", () => {
		expect(narrowed({})).toBe(options);
	});

	it("only the numbers change: which options there are, their labels and their order stay", () => {
		const counted = narrowed({ values: lem });

		for (const name of FILTER_FIELDS) {
			expect(counted[name]!.map((option) => option.key)).toEqual(
				options[name]!.map((option) => option.key),
			);
			expect(counted[name]!.map((option) => option.label)).toEqual(
				options[name]!.map((option) => option.label),
			);
		}
	});

	it("a number gets to its own option by the number of the engine, and not by the place in the list", () => {
		// Both books of Lem are translations: "Yes 2", "No 0".
		const counted = narrowed({ values: lem });

		expect(counted.translated!.map((option) => [option.label, option.count])).toEqual([
			["Yes", 2],
			["No", 0],
		]);
	});

	it("an option with a zero stays in its place", () => {
		const counted = narrowed({ search: "lem" });

		expect(counted.author).toHaveLength(options.author!.length);
		expect(counted.author!.filter((option) => option.count === 0).length).toBeGreaterThan(0);
	});

	it("a list whose numbers didn't change is the same list: a filter isn't drawn anew by its own marks", () => {
		// A choice in the author doesn't change the numbers of the author.
		expect(narrowed({ values: lem }).author).toBe(options.author);
		expect(narrowed({ values: lem }).translated).not.toBe(options.translated);
	});
});

describe("filterOptionsFor", () => {
	const options = localFilterOptionsOf(bookListFields, facets, answers);

	it("gives the options of its field", () => {
		expect(filterOptionsFor(options, "author")).toBe(options.author);
	});

	it("with no options, an empty list by one reference: a component isn't drawn anew for nothing", () => {
		const first = filterOptionsFor({}, "author");

		expect(first).toEqual([]);
		expect(filterOptionsFor({}, "tags")).toBe(first);
	});
});

describe("initialLocalFilterValuesOf: the values to start with", () => {
	it("takes the start that yes or no declares, and only it", () => {
		const fields = {
			...bookListFields,
			translated: booleanField({ filter: booleanFilter({ initial: false }) }),
		};

		expect(initialLocalFilterValuesOf(fields)).toEqual({
			translated: { type: LocalFilterType.Boolean, answer: false },
		});
	});

	it("with no start declared, empty", () => {
		expect(initialLocalFilterValuesOf(bookListFields)).toEqual({});
	});
});
