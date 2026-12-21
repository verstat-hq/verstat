import { describe, expect, it } from "vitest";
import { checkGroups } from "./check-groups.js";
import type { RowGroup } from "./types.js";

const group = (key: string, depth: number, start: number, count: number): RowGroup => ({
	key,
	depth,
	start,
	count,
	header: null,
});

/** The keys of the records, by row. */
const keys =
	(...values: string[]) =>
	(rowIndex: number): string =>
		values[rowIndex]!;

describe("checkGroups", () => {
	it("correct groups on two levels: no violations", () => {
		const groups = [
			group("a", 0, 0, 3),
			group("a/x", 1, 0, 2),
			group("a/y", 1, 2, 1),
			group("b", 0, 3, 1),
		];
		expect(checkGroups(4, groups, keys("1", "2", "3", "4")).total).toBe(0);
	});

	it("one record in different groups is not a repeat", () => {
		const groups = [group("a", 0, 0, 2), group("b", 0, 2, 2)];
		expect(checkGroups(4, groups, keys("1", "2", "1", "3")).total).toBe(0);
	});

	it("a record repeated within a group", () => {
		const report = checkGroups(3, [group("a", 0, 0, 3)], keys("1", "2", "1"));
		expect(report.messages).toEqual(['group "a": record "1" repeats (row 2)']);
	});

	it("a record repeated without grouping", () => {
		const report = checkGroups(3, undefined, keys("1", "2", "2"));
		expect(report.messages).toEqual(['rows: record "2" repeats (row 2)']);
	});

	it("a range outside rows", () => {
		const report = checkGroups(2, [group("a", 0, 0, 3)], keys("1", "2"));
		expect(report.messages).toEqual(['group "a": rows 0–2 are outside rows (2 of them)']);
	});

	it("a level without a parent", () => {
		const groups = [group("a", 0, 0, 2), group("a/x/1", 2, 0, 2)];
		const report = checkGroups(2, groups, keys("1", "2"));
		expect(report.messages).toContain(
			'group "a/x/1": level 2, but no group of the level above comes before it',
		);
	});

	it("a nested group goes beyond its parent", () => {
		const groups = [group("a", 0, 0, 2), group("a/x", 1, 0, 3), group("b", 0, 2, 1)];
		const report = checkGroups(3, groups, keys("1", "2", "3"));
		expect(report.messages).toContain('group "a/x": its rows go beyond the rows of its parent "a"');
	});

	it("rows outside groups, in the middle and at the end", () => {
		const groups = [group("a", 0, 0, 1), group("b", 0, 2, 1)];
		const report = checkGroups(5, groups, keys("1", "2", "3", "4", "5"));
		expect(report.messages).toEqual(["rows 1–1 are in no group", "rows 3–4 are in no group"]);
	});

	it("groups of the lowest level overlap", () => {
		const groups = [group("a", 0, 0, 2), group("b", 0, 1, 2)];
		const report = checkGroups(3, groups, keys("1", "2", "3"));
		expect(report.messages).toEqual([
			'group "b": starts at row 1, but the previous one ended at 1',
		]);
	});

	it("no more than ten messages, and all are counted", () => {
		const values = Array.from({ length: 30 }, () => "1");
		const report = checkGroups(30, undefined, keys(...values));
		expect(report.messages).toHaveLength(10);
		expect(report.total).toBe(29);
	});
});
