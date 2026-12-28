import type { TableDensity, TableGroupDisplay } from "@verstat/ui";
import type { GroupFieldItem, SortFieldItem } from "./items.js";
import { OrderingDensitySection } from "./OrderingDensitySection.js";
import { OrderingGroupDisplaySection } from "./OrderingGroupDisplaySection.js";
import { OrderingGroupSection } from "./OrderingGroupSection.js";
import { OrderingSortSection } from "./OrderingSortSection.js";
import type { Ordering } from "./use-ordering.js";

/** The density of the table, and its change. */
export interface OrderingDensity {
	value: TableDensity;
	onChange: (density: TableDensity) => void;
}

/** Where the label of a group stands in the table, and its change. */
export interface OrderingGroupDisplay {
	value: TableGroupDisplay;
	onChange: (value: TableGroupDisplay) => void;
}

export interface OrderingPanelProps<TItem> {
	ordering: Ordering<TItem>;
	/** The fields that can be sorted by. Empty, there is no section. */
	sortItems: readonly SortFieldItem[];
	/** The fields that can be grouped by. Empty, there is no section. */
	groupItems: readonly GroupFieldItem[];
	/** The density of the table. Without it there is no section: it does nothing to a list. */
	density?: OrderingDensity;
	/**
	 * Where the label of a group stands in the table. Without it there is no section, and neither is
	 * there one while nothing is grouped: there is nothing to choose the look of.
	 */
	groupDisplay?: OrderingGroupDisplay;
}

/**
 * The contents of "Settings", one for the popover of a wide screen and the sheet of a phone: the
 * sorting, the grouping and, for a table, its look, each in a section plainly apart from the
 * others.
 *
 * The changes apply at once: there is no draft, as with the local filters.
 */
export function OrderingPanel<TItem>({
	ordering,
	sortItems,
	groupItems,
	density,
	groupDisplay,
}: OrderingPanelProps<TItem>): React.ReactElement {
	return (
		<div className="flex flex-col gap-3">
			{sortItems.length > 0 && (
				<OrderingSortSection
					sorts={ordering.sorts}
					onChange={ordering.setSorts}
					items={sortItems}
				/>
			)}
			{groupItems.length > 0 && (
				<OrderingGroupSection
					levels={ordering.levels}
					onChange={ordering.setLevels}
					items={groupItems}
				/>
			)}
			{groupDisplay && ordering.levels.length > 0 && (
				<OrderingGroupDisplaySection value={groupDisplay.value} onChange={groupDisplay.onChange} />
			)}
			{density && <OrderingDensitySection density={density.value} onChange={density.onChange} />}
		</div>
	);
}
