import {
	type AnyProjectionFields,
	type GlobalFilterItem,
	type GlobalFilters,
	type GroupRange,
	groupFieldItemsOf,
	isForbidden,
	LoadFailed,
	localFilterItemsOf,
	localFilterOptionsOf,
	type SortableField,
	type SortWords,
	sortFieldItemsOf,
	stableKey,
	useFilterSummaryText,
	useLocalFilters,
	useOrdering,
	useStableValue,
	withLocalCounts,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import {
	detectHand,
	EmptyState,
	type MenuContent,
	Table,
	type TableDensity,
	type TableGroupDisplay,
	type TableHandle,
	type TableProps,
	type TableSort,
	type TableTotals,
	useEnvironment,
	VirtualList,
} from "@verstat/ui";
import { Lock } from "@verstat/ui/icons";
import { useCallback, useMemo, useRef, useState } from "react";
import { CollectionDesktopFrame } from "./CollectionDesktopFrame.js";
import { CollectionMobileFrame } from "./CollectionMobileFrame.js";
import type {
	CollectionCard,
	CollectionFrameGlobal,
	CollectionPrimaryAction,
} from "./frame-types.js";
import { GroupHeaderLabel } from "./GroupHeaderLabel.js";
import {
	ItemCard,
	ItemCardFrame,
	ItemCardSkeleton,
	itemCardFrameHeight,
	itemCardHeight,
} from "./ItemCard.js";
import { type CollectionEmpty, RecordsEmpty } from "./RecordsEmpty.js";
import { columnsWhileGrouped } from "./table-columns.js";
import type { CollectionManager } from "./use-collection-manager.js";
import { type FormerFilters, useRefreshNotice } from "./use-refresh-notice.js";
import { useShowOpenRecord } from "./use-show-open-record.js";
import { type CollectionShown, useShownRecords } from "./use-shown-records.js";

export interface CollectionShellProps<
	TItem extends { id: string },
	TFilters extends GlobalFilters,
	TFields extends AnyProjectionFields = AnyProjectionFields,
> {
	/**
	 * The manager of the collection: the base, the description of the fields and the labels, the
	 * columns and the lines of the card, the reading, the overlays.
	 */
	collection: CollectionManager<TItem, TFilters, TFields>;
	/**
	 * The title of the collection: what records these are. The component of the collection gives the
	 * text.
	 */
	title: string;
	/**
	 * The hint in the field of the search: what is searched in this collection. Without it a common
	 * one stands there.
	 */
	searchPlaceholder?: string;
	/**
	 * The main action, usually to create: `{ label: t("newOrder"), onClick: collection.create.open
	 * }`. The frame places it: on a wide screen as a button to the right of the title, on a phone as
	 * an icon on the right of the toolbar. Without the prop there is no button: a collection that is
	 * only read has nothing to create.
	 */
	primaryAction?: CollectionPrimaryAction;
	/**
	 * The words of the directions of the sorting for the fields that the words by the kind of the
	 * value don't suit: "Most expensive first" for a price, and not "Largest first". Only for fields
	 * with `sort: true`: for any other they don't compile.
	 */
	sortWords?: Readonly<Partial<Record<SortableField<TFields>, SortWords>>>;
	/**
	 * How the groups of the table look at the beginning: a header of two floors, or a column of the
	 * group's own, `groupDisplay` of the table. The person changes it in "Table settings"; both are
	 * regular. Without the prop, two floors.
	 */
	groupDisplay?: TableGroupDisplay;
	/**
	 * A card of the collection's own for a record on a phone: `{ render: (item) => <…/>, height: 38
	 * }`. Without the prop it is the common card, pairs of a label and a value out of the description
	 * of the fields. It doesn't change the table of a wide screen.
	 */
	card?: CollectionCard<TItem>;
	/**
	 * What to say while there is no record at all: `{ title: t("noOrdersYet"), icon: Users }`. The
	 * button there is the main action. Without the prop it is the common "No records yet". The shell
	 * says "Nothing found" by itself.
	 */
	empty?: CollectionEmpty;
	/**
	 * What a record is called in one short line, such as its number: `(order) => order.number`. A screen
	 * reader calls the card of a phone by it, and not by everything that is written there. Without it a
	 * card is called as its menu is, `label` of `rowMenu`, if there is one.
	 */
	itemName?: (item: TItem) => string;
	/**
	 * What can be done with a record without opening it, as the items of a menu of the kit. In the
	 * table it is by `⋯` at the end of a row and by the right button, in the card of a phone by `⋯`.
	 */
	rowMenu?: (item: TItem) => MenuContent;
	/**
	 * What is shown now: the records after the search and the filters, in the order of the screen,
	 * and the number of the groups. It is called when what is shown has changed: to export what is
	 * seen, or to say the count outside.
	 */
	onShownChange?: (shown: CollectionShown<TItem>) => void;
}

const NO_WORDS: Readonly<Partial<Record<string, SortWords>>> = {};

type NumericTotals = Readonly<Record<string, number | null>>;

/**
 * The shell of a collection: everything around the records, the same for every collection.
 *
 * It reads only what the manager gives: what to filter, search, sort and group by is said by the
 * description of the fields, and what to show by the base. The local choice, the sorting and the
 * grouping it keeps by itself, by `useLocalFilters` and `useOrdering`, while the shell is on the
 * screen; leaving the screen drops them.
 *
 * **A phone or a wide screen is decided here, and only here.** There are two frames, and each lays
 * out all of its own:
 *
 * - {@link CollectionDesktopFrame}: the title, the strip of the global filters, the line of the
 *   local ones, the search and the filters, with "Table settings" on the right, the count, the
 *   records;
 * - {@link CollectionMobileFrame}: the pinned summary of the global filters, the count, the
 *   records, and the floating toolbar with every action: the search, the filters and the settings
 *   of the list are in it.
 *
 * The parts inside of the frames don't ask about the screen: a panel or a summary, a field of the
 * search or a magnifier of the toolbar follow from the frame that was chosen, and aren't decided by
 * the parts.
 *
 * **It is decided by the layout of the application,** `layoutMode` of the environment, the same by
 * which the shell of the application sets the bottom navigation in place of the side menu. A bound
 * of the width of its own would part with it: on a tablet held upright a wide collection would
 * stand inside the shell of a phone.
 *
 * **A frame keeps no state,** so the local choice, the sorting, the grouping and the draft of the
 * global filters live through a change of the frame, when a tablet is turned. The shell only draws
 * the global filters: the data, the readiness and the draft come from the manager.
 *
 * **The records are a table on a wide screen, and a virtual list on a phone.** The rows and the
 * groups of both come from `useOrdering`. The manager has put the columns of the table together
 * from the description of the fields; a press on the header of a column sorts, and a click on a row
 * opens the preview. A card of the list is the fields of the record as pairs of a label and a
 * value, and the manager has put its lines together from the same description; the height is known
 * before it is drawn, `itemCardHeight`. What lies over the list and how much of it is covered is
 * known by the frame, which gives it as an area, `ContentArea`.
 *
 * **The table and the list go to the top only when the global filters are applied:** that is an
 * entirely new list. The local filters, the sorting, the grouping and another reading don't touch
 * the scroll.
 *
 * **A failed reading.** With nothing to show yet, the failure with "Try again" stands in the place
 * of the records, and the filters and the search stay where they are. When there are records
 * already they stay, and a message tells of the failure, `useRefreshNotice`.
 *
 * **There are no records, and it says why,** `RecordsEmpty`: none were made yet, there are none by
 * the conditions of the reading, or the search and the filters left none. The lines of the filters
 * stand there in any case: the screen doesn't depend on there being records.
 */
export function CollectionShell<
	TItem extends { id: string },
	TFilters extends GlobalFilters,
	TFields extends AnyProjectionFields = AnyProjectionFields,
>({
	collection,
	title,
	searchPlaceholder,
	primaryAction,
	sortWords: givenSortWords = NO_WORDS,
	groupDisplay: initialGroupDisplay = "rows",
	card,
	empty,
	itemName,
	rowMenu,
	onShownChange,
}: CollectionShellProps<TItem, TFilters, TFields>): React.ReactElement {
	const { t, i18n } = useTranslation("collection");
	const { device, layoutMode } = useEnvironment();
	const isMobile = layoutMode === "mobile";
	const local = useLocalFilters(collection.items, collection.fields, collection.facets);
	const { isReady, fieldLabels } = collection;
	const sortWords = useStableValue(givenSortWords);

	// The local filters need three different things:
	//
	// - the list of the filters is static: the fields out of the description, and the labels from the
	//   component. It doesn't depend on the data, so a new reading doesn't build it anew;
	// - the options change, at two speeds. Which there are, their labels and their order are what the
	//   projection counted, and change with a reading. The numbers also change with every choice in
	//   another filter and every word of the search: `local.counts` gives them, and they are put into
	//   the ready list without building or sorting it anew;
	// - the state is `local`, above.
	const filterItems = useMemo(
		() => localFilterItemsOf(collection.fields, fieldLabels),
		[collection.fields, fieldLabels],
	);
	const yes = t("dataset:localFilters.yes");
	const no = t("dataset:localFilters.no");
	// "Not specified" is one word for the option of a filter and for the group of the records with no
	// value.
	const emptyLabel = t("dataset:ordering.emptyGroup");
	const loadedOptions = useMemo(
		() =>
			localFilterOptionsOf(
				collection.fields,
				collection.facets,
				{ language: i18n.language, yes, no, empty: emptyLabel },
				collection.valueLabels,
				collection.emptyLabels,
			),
		[
			collection.fields,
			collection.facets,
			i18n.language,
			yes,
			no,
			emptyLabel,
			collection.valueLabels,
			collection.emptyLabels,
		],
	);
	const filterOptions = useMemo(
		() => withLocalCounts(loadedOptions, local.counts),
		[loadedOptions, local.counts],
	);

	// The sorting and the grouping: the base is sorted once when the keys or the data change; what
	// passed the search and the filters is taken out of it in its order by the flags, and laid out
	// into groups by the index of the groups of the projection. The choice of the fields is static,
	// as the list of the filters is. It begins with the sorting that the collection has declared, if
	// there is one.
	const groupTexts = useMemo(
		() => ({ yes, no, enums: collection.valueLabels }),
		[yes, no, collection.valueLabels],
	);
	const ordering = useOrdering(
		{ items: local.items, passed: local.passed, groupIndex: collection.groupIndex },
		collection.fields,
		i18n.language,
		groupTexts,
		collection.initialSort,
	);
	const dateDesc = t("dataset:ordering.words.dateDesc");
	const dateAsc = t("dataset:ordering.words.dateAsc");
	const numberDesc = t("dataset:ordering.words.numberDesc");
	const numberAsc = t("dataset:ordering.words.numberAsc");
	const textAsc = t("dataset:ordering.words.textAsc");
	const textDesc = t("dataset:ordering.words.textDesc");
	const sortItems = useMemo(
		() =>
			sortFieldItemsOf(
				collection.fields,
				fieldLabels,
				{
					date: { desc: dateDesc, asc: dateAsc },
					number: { desc: numberDesc, asc: numberAsc },
					text: { asc: textAsc, desc: textDesc },
				},
				sortWords,
			),
		[
			collection.fields,
			fieldLabels,
			sortWords,
			dateDesc,
			dateAsc,
			numberDesc,
			numberAsc,
			textAsc,
			textDesc,
		],
	);
	const groupItems = useMemo(
		() => groupFieldItemsOf(collection.fields, fieldLabels),
		[collection.fields, fieldLabels],
	);

	// The table: the density lives while the shell is on the screen, as the sorting and the grouping
	// do. Until the person has chosen one, a row goes by the hand, denser under a mouse and higher
	// under a finger, by the rule of the kit; the settings show the one that stands now.
	// The reference is to the table or the list, whichever stands now: to bring the scroll up for a new
	// list. They have the same methods.
	const [chosenDensity, setDensity] = useState<TableDensity | undefined>(undefined);
	const density =
		chosenDensity ?? (detectHand(device.type, layoutMode) === "mouse" ? "compact" : "standard");
	// The look of the groups lives while the shell is on the screen too: the person chooses it.
	const [groupDisplay, setGroupDisplay] = useState<TableGroupDisplay>(initialGroupDisplay);
	const records = useRef<TableHandle>(null);
	// The column of a field that the records are grouped by is hidden as its description says:
	// always, only in the mode of a combination, or never.
	const tableColumns = useMemo(
		() => columnsWhileGrouped(collection.tableColumns, collection.fields, ordering.levels),
		[collection.tableColumns, collection.fields, ordering.levels],
	);
	const sort = useMemo<TableSort[]>(
		() => ordering.sorts.map((key) => ({ column: key.field, direction: key.direction })),
		[ordering.sorts],
	);
	const { requestSort } = ordering;
	const onSortRequest = useCallback(
		(column: string, { additive }: { additive: boolean }) => requestSort(column, additive),
		[requestSort],
	);
	const { emptyLabels } = collection;
	const renderGroupHeader = useCallback(
		(group: GroupRange) => (
			<GroupHeaderLabel
				header={group.header}
				depth={group.depth}
				fieldLabels={fieldLabels}
				emptyLabels={emptyLabels}
			/>
		),
		[fieldLabels, emptyLabels],
	);

	// The totals: `useOrdering` counts them, "Total" by the visible records and a group by a rule of
	// its own, and the shell only writes the numbers with the separators of the language. An average
	// may be a fraction, and goes to hundredths. A field's own way to show a value is the same as in
	// the cells: a sum with a currency has it in "Total" too.
	const totalFormat = useMemo(
		() => new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 }),
		[i18n.language],
	);
	const { cells } = collection;
	const totalsText = useCallback(
		(totals: NumericTotals): TableTotals => {
			const texts: Record<string, string | null> = {};
			for (const [field, value] of Object.entries(totals)) {
				const own = cells[field]?.format;
				texts[field] = value === null ? null : own ? own(value) : totalFormat.format(value);
			}
			return texts;
		},
		[totalFormat, cells],
	);
	const hasTotals = ordering.totals !== null;
	const groupTotals = useCallback(
		(group: GroupRange): TableTotals => totalsText(group.header.totals),
		[totalsText],
	);
	const footerTotals = useMemo(
		() => (ordering.totals ? totalsText(ordering.totals) : undefined),
		[ordering.totals, totalsText],
	);
	// The column of the group is called by the levels, from the top down.
	const groupColumnHeader = useMemo(
		() => ordering.levels.map((level) => fieldLabels[level.field] ?? level.field).join(" → "),
		[ordering.levels, fieldLabels],
	);

	const filters = collection.globalFilters;
	const { apply } = filters;
	// Applied global filters are an entirely new list: the table or the list goes to the top. Nothing
	// else touches the scroll.
	const applyGlobal = useCallback(() => {
		apply();
		records.current?.scrollToTop();
	}, [apply]);
	const global: CollectionFrameGlobal | null =
		filters.items.length > 0
			? {
					editor: {
						items: filters.items,
						values: filters.draft as Readonly<Record<string, unknown>>,
						isReady: filters.isReady,
						isFailed: Boolean(filters.error),
						changedKeys: filters.changedKeys,
						changeCount: filters.changeCount,
						canApply: filters.canApply,
						onChange: filters.change,
						onApply: applyGlobal,
						onReset: filters.reset,
					},
					applied: filters.applied as Readonly<Record<string, unknown>>,
				}
			: null;
	// A failure of preparing the filters is seen as a failure of the reading: otherwise the screen
	// would wait for data that nobody will ask for.
	const error = collection.error ?? filters.error;

	const { reload } = collection;
	const retry = useCallback(() => void reload(), [reload]);
	const applied = filters.applied as Readonly<Record<string, unknown>>;
	const former = useRefreshNotice({
		outcome: collection.outcome,
		isReady,
		error,
		applied,
		onRetry: retry,
	});
	const formerText = useFormerText(filters.items);

	const frame = {
		title,
		primaryAction,
		searchPlaceholder,
		local,
		filterItems,
		filterOptions,
		ordering,
		sortItems,
		groupItems,
		density: { value: density, onChange: setDensity },
		groupDisplay: { value: groupDisplay, onChange: setGroupDisplay },
		global,
		former: former && {
			text: formerText(former),
			onRetry: retry,
			isRetrying: collection.isLoading,
		},
		isReady,
		isLoading: collection.isLoading,
	};
	// With nothing to show, the failure stands in the place of the records. It isn't read as an empty
	// list: it has a look and a button of its own.
	const isFailed = Boolean(error) && !isReady;
	const failure = isFailed ? <RecordsFailed error={error} onRetry={retry} /> : undefined;
	// The key of a row is the identifier of the record: every record of a collection has it as a
	// text.
	const rowKey = "id" as TableProps<TItem>["rowKey"];
	// The first reading has stubs, and another one a strip and a dimming: the table and the list draw
	// them. Why there are no records is known by the shell.
	const loading = collection.isLoading || (!isReady && !isFailed);
	const nothing = failure ?? (
		<RecordsEmpty
			hasRecords={collection.items.length > 0}
			global={global}
			empty={empty}
			action={primaryAction}
			isOnlySearch={local.activeCount === 0}
			onReset={local.reset}
		/>
	);
	useShownRecords(ordering, isReady, onShownChange);
	// When a preview was opened not by a press on a row, the table or the list goes to the row of its
	// record and highlights it. A press is marked, so that there is no move: the row is before one's
	// eyes anyway.
	const noteListOpen = useShowOpenRecord(records, {
		openId: collection.preview.openId,
		isReady,
		rows: ordering.rows,
		collapsed: ordering.collapsed,
		expandGroups: ordering.expandGroups,
	});
	const { open: previewOpen, canOpen } = collection.preview;
	const showPreview = useCallback(
		(id: string) => {
			noteListOpen(id);
			previewOpen(id);
		},
		[noteListOpen, previewOpen],
	);
	// When the collection has no preview, a row and a card can't be pressed, and don't look as if
	// they could.
	const openPreview = canOpen ? showPreview : undefined;
	const { cardFields } = collection;
	// A card of the collection's own draws only the contents: the frame of the card sets the edge and
	// the press, as of the common one.
	const renderCard = useCallback(
		(row: TItem) => {
			const menu = rowMenu?.(row);
			const frameProps = { onOpen: openPreview, menu, name: itemName?.(row) ?? menu?.label };
			return card ? (
				<ItemCardFrame id={row.id} {...frameProps}>
					{card.render(row)}
				</ItemCardFrame>
			) : (
				<ItemCard item={row} fields={cardFields} {...frameProps} />
			);
		},
		[card, cardFields, openPreview, rowMenu, itemName],
	);
	// By a reference that stays: a new function of the height is a new count of the places of the
	// whole list.
	const cardHeight = useCallback(
		(row: TItem) =>
			card
				? itemCardFrameHeight(typeof card.height === "number" ? card.height : card.height(row))
				: itemCardHeight(cardFields, row),
		[card, cardFields],
	);

	return (
		<>
			{isMobile ? (
				<CollectionMobileFrame
					{...frame}
					content={(area) => (
						<VirtualList
							aria-label={title}
							rows={ordering.rows}
							rowKey={rowKey}
							renderRow={renderCard}
							renderSkeleton={() => <ItemCardSkeleton />}
							rowHeight={cardHeight}
							gap={8}
							// On a phone the page scrolls: the bar of the browser goes away while a person reads.
							scroll="page"
							// The cards lie on the ground of the page, and not in a common panel.
							className="flex-1 bg-ground"
							pinnedTop={area.pinnedTop}
							insets={area.insets}
							isTopCovered={area.isTopCovered}
							onScrollStateChange={area.onScrollStateChange}
							loading={loading}
							empty={nothing}
							groups={ordering.groups}
							renderGroupHeader={renderGroupHeader}
							collapsedGroupKeys={ordering.collapsed}
							onGroupToggle={ordering.toggleGroup}
							handleRef={records}
						/>
					)}
				/>
			) : (
				<CollectionDesktopFrame
					{...frame}
					content={() => (
						// The area of the records, all that is left under the lines of the filters, as a panel
						// on the ground of the page.
						<div className="min-h-0 flex-1 overflow-hidden rounded-container bg-surface shadow-panel">
							<Table
								aria-label={title}
								rows={ordering.rows}
								rowKey={rowKey}
								columns={tableColumns}
								density={density}
								sort={sort}
								onSortRequest={onSortRequest}
								onRowClick={openPreview && ((row: TItem) => openPreview(row.id))}
								rowMenu={rowMenu}
								activeKey={collection.preview.openId}
								loading={loading}
								empty={nothing}
								groups={ordering.groups}
								renderGroupHeader={renderGroupHeader}
								collapsedGroupKeys={ordering.collapsed}
								onGroupToggle={ordering.toggleGroup}
								groupDisplay={groupDisplay}
								groupColumnHeader={groupColumnHeader}
								groupTotals={hasTotals ? groupTotals : undefined}
								totals={footerTotals}
								handleRef={records}
							/>
						</div>
					)}
				/>
			)}

			{collection.preview.node}
		</>
	);
}

