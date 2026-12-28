import { GlobalFilterPanel, LocalFilterBar, OrderingButton } from "@verstat/dataset";
import { Button, useScreenOwnsScroll } from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";
import { CollectionCount } from "./CollectionCount.js";
import type { CollectionFrameProps, CollectionPrimaryAction, ContentArea } from "./frame-types.js";

/**
 * The frame of a collection for a wide screen: the title, the strip of the global filters, the line
 * of the local ones with "Table settings" on the right, the line of the count, and the records.
 *
 * It only lays things out: all the state comes from the shell.
 *
 * **Only the area of the records scrolls.** The frame asks the shell of the application for the
 * whole height of `main`, `useScreenOwnsScroll`; the title and the lines of the filters stay in
 * place, and the records get all that is left. The table scrolls inside on both axes, and its
 * header and first column stick to the edges of its area.
 */
export function CollectionDesktopFrame<TItem>({
	title,
	primaryAction,
	searchPlaceholder,
	local,
	filterItems,
	filterOptions,
	ordering,
	sortItems,
	groupItems,
	density,
	groupDisplay,
	global,
	former,
	isReady,
	isLoading,
	content,
}: CollectionFrameProps<TItem>): React.ReactElement {
	useScreenOwnsScroll();

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-2">
			<div className="flex flex-col gap-2 py-2">
				{/* The line of the title: the title on the left, the main action on the right. */}
				<div className="flex min-w-0 items-center justify-between gap-4">
					<h1 className="font-title text-on-surface text-page-title">{title}</h1>
					{primaryAction && <PrimaryActionButton action={primaryAction} />}
				</div>
				{global && <GlobalFilterPanel {...global.editor} isLoading={isLoading} />}
				<div className="flex min-w-0 items-start gap-2">
					<LocalFilterBar
						filters={local}
						items={filterItems}
						options={filterOptions}
						searchPlaceholder={searchPlaceholder}
						isLoading={isLoading && !isReady}
					/>
					{/* The settings are at the right edge: the line of the filters grows on the left and
					    doesn't move them. */}
					<OrderingButton
						ordering={ordering}
						sortItems={sortItems}
						groupItems={groupItems}
						density={density}
						// No fields to group by means no groups: there is no sense in choosing their look.
						groupDisplay={groupItems.length > 0 ? groupDisplay : undefined}
						className="ml-auto shrink-0"
					/>
				</div>
				<CollectionCount local={local} ordering={ordering} isReady={isReady} former={former} />
			</div>

			{content(OPEN_AREA)}
		</div>
	);
}

/**
 * Nothing lies over the area of the records on a wide screen: the lines of the filters and the
 * count stand above it.
 */
const OPEN_AREA: ContentArea = { insets: {}, isTopCovered: false };

/**
 * The main action of a wide screen: a filled button with an icon and a label, to the right of the
 * title. It is as high as `md` of the kit, 40 px, the same as "Table settings" in the line below.
 */
function PrimaryActionButton({ action }: { action: CollectionPrimaryAction }): React.ReactElement {
	const Icon = action.icon ?? Plus;
	return (
		<Button
			variant="filled"
			icon={<Icon aria-hidden="true" />}
			onClick={action.onClick}
			disabled={Boolean(action.disabled)}
			tooltip={action.disabled || undefined}
			className="shrink-0"
		>
			{action.label}
		</Button>
	);
}
