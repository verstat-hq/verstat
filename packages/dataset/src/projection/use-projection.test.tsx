// @vitest-environment happy-dom
import { cleanup, renderHook } from "@testing-library/react";
import { ApiError } from "@verstat/api-client";
import { ErrorCode } from "@verstat/contract";
import { afterEach, describe, expect, it, vi } from "vitest";
import { byId, defineProjection, SEARCH_FIELD } from "./define.js";
import { defineFields, numberField, referenceField, textField } from "./fields.js";
import {
	type Author,
	authorModel,
	authors,
	bookModel,
	books,
	lookupOf,
	sourceOf,
} from "./fixtures.js";
import type { OptionsFacet } from "./types.js";

/** The form of a link in the projection of the tests: the engine doesn't know it. */
interface ReferenceValue {
	id: string;
	label: string;
}

import { useProjection } from "./use-projection.js";

afterEach(cleanup);

const projection = defineProjection(bookModel, { authors: byId(authorModel) })({
	from: ["title", "pages"],
	derived: {
		author: {
			compute: (book, { authors }): ReferenceValue | null => {
				const author = authors.get(book.authorId as string) as Author | undefined;
				return author ? { id: author.id, label: author.name } : null;
			},
		},
	},
});

const fields = defineFields(projection, {
	title: textField({ search: true }),
	author: referenceField({ key: "id", filter: true, search: ["label"] }),
	pages: numberField(),
});

/** A lookup that hasn't come yet: there is no data, and no flag that it is ready. */
function pending() {
	return {
		items: [],
		itemsById: new Map(),
		itemsByNaturalKey: new Map(),
		isLoadedList: false,
		error: null,
	};
}

