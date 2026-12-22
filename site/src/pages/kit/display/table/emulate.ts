import type { RowGroup, TableSort } from "@verstat/ui";
import { type LabRecord, LabStatus } from "./generate";

/**
 * What stands for a collection on the stand: a search, a sort, a grouping.
 *
 * It is not a collection: it only prepares for the table and the list what a collection gives
 * them, a sorted array of rows and groups as ranges over it
 * (docs/decisions/0054-table-and-virtual-list.md).
 */

export enum LabGrouping {
	None = "none",
	Status = "status",
	StatusMaster = "statusMaster",
	/** Grouping by an array: a record stands in each of its groups, and repeats in `rows`. */
	ServicesEach = "servicesEach",
	/** Grouping by an array: a record has one combined group. */
	ServicesCombined = "servicesCombined",
}

export interface LabGroupHeader {
	label: string;
	count: number;
	/** The sum over the group: a stub for aggregates. */
	total: number;
}

export interface LabView {
	rows: LabRecord[];
	groups: RowGroup<LabGroupHeader>[] | undefined;
}

export interface LabQuery {
	search: string;
	sort: readonly TableSort[];
	grouping: LabGrouping;
	/** The labels of the statuses in the language of the site: the groups by status are named by them. */
	statusLabels: Record<LabStatus, string>;
}

const STATUS_ORDER = Object.values(LabStatus);
// The data of the stand is English in any language of the site, and is compared in English.
const collator = new Intl.Collator("en");

type Comparator = (a: LabRecord, b: LabRecord) => number;

const BY_COLUMN: Record<string, Comparator> = {
	number: (a, b) => a.number - b.number,
	date: (a, b) => a.date.localeCompare(b.date),
	client: (a, b) => collator.compare(a.client, b.client),
	master: (a, b) => collator.compare(a.master, b.master),
	total: (a, b) => a.total - b.total,
	status: (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
};

/** The comparison by the keys of the sort, in the order of their priority. */
function comparatorOf(sort: readonly TableSort[]): Comparator {
	const parts = sort.flatMap((entry): Comparator[] => {
		const compare = BY_COLUMN[entry.column];
		if (!compare) return [];
		return [entry.direction === "asc" ? compare : (a, b) => compare(b, a)];
	});
	return (a, b) => {
		for (const compare of parts) {
			const result = compare(a, b);
			if (result !== 0) return result;
		}
		return 0;
	};
}

/** Pick, sort and group, as a collection would. */
export function emulate(
	base: readonly LabRecord[],
	{ search, sort, grouping, statusLabels }: LabQuery,
): LabView {
	const words = search.toLocaleLowerCase("en").split(/\s+/).filter(Boolean);
	const found =
		words.length === 0
			? [...base]
			: base.filter((record) => {
					const text = `${record.client} ${record.phone} ${record.comment}`.toLocaleLowerCase("en");
					return words.every((word) => text.includes(word));
				});
	const byUser = comparatorOf(sort);

	switch (grouping) {
		case LabGrouping.None:
			return { rows: found.sort(byUser), groups: undefined };
		case LabGrouping.Status:
			return groupBy(found, byUser, [(r) => r.status], [(key) => statusLabels[key as LabStatus]]);
		case LabGrouping.StatusMaster:
			return groupBy(
				found,
				byUser,
				[(r) => r.status, (r) => r.master],
				[(key) => statusLabels[key as LabStatus], (key) => key],
			);
		case LabGrouping.ServicesCombined:
			return groupBy(found, byUser, [(r) => [...r.services].sort().join(" + ")], [(key) => key]);
		case LabGrouping.ServicesEach: {
			// A record stands in each of its groups: a row for each of its services.
			const entries = found.flatMap((record) =>
				record.services.map((service) => ({ record, service })),
			);
			entries.sort((a, b) => collator.compare(a.service, b.service) || byUser(a.record, b.record));
			return runs(
				entries.map((entry) => entry.record),
				[(i) => entries[i]?.service ?? ""],
				[(key) => key],
			);
		}
	}
}

/** Group by the keys of the levels: first the keys of the groups, then the sort of the person. */
function groupBy(
	records: LabRecord[],
	byUser: Comparator,
	keys: ((record: LabRecord) => string)[],
	labels: ((key: string) => string)[],
): LabView {
	records.sort((a, b) => {
		for (const keyOf of keys) {
			const result = collator.compare(keyOf(a), keyOf(b));
			if (result !== 0) return result;
		}
		return byUser(a, b);
	});
	return runs(
		records,
		keys.map((keyOf) => (i: number) => {
			const record = records[i];
			return record ? keyOf(record) : "";
		}),
		labels,
	);
}

/** Cut an ordered array into runs of consecutive rows: a level for each key. */
function runs(
	rows: LabRecord[],
	keys: ((index: number) => string)[],
	labels: ((key: string) => string)[],
): LabView {
	const groups: RowGroup<LabGroupHeader>[] = [];
	const open: (RowGroup<LabGroupHeader> | null)[] = keys.map(() => null);

	for (let i = 0; i < rows.length; i++) {
		const row = rows[i];
		if (!row) continue;
		let path = "";
		for (let depth = 0; depth < keys.length; depth++) {
			const key = keys[depth]?.(i) ?? "";
			path = depth === 0 ? key : `${path}/${key}`;
			const current = open[depth];
			if (current && current.key === path) {
				current.count++;
				current.header.count++;
				current.header.total += row.total;
				continue;
			}
			const group: RowGroup<LabGroupHeader> = {
				key: path,
				depth,
				start: i,
				count: 1,
				header: { label: labels[depth]?.(key) ?? key, count: 1, total: row.total },
			};
			groups.push(group);
			open[depth] = group;
			for (let deeper = depth + 1; deeper < keys.length; deeper++) open[deeper] = null;
		}
	}
	return { rows, groups };
}
