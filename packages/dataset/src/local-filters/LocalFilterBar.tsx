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
 * **Nothing jumps by a choice.** The field of the search is first and of one width, whatever is
 * chosen, and gives way only in a narrow window, so that "Filter" never goes under what stands on
 * the right; "Filter" is right after it; the chips are further to the right, in one line that scrolls sideways. A new
 * chip moves neither the field nor the button with its popover, and the line grows no taller.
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
		<fieldset
			aria-label={t("localFilters.label")}
			className="flex min-w-0 flex-1 items-center gap-2"
		>
			{filters.canSearch && (
				<div className="w-75 min-w-32 shrink">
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
						className="min-w-0 flex-1"
					/>
				</>
			)}
		</fieldset>
	);
}
