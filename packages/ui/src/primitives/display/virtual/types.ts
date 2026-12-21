/**
 * The types of the input that the table and the virtual list share.
 *
 * The components know nothing of the collection: they get ready rows and ready
 * groups, and send events out. Everything described here is the shape of that
 * input and of the answers.
 */

/** The keys of `T` whose value is a string. The field with the key of a row is named by one of them. */
export type KeysWithStringValue<T> = {
	[K in keyof T]-?: T[K] extends string ? K : never;
}[keyof T] &
	string;

/** The keys of `T` whose value is shown as it is: a string, a number or nothing. */
export type KeysWithTextValue<T> = {
	[K in keyof T]-?: T[K] extends string | number | null | undefined ? K : never;
}[keyof T] &
	string;

/**
 * A group of consecutive rows: a range over the same flat array `rows`.
 *
 * Groups come ready: whoever sorts works out which rows belong to them and in
 * what order. Nesting is expressed by the number of the level, so how many levels
 * there are is not the component's question. The groups of the lowest level cover
 * `rows` entirely.
 */
export interface RowGroup<THeader = unknown> {
	/** Unique together with the parents. It may coincide with the keys of rows: the component keeps them apart itself. */
	key: string;
	/** 0 is the top level. */
	depth: number;
	/** The index of the group's first row in `rows`. */
	start: number;
	/** How many rows of `rows` it covers, the nested groups included. */
	count: number;
	/** The data of the header: anything the consumer needs to draw it. */
	header: THeader;
}

/** How much of the content area the consumer covers with its own elements on top of it, px. */
export interface ContentInsets {
	/** At the top, such as the chips of filters. The component leaves this space before the first row. */
	top?: number;
	/** At the bottom, such as a floating toolbar. The component leaves this space after the last row. */
	bottom?: number;
}

/** The direction of scrolling, and whether it is at the very start. */
export interface ScrollState {
	direction: "up" | "down";
	atStart: boolean;
}

/** How going to a record ended. */
export type ScrollToKeyResult =
	| { status: "shown" }
	/** The record is not in `rows`: it is filtered out, or the data hasn't come yet. */
	| { status: "absent" }
	/** The record is there, but its row is in a collapsed group. `groupKeys` are the collapsed groups above it, from the outer to the inner. */
	| { status: "collapsed"; groupKeys: string[] };

/** How to show the row of a record. */
export interface ScrollToKeyOptions {
	/**
	 * Highlight the row for a moment: when it was reached not by its own click but,
	 * for example, by a link, it must catch the eye. The highlight holds and fades
	 * by itself.
	 */
	highlight?: boolean;
}

/** The methods the consumer calls itself. */
export interface VirtualHandle {
	/** Scroll back to the start: when the consumer considers the list entirely new. */
	scrollToTop: () => void;
	/** Show the row of a record: if it is not visible, put it in the middle of the visible area. */
	scrollToKey: (key: string, options?: ScrollToKeyOptions) => ScrollToKeyResult;
}
