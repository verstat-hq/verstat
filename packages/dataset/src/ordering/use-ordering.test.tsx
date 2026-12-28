// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bookOrderBuild, bookOrderFields, groupTexts } from "./fixtures.js";
import { GroupMode, type GroupRange, type SortKey } from "./types.js";
import { useOrdering } from "./use-ordering.js";

afterEach(() => {
	vi.restoreAllMocks();
});

const { items: rows, groupIndex } = bookOrderBuild();

/** Without filters: everything passed. */
function setup() {
	return renderHook(() =>
		useOrdering({ items: rows, passed: null, groupIndex }, bookOrderFields, "uk", groupTexts),
	);
}

const ids = (list: readonly { id: string }[]): string[] => list.map((row) => row.id);

/** The flags "passed the filters", as a filter gives them: by the places of the base. */
const only = (...wanted: string[]): Uint8Array =>
	Uint8Array.from(rows, (row) => (wanted.includes(row.id) ? 1 : 0));

describe("useOrdering", () => {
	it("what is narrowed is in the order of the sorted base, after a change of the filter too", () => {
		const { result, rerender } = renderHook(
			({ passed }: { passed: Uint8Array | null }) =>
				useOrdering({ items: rows, passed, groupIndex }, bookOrderFields, "uk", groupTexts),
			{ initialProps: { passed: only("b-2", "b-3", "b-4", "b-5") as Uint8Array | null } },
		);

		act(() => result.current.setSorts([{ field: "pages", direction: "desc" }]));
		// The pages: Cyberiad 400, Left Hand of Darkness 350, Solaris 320, Wizard of Earthsea 280.
		expect(ids(result.current.rows)).toEqual(["b-3", "b-5", "b-2", "b-4"]);

		rerender({ passed: only("b-1", "b-4", "b-6") });
		expect(ids(result.current.rows)).toEqual(["b-1", "b-4", "b-6"]);

		rerender({ passed: null });
		expect(ids(result.current.rows)).toEqual(["b-1", "b-3", "b-5", "b-2", "b-4", "b-7", "b-6"]);
	});

	it("the groups are made of what passed the filters", () => {
		const { result } = renderHook(() =>
			useOrdering(
				{ items: rows, passed: only("b-2", "b-4", "b-6"), groupIndex },
				bookOrderFields,
				"uk",
				groupTexts,
			),
		);

		act(() => result.current.setLevels([{ field: "author", mode: GroupMode.Each }]));

		expect(result.current.groups.map((group) => group.header.label)).toEqual([
			"Iryna Vilde",
			"Stanislaw Lem",
			"Ursula Le Guin",
		]);
		expect(ids(result.current.rows)).toEqual(["b-6", "b-2", "b-4"]);
	});

	it("at the start there is neither a sorting nor groups: the lines are those that came", () => {
		const { result } = setup();

		expect(result.current.rows).toBe(rows);
		expect(result.current.groups).toEqual([]);
	});

	it("presses on a header go the round: the direction the field starts with, the opposite one, none", () => {
		const { result } = setup();

		act(() => result.current.requestSort("pages", false));
		expect(result.current.sorts).toEqual([{ field: "pages", direction: "desc" }]);
		expect(ids(result.current.rows)[0]).toBe("b-1");

		act(() => result.current.requestSort("pages", false));
		expect(result.current.sorts).toEqual([{ field: "pages", direction: "asc" }]);

		act(() => result.current.requestSort("pages", false));
		expect(result.current.sorts).toEqual([]);
		expect(result.current.rows).toBe(rows);
	});

	it("the sorting to start with is there from the first render, and once: then the person changes the keys", () => {
		const { result, rerender } = renderHook(
			({ initial }: { initial: readonly SortKey[] }) =>
				useOrdering(
					{ items: rows, passed: null, groupIndex },
					bookOrderFields,
					"uk",
					groupTexts,
					initial,
				),
			{ initialProps: { initial: [{ field: "publishedAt", direction: "desc" }] as SortKey[] } },
		);

		expect(result.current.sorts).toEqual([{ field: "publishedAt", direction: "desc" }]);
		// Published: Collected Works 1971, Left Hand of Darkness 1969 … Moths on Pins 1936.
		expect(ids(result.current.rows)).toEqual(["b-7", "b-5", "b-4", "b-3", "b-2", "b-1", "b-6"]);

		act(() => result.current.requestSort("publishedAt", false));
		expect(result.current.sorts).toEqual([{ field: "publishedAt", direction: "asc" }]);

		// A new start doesn't replace the choice of the person: it is only for the beginning.
		rerender({ initial: [{ field: "pages", direction: "desc" }] });
		expect(result.current.sorts).toEqual([{ field: "publishedAt", direction: "asc" }]);
	});

	it("a key to start with of a field without sorting is refused, as at a press on a header", () => {
		// React writes a caught failure into the console, a noise that the test doesn't need.
		vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() =>
			renderHook(() =>
				useOrdering({ items: rows, passed: null, groupIndex }, bookOrderFields, "uk", groupTexts, [
					{ field: "tags", direction: "asc" },
				]),
			),
		).toThrow(/field "tags" isn't declared to be sorted by/);
	});

	const author = { field: "author", mode: GroupMode.Each };
	const tags = { field: "tags", mode: GroupMode.Each };
	const keysAt = (groups: readonly GroupRange[], depth: number): string[] =>
		groups.filter((group) => group.depth === depth).map((group) => group.key);

	it("a level that was turned on is collapsed; expanding a group doesn't count the lines anew", () => {
		const { result } = setup();

		act(() => result.current.setLevels([author]));
		const before = result.current.rows;
		const [first] = keysAt(result.current.groups, 0);

		expect(result.current.collapsed).toEqual(new Set(keysAt(result.current.groups, 0)));
		expect(result.current.isAnyExpanded).toBe(false);

		act(() => result.current.toggleGroup(first!));
		expect(result.current.collapsed.has(first!)).toBe(false);
		expect(result.current.isAnyExpanded).toBe(true);
		expect(result.current.rows).toBe(before);

		act(() => result.current.toggleGroup(first!));
		expect(result.current.collapsed.has(first!)).toBe(true);
	});

	it("a new level is collapsed, and the others are as they were; one turned on again is collapsed again", () => {
		const { result } = setup();

		act(() => result.current.setLevels([author]));
		const [first] = keysAt(result.current.groups, 0);
		act(() => result.current.toggleGroup(first!));

		// An expanded author stays expanded, and its tags are collapsed.
		act(() => result.current.setLevels([author, tags]));
		expect(result.current.collapsed.has(first!)).toBe(false);
		for (const key of keysAt(result.current.groups, 1)) {
			expect(result.current.collapsed.has(key)).toBe(true);
		}

		act(() => result.current.setLevels([]));
		act(() => result.current.setLevels([author]));
		expect(result.current.collapsed.has(first!)).toBe(true);
	});

	it("expands the named groups by any default of the level, and once more changes nothing", () => {
		const { result } = setup();
		act(() => result.current.setLevels([author]));
		const [first, second] = keysAt(result.current.groups, 0) as [string, string];

		act(() => result.current.expandGroups([first]));
		act(() => result.current.expandGroups([first]));
		expect(result.current.collapsed.has(first)).toBe(false);
		expect(result.current.collapsed.has(second)).toBe(true);

		// The level is expanded by default, and the group was collapsed: it expands again.
		act(() => result.current.expandAll());
		act(() => result.current.toggleGroup(second));
		act(() => result.current.expandGroups([second]));
		expect(result.current.collapsed.has(second)).toBe(false);
	});

	it("Expand all and Collapse all: the groups of every level", () => {
		const { result } = setup();
		act(() => result.current.setLevels([author, tags]));

		act(() => result.current.expandAll());
		expect(result.current.collapsed.size).toBe(0);
		expect(result.current.isAnyExpanded).toBe(true);

		act(() => result.current.collapseAll());
		expect(result.current.collapsed.size).toBe(result.current.groups.length);
		expect(result.current.isAnyExpanded).toBe(false);
	});

	it("those expanded under a collapsed parent don't count: the button offers to expand, and not to collapse", () => {
		const { result } = setup();
		act(() => result.current.setLevels([author, tags]));
		act(() => result.current.expandAll());

		for (const key of keysAt(result.current.groups, 0)) {
			act(() => result.current.toggleGroup(key));
		}

		expect(keysAt(result.current.groups, 1).some((key) => !result.current.collapsed.has(key))).toBe(
			true,
		);
		expect(result.current.isAnyExpanded).toBe(false);
	});

	it("a new reading resets nothing: an expanded group stays expanded", () => {
		const { result, rerender } = renderHook(
			({ items }: { items: typeof rows }) =>
				useOrdering({ items, passed: null, groupIndex }, bookOrderFields, "uk", groupTexts),
			{ initialProps: { items: rows } },
		);
		act(() => result.current.setLevels([author]));
		const [first, ...others] = keysAt(result.current.groups, 0);
		act(() => result.current.toggleGroup(first!));

		rerender({ items: [...rows] });

		expect(result.current.collapsed.has(first!)).toBe(false);
		for (const key of others) expect(result.current.collapsed.has(key)).toBe(true);
	});
});
