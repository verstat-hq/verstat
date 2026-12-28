import { useTranslation } from "@verstat/i18n";
import { Input } from "@verstat/ui";
import { Search } from "@verstat/ui/icons";
import { useRef } from "react";
import type { LocalFilterItem, LocalFilterOptions } from "./items.js";
import { LocalFilterAdd } from "./LocalFilterAdd.js";
import { LocalFilterChips } from "./LocalFilterChips.js";
import type { LocalFilters } from "./use-local-filters.js";

const NO_ITEMS: readonly LocalFilterItem[] = [];
const NO_OPTIONS: LocalFilterOptions = {};

/**
 * The width of the search beside the filters. 18rem of the line are kept for "Filter" and a chip
 * with the beginning of the next one, and the search has the rest, up to its full 18.75rem. In a
 * line of less than 30rem the chips stand under the search, and it has all that "Filter" leaves.
 */
const SEARCH_BESIDE_FILTERS =
	"w-[min(100%-18rem,18.75rem)] shrink-0 @max-[30rem]:w-auto @max-[30rem]:min-w-32 @max-[30rem]:max-w-75 @max-[30rem]:flex-1";

export interface LocalFilterBarProps<TItem> {
	/** The state: what is chosen, and what is typed into the search. */
	filters: LocalFilters<TItem>;
	/**
	 * The list of the filters, in the order they are declared. It is static, and doesn't depend on
	 * the data. Empty, there is only the search in the line.
	 */
	items?: readonly LocalFilterItem[];
	/**
	 * The options of the filters by the names of the fields, out of what was read. They change with
	 * the data.
	 */
	options?: LocalFilterOptions;
	/**
	 * The hint in the field of the search, what is searched here: "Search by number, customer,
	 * product". The component knows it, and not the frame; without it a common one stands there.
	 */
	searchPlaceholder?: string;
	/** The records are read for the first time: the filters have no options yet, and say so. */
	isLoading?: boolean;
}

/**
 * The frame of the local filters on a wide screen: a line with the search among what was read, the
 * button "Filter", and the chips of what is chosen.
 *
 * It stands over the contents, and not in the strip of the global filters: these don't read again
 * but narrow what is already here, and apply at once.
 *
 * **Nothing jumps by a choice.** The field of the search is first; its width depends on the room of
 * the line alone, and not on what is chosen; "Filter" is right after it; the chips are further to
 * the right, in one row that scrolls sideways. A new chip moves neither the field nor the button
 * with its popover.
 *
 * **What is chosen is always seen.** In a line with less room the field of the search gives way
 * first, so that the chips keep theirs. Where even that is too little, such as a small window with
 * an open sidebar, the chips have a line of their own under the search.
 *
 * **The frame draws everything but the choice itself:** the list of the filters with a search in
 * it, the popover, the titles, the buttons, the chips. It puts a ready component of the kit in the
 * place of the contents of one filter.
 *
 * With nothing to search and nothing to filter by there is no line: a field that finds nothing is
 * worse than an empty place.
 */
export function LocalFilterBar<TItem>({
	filters,
	items = NO_ITEMS,
	options = NO_OPTIONS,
	searchPlaceholder,
	isLoading,
}: LocalFilterBarProps<TItem>): React.ReactElement | null {
	const { t } = useTranslation("dataset");
	const addButton = useRef<HTMLButtonElement>(null);

	if (!filters.canSearch && items.length === 0) return null;

	return (
		<fieldset aria-label={t("localFilters.label")} className="@container w-full min-w-0 flex-1">
			<div className="flex items-center gap-2 @max-[30rem]:flex-wrap">
				{filters.canSearch && (
					<div className={items.length > 0 ? SEARCH_BESIDE_FILTERS : "w-75 min-w-32 shrink"}>
						<Input
							aria-label={t("localFilters.search")}
							placeholder={searchPlaceholder ?? t("localFilters.search")}
							leadingIcon={<Search className="h-4 w-4" />}
							autoCorrect="off"
							spellCheck={false}
							clearable
							value={filters.search}
							onChange={(event) => filters.setSearch(event.target.value)}
						/>
					</div>
				)}
				{items.length > 0 && (
					<>
						<LocalFilterAdd
							filters={filters}
							items={items}
							options={options}
							isLoading={isLoading}
							buttonRef={addButton}
						/>
						<LocalFilterChips
							filters={filters}
							items={items}
							options={options}
							isLoading={isLoading}
							focusAfterLast={addButton}
							className="min-w-0 flex-1 @max-[30rem]:basis-full"
						/>
					</>
				)}
			</div>
		</fieldset>
	);
}
