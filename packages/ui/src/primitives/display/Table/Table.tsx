import { useTranslation } from "@verstat/i18n";
import {
	type CSSProperties,
	useCallback,
	useImperativeHandle,
	useMemo,
	useRef,
	useState,
} from "react";
import { useHand } from "../../../environment/useHand.js";
import { isOwnControl, isTextSelected } from "../../../press/controls.js";
import { cn } from "../../../utils/cn.js";
import { MenuAt } from "../../menu/Menu/MenuAt.js";
import {
	beforeContextMenu,
	type MenuPlace,
	menuPlace,
	takeContextMenu,
} from "../../menu/Menu/menu-place.js";
import { EmptyState } from "../EmptyState/index.js";
import { LoadingBar } from "../Skeleton/index.js";
import { OWN_SCREEN_SCROLL } from "../virtual/own-screen-scroll.js";
import { useRowHighlight } from "../virtual/row-highlight.js";
import { buildSequence, ItemKind, itemKey, locateKey } from "../virtual/sequence.js";
import { groupParents, groupPositions, stickySections } from "../virtual/sticky-groups.js";
import type { ScrollToKeyOptions, ScrollToKeyResult } from "../virtual/types.js";
import { useCheckGroups } from "../virtual/use-check-groups.js";
import { useColumnWindow } from "../virtual/use-column-window.js";
import { useElementWidth } from "../virtual/use-element-width.js";
import { useKeepAnchor } from "../virtual/use-keep-anchor.js";
import { useKeepRowsOnInsetChange } from "../virtual/use-keep-rows-on-inset-change.js";
import { useRowKeyboard } from "../virtual/use-row-keyboard.js";
import { useScrollState } from "../virtual/use-scroll-state.js";
import { useStickyGroups } from "../virtual/use-sticky-groups.js";
import { useVirtualWindow, type VirtualWindow } from "../virtual/use-virtual-window.js";
import { linesOf, type Pinning } from "./cell-style.js";
import { layoutColumns } from "./column-layout.js";
import { shownPositions } from "./column-window.js";
import { rowHeightOf, TABLE_DENSITY } from "./density.js";
import { MENU_BUTTON, menuColumnOf } from "./menu-column.js";
import { TableGroupRow } from "./TableGroupRow.js";
import { TableHeader } from "./TableHeader.js";
import { TableRow } from "./TableRow.js";
import { TableSkeleton } from "./TableSkeleton.js";
import { TableTooltip } from "./TableTooltip.js";
import { TableTotalsRow } from "./TableTotalsRow.js";
import type { TableColumn, TableProps } from "./types.js";
import { useCellTooltip } from "./use-cell-tooltip.js";
import { useUnderEdges } from "./use-under-edges.js";

/**
 * A table of records: the lowest layer of showing them.
 *
 * It knows nothing of the collection: it gets ready rows and groups, draws them,
 * and reports actions by events. It has its own scroll area on both axes; the
 * header, the pinned columns and the headers of groups stick with
 * `position: sticky` in this one area. Only the rows of the window are drawn; the
 * height of each is known before rendering — from the number of lines of text and
 * the preset of density — so nothing is measured.
 *
 * The parent gives the height and the width: the table takes them entirely.
 */
