import {
	GlobalFilterSheet,
	GlobalFilterSummary,
	GlobalFilterType,
	LocalFilterChips,
	LocalFilterSheet,
	OrderingSheet,
	useFilterSummaryText,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import {
	cn,
	FloatingToolbar,
	type ScrollState,
	type ToolbarIconAction,
	useScreenReachesBottom,
} from "@verstat/ui";
import { Calendar, Database, Funnel, Plus, Settings2 } from "@verstat/ui/icons";
import { useCallback, useRef, useState } from "react";
import { CollectionCount } from "./CollectionCount.js";
import type { CollectionFrameProps } from "./frame-types.js";
import { LoadingIcon } from "./LoadingIcon.js";
import { useElementHeight } from "./use-element-height.js";

/**
 * The frame of a collection for a phone: the summary of the global filters is pinned at the top,
 * the list of the records is under it, and the toolbar floats at the bottom.
 *
 * It only lays things out: all the state comes from the shell. One thing is its own, which sheets
 * are open: a wide screen has none.
 *
 * **The toolbar has every action of the collection under the thumb:** the search, the global
 * filters, the local filters, the settings of the list. There is neither a field of the search nor
 * a line of the filters over the records: the magnifier opens into a field as wide as the toolbar,
 * and the filters open as a sheet.
 *
 * - **The button of the global filters** opens the same sheet as the summary: the summary at the
 *   top shows what is chosen, and the button at the bottom is within reach of the thumb. Its icon
 *   is a calendar when there is a period among the filters, and "loaded" otherwise; while the
 *   records are read a spinner stands in its place.
 * - **"Filters"** opens the sheet of the local filters; the button has the number of the fields
 *   that are filtered now. A collection without filters has no such button.
 * - **"List settings"** opens the sheet of the sorting and the grouping, with the same contents as
 *   the popover "Table settings" of a wide screen. With nothing to sort or group by there is no
 *   button.
 *
 * **There is no title to be seen:** the header of the application and the tab have named the screen
 * already. It stays in the markup for a screen reader.
 *
 * **The page scrolls:** the list is as high as all the records, and the bar of the browser goes
 * away while a person reads. The summary, the chips and the toolbar hold themselves at the edges of
 * the screen, `sticky`, and take the room of the header and of the navigation from the shell of the
 * application, `--app-shell-top` and `--app-shell-bottom`.
 *
 * > Nothing between the list and the page may be cut off: `overflow-hidden` on a wrapper would make
 * it the area that scrolls, and what is pinned would hold no more.
 *
 * - **The chips and the line of the count lie over the top of the list.** They hide when it is
 *   scrolled down, and come back when it is scrolled up and at the beginning of the list. They
 *   don't push the layout apart: the room for them before the first row is `insets.top`, their
 *   height.
 * - **The toolbar lies over the bottom of the list,** close to the bottom navigation: the frame
 *   asks the shell of the application for the bottom without its padding, and the area of the list
 *   reaches the navigation. The room for the toolbar after the last row is `insets.bottom`, its
 *   height.
 */
export function CollectionMobileFrame<TItem>({
	title,
	primaryAction,
	searchPlaceholder,
	local,
	filterItems,
	filterOptions,
	ordering,
	sortItems,
	groupItems,
	global,
	former,
	isReady,
	isLoading,
	content,
}: CollectionFrameProps<TItem>): React.ReactElement {
	// The bottom without the padding of `main`: the toolbar stands at the navigation itself, and
	// keeps the gap to it by itself. The shell of the application takes the padding off, and the
	// frame of the collection doesn't know it.
	useScreenReachesBottom();
	const { t } = useTranslation("collection");
	const [isGlobalOpen, setGlobalOpen] = useState(false);
	const [isSettingsOpen, setSettingsOpen] = useState(false);
	const canOrder = sortItems.length > 0 || groupItems.length > 0;
	// The sheet of the local filters: whether it is open, and what it shows, the list of the filters,
	// `null`, or one of them. A closed sheet doesn't forget it: otherwise the contents would change
	// before one's eyes while it goes away.
	const [filterSheet, setFilterSheet] = useState<{ open: boolean; field: string | null }>({
		open: false,
		field: null,
	});
	const summaryText = useFilterSummaryText();

	// The summary is pinned over the list; the chips and the count lie over its top, and the toolbar
	// over its bottom. The heights of the last two are the insets of the list; the top is seen at the
	// beginning and when it is scrolled up.
	const pinned = useRef<HTMLDivElement>(null);
	const top = useRef<HTMLDivElement>(null);
	const bottom = useRef<HTMLDivElement>(null);
	const pinnedHeight = useElementHeight(pinned);
	const topHeight = useElementHeight(top);
	const bottomHeight = useElementHeight(bottom);
	const [isTopShown, setTopShown] = useState(true);
	const onScrollStateChange = useCallback(
		(state: ScrollState) => setTopShown(state.atStart || state.direction === "up"),
		[],
	);

	const isBusy =
		isLoading || (global !== null && !global.editor.isReady && !global.editor.isFailed);

	const actions: ToolbarIconAction[] = [];
	if (global) {
		const summary = summaryText(global.editor.items, global.applied);
		const hasPeriod = global.editor.items.some((item) => item.type === GlobalFilterType.Period);
		actions.push({
			icon: isBusy ? LoadingIcon : hasPeriod ? Calendar : Database,
			label: isBusy
				? t("dataset:globalFilters.summaryLoading", { summary })
				: t("dataset:globalFilters.summary", { summary }),
			onClick: () => setGlobalOpen(true),
		});
	}
	// What the collection doesn't have at all doesn't stand here, as on a wide screen: a button that
	// can never be pressed only takes room.
	if (filterItems.length > 0) {
		actions.push({
			icon: Funnel,
			label: t("dataset:localFilters.title"),
			onClick: () => setFilterSheet({ open: true, field: null }),
			badge: local.activeCount,
		});
	}
	if (canOrder) {
		actions.push({
			icon: Settings2,
			label: t("dataset:ordering.listSettings"),
			onClick: () => setSettingsOpen(true),
		});
	}

	return (
		<div className="flex flex-1 flex-col">
			<h1 className="sr-only">{title}</h1>

			{global && (
				<div
					ref={pinned}
					className="sticky top-[var(--app-shell-top,0px)] z-20 -mt-2 bg-ground pt-2 pb-2"
				>
					<GlobalFilterSummary
						items={global.editor.items}
						values={global.applied}
						isBusy={isBusy}
						onClick={() => setGlobalOpen(true)}
					/>
				</div>
			)}

			{/* The chips of what is chosen and the count lie over the top of the list and take no room
			    in the layout; when it is scrolled down they go under the summary. A press on a chip
			    opens the sheet with its filter at once. */}
			<div
				// Without the summary the top itself keeps the gap to the header of the application, as the
				// summary does.
				className={cn("sticky z-10 h-0", !global && "-mt-2")}
				style={{ top: `calc(var(--app-shell-top, 0px) + ${pinnedHeight}px)` }}
			>
				<div
					ref={top}
					className={cn(
						"absolute inset-x-0 top-0 flex flex-col gap-2 bg-ground pb-2 transition-transform duration-200",
						!global && "pt-2",
						!isTopShown && "-translate-y-full",
					)}
				>
					<LocalFilterChips
						filters={local}
						items={filterItems}
						options={filterOptions}
						shape="pill"
						onOpen={(field) => setFilterSheet({ open: true, field })}
					/>
					<CollectionCount local={local} ordering={ordering} isReady={isReady} former={former} />
				</div>
			</div>

			<div className="flex flex-1 flex-col">
				{content({
					insets: { top: topHeight, bottom: bottomHeight },
					pinnedTop: pinnedHeight,
					isTopCovered: isTopShown && topHeight > 0,
					onScrollStateChange,
				})}
			</div>

			{/* The toolbar, over the bottom of the list, at the navigation itself. */}
			<div className="pointer-events-none sticky bottom-[var(--app-shell-bottom,0px)] z-30 h-0">
				<div ref={bottom} className="absolute inset-x-0 bottom-0">
					<FloatingToolbar
						onSearch={local.canSearch ? local.setSearch : undefined}
						searchValue={local.search}
						searchPlaceholder={searchPlaceholder}
						actions={actions}
						// The main action is on the right, as an icon alone: its label stays as the accessible
						// name.
						primaryAction={
							primaryAction && {
								label: primaryAction.label,
								icon: primaryAction.icon ?? Plus,
								onClick: primaryAction.onClick,
								disabled: primaryAction.disabled,
								iconOnly: true,
							}
						}
					/>
				</div>
			</div>

			{global && (
				<GlobalFilterSheet
					{...global.editor}
					open={isGlobalOpen}
					onClose={() => setGlobalOpen(false)}
				/>
			)}

			{filterItems.length > 0 && (
				<LocalFilterSheet
					open={filterSheet.open}
					onClose={() => setFilterSheet((current) => ({ ...current, open: false }))}
					filters={local}
					items={filterItems}
					options={filterOptions}
					field={filterSheet.field}
					isLoading={isLoading && !isReady}
					onFieldChange={(field) => setFilterSheet({ open: true, field })}
				/>
			)}

			{canOrder && (
				<OrderingSheet
					open={isSettingsOpen}
					onClose={() => setSettingsOpen(false)}
					ordering={ordering}
					sortItems={sortItems}
					groupItems={groupItems}
				/>
			)}
		</div>
	);
}
