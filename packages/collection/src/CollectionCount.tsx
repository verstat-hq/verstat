import { LocalFilterCount, type LocalFilters, type Ordering } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { Button } from "@verstat/ui";

export interface CollectionCountProps<TItem> {
	local: LocalFilters<TItem>;
	/** The sorting and the grouping: with a grouping the line has "Collapse all" or "Expand all". */
	ordering: Ordering<TItem>;
	/**
	 * The base is built. Before that there is nothing to count: the place of the records shows and
	 * names the reading.
	 */
	isReady: boolean;
}

/**
 * The line with the count of a collection, and while there is no base an empty line.
 *
 * Both frames have the same one. It is as high as the line of the count, so nothing jumps when the
 * data comes.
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
}: CollectionCountProps<TItem>): React.ReactElement {
	const { t } = useTranslation("collection");

	if (!isReady) {
		return <div aria-hidden className="min-h-8" />;
	}

	if (ordering.levels.length === 0) return <LocalFilterCount filters={local} />;

	const { isAnyExpanded } = ordering;
	return (
		<div className="flex items-center gap-2">
			<LocalFilterCount filters={local} />
			<Button
				variant="text"
				size="sm"
				className="ml-auto shrink-0"
				onClick={isAnyExpanded ? ordering.collapseAll : ordering.expandAll}
			>
				{isAnyExpanded ? t("dataset:ordering.collapseAll") : t("dataset:ordering.expandAll")}
			</Button>
		</div>
	);
}
