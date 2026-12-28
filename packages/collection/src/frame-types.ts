import type {
	GlobalFilterEditorProps,
	GroupFieldItem,
	LocalFilterItem,
	LocalFilterOptions,
	LocalFilters,
	Ordering,
	OrderingDensity,
	OrderingGroupDisplay,
	SortFieldItem,
} from "@verstat/dataset";
import type { ContentInsets, ScrollState } from "@verstat/ui";
import type { LucideIcon } from "@verstat/ui/icons";

/** The global filters for a frame: what to change, and what is applied. */
export interface CollectionFrameGlobal {
	/** The descriptions, the draft and the handlers, the same as the panel and the sheet get. */
	editor: GlobalFilterEditorProps;
	/** The applied values, those the reading was made by. The summary shows them. */
	applied: Readonly<Record<string, unknown>>;
}

/**
 * The records on the screen are by other filters than those that are applied, since these couldn't be
 * read by.
 */
export interface CollectionFormerRecords {
	/** Whose records these are, as a ready text. */
	text: string;
	onRetry: () => void;
	/** The second try is on its way. */
	isRetrying: boolean;
}

/**
 * The area of the records as a frame sees it: what lies over it, and how that answers a scroll. The
 * table and the list take it as it is.
 */
export interface ContentArea {
	/**
	 * How much of the area is covered by the frame's own, in px: at the top by the chips and the
	 * count, at the bottom by the toolbar.
	 */
	insets: ContentInsets;
	/**
	 * The height of what is pinned over the records, the summary of the filters under the header of
	 * the application, in px.
	 */
	pinnedTop?: number;
	/** Whether what lies over the top is seen now. */
	isTopCovered: boolean;
	/**
	 * The direction of the scroll changed: by it the frame hides and shows what lies over the top.
	 */
	onScrollStateChange?: (state: ScrollState) => void;
}

/**
 * What the shell gives to a frame, that of a wide screen or that of a phone.
 *
 * The state, the local choice, the sorting and the grouping, the draft of the global filters, the
 * reading, comes ready and lives through a change of the frame. So both frames get the same, and
 * differ in what they put where.
 */
/**
 * The main action of a collection, usually to create a record, `collection.create.open`.
 *
 * Where it stands is decided by the frame: on a wide screen it is a button on the right in the line
 * of the title, on a phone it is on the right in the toolbar, as an icon alone. The label is always
 * needed: on a phone it is the accessible name and the hint.
 */
export interface CollectionPrimaryAction {
	label: string;
	/** The icon; without it, a plus. */
	icon?: LucideIcon;
	onClick: () => void;
	/**
	 * It can't be done now, with words that say why: `disabled: !canAdd && t("limitReached")`. The
	 * button stays in its place, turned off, and says it by its hint. Without a reason it doesn't
	 * compile.
	 */
	disabled?: false | string;
}

/**
 * A card of the collection's own for a record in the list of a phone.
 *
 * The collection draws only the contents. The edge, the padding and the press that opens the
 * preview are set by the shell, one and the same for the common card and for one's own.
 *
 * Give it by a reference that stays, `useMemo`: a new function of the height is a new count of the
 * places of the whole list.
 */
export interface CollectionCard<TItem> {
	/** The contents of the card of a record, without its edge and padding. */
	render: (item: TItem) => React.ReactNode;
	/**
	 * The height of the contents, in px, before they are drawn: a virtual list doesn't measure its
	 * rows, it is promised their height beforehand. The contents have to be exactly that high: a text
	 * doesn't wrap, and a long one is cut off. A number is for cards of one height.
	 */
	height: number | ((item: TItem) => number);
}

export interface CollectionFrameProps<TItem> {
	/** The title of the collection. */
	title: string;
	/** The main action; without it there is no button. */
	primaryAction?: CollectionPrimaryAction;
	/** The hint in the field of the search: what is searched in this collection. */
	searchPlaceholder?: string;
	/** The local choice: the search and the filters over what was read. */
	local: LocalFilters<TItem>;
	/** The list of the local filters. It is static; empty means there is nothing to filter by. */
	filterItems: readonly LocalFilterItem[];
	/** The options of the local filters, by the names of the fields. They change with the data. */
	filterOptions: LocalFilterOptions;
	/** The sorting and the grouping: the state and the handlers for the settings. */
	ordering: Ordering<TItem>;
	/** The fields that are sorted by. They are static. */
	sortItems: readonly SortFieldItem[];
	/** The fields that are grouped by. They are static. */
	groupItems: readonly GroupFieldItem[];
	/**
	 * The density of the table, for the frame of a wide screen, as a section of the settings. The one
	 * of a phone doesn't show it: it does nothing to a list.
	 */
	density: OrderingDensity;
	/**
	 * Where the label of a group stands in the table, for the frame of a wide screen, as a section of
	 * the settings: a header of two floors, or a column of the group's own.
	 */
	groupDisplay: OrderingGroupDisplay;
	/** The global filters. `null`, the collection has none. */
	global: CollectionFrameGlobal | null;
	/** Whose records are on the screen, when the applied filters couldn't be read by; `null` otherwise. */
	former: CollectionFormerRecords | null;
	/** The base is built: there is something to show. */
	isReady: boolean;
	/** The records are being read. */
	isLoading: boolean;
	/**
	 * The records as the shell draws them, a table or a list. The frame calls it with its area: how
	 * much of it is covered, and what to do with the scroll.
	 */
	content: (area: ContentArea) => React.ReactNode;
}
