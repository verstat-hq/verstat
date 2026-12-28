import { useTranslation } from "@verstat/i18n";
import { Chip, ChipRow, Popover } from "@verstat/ui";
import { useState } from "react";
import { chipValueOf, chosenLabelsOf } from "./chosen.js";
import { filterOptionsFor, type LocalFilterItem, type LocalFilterOptions } from "./items.js";
import { LocalFilterPanel } from "./LocalFilterPanel.js";
import type { LocalFilters } from "./use-local-filters.js";

export interface LocalFilterChipsProps<TItem> {
	filters: LocalFilters<TItem>;
	/** Every filter, in the order they are declared. */
	items: readonly LocalFilterItem[];
	/** The options of the filters, by the names of the fields. */
	options: LocalFilterOptions;
	/**
	 * What to do when a chip is pressed. With it, a chip only tells: on a phone the frame opens the
	 * sheet of this filter. Without it, a chip opens a popover with the contents of the filter by
	 * itself, on a wide screen.
	 */
	onOpen?: (field: string) => void;
	/** The form of the chips: `compact` on a wide screen, `pill` on a phone. */
	shape?: "compact" | "pill";
	/** The records are read for the first time: the filters have no options yet, and say so. */
	isLoading?: boolean;
	className?: string;
}

/**
 * The chips of the filters that are on, in one line: "Status: New, Paid" and a cross.
 *
 * Every filter with something chosen has a chip, in the order the filters are declared, and not in
 * the order they were chosen: the place of a chip doesn't depend on what was pressed first. The
 * cross takes the whole filter off.
 *
 * With nothing chosen there is no line at all.
 */
export function LocalFilterChips<TItem>({
	filters,
	items,
	options,
	onOpen,
	shape = "compact",
	isLoading,
	className,
}: LocalFilterChipsProps<TItem>): React.ReactElement | null {
	const { t } = useTranslation("dataset");
	// Which chip has its popover open. One for the line: open a second one, and the first closes.
	const [openField, setOpenField] = useState<string | null>(null);

	const chosen = items.filter((item) => filters.values[item.field] !== undefined);
	if (chosen.length === 0) return null;

	return (
		<ChipRow className={className}>
			{chosen.map((item) => {
				const labels = chosenLabelsOf(
					item,
					filters.values[item.field],
					filterOptionsFor(options, item.field),
				);
				const chip = {
					label: item.label,
					value: chipValueOf(labels),
					shape,
					onRemove: () => filters.setValue(item.field, null),
					removeLabel: t("localFilters.remove", { label: item.label }),
				};

				if (onOpen) return <Chip key={item.field} {...chip} onClick={() => onOpen(item.field)} />;

				return (
					<Popover
						key={item.field}
						open={openField === item.field}
						onOpenChange={(next) => setOpenField(next ? item.field : null)}
						label={item.label}
						className="flex max-h-96 w-75 flex-col"
						trigger={<Chip {...chip} />}
					>
						<LocalFilterPanel
							item={item}
							options={options}
							filters={filters}
							onDone={() => setOpenField(null)}
							isLoading={isLoading}
						/>
					</Popover>
				);
			})}
		</ChipRow>
	);
}
