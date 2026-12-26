import type {
	ContentInsets,
	KeysWithStringValue,
	RowGroup,
	ScrollState,
	VirtualHandle,
} from "../virtual/types.js";

export type VirtualListHandle = VirtualHandle;

export interface VirtualListProps<TRow, THeader = unknown>
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
	/** Ready rows, in the order to draw them. */
	rows: readonly TRow[];
	/** The name of the field with the identifier of a row, as in `Table`. */
	rowKey: KeysWithStringValue<TRow>;
	/**
	 * The slot: what draws a row. Presses are the slot's business: the list has no
	 * events of rows. The root of the slot has no outer margins; `gap` sets the distance.
	 */
	renderRow: (row: TRow) => React.ReactNode;
	/**
	 * The height of a row, px, as a number or a function of the record. A promise:
	 * nothing is measured, and what doesn't fit is clipped. Keep the function a stable
	 * reference: a new one recounts the positions of all rows.
	 */
	rowHeight: number | ((row: TRow) => number);
	/** The distance between the rows, px. 0 by default. */
	gap?: number;

	/**
	 * What scrolls. `"own"`, the default: the list itself, in the height its parent gives it — in a
	 * card, a sheet or a dialog. `"page"`: the page the list stands in, on a phone the page itself, so
	 * the bars of the browser collapse; the list is as tall as all its rows. The heights of the panels
	 * of `AppShell` it takes from the shell.
	 */
	scroll?: "own" | "page";
	/**
	 * With `scroll="page"`: the height of what the consumer has stuck to the top of the page above
	 * the list, under the header of the shell, px. 0 by default.
	 */
	pinnedTop?: number;
	/** How much of the area the consumer covers with its own elements on top of it. */
	insets?: ContentInsets;
	/** Whether the top is covered right now. By default, yes if `insets.top` is set. */
	isTopCovered?: boolean;
	/** The direction of scrolling changed, or the scroll came to the start or left it. */
	onScrollStateChange?: (state: ScrollState) => void;

	/** The groups in the order they appear. Without the prop, there is no grouping. */
	groups?: readonly RowGroup<THeader>[];
	/** The content of the header of a group. Required together with `groups`. */
	renderGroupHeader?: (group: RowGroup<THeader>) => React.ReactNode;
	/** The collapsed groups. The rows and the nested groups of a collapsed group are not drawn. */
	collapsedGroupKeys?: ReadonlySet<string>;
	/** A person pressed the header of a group. Without the prop, the groups don't collapse. */
	onGroupToggle?: (key: string) => void;

	/** The data is being read. The list decides how to show it. */
	loading?: boolean;
	/** A line of text when `rows` is empty. Without it, the common one from the kit's dictionary. */
	emptyText?: string;
	/**
	 * What stands in place of the rows when there are none, instead of `emptyText`: an `EmptyState`. It
	 * says that nothing was found, and as well that the records couldn't be read.
	 */
	empty?: React.ReactNode;
	/** The skeleton of a row, of `Skeleton`s, for the first load. Without it, two lines of text. */
	renderSkeleton?: (index: number) => React.ReactNode;
	/** The methods the consumer calls itself. */
	handleRef?: React.Ref<VirtualListHandle>;
	/** The root of the list; with `scroll="own"`, also its scroll area. As a prop, as in `Table`. */
	ref?: React.Ref<HTMLDivElement>;
}
