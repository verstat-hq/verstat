import { describe, expect, it } from "vitest";
import { BOOLEAN_FALSE_SLOT, BOOLEAN_TRUE_SLOT, FacetKind } from "../projection/types.js";
import { bookListFields, buildBookList } from "./fixtures.js";
import { isActiveValue, type LocalFilterState, narrowLocally, searchWords } from "./rules.js";
import { ANY_OF_EMPTY_KEY } from "./types/any-of.js";
import { BOOLEAN_NO, BOOLEAN_YES } from "./types/boolean.js";
import { LocalFilterType } from "./types/define.js";
import { LOCAL_FILTER_TYPES, type LocalFilterValue } from "./types/registry.js";

const { items, facets } = buildBookList();

function anyOf(keys: string[]): LocalFilterValue {
	return { type: LocalFilterType.AnyOf, keys };
}

function answer(value: boolean): LocalFilterValue {
	return { type: LocalFilterType.Boolean, answer: value };
}

function range(from: number | null, to: number | null): LocalFilterValue {
	return { type: LocalFilterType.Range, from, to };
}

/**
 * A value that chooses exactly one option of a field: for "any of" its key, for a range its number
 * on both sides.
 */
function oneOption(name: string, key: string): LocalFilterValue {
	return bookListFields[name as keyof typeof bookListFields]?.filter?.type === LocalFilterType.Range
		? range(Number(key), Number(key))
		: anyOf([key]);
}

function narrow(state: Partial<LocalFilterState>) {
	return narrowLocally(items, bookListFields, facets, { search: "", values: {}, ...state });
}

/** What stayed visible, by identifiers in the order of the base. */
function visible(state: Partial<LocalFilterState>): string[] {
	return narrow(state).visible.map((item) => String(item.id));
}

function only(name: string, value: LocalFilterValue): string[] {
	return visible({ values: { [name]: value } });
}

/** The field is filtered by "any of", so it has the option "Not specified". */
function isAnyOf(name: string): boolean {
	return (
		bookListFields[name as keyof typeof bookListFields]?.filter?.type === LocalFilterType.AnyOf
	);
}

/** Every option of every filter: its number in the engine, and a value that chooses only it. */
function everyOption(): { name: string; slot: number; label: string; value: LocalFilterValue }[] {
	const all: { name: string; slot: number; label: string; value: LocalFilterValue }[] = [];

	for (const [name, facet] of Object.entries(facets)) {
		switch (facet.kind) {
			case FacetKind.Options:
				facet.options.forEach((option, slot) => {
					all.push({
						name,
						slot,
						label: `${name}=${option.key}`,
						value: oneOption(name, option.key),
					});
				});
				// "Not specified" is the number after the last option, for "any of".
				if (isAnyOf(name)) {
					all.push({
						name,
						slot: facet.members.slotCount,
						label: `${name}: not specified`,
						value: anyOf([ANY_OF_EMPTY_KEY]),
					});
				}
				break;
			case FacetKind.Boolean:
				all.push({ name, slot: BOOLEAN_TRUE_SLOT, label: `${name}: yes`, value: answer(true) });
				all.push({ name, slot: BOOLEAN_FALSE_SLOT, label: `${name}: no`, value: answer(false) });
				break;
		}
	}

	return all;
}