describe("useProjection", () => {
	describe("readiness", () => {
		it("until the source has come there are no records, which isn't the same as no data", () => {
			const { result } = renderHook(() =>
				useProjection(projection, {
					source: { items: [], isLoadedList: false, error: null },
					lookups: { authors: lookupOf(authors) },
				}),
			);

			expect(result.current.isReady).toBe(false);
			expect(result.current.items).toEqual([]);
		});

		it("until a lookup has come nothing is built", () => {
			const { result } = renderHook(() =>
				useProjection(projection, {
					source: sourceOf(books),
					lookups: { authors: pending() },
				}),
			);

			expect(result.current.isReady).toBe(false);
			expect(result.current.items).toEqual([]);
		});

		it("the filters are in their places before it is ready: a screen isn't rebuilt when the data comes", () => {
			const { result } = renderHook(() =>
				useProjection(
					projection,
					{ source: sourceOf(books), lookups: { authors: pending() } },
					fields,
				),
			);

			expect(Object.keys(result.current.facets)).toEqual(["author"]);
			expect((result.current.facets.author as OptionsFacet).options).toEqual([]);
		});

		it("when everything has come it builds, with the options and the search by the description", () => {
			const { result } = renderHook(() =>
				useProjection(
					projection,
					{ source: sourceOf(books), lookups: { authors: lookupOf(authors) } },
					fields,
				),
			);

			expect(result.current.isReady).toBe(true);
			expect(result.current.items).toHaveLength(books.length);
			expect(result.current.items[0]!.author).toEqual({ id: "a-1", label: "Iryna Vilde" });
			expect(result.current.items[0]![SEARCH_FIELD]).toBe("sisters richynsky iryna vilde");
			expect((result.current.facets.author as OptionsFacet).options).toHaveLength(authors.length);
		});
	});

	describe("failures", () => {
		it("the source was never read: there are no records, and there is a failure", () => {
			const failure = new Error("the network");
			const { result } = renderHook(() =>
				useProjection(projection, {
					source: { items: [], isLoadedList: false, error: failure },
					lookups: { authors: lookupOf(authors) },
				}),
			);

			expect(result.current).toMatchObject({ error: failure, items: [], isReady: false });
		});

		it("a lookup was never read: the same, and a column doesn't vanish with no word about it", () => {
			const failure = new Error("the lookup");
			const { result } = renderHook(() =>
				useProjection(projection, {
					source: sourceOf(books),
					lookups: { authors: { ...pending(), error: failure } },
				}),
			);

			expect(result.current).toMatchObject({ error: failure, items: [], isReady: false });
		});

		it("couldn't read again: the records before stay, the same objects, with the failure beside them", () => {
			const failure = new Error("the network blinked");
			const lookups = { authors: lookupOf(authors) };
			let source: ReturnType<typeof sourceOf> = sourceOf(books);
			const { result, rerender } = renderHook(() => useProjection(projection, { source, lookups }));
			const before = result.current.items;

			source = { ...source, error: failure };
			rerender();

			expect(result.current.isReady).toBe(true);
			expect(result.current.items).toBe(before);
			expect(result.current.error).toBe(failure);
		});

		it("couldn't read a lookup again: the records stay with their labels", () => {
			const failure = new Error("the lookup");
			const { result } = renderHook(() =>
				useProjection(projection, {
					source: sourceOf(books),
					lookups: { authors: { ...lookupOf(authors), error: failure } },
				}),
			);

			expect(result.current).toMatchObject({ error: failure, isReady: true });
			expect(result.current.items[0]!.author).toEqual({ id: "a-1", label: "Iryna Vilde" });
		});

		it("the permission was taken away: the records before don't stay", () => {
			const refusal = new ApiError(ErrorCode.Forbidden, "FORBIDDEN", 403);
			const { result } = renderHook(() =>
				useProjection(projection, {
					source: { ...sourceOf(books), error: refusal },
					lookups: { authors: lookupOf(authors) },
				}),
			);

			expect(result.current).toMatchObject({ error: refusal, items: [], isReady: false });
		});

		it("another owner of the data: the records of the one before aren't shown, even when the reading failed", () => {
			const lookups = { authors: lookupOf(authors) };
			let source: ReturnType<typeof sourceOf> = sourceOf(books);
			const { result, rerender } = renderHook(() => useProjection(projection, { source, lookups }));
			expect(result.current.items).toHaveLength(books.length);

			// That is how the hook of an entity answers: the owner changed, so the records and the
			// readiness are reset.
			source = { ...sourceOf([]), isLoadedList: false, error: new Error("the network") };
			rerender();

			expect(result.current).toMatchObject({ items: [], isReady: false });
		});

		it("a derived field that fails goes out by the same channel, and doesn't bring the screen down", () => {
			const broken = defineProjection(bookModel)({
				from: ["title"],
				derived: {
					boom: {
						compute: (): string => {
							throw new Error("broken");
						},
					},
				},
			});

			const log = vi.spyOn(console, "error").mockImplementation(() => {});
			const source = sourceOf(books);

			const { result, rerender } = renderHook(() => useProjection(broken, { source, lookups: {} }));
			rerender();

			expect(result.current.error).toBeInstanceOf(Error);
			expect(result.current.isReady).toBe(false);
			// The person sees a common failure, and the developer the error itself, once.
			expect(log).toHaveBeenCalledTimes(1);
			log.mockRestore();
		});
	});

	describe("building anew", () => {
		it("the same reference to the data: nothing was built, and the result is the same object", () => {
			const source = sourceOf(books);
			const lookups = { authors: lookupOf(authors) };

			const { result, rerender } = renderHook(() =>
				useProjection(projection, { source, lookups }, fields),
			);
			const first = result.current.items;

			rerender();

			expect(result.current.items).toBe(first);
		});

		it("another description of the fields builds anew: the options and the search depend on it", () => {
			const source = sourceOf(books);
			const lookups = { authors: lookupOf(authors) };
			// A description keeps its exact type, and another one has another.
			const titleOnly = defineFields(projection, { title: textField({ search: true }) });
			let described: typeof fields | typeof titleOnly = fields;

			const { result, rerender } = renderHook(() =>
				useProjection(projection, { source, lookups }, described),
			);
			const first = result.current.items;

			described = titleOnly;
			rerender();

			expect(result.current.items).not.toBe(first);
			expect(result.current.facets).toEqual({});
		});

		it("a new reference to the main list builds anew", () => {
			const lookups = { authors: lookupOf(authors) };
			let source = sourceOf(books);

			const { result, rerender } = renderHook(() => useProjection(projection, { source, lookups }));
			const first = result.current.items;

			// The same records in another list: a new reading gave the same.
			source = sourceOf([...books]);
			rerender();

			expect(result.current.items).not.toBe(first);
			expect(result.current.items).toHaveLength(first.length);
		});

		it("a new reference to a lookup builds anew too", () => {
			const source = sourceOf(books);
			let lookups = { authors: lookupOf(authors) };

			const { result, rerender } = renderHook(() => useProjection(projection, { source, lookups }));
			const first = result.current.items;

			lookups = { authors: lookupOf(authors) };
			rerender();

			expect(result.current.items).not.toBe(first);
		});

		it("it builds exactly once for a change of the data, and not for each render", () => {
			const compute = vi.fn((): number => 1);
			const counted = defineProjection(bookModel)({
				from: ["title"],
				derived: { one: { compute } },
			});
			const source = sourceOf(books);

			const { rerender } = renderHook(() => useProjection(counted, { source, lookups: {} }));
			rerender();
			rerender();

			expect(compute).toHaveBeenCalledTimes(books.length);
		});
	});
});
