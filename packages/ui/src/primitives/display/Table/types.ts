import type { MenuContent } from "../../menu/Menu/index.js";
import type {
	ContentInsets,
	KeysWithStringValue,
	KeysWithTextValue,
	RowGroup,
	ScrollState,
	VirtualHandle,
} from "../virtual/types.js";

interface TableColumnBase<TRow> {
	/** The header, as ready text. */
	header: string;
	/**
	 * The width, px: of a fixed column always, of a flexible one when the table scrolls sideways.
	 * A width "by the content" is impossible with virtualization.
	 */
	width: number;
	/** The share in which a flexible column divides with the other flexible ones the space left after the fixed ones. Without it, the column is fixed. */
	grow?: number;
	/** A flexible column shrinks no narrower than this, px. Without it, it doesn't shrink at all: it gets no narrower than its `width`. */
	minWidth?: number;
	/** The alignment of the header and the content. To the start by default. */
	align?: "start" | "center" | "end";
	/** The column sticks to an edge of the area when scrolling sideways: to the left or to the right. */
	pinned?: "start" | "end";
	/** How many lines of text the cell takes for this record. One by default. */
	lines?: (row: TRow) => number;
	/** The header can be pressed. The consumer sorts; the table only reports. */
	sortable?: boolean;
}

/** A column without `format` and `render`: shows a field of the record as it is. */
export interface TableFieldColumn<TRow> extends TableColumnBase<TRow> {
	/** The name of a field of the record holding a string or a number. It is also the name of the column. */
	key: KeysWithTextValue<TRow>;
	format?: undefined;
	render?: undefined;
}

/** A column with the text the consumer gives. */
export interface TableFormatColumn<TRow> extends TableColumnBase<TRow> {
	/** The name of the column: any, unique within the table. */
	key: string;
	/** The text of the value. The table puts it as text, and shows it in the tooltip of a clipped cell too. */
	format: (row: TRow) => string;
	render?: undefined;
}

/** A column with its own markup of the cell. */
export interface TableRenderColumn<TRow> extends TableColumnBase<TRow> {
	/** The name of the column: any, unique within the table. */
	key: string;
	/** The text of the value: for the tooltip of a clipped cell. */
	format?: (row: TRow) => string;
	/** Its own markup of the cell: a badge of a status, chips. It must fit into the lines it is given. */
	render: (row: TRow) => React.ReactNode;
}

export type TableColumn<TRow> =
	TableFieldColumn<TRow> | TableFormatColumn<TRow> | TableRenderColumn<TRow>;

/** The name of a preset of density. The numbers of the presets are in the kit. */
export type TableDensity = "standard" | "compact";

/**
 * Where the label of a group stands when its totals are needed under the columns.
 *
 * - `"rows"`: a header of two floors — the label across the whole width, and under
 *   it the row of totals on the grid of the columns. Without totals, one floor.
 * - `"column"`: a column of the group of its own, stuck to the left — the label in
 *   it, the totals in the same row under their columns. In the rows of data the
 *   column is empty.
 *
 * Both are regular: the consumer chooses which one to show.
 */
export type TableGroupDisplay = "rows" | "column";

/** The ready text of totals by the key of a column. A column without a total is absent, or has `null`. */
export type TableTotals = Readonly<Record<string, string | null | undefined>>;

export interface TableSort {
	/** The `key` of the column. */
	column: string;
	direction: "asc" | "desc";
}

export type TableHandle = VirtualHandle;

export interface TableProps<TRow, THeader = unknown>
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
	/** Ready rows, in the order to draw them. */
	rows: readonly TRow[];
	/** The name of the field with the identifier of a row, like `itemValue` of `Select`. */
	rowKey: KeysWithStringValue<TRow>;
	columns: readonly TableColumn<TRow>[];
	/**
	 * The name of a preset of density. By default it goes by the hand: `compact`, a row of 36 px, under a
	 * mouse, and `standard`, 48 px, under a finger.
	 */
	density?: TableDensity;

	/** What the arrows in the header show; the order of the array is the priority of the keys. */
	sort?: readonly TableSort[];
	/**
	 * A person pressed the header of a column with `sortable`.
	 * `additive`: the press was with Shift — the column is asked to be added to the sort, not to replace the previous one.
	 */
	onSortRequest?: (column: string, options: { additive: boolean }) => void;

	/**
	 * A click on a row, or Enter on the focused one: the table reports which row. A press on a button,
	 * a link or a field in a cell is theirs alone.
	 */
	onRowClick?: (row: TRow) => void;
	/**
	 * What can be done with a row. It opens by a right click on the row, and by `⋯`, which the table
	 * draws in a column of its own at the right edge; on a phone, as a sheet. It is asked for every row
	 * that is drawn, since its `label` names the button `⋯`: "Actions: R-1024". So it only puts the items
	 * together, and counts nothing long.
	 */
	rowMenu?: (row: TRow) => MenuContent;
	/**
	 * The key of the record to show as active, such as the one whose preview is open.
	 * If the record stands in several groups, all its rows are highlighted.
	 */
	activeKey?: string | null;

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
	/** Where the label of a group stands. `"rows"` by default. */
	groupDisplay?: TableGroupDisplay;
	/** The header of the column of the group with `groupDisplay="column"`. */
	groupColumnHeader?: string;
	/** The width of the column of the group with `groupDisplay="column"`, px. 280 by default. */
	groupColumnWidth?: number;
	/**
	 * The totals of a group, as ready text under their columns. The consumer counts
	 * them: the table only puts them in place. Without the function, groups have no totals.
	 */
	groupTotals?: (group: RowGroup<THeader>) => TableTotals;
	/** The bottom row of totals, stuck to the bottom of the area. Without the prop, there is no such row. */
	totals?: TableTotals;
	/** The label of the bottom row of totals. Without it, the common one from the kit's dictionary. */
	totalsLabel?: string;

	/** The data is being read. The table decides how to show it. */
	loading?: boolean;
	/** A line of text when `rows` is empty. Without it, the common one from the kit's dictionary. */
	emptyText?: string;
	/**
	 * What stands in place of the rows when there are none, instead of `emptyText`: an `EmptyState`. It
	 * says that nothing was found, and as well that the records couldn't be read.
	 */
	empty?: React.ReactNode;
	/** The methods the consumer calls itself. */
	handleRef?: React.Ref<TableHandle>;
	/**
	 * The root of the table, which is also its scroll area. As a prop, not through
	 * `forwardRef`: `forwardRef` loses the type parameter of the row, and in React 19
	 * `ref` is an ordinary prop.
	 */
	ref?: React.Ref<HTMLDivElement>;
}