describe("the local filters", () => {
	describe("agreement with the options", () => {
		it("the example has every type of filter there is, so the check below misses none", () => {
			const declared = new Set(
				Object.values(bookListFields).flatMap((field) =>
					field?.filter ? [field.filter.type] : [],
				),
			);

			expect([...declared].sort()).toEqual(Object.keys(LOCAL_FILTER_TYPES).sort());
		});

		it("each option finds exactly as many records as its number says", () => {
			// "Paid (17)" has to show seventeen lines. The number of the building and the check of a
			// choice read one membership of the records; here it is checked by every option of the
			// example.
			for (const [name, facet] of Object.entries(facets)) {
				switch (facet.kind) {
					case FacetKind.Options:
						expect(facet.options.length, `${name}: there are options`).toBeGreaterThan(0);
						for (const option of facet.options) {
							expect(only(name, oneOption(name, option.key)), `${name}=${option.key}`).toHaveLength(
								option.count,
							);
						}
						// "Not specified" is the records without a single option in the membership.
						if (isAnyOf(name)) {
							const { offsets } = facet.members;
							let empty = 0;
							for (let index = 0; index < offsets.length - 1; index++) {
								if (offsets[index] === offsets[index + 1]) empty += 1;
							}
							expect(only(name, anyOf([ANY_OF_EMPTY_KEY])), `${name}: not specified`).toHaveLength(
								empty,
							);
						}
						break;
					case FacetKind.Boolean:
						expect(only(name, answer(true)), `${name}: yes`).toHaveLength(facet.trueCount);
						expect(only(name, answer(false)), `${name}: no`).toHaveLength(facet.falseCount);
						break;
				}
			}
		});
	});

	describe("the search", () => {
		it("searches by the fields of the description, and for a link by the named fields of its value", () => {
			// "Lem" is the label of an author, and "in translation" the label of a tag.
			expect(visible({ search: "lem" })).toEqual(["b-2", "b-3"]);
			expect(visible({ search: "in translation" })).toEqual(["b-2", "b-3", "b-4", "b-5"]);
		});

		it("a record passes when it has every word, in any order", () => {
			expect(visible({ search: "lem solaris" })).toEqual(["b-2"]);
			expect(visible({ search: "solaris lem" })).toEqual(["b-2"]);
			expect(visible({ search: "lem vilde" })).toEqual([]);
		});

		it("neither the case nor odd spaces matter", () => {
			expect(visible({ search: "  SOLARIS   " })).toEqual(["b-2"]);
		});

		it("the words are in lower case, without empty ones", () => {
			expect(searchWords("  Anna   067 ")).toEqual(["anna", "067"]);
			expect(searchWords("   ")).toEqual([]);
		});
	});

	describe("any of", () => {
		it("inside a field the choices are joined", () => {
			expect(only("author", anyOf(["a-2", "a-3"]))).toEqual(["b-2", "b-3", "b-4", "b-5"]);
		});

		it("between the fields they have to hold together, and with the search too", () => {
			expect(visible({ values: { author: anyOf(["a-3"]), publisher: anyOf(["pub-2"]) } })).toEqual([
				"b-4",
			]);
			expect(visible({ search: "lem", values: { tags: anyOf(["t-5"]) } })).toEqual(["b-2"]);
		});

		it("there is one filter for a link and a list of links: one element of a list is enough", () => {
			// An author is one object in a record, and the tags are a list; a person chooses them in the
			// same way.
			expect(only("author", anyOf(["a-1"]))).toEqual(["b-1", "b-6", "b-7"]);
			expect(only("tags", anyOf(["t-1", "t-3"]))).toEqual(["b-1", "b-4", "b-6"]);
		});

		it("a record with no value passes no choice", () => {
			// "Collected Works" has neither a publisher nor tags.
			expect(only("publisher", anyOf(["pub-1", "pub-2"]))).not.toContain("b-7");
			expect(only("tags", anyOf(["t-1", "t-2", "t-3", "t-4", "t-5"]))).not.toContain("b-7");
		});

		it("what is chosen and isn't in the data finds nothing", () => {
			expect(only("author", anyOf(["a-404"]))).toEqual([]);
			// Beside a real one it just doesn't get in the way.
			expect(only("author", anyOf(["a-404", "a-2"]))).toEqual(["b-2", "b-3"]);
		});

		it("Not specified chooses the records with no value, by a link and by a list of links", () => {
			// Three books have no publisher, and only "Collected Works" has no tags.
			expect(only("publisher", anyOf([ANY_OF_EMPTY_KEY]))).toEqual(["b-3", "b-5", "b-7"]);
			expect(only("tags", anyOf([ANY_OF_EMPTY_KEY]))).toEqual(["b-7"]);
		});

		it("Not specified beside a real option joins them, as any two do", () => {
			const withPublisher = only("publisher", anyOf(["pub-2"]));
			const withoutPublisher = only("publisher", anyOf([ANY_OF_EMPTY_KEY]));

			expect(only("publisher", anyOf(["pub-2", ANY_OF_EMPTY_KEY]))).toEqual(
				[...withPublisher, ...withoutPublisher].sort(),
			);
		});

		it("Not specified finds nothing by a field without empty records", () => {
			expect(only("author", anyOf([ANY_OF_EMPTY_KEY]))).toEqual([]);
		});
	});

	describe("yes or no", () => {
		it("leaves the records with the chosen answer", () => {
			expect(only("translated", answer(true))).toEqual(["b-2", "b-3", "b-4", "b-5"]);
			expect(only("translated", answer(false))).toEqual(["b-1", "b-6"]);
		});

		it("a record without an answer is neither yes nor no", () => {
			expect(only("translated", answer(true))).not.toContain("b-7");
			expect(only("translated", answer(false))).not.toContain("b-7");
		});

		it("has to hold together with the other filters", () => {
			expect(visible({ values: { translated: answer(true), author: anyOf(["a-3"]) } })).toEqual([
				"b-4",
				"b-5",
			]);
		});
	});

	describe("the numbers beside the options of narrowed records", () => {
		/**
		 * Narrowed in different ways: one filter, two, three, only the search, the search with a
		 * filter.
		 */
		const states: Partial<LocalFilterState>[] = [
			{ values: { author: anyOf(["a-2", "a-3"]) } },
			{ values: { author: anyOf(["a-3"]), publisher: anyOf(["pub-2"]) } },
			{ values: { translated: answer(true), tags: anyOf(["t-1", "t-5"]) } },
			{
				values: { author: anyOf(["a-1"]), publisher: anyOf(["pub-1"]), translated: answer(false) },
			},
			{ search: "lem" },
			{ search: "in translation", values: { author: anyOf(["a-3"]) } },
		];

		it("the number beside an option is how many records will be left when it is chosen", () => {
			// What the number promises a person: press "Paid 17", and there will be seventeen lines. It
			// is checked by every option of every filter for each way of narrowing: the other conditions
			// stay, and the field has only this option.
			for (const state of states) {
				const { counts } = narrow(state);
				if (!counts) throw new Error("the numbers were expected with the records narrowed");

				for (const option of everyOption()) {
					const chosen = narrow({
						...state,
						values: { ...state.values, [option.name]: option.value },
					});

					expect(
						counts[option.name]![option.slot],
						`${JSON.stringify(state)} · ${option.label}`,
					).toBe(chosen.visible.length);
				}
			}
		});

		it("a filter's own choice doesn't count in its numbers: they don't change by the marks in it", () => {
			const one = narrow({ values: { author: anyOf(["a-2"]) } }).counts;
			const two = narrow({ values: { author: anyOf(["a-2", "a-3"]) } }).counts;

			expect(one?.author).toEqual(two?.author);
			// There are no other conditions, so the numbers of the author are those of the building; the
			// last place is for the records without an author, and there are none.
			if (facets.author!.kind !== FacetKind.Options)
				throw new Error("the options of the author were expected");
			expect([...(one?.author ?? [])]).toEqual([
				...facets.author!.options.map((option) => option.count),
				0,
			]);
		});

		it("the numbers of the other filters change by a choice", () => {
			const { counts } = narrow({ values: { author: anyOf(["a-2"]) } });

			// Both books of Lem are translations.
			expect(counts?.translated?.[BOOLEAN_TRUE_SLOT]).toBe(2);
			expect(counts?.translated?.[BOOLEAN_FALSE_SLOT]).toBe(0);
		});

		it("an option that nothing is left with gets a zero, and doesn't vanish", () => {
			const { counts } = narrow({ values: { translated: answer(false) } });
			if (facets.author!.kind !== FacetKind.Options)
				throw new Error("the options of the author were expected");

			// Each option of the author has a number, those whose books are all translations too, and so
			// have the records without an author: their place is the last.
			expect(counts?.author).toHaveLength(facets.author!.options.length + 1);
			expect([...(counts?.author ?? [])]).toContain(0);
		});

		it("a record that failed two filters is counted nowhere", () => {
			// The author is Vilde, the publisher is Sunrise, translated is no. "Collected Works" of
			// Vilde, with neither a publisher nor an answer, fails two filters of three.
			const { counts } = narrow({
				values: { author: anyOf(["a-1"]), publisher: anyOf(["pub-1"]), translated: answer(false) },
			});
			if (facets.author!.kind !== FacetKind.Options)
				throw new Error("the options of the author were expected");

			const wilde = facets.author!.options.findIndex((option) => option.key === "a-1");
			const kept = visible({ values: { publisher: anyOf(["pub-1"]), translated: answer(false) } });

			expect(kept).not.toContain("b-7");
			expect(counts?.author?.[wilde]).toBe(
				kept.filter((id) => only("author", anyOf(["a-1"])).includes(id)).length,
			);
		});

		it("the search narrows the numbers of every filter", () => {
			const { counts } = narrow({ search: "lem" });
			if (facets.author!.kind !== FacetKind.Options)
				throw new Error("the options of the author were expected");

			expect([...(counts?.author ?? [])]).toEqual([
				...facets.author!.options.map((option) => (option.key === "a-2" ? 2 : 0)),
				0,
			]);
		});
	});

	describe("the flags of what passed", () => {
		it("a flag stands by the place in the base, for each visible record and only for it", () => {
			const narrowing = narrow({ search: "science fiction", values: { author: anyOf(["a-2"]) } });
			const shown = new Set(narrowing.visible);

			expect(shown.size).toBe(2);
			expect(narrowing.passed).toHaveLength(items.length);
			items.forEach((item, index) => {
				expect(narrowing.passed?.[index]).toBe(shown.has(item) ? 1 : 0);
			});
		});

		it("everything is filtered out: there are as many flags, all zeros", () => {
			const narrowing = narrow({ search: "no-such-book" });

			expect(narrowing.visible).toEqual([]);
			expect([...(narrowing.passed ?? [])]).toEqual(items.map(() => 0));
		});
	});

	describe("without conditions", () => {
		it("there is no walk: the base comes back by the same reference, with no flags, and the numbers are those of the building", () => {
			const narrowing = narrow({ search: " " });

			expect(narrowing.visible).toBe(items);
			expect(narrowing.passed).toBeNull();
			expect(narrowing.counts).toBeNull();
		});

		it("a value with nothing chosen is no condition", () => {
			const narrowing = narrow({ values: { author: anyOf([]), tags: anyOf([]) } });

			expect(narrowing.visible).toBe(items);
			expect(narrowing.counts).toBeNull();
		});

		it("whether anything is chosen is answered by the type of the filter", () => {
			expect(isActiveValue(anyOf([]))).toBe(false);
			expect(isActiveValue(anyOf(["a-1"]))).toBe(true);
			// Yes or no has no value without an answer: a value is a condition.
			expect(isActiveValue(answer(false))).toBe(true);
			expect(isActiveValue(answer(true))).toBe(true);
		});
	});

	describe("mistakes of the author", () => {
		it("a field that the description doesn't have", () => {
			expect(() => only("nope", anyOf(["x"]))).toThrow(
				/set by the field "nope", and the description of the fields has no such field/,
			);
		});

		it("a field without a filter: the description doesn't allow to filter by it", () => {
			expect(() => only("title", anyOf(["Solaris"]))).toThrow(/it declares none/);
		});

		it("a value of another type than the filter of the field", () => {
			expect(() => only("translated", anyOf([BOOLEAN_YES, BOOLEAN_NO]))).toThrow(
				/filter of the type "boolean", and was given a value of the type "anyOf"/,
			);
		});

		it("the options of another set of records: the membership is right only for its own", () => {
			const state = { search: "", values: { author: anyOf(["a-2"]) } };

			expect(() => narrowLocally(items.slice(0, 3), bookListFields, facets, state)).toThrow(
				/gathered for another set of records \(7 against 3\)/,
			);
		});

		it("a field without options at all: they were gathered by another description of the fields", () => {
			const { author: _author, ...withoutAuthor } = facets;
			const state = { search: "", values: { tags: anyOf(["t-1"]) } };

			expect(() => narrowLocally(items, bookListFields, withoutAuthor, state)).toThrow(
				/field "author" has a filter and no options/,
			);
		});
	});
});

