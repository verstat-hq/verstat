import { buildEnumOptions } from "@verstat/ui";
import { describe, expect, it } from "vitest";
import { bookListProjection, buildBookList } from "../local-filters/fixtures.js";
import { localFilterOptionsOf } from "../local-filters/items.js";
import { variantNamesOf } from "../ordering/group.js";
import { enumOptionOf, enumTextOf } from "./enum-option.js";
import { defineFields, type EnumValueTexts, enumField } from "./fields.js";
import { Genre } from "./fixtures.js";

/** One dictionary of a product for its forms, badges and lists, and the plain labels as before. */

const kit = buildEnumOptions<Genre>([
	{ value: Genre.Fiction, title: "Prose", caption: "novels and stories", tone: "info" },
	{ value: Genre.Science, title: "Nonfiction" },
	{ value: Genre.Children, title: "For children" },
]);
const plain: EnumValueTexts = {
	[Genre.Fiction]: { label: "Prose", description: "novels and stories" },
	[Genre.Science]: { label: "Nonfiction" },
	[Genre.Children]: { label: "For children" },
};
const fields = defineFields(bookListProjection, {
	genre: enumField({ values: Object.values(Genre), filter: true, group: true }),
});
const words = { language: "en", yes: "Yes", no: "No", empty: "Not specified" };

describe("the labels of an enumeration", () => {
	it("give the same options of a filter in both forms", () => {
		const { facets } = buildBookList(fields);
		const optionsBy = (genre: EnumValueTexts) =>
			localFilterOptionsOf(fields, facets, words, { genre }).genre;

		expect(optionsBy(kit)).toEqual(optionsBy(plain));
		expect(optionsBy(kit)?.map((option) => option.label)).toEqual([
			"Prose",
			"Nonfiction",
			"For children",
		]);
	});

	it("give the same names of the groups in both forms", () => {
		const { facets } = buildBookList(fields);
		const facet = facets.genre;
		if (!facet) throw new Error("the options of the genre were expected");
		const collator = new Intl.Collator("en", { numeric: true });
		expect(variantNamesOf(fields.genre, facet, words, collator, kit)).toEqual(
			variantNamesOf(fields.genre, facet, words, collator, plain),
		);
	});

	it("have a tone only in the dictionary of the kit", () => {
		expect(enumOptionOf(kit, Genre.Fiction)?.tone).toBe("info");
		expect(enumOptionOf(plain, Genre.Fiction)).toBeUndefined();
		expect(enumOptionOf(undefined, Genre.Fiction)).toBeUndefined();
	});

	it("have nothing for a value that was left out: whoever shows it calls it by its key", () => {
		expect(enumTextOf(kit, Genre.Poetry)).toBeUndefined();
		expect(enumTextOf(plain, Genre.Poetry)).toBeUndefined();
	});

	it("aren't taken for a dictionary by a value that is called like a part of one", () => {
		const odd: EnumValueTexts = { optionsByValue: { label: "By value" } };
		expect(enumTextOf(odd, "optionsByValue")?.label).toBe("By value");
		expect(enumOptionOf(odd, "optionsByValue")).toBeUndefined();
	});
});