export function Table<TRow, THeader = unknown>({
	rows,
	rowKey,
	columns,
	density: givenDensity,
	sort,
	onSortRequest,
	onRowClick,
	rowMenu,
	activeKey,
	insets,
	isTopCovered,
	onScrollStateChange,
	groups,
	renderGroupHeader,
	collapsedGroupKeys,
	onGroupToggle,
	groupDisplay = "rows",
	groupColumnHeader,
	groupColumnWidth = GROUP_COLUMN_WIDTH,
	groupTotals,
	totals,
	totalsLabel,
	loading = false,
	emptyText,
	empty,
	handleRef,
	ref,
	className,
	style,
	...props
}: TableProps<TRow, THeader>): React.ReactElement {
	const { t } = useTranslation("ui");
	const scrollRef = useRef<HTMLDivElement>(null);
	// The table needs the root itself, as its scroll area, so it is given out through
	// a ref of its own rather than the same object.
	useImperativeHandle(ref, () => scrollRef.current as HTMLDivElement);
	const areaWidth = useElementWidth(scrollRef);
	// By the hand: a row of 36 px is for a mouse, and a finger presses a row of 48.
	const hand = useHand();
	const density = givenDensity ?? (hand === "mouse" ? "compact" : "standard");
	const preset = TABLE_DENSITY[density];

	// The column of the group: its own, the first, stuck to the left; it exists only while there are groups.
	const inColumn = groupDisplay === "column" && groups !== undefined && groups.length > 0;
	const hasMenu = rowMenu !== undefined;
	const menuHeader = t("records.actions");
	// Whose menu a row has is said by the menu itself, its `label`. The function stays the same while
	// the language does: the caller gives a new `rowMenu` at every render, and the rows would be drawn anew.
	const latestRowMenu = useRef(rowMenu);
	latestRowMenu.current = rowMenu;
	const menuNameOf = useCallback(
		(row: TRow): string => {
			const label = latestRowMenu.current?.(row).label;
			return label ? t("records.actionsOf", { label }) : menuHeader;
		},
		[t, menuHeader],
	);
	const allColumns = useMemo(
		() => [
			...(inColumn ? [groupColumnOf<TRow>(groupColumnHeader, groupColumnWidth)] : []),
			...columns,
			...(hasMenu ? [menuColumnOf<TRow>(menuHeader, hand)] : []),
		],
		[inColumn, groupColumnHeader, groupColumnWidth, columns, hasMenu, menuHeader, hand],
	);

	// The order of showing depends only on the pinning, not on the width of the area,
	// so a change of the width doesn't give the rows a new array of columns and
	// doesn't rerender them.
	const ordered = useMemo(() => orderColumns(allColumns), [allColumns]);
	const fillerAt = ordered.length - ordered.filter((column) => column.pinned === "end").length;
	const layout = useMemo(() => layoutColumns(ordered, areaWidth), [ordered, areaWidth]);
	const pinning = useMemo<Pinning>(
		() => ({ pinStart: layout.pinStart, pinEnd: layout.pinEnd, count: ordered.length }),
		[layout.pinStart, layout.pinEnd, ordered.length],
	);

	// The window of columns: the pinned ones are always drawn, the others only when
	// visible sideways — a measurement on 80 columns showed it was needed. The array
	// of positions is new only when the window moves: then the rows are rerendered.
	const keyOfColumn = useCallback((position: number) => ordered[position]!.key, [ordered]);
	const columnWindow = useColumnWindow({
		scrollRef,
		widths: layout.widths,
		from: layout.pinStart,
		to: ordered.length - layout.pinEnd,
		before: layout.stickyLeft[layout.pinStart] ?? 0,
		keyOf: keyOfColumn,
	});
	// The width of the area is not known yet — before the first measurement, or
	// outside the layout (a hidden container, tests): the window of columns can't be
	// counted, and all are drawn. Extra cells for a frame are better than an empty header.
	const widthKnown = areaWidth > 0;
	const windowFirst = widthKnown ? columnWindow.first : layout.pinStart;
	const windowLast = widthKnown ? columnWindow.last : ordered.length - layout.pinEnd - 1;
	const shownColumns = useMemo(
		() => shownPositions(pinning, windowFirst, windowLast),
		[pinning, windowFirst, windowLast],
	);

	const sequence = useMemo(
		() => buildSequence(rows.length, groups, collapsedGroupKeys),
		[rows.length, groups, collapsedGroupKeys],
	);

	const keyOfRow = useCallback(
		(rowIndex: number) => String((rows[rowIndex] as Record<string, unknown>)[rowKey]),
		[rows, rowKey],
	);

	useCheckGroups("Table", rows.length, groups, keyOfRow);

	// The menu of a row is one for the table, and holds the key: the row may change under it, as when
	// something in the menu is marked, and it is gone with the row.
	const [menuAt, setMenuAt] = useState<{ row: string; place: MenuPlace } | null>(null);
	const menuRow = menuAt && rows.find((_, index) => keyOfRow(index) === menuAt.row);
	// The row whose menu is open is lit, whichever is open beside the table.
	const litKey = menuRow ? menuAt.row : activeKey;

	// The height of a row: the largest number of lines of text among its cells. It is
	// remembered by the object of the record: a new array of the old objects doesn't
	// recount the heights.
	const linedColumns = useMemo(() => columns.filter((column) => column.lines), [columns]);

	// The second floor of the header of a group: the row of its totals, when the label is across the whole width.
	const groupTotalsHeight = groupDisplay === "rows" && groupTotals ? preset.groupTotals : 0;
	const groupHeight = preset.groupHeader + groupTotalsHeight;
	const totalsHeight = totals ? preset.totals : 0;

	// A new set of columns, density or height of the header of a group means new
	// heights: what is remembered is reset, and the window recounts the positions.
	// Without it, a change of the look of groups would leave the rows in their old
	// places, with empty strips between them.
	// biome-ignore lint/correctness/useExhaustiveDependencies: the dependencies are the reasons to reset what is remembered, not the inputs of the computation
	const heights = useMemo(() => new WeakMap<object, number>(), [linedColumns, preset, groupHeight]);
	const baseHeight = rowHeightOf(preset, 1);
	const heightOfRow = useCallback(
		(row: TRow): number => {
			if (linedColumns.length === 0) return baseHeight;
			const cacheable = typeof row === "object" && row !== null;
			const cached = cacheable ? heights.get(row as object) : undefined;
			if (cached !== undefined) return cached;
			let lines = 1;
			for (const column of linedColumns) lines = Math.max(lines, linesOf(column, row));
			const height = rowHeightOf(preset, lines);
			if (cacheable) heights.set(row as object, height);
			return height;
		},
		[linedColumns, heights, preset, baseHeight],
	);

	const sizeOf = useCallback(
		(index: number) =>
			sequence.kinds[index] === ItemKind.Group
				? groupHeight
				: heightOfRow(rows[sequence.refs[index]!]!),
		[sequence, groupHeight, heightOfRow, rows],
	);
	const keyOf = useCallback(
		(index: number) => itemKey(sequence, index, groups, keyOfRow),
		[sequence, groups, keyOfRow],
	);

	const insetTop = insets?.top ?? 0;
	const insetBottom = insets?.bottom ?? 0;
	const topCovered = isTopCovered ?? insetTop > 0;
	const headerTop = topCovered ? insetTop : 0;

	// Enter and a click mean the same: a row is reported to the consumer, the header
	// of a group collapses or expands.
	const activate = (index: number): void => {
		const ref = sequence.refs[index]!;
		if (sequence.kinds[index] === ItemKind.Group) {
			if (groups && onGroupToggle) onGroupToggle(groups[ref]!.key);
			return;
		}
		onRowClick?.(rows[ref]!);
	};

	const viewRef = useRef<VirtualWindow | null>(null);
	const recordOf = useCallback(
		(index: number) =>
			sequence.kinds[index] === ItemKind.Row ? keyOfRow(sequence.refs[index]!) : null,
		[sequence, keyOfRow],
	);
	const keyboard = useRowKeyboard({
		scrollRef,
		length: sequence.length,
		keyOf,
		recordOf,
		pageSize: () => {
			const visible =
				(scrollRef.current?.clientHeight ?? 0) - preset.header - insetTop - totalsHeight;
			return Math.max(1, Math.floor(visible / baseHeight));
		},
		scrollToIndex: (index) => viewRef.current?.scrollToIndex(index),
		onActivate: activate,
		onExpand: (index, expand) => {
			if (sequence.kinds[index] !== ItemKind.Group || !groups || !onGroupToggle) return;
			const key = groups[sequence.refs[index]!]!.key;
			const isCollapsed = collapsedGroupKeys?.has(key) ?? false;
			if (expand === isCollapsed) onGroupToggle(key);
		},
	});

	// The sticky headers of groups: a stack of the current groups under the header, one per level.
	const parents = useMemo(() => (groups ? groupParents(groups) : NO_PARENTS), [groups]);
	const positions = useMemo(
		() => (groups ? groupPositions(sequence, groups.length) : NO_PARENTS),
		[sequence, groups],
	);
	const stack = useStickyGroups({
		scrollRef,
		sequence,
		groups,
		parents,
		indexAt: (offset) => viewRef.current?.indexAt(offset) ?? -1,
		startOf: (index) => viewRef.current?.boundsOf(index)?.start ?? 0,
		coverTop: headerTop + preset.header,
		groupHeight,
		layoutVersion: heights,
	});
	// The rows under the stack are not visible: going to a row and the keyboard take this into account.
	const stackHeight = stack.length * groupHeight;

	const startOffset = insetTop + preset.header;
	const view = useVirtualWindow({
		count: sequence.length,
		scrollRef,
		sizeOf,
		keyOf,
		startOffset,
		// With totals, the space under the covered bottom is their row's: its ground goes down to the edge.
		endPadding: totals ? 0 : insetBottom,
		coverTop: headerTop + preset.header + stackHeight,
		// The row of totals sticks to the bottom and covers the rows under it.
		coverBottom: insetBottom + totalsHeight,
		sizeVersion: heights,
		keepIndex: keyboard.focusIndex,
	});
	viewRef.current = view;
	const sections = groups
		? stickySections(stack, groups, positions, view.boundsOf, startOffset, view.totalSize)
		: [];

	useScrollState(scrollRef, onScrollStateChange);
	useUnderEdges(scrollRef, layout);
	useKeepAnchor(scrollRef, view, headerTop + preset.header + stackHeight, heights);

	// The full text of a clipped cell: the `format` of the column, and without it the text of the cell.
	const cellTooltip = useCellTooltip(scrollRef, (cell) => {
		const rowElement = cell.closest<HTMLElement>("[data-vt-index]");
		const column = ordered[Number(cell.dataset.vtCol)];
		if (!rowElement || !column) return null;
		const index = Number(rowElement.dataset.vtIndex);
		if (sequence.kinds[index] !== ItemKind.Row) return null;
		const row = rows[sequence.refs[index]!]!;
		return column.format ? column.format(row) : cell.textContent;
	});
	useKeepRowsOnInsetChange(scrollRef, insetTop);
	const rowHighlight = useRowHighlight();
	const { highlight } = rowHighlight;

	useImperativeHandle(
		handleRef,
		() => ({
			scrollToTop: () => view.scrollToOffset(0),
			scrollToKey: (key: string, options?: ScrollToKeyOptions): ScrollToKeyResult => {
				const found = locateKey(key, rows.length, keyOfRow, sequence, groups, collapsedGroupKeys);
				if (!("index" in found)) return found;
				view.scrollToIndex(found.index);
				if (options?.highlight) highlight(key);
				return { status: "shown" };
			},
		}),
		[view, rows.length, keyOfRow, sequence, groups, collapsedGroupKeys, highlight],
	);

	// The click is listened to once, on the body: a row needs no handlers of its own,
	// and its props don't change when the consumer passes a new function.
	const handleBodyClick = (event: React.MouseEvent<HTMLDivElement>): void => {
		const target = (event.target as HTMLElement).closest<HTMLElement>("[data-vt-index]");
		if (!target) return;
		const index = Number(target.dataset.vtIndex);
		keyboard.focusAt(index);
		const menuButton = (event.target as HTMLElement).closest<HTMLElement>(`[${MENU_BUTTON}]`);
		if (menuButton) {
			// `Enter` and `Space` come as a click without a count.
			const focus = event.detail === 0 ? "first" : "menu";
			const row = keyOfRow(sequence.refs[index]!);
			// A second press closes it; one while the menu of another row is open opens this one.
			setMenuAt((now) =>
				now?.place.owner === menuButton ? null : { row, place: menuPlace(menuButton, focus) },
			);
			return;
		}
		// A button, a link or a field in a cell was pressed, not the row it stands in.
		if (isOwnControl(event.target, target)) return;
		// The person was selecting text with the mouse, not pressing the row.
		if (sequence.kinds[index] === ItemKind.Row && isTextSelected(target)) return;
		activate(index);
	};

	const handleContextMenu = (event: React.MouseEvent<HTMLDivElement>): void => {
		const target = (event.target as HTMLElement).closest<HTMLElement>("[data-vt-index]");
		if (!target) return;
		const index = Number(target.dataset.vtIndex);
		if (sequence.kinds[index] !== ItemKind.Row) return;
		const place = takeContextMenu(event, target);
		if (!place) return;
		keyboard.focusAt(index);
		setMenuAt({ row: keyOfRow(sequence.refs[index]!), place });
	};

	const cssVars = useMemo(
		() => columnVars(layout.widths, layout.filler, fillerAt, layout.stickyLeft, layout.stickyRight),
		[layout, fillerAt],
	);
	const rootStyle: CSSProperties = {
		...cssVars,
		"--vt-row-w": `${layout.rowWidth}px`,
		"--vt-line": `${preset.lineHeight}px`,
		"--vt-px": `${preset.paddingX}px`,
		"--vt-head": `${preset.header}px`,
		...style,
	} as CSSProperties;

	const isEmpty = rows.length === 0;
	// A row stands a level below its group; without groups, on the first level.
	const levelOf = (leaf: number): number => (leaf >= 0 && groups ? groups[leaf]!.depth + 2 : 1);

	return (
		// A treegrid, not a grid: the focus lives on the row, and the headers of groups expand.
		<div
			ref={scrollRef}
			role="treegrid"
			aria-rowcount={sequence.length + 1 + (totals ? 1 : 0)}
			aria-colcount={ordered.length}
			aria-busy={loading || undefined}
			data-focus-home=""
			onKeyDown={keyboard.onKeyDown}
			className={cn(
				"relative h-full w-full overflow-auto bg-surface",
				OWN_SCREEN_SCROLL,
				className,
			)}
			style={rootStyle}
			{...props}
		>
			{loading && !isEmpty && (
				<div className="pointer-events-none sticky top-0 left-0 z-30 h-0 w-full">
					<LoadingBar />
				</div>
			)}

			<div
				className="flex min-h-full flex-col"
				style={{ width: "var(--vt-row-w)", paddingTop: insetTop, paddingBottom: 0 }}
			>
				<TableHeader
					columns={ordered}
					positions={shownColumns}
					pinning={pinning}
					fillerAt={fillerAt}
					sort={sort}
					onSortRequest={onSortRequest}
					stickyTop={headerTop}
				/>

				{/* It is there with the rows too, with nothing in it: what comes into a live region is read
				    out only when the region was there before. */}
				<div role={isEmpty ? "row" : undefined} className={cn(isEmpty && "flex flex-1 flex-col")}>
					<div
						{...(isEmpty && { role: "gridcell", "aria-colspan": ordered.length })}
						aria-live="polite"
						className={cn(isEmpty && "flex flex-1 flex-col")}
					>
						{isEmpty &&
							(loading ? (
								<TableSkeleton
									height={baseHeight}
									columns={ordered}
									positions={shownColumns}
									pinning={pinning}
									fillerAt={fillerAt}
								/>
							) : (
								<div
									className="sticky left-0 flex flex-1 items-center justify-center"
									style={{
										width: areaWidth || "100%",
										// The row of totals takes this space itself.
										paddingBottom: totals ? 0 : insetBottom,
									}}
								>
									{empty ?? <EmptyState title={emptyText ?? t("records.empty")} />}
								</div>
							))}
					</div>
				</div>

				{!isEmpty && (
					// biome-ignore lint/a11y/useKeyWithClickEvents: the rows are reached from the keyboard through the focus of the row
					// biome-ignore lint/a11y/useKeyWithMouseEvents: the tooltip of clipped text is for the mouse only: a screen reader reads the full text anyway
					// biome-ignore lint/a11y/useSemanticElements: divs with roles, since the rows are positioned absolutely, which the layout of a table can't do
					<div
						role="rowgroup"
						// `isolate`: a sticky header of a group pushed out of the top goes under what covers it,
						// whatever the level of that, as the rows do.
						className="relative isolate"
						style={{ height: view.totalSize }}
						onClick={handleBodyClick}
						onPointerDownCapture={hasMenu ? beforeContextMenu : undefined}
						onContextMenu={hasMenu ? handleContextMenu : undefined}
						onMouseOver={cellTooltip.onMouseOver}
						onMouseLeave={cellTooltip.onMouseLeave}
					>
						{groups &&
							sections.map((section) => {
								const group = groups[section.group]!;
								return (
									<TableGroupRow
										key={`sticky${section.group}`}
										group={group}
										index={section.index}
										top={section.top}
										labelHeight={preset.groupHeader}
										totalsHeight={groupTotalsHeight}
										collapsed={collapsedGroupKeys?.has(group.key) ?? false}
										toggleable={onGroupToggle !== undefined}
										focusable={false}
										content={renderGroupHeader?.(group)}
										stickyTop={headerTop + preset.header + section.depth * groupHeight}
										sectionHeight={section.height}
										inColumn={inColumn}
										totals={groupTotals ? groupTotals(group) : null}
										columns={ordered}
										positions={shownColumns}
										pinning={pinning}
										fillerAt={fillerAt}
									/>
								);
							})}
						{view.items.map((item) => {
							const ref = sequence.refs[item.index]!;
							if (sequence.kinds[item.index] === ItemKind.Group && groups) {
								const group = groups[ref]!;
								return (
									<TableGroupRow
										key={keyOf(item.index)}
										group={group}
										index={item.index}
										top={item.top}
										labelHeight={preset.groupHeader}
										totalsHeight={groupTotalsHeight}
										collapsed={collapsedGroupKeys?.has(group.key) ?? false}
										toggleable={onGroupToggle !== undefined}
										focusable={item.index === keyboard.focusIndex}
										content={renderGroupHeader?.(group)}
										inColumn={inColumn}
										totals={groupTotals ? groupTotals(group) : null}
										columns={ordered}
										positions={shownColumns}
										pinning={pinning}
										fillerAt={fillerAt}
									/>
								);
							}
							const row = rows[ref]!;
							return (
								<TableRow
									key={keyOf(item.index)}
									row={row}
									index={item.index}
									top={item.top}
									height={item.size}
									columns={ordered}
									positions={shownColumns}
									pinning={pinning}
									fillerAt={fillerAt}
									isActive={litKey != null && keyOfRow(ref) === litKey}
									isClickable={onRowClick !== undefined}
									highlightRun={
										rowHighlight.highlighted?.key === keyOfRow(ref)
											? rowHighlight.highlighted.run
											: null
									}
									onHighlightDone={rowHighlight.done}
									level={levelOf(sequence.leafGroups[item.index]!)}
									focusable={item.index === keyboard.focusIndex}
									menuNameOf={menuNameOf}
								/>
							);
						})}
					</div>
				)}

				{totals && (
					<TableTotalsRow
						totals={totals}
						label={totalsLabel ?? t("records.totals")}
						labelAt={totalsLabelAt(ordered, totals, inColumn)}
						columns={ordered}
						positions={shownColumns}
						pinning={pinning}
						fillerAt={fillerAt}
						height={totalsHeight}
						rowIndex={sequence.length + 2}
						coveredBelow={insetBottom}
					/>
				)}
			</div>
			{cellTooltip.tooltip && <TableTooltip tooltip={cellTooltip.tooltip} />}
			{rowMenu && (
				<MenuAt
					menu={menuRow ? { ...rowMenu(menuRow), place: menuAt.place } : null}
					onClose={() => setMenuAt(null)}
				/>
			)}
		</div>
	);
}

