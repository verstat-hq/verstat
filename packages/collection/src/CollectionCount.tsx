import { LocalFilterCount, type LocalFilters, type Ordering } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { Button } from "@verstat/ui";
import { CircleAlert } from "@verstat/ui/icons";
import { useEffect, useRef } from "react";
import type { CollectionFormerRecords } from "./frame-types.js";

export interface CollectionCountProps<TItem> {
	local: LocalFilters<TItem>;
	/** The sorting and the grouping: with a grouping the line has "Collapse all" or "Expand all". */
	ordering: Ordering<TItem>;
	/**
	 * The base is built. Before that there is nothing to count: the place of the records shows and
	 * names the reading.
	 */
	isReady: boolean;
	/** The records are by other filters than the applied ones: what to say, and how to try again. */
	former: CollectionFormerRecords | null;
}

/**
 * The line with the count of a collection, and while there is no base an empty line.
 *
 * Both frames have the same one. It is as high as the line of the count, so nothing jumps when the
 * data comes.
 *
 * **When the applied filters couldn't be read, it says whose records these are,** until a reading
 * succeeds: the filters over the line name one period, and the records under it are of another.
 *
 * **With a grouping there is one button for all the groups at the right edge:** while at least one
 * visible group is expanded it is "Collapse all", and otherwise "Expand all". It is on the right,
 * and not beside the reset of the filters: the reset is about what is narrowed, and the button
 * about the groups. On a wide screen it stands under "Table settings", where the grouping is turned
 * on.
 */
export function CollectionCount<TItem>({
	local,
	ordering,
	isReady,
	former,
}: CollectionCountProps<TItem>): React.ReactElement {
	const { t } = useTranslation("collection");
	const count = useRef<HTMLSpanElement>(null);
	const retry = useRef<HTMLButtonElement>(null);
	const isRetried = useRef(false);

	// "Try again" is off while the records are read, and goes away once they have been: both take the
	// focus from it. It comes back to the button after another failure, and to the count after a success.
	const isRetrying = former?.isRetrying ?? false;
	const isFormer = former !== null;
	useEffect(() => {
		if (isRetrying || !isRetried.current) return;
		// The answer comes first, and the line goes away after it: until then the press isn't over.
		if (!isFormer) isRetried.current = false;
		// Somebody has gone on to another place meanwhile.
		if (document.activeElement && document.activeElement !== document.body) return;
		(isFormer ? retry : count).current?.focus({ preventScroll: true });
	}, [isRetrying, isFormer]);

	if (!isReady) {
		return <div aria-hidden className="min-h-8" />;
	}

	const isGrouped = ordering.levels.length > 0;
	const { isAnyExpanded } = ordering;
	return (
		<div className="flex flex-wrap items-center gap-x-2">
			<LocalFilterCount filters={local} countRef={count} />
			{former && (
				// Not a status for a screen reader: the message has just said it aloud.
				<div className="flex min-w-0 flex-wrap items-center gap-x-1.5">
					<span className="flex min-w-0 items-start gap-1.5 text-body text-error">
						{/* As high as a line: on a phone the text takes two, and the icon stands by the first. */}
						<CircleAlert aria-hidden className="h-lh w-4 shrink-0" />
						<span className="min-w-0">{former.text}</span>
					</span>
					<Button
						ref={retry}
						variant="text"
						size="sm"
						loading={former.isRetrying}
						onClick={() => {
							isRetried.current = true;
							former.onRetry();
						}}
					>
						{t("dataset:screenState.retry")}
					</Button>
				</div>
			)}
			{isGrouped && (
				<Button
					variant="text"
					size="sm"
					className="ml-auto shrink-0"
					onClick={isAnyExpanded ? ordering.collapseAll : ordering.expandAll}
				>
					{isAnyExpanded ? t("dataset:ordering.collapseAll") : t("dataset:ordering.expandAll")}
				</Button>
			)}
		</div>
	);
}
