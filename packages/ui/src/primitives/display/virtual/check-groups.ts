import { groupParents } from "./sticky-groups.js";
import type { RowGroup } from "./types.js";

/** What the check found: the first messages, and how many violations in all. */
export interface GroupsReport {
	messages: string[];
	total: number;
}

/** No more messages are kept: with a broken grouping there would be thousands. */
const LIMIT = 10;

/**
 * Check that the rows and the groups came by the contract.
 *
 * The component draws what came, and a broken input would look like its own
 * error. Four rules of the contract are checked:
 *
 * - the range of a group is within `rows`;
 * - nesting: a group of level N has a parent of level N − 1, and its rows are
 *   within the parent's rows;
 * - the groups of the lowest level cover `rows` entirely, without gaps or
 *   overlaps: there are no rows outside groups;
 * - the key of a record doesn't repeat within a group of the lowest level, and
 *   without grouping, within `rows`. One record in different groups is not a
 *   repeat.
 */
export function checkGroups(
	rowCount: number,
	groups: readonly RowGroup[] | undefined,
	rowKeyOf: (rowIndex: number) => string,
): GroupsReport {
	const report: GroupsReport = { messages: [], total: 0 };
	const add = (message: string): void => {
		report.total++;
		if (report.messages.length < LIMIT) report.messages.push(message);
	};

	if (!groups || groups.length === 0) {
		checkUniqueKeys(0, rowCount, rowKeyOf, "rows", add);
		return report;
	}

	const parents = groupParents(groups);
	let covered = 0;
	groups.forEach((group, index) => {
		const end = group.start + group.count;
		const name = `group "${group.key}"`;
		const next = groups[index + 1];
		const isLeaf = next === undefined || next.depth <= group.depth;

		if (group.start < 0 || group.count < 0 || end > rowCount) {
			add(`${name}: rows ${group.start}–${end - 1} are outside rows (${rowCount} of them)`);
			// Its rows within rows are covered all the same: don't report them a second time.
			if (isLeaf) covered = Math.max(covered, Math.min(end, rowCount));
			return;
		}

		const parent = parents[index]!;
		if (group.depth > 0 && parent < 0) {
			add(`${name}: level ${group.depth}, but no group of the level above comes before it`);
		} else if (parent >= 0) {
			const outer = groups[parent]!;
			if (group.start < outer.start || end > outer.start + outer.count) {
				add(`${name}: its rows go beyond the rows of its parent "${outer.key}"`);
			}
		}

		if (!isLeaf) return;

		if (group.start > covered) {
			add(`rows ${covered}–${group.start - 1} are in no group`);
		} else if (group.start < covered) {
			add(`${name}: starts at row ${group.start}, but the previous one ended at ${covered - 1}`);
		}
		covered = Math.max(covered, end);
		checkUniqueKeys(group.start, end, rowKeyOf, name, add);
	});

	if (covered < rowCount) add(`rows ${covered}–${rowCount - 1} are in no group`);
	return report;
}

/** A repeat of the key of a record in the rows `start`…`end − 1`. */
function checkUniqueKeys(
	start: number,
	end: number,
	rowKeyOf: (rowIndex: number) => string,
	where: string,
	add: (message: string) => void,
): void {
	const seen = new Set<string>();
	for (let r = start; r < end; r++) {
		const key = rowKeyOf(r);
		if (seen.has(key)) add(`${where}: record "${key}" repeats (row ${r})`);
		else seen.add(key);
	}
}