describe("a range of numbers", () => {
	const pagesOf = (id: string): number =>
		items.find((item) => String(item.id) === id)?.pages as number;
	const idsWhere = (test: (pages: number) => boolean): string[] =>
		items.filter((item) => test(item.pages as number)).map((item) => String(item.id));

	it("from and to, the edges included; an empty edge is no bound", () => {
		expect(only("pages", range(300, null))).toEqual(idsWhere((p) => p >= 300));
		expect(only("pages", range(null, 280))).toEqual(idsWhere((p) => p <= 280));
		expect(only("pages", range(280, 350))).toEqual(idsWhere((p) => p >= 280 && p <= 350));
		const [first] = only("pages", range(320, 320));
		expect(pagesOf(first!)).toBe(320);
	});

	it("with no bound on either side there is no filter", () => {
		expect(isActiveValue(range(null, null))).toBe(false);
		expect(narrow({ values: { pages: range(null, null) } }).passed).toBeNull();
	});

	it("has to hold together with the other filters", () => {
		const both = visible({ values: { pages: range(300, null), translated: answer(true) } });
		const translated = only("translated", answer(true));
		expect(both).toEqual(idsWhere((p) => p >= 300).filter((id) => translated.includes(id)));
	});

	it("a bound doesn't touch its own numbers: the distribution of the histogram goes without its own choice", () => {
		const { counts } = narrow({ values: { pages: range(300, null) } });
		const total = (counts?.pages ?? new Uint32Array()).reduce((a, b) => a + b, 0);
		expect(total).toBe(items.length);
	});
});
