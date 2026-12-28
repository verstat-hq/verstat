import { useFilterSummaryText } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { EmptyState, type EmptyStateProps } from "@verstat/ui";
import { Plus, SearchX } from "@verstat/ui/icons";
import type { CollectionFrameGlobal, CollectionPrimaryAction } from "./frame-types.js";

/** What to say while there is no record at all: what there is none of, and what to do about it. */
export type CollectionEmpty = Pick<EmptyStateProps, "title" | "description" | "icon">;

export interface RecordsEmptyProps {
	/** The records are read, and none has passed the search and the local filters. */
	hasRecords: boolean;
	/** The global filters: the records were read by their values. */
	global: CollectionFrameGlobal | null;
	/** The words of the collection about there being no records yet. */
	empty?: CollectionEmpty;
	/** The main action of the collection: it makes the first record too. */
	action?: CollectionPrimaryAction;
	/** Nothing narrows but the search, and the button speaks of it alone. */
	isOnlySearch: boolean;
	/** Takes off the search and the local filters. */
	onReset: () => void;
}

/**
 * What stands in the place of the records when there is nothing to show, and why. There are three
 * cases, and they mustn't be mixed up: "Nothing found" in a new collection with no record would
 * send a person to look for a filter that they never set.
 *
 * - **The search and the filters left nothing out of what was read:** there are records, and the
 *   button takes the narrowing off.
 * - **There is nothing by the conditions of the reading:** the person chose what to load, and the
 *   conditions are named. What the place has fixed doesn't count: it can't be changed here.
 * - **There are none yet:** the words of the collection and its main action.
 */
export function RecordsEmpty({
	hasRecords,
	global,
	empty,
	action,
	isOnlySearch,
	onReset,
}: RecordsEmptyProps): React.ReactElement {
	const { t } = useTranslation("collection");
	const summaryText = useFilterSummaryText();

	if (hasRecords) {
		return (
			<EmptyState
				icon={SearchX}
				title={t("nothingFound")}
				description={t("nothingFoundHint")}
				action={{
					label: isOnlySearch
						? t("dataset:localFilters.resetSearch")
						: t("dataset:localFilters.reset"),
					onClick: onReset,
				}}
			/>
		);
	}

	const chosen = (global?.editor.items ?? []).filter(
		(item) => !item.fixed && global?.applied[item.key] != null,
	);
	if (global && chosen.length > 0) {
		return (
			<EmptyState
				icon={SearchX}
				title={t("nothingLoaded")}
				description={t("nothingLoadedHint", { summary: summaryText(chosen, global.applied) })}
			/>
		);
	}

	return (
		<EmptyState
			{...empty}
			title={empty?.title ?? t("noneYet")}
			action={
				action && !action.disabled
					? { label: action.label, icon: action.icon ?? Plus, onClick: action.onClick }
					: undefined
			}
		/>
	);
}
