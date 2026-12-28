/** The direction of a sorting. */
export type SortDirection = "asc" | "desc";

/**
 * A key of the sorting: a field and a direction. The place in the list of the keys is the priority.
 */
export interface SortKey {
	readonly field: string;
	readonly direction: SortDirection;
}

/**
 * How a list of links is laid out into groups. The person chooses it: one question needs a record
 * in each of its groups, and another in one group for the whole combination.
 */
export enum GroupMode {
	/** A record in each of its groups: an order with two workers stands under both. */
	Each = "each",
	/** One group for a combination: "worker A, worker B". */
	Combined = "combined",
}

/**
 * A level of the grouping. The place in the list of the levels is the depth: the first is the top.
 */
export interface GroupLevel {
	readonly field: string;
	/** Read only for a list of links: any other field has one value. */
	readonly mode: GroupMode;
}

/** What the header of a group shows. How to show it is decided by whoever draws it. */
export interface GroupHeader {
	/** The field of the level. */
	readonly field: string;
	/** The label of the value; `null` is the group of the records with no value. */
	readonly label: string | null;
	/**
	 * How many records are in the group, and not lines: on a nested level "each in its own group" one
	 * record may give several lines.
	 */
	readonly count: number;
	/**
	 * The totals of the group by the name of the field, for the fields with an aggregate, `total` in
	 * the description. `null`, there is nothing to count: the group has no number under this field.
	 */
	readonly totals: Readonly<Record<string, number | null>>;
}

/**
 * A group: a range of lines with the number of its level.
 *
 * The form is the one the table and the list of the kit take, `RowGroup`, so the groups go to them
 * as they are. It has a name of its own, so as not to meet their type in one import.
 */
export interface GroupRange<THeader = GroupHeader> {
	/** Unique together with the parents: the path of the fields and values from the top level. */
	readonly key: string;
	/** 0 is the top level. */
	readonly depth: number;
	/** The index of the first line of the group in the list of lines. */
	readonly start: number;
	/** How many lines the group covers, the nested groups included. */
	readonly count: number;
	readonly header: THeader;
}
