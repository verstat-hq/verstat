import { describe, expect, it } from "vitest";
import { bookListProjection, buildBookList } from "../local-filters/fixtures.js";
import { localFilterOptionsOf } from "../local-filters/items.js";
import { variantNamesOf } from "../ordering/group.js";
import { sortPositions } from "../ordering/sort.js";
import { defineFields, type EnumValueTexts, enumField } from "./fields.js";
import { Genre } from "./fixtures.js";
import { FacetKind } from "./types.js";

/**
 * An enumeration is a type of field like the others: the engine gathers the options, the component
 * gives the labels and the descriptions, and the order is a parameter of the declaration.
 */

const TEXTS: EnumValueTexts = {
	[Genre.Fiction]: { label: "Prose", description: "novels and stories" },
	[Genre.Science]: { label: "Nonfiction" },
	[Genre.Children]: { label: "For children" },
	[Genre.Poetry]: { label: "Poetry" },
};

/**
 * The order of the declaration isn't that of the alphabet: for children, nonfiction, prose, poetry.
 */
const DECLARED = [Genre.Children, Genre.Science, Genre.Fiction, Genre.Poetry] as const;

const declaredFields = defineFields(bookListProjection, {
	genre: enumField({ values: DECLARED, filter: true, sort: true, group: true }),
});
const byLabelFields = defineFields(bookListProjection, {
	genre: enumField({ values: DECLARED, order: "label", filter: true, sort: true, group: true }),
});

const yesNo = { language: "uk", yes: "Yes", no: "No", empty: "Not specified" };
const collator = new Intl.Collator("uk", { numeric: true });

describe("an enumeration", () => {
	it("the engine gathers the values that occur as options, and the key is the value itself", () => {
		const { facets } = buildBookList(declaredFields);
		const facet = facets.genre;
		if (facet?.kind !== FacetKind.Options)
			throw new Error("the options of the genre were expected");

		expect(new Set(facet.options.map((option) => option.key))).toEqual(
			new Set([Genre.Fiction, Genre.Science, Genre.Children]),
		);
	});

	it("the options of a filter stand in the order of the declaration, with labels and descriptions", () => {
		const { facets } = buildBookList(declaredFields);
		const options = localFilterOptionsOf(declaredFields, facets, yesNo, { genre: TEXTS }).genre;

		expect(options?.map((option) => option.label)).toEqual(["For children", "Nonfiction", "Prose"]);
		expect(options?.find((option) => option.key === Genre.Fiction)?.description).toBe(
			"novels and stories",
		);
		expect(options?.find((option) => option.key === Genre.Science)).not.toHaveProperty(
			"description",
		);
	});

	it("the order by the label is the alphabet of the labels", () => {
		const { facets } = buildBookList(byLabelFields);
		const options = localFilterOptionsOf(byLabelFields, facets, yesNo, { genre: TEXTS }).genre;

		expect(options?.map((option) => option.label)).toEqual(["For children", "Nonfiction", "Prose"]);
	});

	it("without labels an option is called by its value, and not by nothing", () => {
		const { facets } = buildBookList(declaredFields);
		const options = localFilterOptionsOf(declaredFields, facets, yesNo).genre;

		expect(options?.map((option) => option.label)).toEqual([
			Genre.Children,
			Genre.Science,
			Genre.Fiction,
		]);
	});

	it("the groups stand in the order of the declaration, and not of the alphabet", () => {
		const { groupIndex } = buildBookList(declaredFields);
		const facet = groupIndex.genre;
		if (!facet || !declaredFields.genre) throw new Error("the index of the genre was expected");

		const names = variantNamesOf(declaredFields.genre, facet, yesNo, collator, TEXTS);
		const ranked = names.keys
			.map((key, slot) => ({ key, rank: names.rank[slot] }))
			.sort((a, b) => a.rank! - b.rank!)
			.map((entry) => entry.key);
		expect(ranked).toEqual([Genre.Children, Genre.Science, Genre.Fiction]);
	});

	it("a column is sorted in the order of the declaration, and by the label in the alphabet of the labels", () => {
		const rows = [
			{ genre: Genre.Fiction },
			{ genre: Genre.Poetry },
			{ genre: Genre.Children },
			{ genre: null },
			{ genre: Genre.Science },
		];
		const asc = [{ field: "genre", direction: "asc" as const }];

		const declared = sortPositions(rows, declaredFields, asc, collator);
		expect([...(declared ?? [])].map((at) => rows[at]!.genre)).toEqual([
			Genre.Children,
			Genre.Science,
			Genre.Fiction,
			Genre.Poetry,
			null,
		]);

		const byLabel = sortPositions(rows, byLabelFields, asc, collator, { genre: TEXTS });
		// For children, Nonfiction, Poetry, Prose: the empty one last.
		expect([...(byLabel ?? [])].map((at) => rows[at]!.genre)).toEqual([
			Genre.Children,
			Genre.Science,
			Genre.Poetry,
			Genre.Fiction,
			null,
		]);
	});
});