/**
 * Whose records are on the screen, by the filters that were changed and couldn't be read by: "“Last
 * month” didn't load, this is “Last 30 days”". Where one of them can't be named, such as a filter that
 * was cleared, or both are called alike, it is said without the names.
 */
function useFormerText(items: readonly GlobalFilterItem[]): (former: FormerFilters) => string {
	const { t } = useTranslation("collection");
	const summaryText = useFilterSummaryText();

	return ({ wanted, shown }) => {
		const changed = items.filter(
			({ key }) => stableKey(wanted[key] ?? null) !== stableKey(shown[key] ?? null),
		);
		const isNamed = changed.every(({ key }) => wanted[key] != null && shown[key] != null);
		const names = {
			wanted: summaryText(changed, wanted),
			shown: summaryText(changed, shown),
		};
		return changed.length === 0 || !isNamed || names.wanted === names.shown
			? t("formerRecords")
			: t("formerRecordsOf", names);
	};
}

/**
 * A failure in the place of the records.
 *
 * A refusal by a permission has words of its own and no button: there is no use in trying again. A
 * screen checks the permission before it reads; it gets here when the check was forgotten, as for a
 * lookup that is read for its labels. The message of the server is never shown: it is for the
 * developer.
 */
function RecordsFailed({
	error,
	onRetry,
}: {
	error: unknown;
	onRetry: () => void;
}): React.ReactElement {
	const { t } = useTranslation("collection");
	if (!isForbidden(error)) return <LoadFailed onRetry={onRetry} />;
	return <EmptyState icon={Lock} title={t("forbidden")} description={t("forbiddenHint")} />;
}
