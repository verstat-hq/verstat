import { describe, expect, it } from "vitest";
import { chipValueOf, chosenLabelsOf } from "./chosen.js";
import { bookFilterLabels, bookListFields, buildBookList } from "./fixtures.js";
import { localFilterItemsOf, localFilterOptionsOf } from "./items.js";
import { LocalFilterType } from "./types/define.js";

const { facets } = buildBookList();
const items = localFilterItemsOf(bookListFields, bookFilterLabels);
const options = localFilterOptionsOf(bookListFields, facets, {
	language: "uk",
	yes: "Yes",
	no: "No",
	empty: "Not specified",
});

const itemOf = (field: string) => {
	const item = items.find((candidate) => candidate.field === field);
	if (!item) throw new Error(`The list has no filter "${field}"`);
	return item;
};

describe("chosenLabelsOf: what is chosen in a filter", () => {
	it("the filter is off: there are no labels", () => {
		expect(chosenLabelsOf(itemOf("author"), undefined, options.author!)).toEqual([]);
	});

	it("the type of the filter gives the labels: for a link, the names of the chosen options", () => {
		const value = { type: LocalFilterType.AnyOf, keys: ["a-2", "a-3"] } as const;

		expect(chosenLabelsOf(itemOf("author"), value, options.author!)).toEqual([
			"Stanislaw Lem",
			"Ursula Le Guin",
		]);
	});

	it("for yes or no, the chosen answer", () => {
		const value = { type: LocalFilterType.Boolean, answer: true } as const;

		expect(chosenLabelsOf(itemOf("translated"), value, options.translated!)).toEqual(["Yes"]);
	});
});

describe("chipValueOf: the text of the value in a chip", () => {
	it("one and two labels are shown as they are, with a comma", () => {
		expect(chipValueOf(["New"])).toBe("New");
		expect(chipValueOf(["New", "Paid"])).toBe("New, Paid");
	});

	it("with more than two, the first one and how many others: the chips stand in one line", () => {
		expect(chipValueOf(["New", "Paid", "Cancelled"])).toBe("New +2");
		expect(chipValueOf(["a", "b", "c", "d", "e"])).toBe("a +4");
	});
});
