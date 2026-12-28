// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildProjection } from "../projection/build.js";
import { booleanField, referenceField } from "../projection/fields.js";
import { authors, books, lookupOf, publishers, tags } from "../projection/fixtures.js";
import { BOOLEAN_TRUE_SLOT } from "../projection/types.js";
import { bookListFields, bookListProjection, buildBookList } from "./fixtures.js";
import { booleanFilter } from "./types/boolean.js";
import { LocalFilterType } from "./types/define.js";
import type { LocalFilterValue } from "./types/registry.js";
import { useLocalFilters } from "./use-local-filters.js";

const loaded = buildBookList();
const { items, facets } = loaded;

/**
 * A base of a part of the books, as after a reading with another global filter: the records and the
 * options together.
 */
function baseOf(count: number) {
	return buildProjection(
		bookListProjection,
		{
			source: books.slice(0, count),
			lookups: {
				authors: lookupOf(authors),
				publishers: lookupOf(publishers),
				tags: lookupOf(tags),
			},
		},
		bookListFields,
	);
}

const anyOf = (keys: string[]): LocalFilterValue => ({ type: LocalFilterType.AnyOf, keys });
const answer = (value: boolean): LocalFilterValue => ({
	type: LocalFilterType.Boolean,
	answer: value,
});

const ids = (list: readonly Record<string, unknown>[]): string[] =>
	list.map((item) => String(item.id));

afterEach(cleanup);

function render(base: ReturnType<typeof buildBookList> = loaded) {
	return renderHook(({ base }) => useLocalFilters(base.items, bookListFields, base.facets), {
		initialProps: { base },
	});
}

describe("useLocalFilters", () => {
	it("without conditions the whole base is visible, by the same reference, and nothing is narrowed", () => {
		const { result } = render();

		expect(result.current.visible).toBe(items);
		expect(result.current.isFiltered).toBe(false);
		expect(result.current.activeCount).toBe(0);
		expect(result.current.canSearch).toBe(true);
	});

	it("the search narrows, and counts as narrowing but not as a filter", () => {
		const { result } = render();

		act(() => result.current.setSearch("lem"));

		expect(ids(result.current.visible)).toEqual(["b-2", "b-3"]);
		expect(result.current.isFiltered).toBe(true);
		expect(result.current.activeCount).toBe(0);
	});

	it("one more space in the search counts nothing anew: the words are the same", () => {
		const { result } = render();

		act(() => result.current.setSearch("lem"));
		const before = result.current.visible;
		act(() => result.current.setSearch("lem "));

		expect(result.current.search).toBe("lem ");
		expect(result.current.visible).toBe(before);
	});

	it("filters by fields hold together with the search, and are counted by the fields", () => {
		const { result } = render();

		act(() => {
			result.current.setValue("tags", anyOf(["t-5"]));
			result.current.setValue("translated", answer(true));
		});
		expect(ids(result.current.visible)).toEqual(["b-2", "b-5"]);
		expect(result.current.activeCount).toBe(2);

		act(() => result.current.setSearch("darkness"));
		expect(ids(result.current.visible)).toEqual(["b-5"]);
	});

	it("`null` and a value with nothing chosen take the filter of a field off, and don't keep an empty one", () => {
		const { result } = render();

		// The base has no author with such a key, so the choice finds nothing.
		act(() => result.current.setValue("author", anyOf(["a-9"])));
		expect(result.current.visible).toEqual([]);

		act(() => result.current.setValue("author", anyOf([])));
		expect(result.current.values).toEqual({});
		expect(result.current.visible).toBe(items);

		act(() => result.current.setValue("translated", answer(false)));
		act(() => result.current.setValue("translated", null));
		expect(result.current.values).toEqual({});
		expect(result.current.isFiltered).toBe(false);
	});

	it("a reset takes off the search and every filter", () => {
		const { result } = render();

		act(() => {
			result.current.setSearch("lem");
			result.current.setValue("tags", anyOf(["t-5"]));
		});
		act(() => result.current.reset());

		expect(result.current.search).toBe("");
		expect(result.current.values).toEqual({});
		expect(result.current.visible).toBe(items);
	});

	it("the value yes or no starts with is there from the first frame, and a reset takes it off too", () => {
		const fields = {
			...bookListFields,
			translated: booleanField({ filter: booleanFilter({ initial: true }) }),
		};
		const { result } = renderHook(() => useLocalFilters(items, fields, facets));

		expect(result.current.values).toEqual({ translated: answer(true) });
		expect(result.current.activeCount).toBe(1);
		expect(ids(result.current.visible)).toEqual(ids(items.filter((item) => item.translated)));

		act(() => result.current.reset());
		expect(result.current.values).toEqual({});
		expect(result.current.visible).toBe(items);
	});

	it("a new base: the choice stays, and applies to it", () => {
		// A global filter read the data again: the local choice of the person isn't lost.
		const { result, rerender } = render();

		act(() => result.current.setValue("author", anyOf(["a-1"])));
		expect(ids(result.current.visible)).toEqual(["b-1", "b-6", "b-7"]);

		rerender({ base: baseOf(3) });
		expect(ids(result.current.visible)).toEqual(["b-1"]);
		expect(result.current.activeCount).toBe(1);
	});

	it("with nothing narrowed there are no numbers: those the projection counted hold", () => {
		const { result } = render();

		expect(result.current.counts).toBeNull();
	});

	it("a choice in one filter counts the numbers of the others anew", () => {
		const { result } = render();

		// Both books of Lem are translations.
		act(() => result.current.setValue("author", anyOf(["a-2"])));
		expect(result.current.counts?.translated?.[BOOLEAN_TRUE_SLOT]).toBe(2);

		act(() => result.current.setValue("author", null));
		expect(result.current.counts).toBeNull();
	});

	it("the search counts the numbers anew, and one more space doesn't", () => {
		const { result } = render();

		act(() => result.current.setSearch("lem"));
		const before = result.current.counts;
		expect(before?.translated?.[BOOLEAN_TRUE_SLOT]).toBe(2);

		act(() => result.current.setSearch("lem "));
		expect(result.current.counts).toBe(before);
	});

	it("there is nothing to search when no field declares it", () => {
		const { result } = renderHook(() =>
			useLocalFilters(items, { publisher: referenceField({ key: "id", filter: true }) }, facets),
		);

		expect(result.current.canSearch).toBe(false);
	});
});
