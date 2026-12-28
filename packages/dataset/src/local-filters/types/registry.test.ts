import { describe, expect, it } from "vitest";
import {
	booleanField,
	numberField,
	referenceField,
	referenceListField,
	textField,
} from "../../projection/fields.js";
import {
	BOOLEAN_FALSE_SLOT,
	BOOLEAN_TRUE_SLOT,
	FacetKind,
	FieldType,
} from "../../projection/types.js";
import { bookListFields, buildBookList } from "../fixtures.js";
import { anyOfFilter } from "./any-of.js";
import { booleanFilter } from "./boolean.js";
import { LocalFilterControl, type LocalFilterDeclaration, LocalFilterType } from "./define.js";
import { rangeFilter } from "./range.js";
import {
	controlOf,
	defaultFilterTypeFor,
	filterTypeOf,
	LOCAL_FILTER_TYPES,
	resolveFilter,
} from "./registry.js";

describe("the registry of the types of local filters", () => {
	it("each type of the list is registered, and by its own name", () => {
		expect(Object.keys(LOCAL_FILTER_TYPES).sort()).toEqual(Object.values(LocalFilterType).sort());

		for (const type of Object.values(LocalFilterType)) {
			expect(filterTypeOf(type).type).toBe(type);
		}
	});

	it("the default control of each type is one of those that suit it", () => {
		for (const definition of Object.values(LOCAL_FILTER_TYPES)) {
			expect(definition.controls).toContain(definition.defaultControl);
		}
	});

	it("each type applies to at least one attribute", () => {
		for (const definition of Object.values(LOCAL_FILTER_TYPES)) {
			expect(definition.fieldTypes.length).toBeGreaterThan(0);
		}
	});

	it("the default type of an attribute applies to it", () => {
		for (const fieldType of Object.values(FieldType)) {
			const type = defaultFilterTypeFor(fieldType);
			if (type) expect(filterTypeOf(type).fieldTypes).toContain(fieldType);
		}
	});
});

describe("`filter` in the description of a field", () => {
	it("`filter: true` is the default type of the attribute, with no control named", () => {
		expect(referenceField({ key: "id", filter: true }).filter).toEqual({
			type: LocalFilterType.AnyOf,
			control: null,
		});
		expect(referenceListField({ key: "id", filter: true }).filter).toEqual({
			type: LocalFilterType.AnyOf,
			control: null,
		});
		expect(booleanField({ filter: true }).filter).toEqual({
			type: LocalFilterType.Boolean,
			control: null,
		});
	});

	it("a link and a list of links get the same type of filter", () => {
		expect(referenceField({ key: "id", filter: true }).filter?.type).toBe(
			referenceListField({ key: "id", filter: true }).filter?.type,
		);
	});

	it("without `filter`, and with `filter: false`, there is no filter", () => {
		expect(referenceField({ key: "id" }).filter).toBeNull();
		expect(booleanField({ filter: false }).filter).toBeNull();
		expect(booleanField().filter).toBeNull();
	});

	it("an explicit declaration is kept as it is, with its type and control", () => {
		const declared = anyOfFilter({ control: LocalFilterControl.Select });

		expect(referenceField({ key: "id", filter: declared }).filter).toEqual({
			type: LocalFilterType.AnyOf,
			control: LocalFilterControl.Select,
		});
		expect(booleanField({ filter: booleanFilter() }).filter).toEqual({
			type: LocalFilterType.Boolean,
			control: null,
		});
	});

	it("an attribute without a type of filter has no option `filter` at all", () => {
		const probe = (): void => {
			// @ts-expect-error — a text has no type of filter, so its factory has no option `filter`
			textField({ filter: true });
			// @ts-expect-error — a range doesn't apply to a link
			referenceField({ key: "id", filter: rangeFilter() });
			// @ts-expect-error — a select doesn't draw a range
			rangeFilter({ control: LocalFilterControl.Select });
			// @ts-expect-error — yes or no doesn't apply to a link
			referenceField({ key: "id", filter: booleanFilter() });
			// @ts-expect-error — any of doesn't apply to yes or no
			booleanField({ filter: anyOfFilter() });
			// @ts-expect-error — segments don't draw any of
			anyOfFilter({ control: LocalFilterControl.SegmentedControl });
			// @ts-expect-error — a group of checkboxes doesn't draw yes or no
			booleanFilter({ control: LocalFilterControl.CheckboxGroup });
		};

		expect(probe).toBeTypeOf("function");
		expect(numberField().filter).toBeNull();
	});
});

describe("resolveFilter: a description put together past the types", () => {
	it("`true` by an attribute without a type of filter is refused, and not a silent absence of a filter", () => {
		expect(() => resolveFilter(FieldType.Text, true)).toThrow(
			/attribute of the type "text" has no type of filter/,
		);
	});

	it("a type that doesn't apply to the attribute is refused", () => {
		expect(() => resolveFilter(FieldType.Boolean, anyOfFilter())).toThrow(
			/filter of the type "anyOf" doesn't apply to an attribute of the type "boolean"/,
		);
	});

	it("a control that doesn't suit the type is refused", () => {
		const declaration = {
			type: LocalFilterType.Boolean,
			control: "chips",
		} as unknown as LocalFilterDeclaration;

		expect(() => resolveFilter(FieldType.Boolean, declaration)).toThrow(
			/control "chips" doesn't draw a filter of the type "boolean"/,
		);
	});
});

