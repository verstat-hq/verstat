import { useTranslation } from "@verstat/i18n";
import { BottomSheet, Button } from "@verstat/ui";
import { chosenLabelsOf } from "./chosen.js";
import { filterOptionsFor, type LocalFilterItem, type LocalFilterOptions } from "./items.js";
import { LocalFilterField } from "./LocalFilterField.js";
import { LocalFilterList } from "./LocalFilterList.js";
import type { LocalFilters } from "./use-local-filters.js";

export interface LocalFilterSheetProps<TItem> {
	open: boolean;
	/** The sheet was closed, by a button, a gesture or a press outside. */
	onClose: () => void;
	/** The state: what is chosen, and what is typed into the search. */
	filters: LocalFilters<TItem>;
	/**
	 * The list of the filters, in the order they are declared. It is static, and doesn't depend on
	 * the data.
	 */
	items: readonly LocalFilterItem[];
	/**
	 * The options of the filters by the names of the fields, out of what was read. They change with
	 * the data.
	 */
	options: LocalFilterOptions;
	/**
	 * What the sheet shows: `null`, the list of the filters; the name of a field, the contents of its
	 * filter. The frame of the component keeps it: the sheet is opened both by the button of the
	 * toolbar, with the list, and by a chip, with its own filter at once.
	 */
	field: string | null;
	onFieldChange: (field: string | null) => void;
	/** The records are read for the first time: the filters have no options yet, and say so. */
	isLoading?: boolean;
}

/**
 * The frame of the local filters on a phone: a sheet with two views.
 *
 * - **The list of the filters,** "Filters": a search among them, a line for each with what is
 *   chosen in it, "all" when nothing is, and "Reset" and "Show N" at the bottom.
 * - **One filter:** its name as the title, the place for the component, and "Clear" and "Done" at
 *   the bottom. "Done" goes back to the list.
 *
 * It is one sheet, and not two: nothing opens on top on the way between the views.
 *
 * **There is no draft:** the local filters apply at once, and the number on "Show", how many
 * records will be left, changes with every choice. The button only closes the sheet. "Reset" takes
 * off everything that narrows here, the filters and the search, as the reset in the line of the
 * count does.
 *
 * **The frame draws everything but the choice itself:** it puts a ready component of the kit in the
 * place of the contents of one filter.
 */
export function LocalFilterSheet<TItem>({
	open,
	onClose,
	filters,
	items,
	options,
	field,
	onFieldChange,
	isLoading,
}: LocalFilterSheetProps<TItem>): React.ReactElement {
	const { t } = useTranslation("dataset");
	const current = field === null ? null : (items.find((item) => item.field === field) ?? null);

	const labelsOf = (item: LocalFilterItem): string[] =>
		chosenLabelsOf(item, filters.values[item.field], filterOptionsFor(options, item.field));

	if (current) {
		const value = filters.values[current.field];

		return (
			<BottomSheet
				open={open}
				onClose={onClose}
				title={current.label}
				actions={
					<div className="flex items-center gap-2">
						<Button
							variant="text"
							size="lg"
							disabled={value === undefined}
							onClick={() => filters.setValue(current.field, null)}
						>
							{t("localFilters.clear")}
						</Button>
						<Button size="lg" className="flex-1" onClick={() => onFieldChange(null)}>
							{t("localFilters.done")}
						</Button>
					</div>
				}
			>
				<LocalFilterField
					item={current}
					options={filterOptionsFor(options, current.field)}
					value={value}
					onChange={(next) => filters.setValue(current.field, next)}
					order={filters.orders[current.field]}
					onOrderChange={(order) => filters.setOrder(current.field, order)}
					isLoading={isLoading}
				/>
			</BottomSheet>
		);
	}

	return (
		<BottomSheet
			open={open}
			onClose={onClose}
			title={t("localFilters.title")}
			actions={
				<div className="flex items-center gap-2">
					<Button variant="text" size="lg" disabled={!filters.isFiltered} onClick={filters.reset}>
						{t("localFilters.resetShort")}
					</Button>
					<Button size="lg" className="flex-1" onClick={onClose}>
						{t("localFilters.show", { count: filters.visible.length })}
					</Button>
				</div>
			}
		>
			<LocalFilterList
				items={items}
				layout="stacked"
				isChosen={(item) => filters.values[item.field] !== undefined}
				summaryOf={(item) => {
					const labels = labelsOf(item);
					return labels.length > 0 ? labels.join(", ") : t("localFilters.all");
				}}
				onOpen={onFieldChange}
			/>
		</BottomSheet>
	);
}