const NO_PARENTS = new Int32Array(0);

/** The default width of the column of the group, px. */
const GROUP_COLUMN_WIDTH = 280;

/** The key of the column of the group: it doesn't clash with the keys of the consumer's columns. */
const GROUP_COLUMN_KEY = "\u0000group";

/** The column of the group: the label of the group stands in it; in the rows of data it is empty. */
function groupColumnOf<TRow>(header: string | undefined, width: number): TableColumn<TRow> {
	return {
		key: GROUP_COLUMN_KEY,
		header: header ?? "",
		width,
		pinned: "start",
		render: renderNothing,
	};
}

function renderNothing(): null {
	return null;
}

/**
 * Where the label of the row of totals stands: in the column of the group, and
 * without it in the first column, if there is no total under it. Otherwise there
 * is no label: the total matters more.
 */
function totalsLabelAt<TRow>(
	ordered: readonly TableColumn<TRow>[],
	totals: Readonly<Record<string, string | null | undefined>>,
	inColumn: boolean,
): number | null {
	if (inColumn) return 0;
	if (ordered.length === 0) return null;
	const first = totals[ordered[0]!.key];
	return first === null || first === undefined || first === "" ? 0 : null;
}

/** Pinned to the left, ordinary, pinned to the right: each group in the order of the array. */
function orderColumns<TRow>(columns: readonly TableColumn<TRow>[]): TableColumn<TRow>[] {
	return [
		...columns.filter((column) => column.pinned === "start"),
		...columns.filter((column) => !column.pinned),
		...columns.filter((column) => column.pinned === "end"),
	];
}

/** The template of the grid of columns and the offsets of the stuck ones, as CSS variables on the root. */
function columnVars(
	widths: readonly number[],
	filler: number,
	fillerAt: number,
	stickyLeft: readonly number[],
	stickyRight: readonly number[],
): Record<string, string> {
	const tracks = widths.map((width) => `${width}px`);
	tracks.splice(fillerAt, 0, `${filler}px`);
	const vars: Record<string, string> = { "--vt-cols": tracks.join(" ") };
	widths.forEach((_, position) => {
		vars[`--vt-l${position}`] = `${stickyLeft[position]}px`;
		vars[`--vt-r${position}`] = `${stickyRight[position]}px`;
	});
	return vars;
}