describe("controlOf", () => {
	it("a control that is named is taken, and otherwise the default one of the type", () => {
		expect(controlOf(anyOfFilter())).toBe(LocalFilterControl.CheckboxGroup);
		expect(controlOf(booleanFilter())).toBe(LocalFilterControl.SegmentedControl);
		expect(controlOf(booleanFilter({ control: LocalFilterControl.Select }))).toBe(
			LocalFilterControl.Select,
		);
	});

	it("a select suits both types of choice; a range is drawn only by the slider", () => {
		expect(LOCAL_FILTER_TYPES.anyOf.controls).toContain(LocalFilterControl.Select);
		expect(LOCAL_FILTER_TYPES.boolean.controls).toContain(LocalFilterControl.Select);
		expect(LOCAL_FILTER_TYPES.range.controls).toEqual([LocalFilterControl.RangeSlider]);
	});

	it("a range: the numbers are chosen from one to another, and a chip has the bounds by signs", () => {
		const { facets: built } = buildBookList();
		const facet = built.pages;
		if (facet?.kind !== FacetKind.Options) throw new Error("options were expected for the pages");

		const slots = LOCAL_FILTER_TYPES.range.slotsOf(
			{ type: LocalFilterType.Range, from: 300, to: 400 },
			facet,
		);
		const picked = slots.map((slot) => Number(facet.options[slot]!.key)).sort((a, b) => a - b);
		expect(picked.every((pages) => pages >= 300 && pages <= 400)).toBe(true);
		expect(picked.length).toBeGreaterThan(0);

		const label = (from: number | null, to: number | null): string[] =>
			LOCAL_FILTER_TYPES.range.chosenLabels({ type: LocalFilterType.Range, from, to });
		expect(label(60, null)).toEqual(["≥ 60"]);
		expect(label(null, 30)).toEqual(["≤ 30"]);
		expect(label(60, 365)).toEqual(["60–365"]);
	});
});

describe("chosenLabels: what is chosen, by labels", () => {
	const options = [
		{ key: "a-1", label: "Vilde", count: 3, slot: 0 },
		{ key: "a-2", label: "Lem", count: 2, slot: 1 },
	];

	it("any of gives the labels of what is chosen, in the order of the options", () => {
		const value = { type: LocalFilterType.AnyOf, keys: ["a-2", "a-1"] } as const;

		expect(LOCAL_FILTER_TYPES.anyOf.chosenLabels(value, options)).toEqual(["Vilde", "Lem"]);
	});

	it("a chosen key that the data no longer has is called by the key itself", () => {
		const value = { type: LocalFilterType.AnyOf, keys: ["a-2", "a-9"] } as const;

		expect(LOCAL_FILTER_TYPES.anyOf.chosenLabels(value, options)).toEqual(["Lem", "a-9"]);
	});

	it("yes or no gives the label of the chosen answer", () => {
		const answers = [
			{ key: "yes", label: "Yes", count: 4, slot: BOOLEAN_TRUE_SLOT },
			{ key: "no", label: "No", count: 2, slot: BOOLEAN_FALSE_SLOT },
		];

		expect(
			LOCAL_FILTER_TYPES.boolean.chosenLabels(
				{ type: LocalFilterType.Boolean, answer: false },
				answers,
			),
		).toEqual(["No"]);
	});
});

describe("slotsOf: what is chosen, by the numbers of the options of the engine", () => {
	const { facets } = buildBookList();

	it("any of gives the places of the chosen keys in the list of the options of the engine", () => {
		if (facets.author!.kind !== FacetKind.Options)
			throw new Error("the options of the author were expected");
		const keys = facets.author!.options.map((option) => option.key);
		const value = { type: LocalFilterType.AnyOf, keys: ["a-3", "a-1"] } as const;

		expect(LOCAL_FILTER_TYPES.anyOf.slotsOf(value, facets.author!)).toEqual(
			[keys.indexOf("a-1"), keys.indexOf("a-3")].sort(),
		);
	});

	it("a key that isn't in the data has no number", () => {
		const value = { type: LocalFilterType.AnyOf, keys: ["a-404"] } as const;

		expect(LOCAL_FILTER_TYPES.anyOf.slotsOf(value, facets.author!)).toEqual([]);
	});

	it("yes or no has two numbers that never change", () => {
		const slotsOf = LOCAL_FILTER_TYPES.boolean.slotsOf;

		expect(slotsOf({ type: LocalFilterType.Boolean, answer: true }, facets.translated!)).toEqual([
			BOOLEAN_TRUE_SLOT,
		]);
		expect(slotsOf({ type: LocalFilterType.Boolean, answer: false }, facets.translated!)).toEqual([
			BOOLEAN_FALSE_SLOT,
		]);
	});

	it("the number of an option in the list for a component is the one of the engine", () => {
		// The counting anew finds the number of an option by it: if the two parted, the numbers would
		// stand by the wrong labels.
		const field = bookListFields.author;
		if (!field || facets.author!.kind !== FacetKind.Options) {
			throw new Error("the description and the options of the author were expected");
		}

		for (const option of LOCAL_FILTER_TYPES.anyOf.optionsOf(field, facets.author!, {
			language: "uk",
			yes: "Yes",
			no: "No",
			empty: "Not specified",
		})) {
			expect(facets.author!.options[option.slot]!.key).toBe(option.key);
		}
	});
});
