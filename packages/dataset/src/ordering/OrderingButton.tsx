import { useTranslation } from "@verstat/i18n";
import { Button, Popover } from "@verstat/ui";
import { Settings2 } from "@verstat/ui/icons";
import { useState } from "react";
import type { GroupFieldItem, SortFieldItem } from "./items.js";
import { type OrderingDensity, type OrderingGroupDisplay, OrderingPanel } from "./OrderingPanel.js";
import type { Ordering } from "./use-ordering.js";

export interface OrderingButtonProps<TItem> {
	ordering: Ordering<TItem>;
	sortItems: readonly SortFieldItem[];
	groupItems: readonly GroupFieldItem[];
	/** The density of the table, as a section of the panel. */
	density?: OrderingDensity;
	/** Where the label of a group stands in the table, as a section of the panel. */
	groupDisplay?: OrderingGroupDisplay;
	className?: string;
}

/**
 * "Table settings" of a wide screen: one button, as on a phone, and not another one for the
 * grouping. The popover is set by the right edge of the button, which stands at the right edge of
 * the line of the filters.
 */
export function OrderingButton<TItem>({
	ordering,
	sortItems,
	groupItems,
	density,
	groupDisplay,
	className,
}: OrderingButtonProps<TItem>): React.ReactElement | null {
	const { t } = useTranslation("dataset");
	const [open, setOpen] = useState(false);

	// There is nothing to set at all, so there is no button: it would stand there disabled forever.
	if (sortItems.length === 0 && groupItems.length === 0 && !density) return null;

	const trigger = (
		<Button
			variant="outlined"
			className={className}
			icon={<Settings2 aria-hidden className="h-4 w-4" />}
		>
			{t("ordering.tableSettings")}
		</Button>
	);

	return (
		<Popover
			open={open}
			onOpenChange={setOpen}
			label={t("ordering.tableSettings")}
			align="end"
			maxHeight={660}
			className="flex w-95 flex-col"
			trigger={trigger}
		>
			<div className="min-h-0 flex-1 overflow-y-auto p-3">
				<OrderingPanel
					ordering={ordering}
					sortItems={sortItems}
					groupItems={groupItems}
					density={density}
					groupDisplay={groupDisplay}
				/>
			</div>
			<div className="flex justify-end border-t px-3.5 py-2.5">
				{/* Everything above is applied already: the button only closes, and says so by its look. */}
				<Button variant="text" size="sm" onClick={() => setOpen(false)}>
					{t("ordering.done")}
				</Button>
			</div>
		</Popover>
	);
}
