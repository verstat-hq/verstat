import { useTranslation } from "@verstat/i18n";
import { useCallback, useImperativeHandle, useMemo, useRef } from "react";
import { cn } from "../../../utils/cn.js";
import { useRowHighlight } from "../virtual/row-highlight.js";
import { buildSequence, ItemKind, itemKey, locateKey } from "../virtual/sequence.js";
import { groupParents, groupPositions } from "../virtual/sticky-groups.js";
import type { ScrollToKeyOptions, ScrollToKeyResult } from "../virtual/types.js";
import { useCheckGroups } from "../virtual/use-check-groups.js";
import { useKeepRowsOnInsetChange } from "../virtual/use-keep-rows-on-inset-change.js";
import { useScrollState } from "../virtual/use-scroll-state.js";
import { useStickyGroups } from "../virtual/use-sticky-groups.js";
import { useVirtualWindow, type VirtualWindow } from "../virtual/use-virtual-window.js";
import type { VirtualListProps } from "./types.js";
import { VirtualListGroupRow } from "./VirtualListGroupRow.js";
import { VirtualListRow } from "./VirtualListRow.js";

/**
 * The height of the header of a group, px. The table takes it from its preset of
 * density; the list, from the kit. ⏳ The number is provisional: the look of the
 * header is a question for a prototype.
 */
const GROUP_HEADER_HEIGHT = 40;

/** The height of a placeholder on the first load, when the height of a row is given by a function, px. */
const SKELETON_HEIGHT = 72;

/**
 * A virtual list of cards that the consumer draws.
 *
 * It knows nothing of the collection: ready rows and groups come in, events go
 * out. It is built on the same core as `Table`: the window of rows on
 * `@tanstack/react-virtual`, the sequence of "headers of groups mixed with rows",
 * the sticky stack of headers, the insets for what lies on top, the event of the
 * direction of scrolling. The height of a row is known before rendering,
 * `rowHeight`; measuring an unknown height is a second iteration.
 */
