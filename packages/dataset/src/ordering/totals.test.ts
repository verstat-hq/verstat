import { describe, expect, it } from "vitest";
import { type AnyProjectionFields, numberField } from "../projection/fields.js";
import { buildOrders, orderFields } from "../test/totals-fixtures.js";
import { elementIndexOf, recordTotalsOf } from "./elements.js";
import { groupTexts, ukCollator } from "./fixtures.js";
import { groupRows, variantNamesBy } from "./group.js";
import { type GroupLevel, GroupMode, type GroupRange } from "./types.js";

/** The totals of groups and of the line "Total", on six orders. */

const each = (field: string): GroupLevel => ({ field, mode: GroupMode.Each });
const combined = (field: string): GroupLevel => ({ field, mode: GroupMode.Combined });

function layout(levels: GroupLevel[], fields: AnyProjectionFields = orderFields) {
	const { items, groupIndex } = buildOrders(fields);
	const elements = elementIndexOf(items, fields, groupIndex);
	const names = variantNamesBy(fields, groupIndex, groupTexts, ukCollator);
	const grouped = groupRows(items, null, {
		fields,
		groupIndex,
		levels,
		sorts: [],
		names,
		collator: ukCollator,
		elements,
	});
	return { ...grouped, items, elements };
}

/** A group by its labels from the top level; `null` is "Not specified". */
function groupAt(groups: readonly GroupRange[], ...labels: (string | null)[]): GroupRange {
	const path: (string | null)[] = [];
	for (const group of groups) {
		path.length = group.depth;
		path.push(group.header.label);
		if (path.length === labels.length && path.every((label, at) => label === labels[at])) {
			return group;
		}
	}
	throw new Error(`There is no group ${labels.join(" → ")}`);
}

/** The orders of the lines of a group. */
function idsIn(rows: readonly object[], group: GroupRange): string[] {
	return rows
		.slice(group.start, group.start + group.count)
		.map((row) => (row as { id: string }).id);
}

describe("the totals of groups and of the line Total", () => {
	it("Total goes by the values of the records, each once: the sums of the orders, and not of the jobs", () => {
		const { items, elements } = layout([]);
		const all = Uint32Array.from(items.keys());
		expect(recordTotalsOf(elements, all)).toEqual({ total: 4150, minutes: 440, points: 9 });
	});

	it("a group by a field of an order counts the sums of the orders: the groups by the customer give exactly Total", () => {
		const { groups } = layout([each("customer")]);
		expect(groupAt(groups, "Martha").header.totals).toEqual({
			total: 1550,
			minutes: 160,
			points: 3,
		});
		expect(groupAt(groups, "Ben").header.totals.total).toBe(2100);
		expect(groupAt(groups, "Clara").header.totals.total).toBe(500);
	});

	it("a group by the worker is what the worker brought: their jobs; a job without a worker is in Not specified", () => {
		const { groups } = layout([each("workers")]);
		expect(groupAt(groups, "Anna").header.totals.total).toBe(1500);
		expect(groupAt(groups, "Iryna").header.totals.total).toBe(1200);
		expect(groupAt(groups, "Oleh").header.totals.total).toBe(1100);
		const none = groupAt(groups, null);
		expect(none.header.count).toBe(2);
		expect(none.header.totals.total).toBe(200);
	});

	it("a value that only the order has is whole in each of its groups", () => {
		const { groups } = layout([each("services")]);
		expect(groupAt(groups, "Painting").header.totals.points).toBe(8);
		expect(groupAt(groups, "Assembly").header.totals.points).toBe(5);
	});

	it("a subgroup by the same list takes an order by a job: Anna → Painting has only 1042", () => {
		const { rows, groups } = layout([each("workers"), each("services")]);
		const haircut = groupAt(groups, "Anna", "Painting");
		expect(idsIn(rows, haircut)).toEqual(["1042"]);
		expect(haircut.header.totals.total).toBe(650);
		expect(idsIn(rows, groupAt(groups, "Anna", "Cleaning"))).toEqual(["1041", "1044"]);
	});

	it("a combination is made of the jobs that passed the levels above", () => {
		const below = layout([each("services"), combined("workers")]);
		expect(idsIn(below.rows, groupAt(below.groups, "Painting", "Iryna"))).toEqual(["1041", "1045"]);
		expect(groupAt(below.groups, "Painting", "Iryna").header.totals.total).toBe(1200);

		const above = layout([combined("workers"), each("services")]);
		const pair = groupAt(above.groups, "Anna, Iryna", "Painting");
		expect(idsIn(above.rows, pair)).toEqual(["1041", "1045"]);
		expect(pair.header.totals.total).toBe(1200);
	});

	it("a field of the order under a list counts the jobs that passed, and over it the sums of the orders", () => {
		const under = layout([each("services"), each("customer")]);
		expect(groupAt(under.groups, "Painting", "Martha").header.totals.total).toBe(1250);

		const over = layout([each("customer"), each("services")]);
		expect(groupAt(over.groups, "Martha").header.totals.total).toBe(1550);
		expect(groupAt(over.groups, "Martha", "Painting").header.totals.total).toBe(1250);
	});

	it("under a list an average is divided by the number of the jobs, and the number in the header is the orders", () => {
		const fields = {
			...orderFields,
			total: numberField({ total: "avg", from: { list: "items", path: "sum" } }),
		};
		const { groups } = layout([each("services")], fields);
		const bathing = groupAt(groups, "Assembly");
		expect(bathing.header.count).toBe(3);
		expect(bathing.header.totals.total).toBe(237.5);
	});

	it("an order without jobs under a list has no data: there is no sum, and there are points", () => {
		const { groups } = layout([each("services")]);
		const none = groupAt(groups, null);
		expect(none.header.count).toBe(1);
		expect(none.header.totals).toEqual({ total: null, minutes: null, points: 1 });
	});

	it("a value of a job that isn't a number is refused, and not an empty total: money is a string", () => {
		const fields: AnyProjectionFields = {
			...orderFields,
			total: numberField({ total: "sum", from: { list: "items", path: "service" } }),
		};
		expect(() => layout([each("workers")], fields)).toThrow(
			/total of the field "total" is counted by "service" in the elements of "items".*"Painting"/,
		);
	});
});