export function VirtualList<TRow, THeader = unknown>({
	rows,
	rowKey,
	renderRow,
	rowHeight,
	gap = 0,
	insets,
	isTopCovered,
	onScrollStateChange,
	groups,
	renderGroupHeader,
	collapsedGroupKeys,
	onGroupToggle,
	loading = false,
	emptyText,
	handleRef,
	ref,
	className,
	...props
}: VirtualListProps<TRow, THeader>): React.ReactElement {
	const { t } = useTranslation("ui");
	const scrollRef = useRef<HTMLDivElement>(null);
	useImperativeHandle(ref, () => scrollRef.current as HTMLDivElement);

	const sequence = useMemo(
		() => buildSequence(rows.length, groups, collapsedGroupKeys),
		[rows.length, groups, collapsedGroupKeys],
	);
	const keyOfRow = useCallback(
		(rowIndex: number) => String((rows[rowIndex] as Record<string, unknown>)[rowKey]),
		[rows, rowKey],
	);
	useCheckGroups("VirtualList", rows.length, groups, keyOfRow);

	const sizeOf = useCallback(
		(index: number) => {
			if (sequence.kinds[index] === ItemKind.Group) return GROUP_HEADER_HEIGHT;
			return typeof rowHeight === "number" ? rowHeight : rowHeight(rows[sequence.refs[index]!]!);
		},
		[sequence, rowHeight, rows],
	);
	const keyOf = useCallback(
		(index: number) => itemKey(sequence, index, groups, keyOfRow),
		[sequence, groups, keyOfRow],
	);

	const insetTop = insets?.top ?? 0;
	const insetBottom = insets?.bottom ?? 0;
	const topCovered = isTopCovered ?? insetTop > 0;
	// The list has no header: what sticks stands right under the covered top.
	const coverTop = topCovered ? insetTop : 0;

	const viewRef = useRef<VirtualWindow | null>(null);
	const parents = useMemo(() => (groups ? groupParents(groups) : NO_GROUPS), [groups]);
	const positions = useMemo(
		() => (groups ? groupPositions(sequence, groups.length) : NO_GROUPS),
		[sequence, groups],
	);
	const stack = useStickyGroups({
		scrollRef,
		sequence,
		groups,
		parents,
		indexAt: (offset) => viewRef.current?.indexAt(offset) ?? -1,
		coverTop,
		groupHeight: GROUP_HEADER_HEIGHT,
		layoutVersion: rowHeight,
	});
	const stackHeight = stack.length * GROUP_HEADER_HEIGHT;

	const view = useVirtualWindow({
		count: sequence.length,
		scrollRef,
		sizeOf,
		keyOf,
		startOffset: insetTop,
		endPadding: insetBottom,
		gap,
		coverTop: coverTop + stackHeight,
		coverBottom: insetBottom,
		sizeVersion: rowHeight,
	});
	viewRef.current = view;

	useScrollState(scrollRef, onScrollStateChange);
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

	// The consumer's handler is read as the latest one, and the headers of groups get
	// one and the same function: a new reference from the consumer doesn't rerender them.
	const toggleRef = useRef(onGroupToggle);
	toggleRef.current = onGroupToggle;
	const toggle = useCallback((key: string) => toggleRef.current?.(key), []);
	const onToggle = onGroupToggle ? toggle : undefined;

	const isEmpty = rows.length === 0;
	const skeletonHeight = typeof rowHeight === "number" ? rowHeight : SKELETON_HEIGHT;

	return (
		<div
			ref={scrollRef}
			aria-busy={loading || undefined}
			className={cn(
				"relative h-full w-full overflow-x-hidden overflow-y-auto bg-surface",
				className,
			)}
			{...props}
		>
			{loading && (
				<div aria-hidden className="pointer-events-none sticky top-0 left-0 z-30 h-0 w-full">
					<div className="h-0.5 w-2/5 animate-pulse bg-primary" />
				</div>
			)}

			<div className="flex min-h-full flex-col" style={{ paddingTop: insetTop }}>
				{isEmpty ? (
					loading ? (
						<ListSkeleton height={skeletonHeight} gap={gap} />
					) : (
						<div className="flex flex-1 items-center justify-center px-4 py-12 text-on-surface-variant text-sm">
							{emptyText ?? t("records.empty")}
						</div>
					)
				) : (
					<ul
						className={cn("relative m-0 list-none p-0 transition-opacity", loading && "opacity-55")}
						style={{ height: view.totalSize }}
					>
						{/* The stack of sticky headers stands in the flow at the start of the list:
						    the rows are positioned absolutely and don't notice it. */}
						{groups &&
							stack.map((groupIndex, depth) => {
								// The stack is state, counted after a render: in the render where the
								// groups shrank, it may still hold a number past the new groups, and this
								// line then throws, as it did before the move. A known defect, kept.
								const group = groups[groupIndex]!;
								return (
									<VirtualListGroupRow
										key={`sticky${groupIndex}`}
										group={group}
										index={positions[groupIndex]!}
										top={0}
										height={GROUP_HEADER_HEIGHT}
										setSize={sequence.length}
										collapsed={collapsedGroupKeys?.has(group.key) ?? false}
										onToggle={onToggle}
										content={renderGroupHeader?.(group)}
										stickyTop={coverTop + depth * GROUP_HEADER_HEIGHT}
									/>
								);
							})}
						{view.items.map((item) => {
							const ref = sequence.refs[item.index]!;
							if (sequence.kinds[item.index] === ItemKind.Group && groups) {
								const group = groups[ref]!;
								return (
									<VirtualListGroupRow
										key={keyOf(item.index)}
										group={group}
										index={item.index}
										top={item.top}
										height={item.size}
										setSize={sequence.length}
										collapsed={collapsedGroupKeys?.has(group.key) ?? false}
										onToggle={onToggle}
										content={renderGroupHeader?.(group)}
									/>
								);
							}
							return (
								<VirtualListRow
									key={keyOf(item.index)}
									row={rows[ref]!}
									index={item.index}
									top={item.top}
									height={item.size}
									setSize={sequence.length}
									renderRow={renderRow}
									highlightRun={
										rowHighlight.highlighted?.key === keyOfRow(ref)
											? rowHighlight.highlighted.run
											: null
									}
									onHighlightDone={rowHighlight.done}
								/>
							);
						})}
					</ul>
				)}
			</div>
		</div>
	);
}

const NO_GROUPS = new Int32Array(0);

/** Placeholders of rows on the first load, of the height of the promised row. */
function ListSkeleton({ height, gap }: { height: number; gap: number }): React.ReactElement {
	return (
		<div aria-hidden className="flex flex-col px-4 py-2" style={{ gap }}>
			{Array.from({ length: 8 }, (_, i) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: the placeholders are never reordered
					key={i}
					className="flex flex-col justify-center gap-2 rounded-container bg-surface-container-low px-4"
					style={{ height }}
				>
					<div className="h-2.5 w-40 animate-pulse rounded-compact bg-surface-container-high" />
					<div className="h-2.5 w-24 animate-pulse rounded-compact bg-surface-container-high" />
				</div>
			))}
		</div>
	);
}
