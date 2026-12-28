import { useTranslation } from "@verstat/i18n";
import { BottomSheet, Button } from "@verstat/ui";
import type { GroupFieldItem, SortFieldItem } from "./items.js";
import { OrderingPanel } from "./OrderingPanel.js";
import type { Ordering } from "./use-ordering.js";

export interface OrderingSheetProps<TItem> {
	open: boolean;
	/** The sheet was closed, by a button, a gesture or a press outside. */
	onClose: () => void;
	ordering: Ordering<TItem>;
	sortItems: readonly SortFieldItem[];
	groupItems: readonly GroupFieldItem[];
}

/**
 * "List settings" of a phone: a sheet with the same contents as the popover of a wide screen. The
 * changes apply at once, and "Done" only closes the sheet.
 */
export function OrderingSheet<TItem>({
	open,
	onClose,
	ordering,
	sortItems,
	groupItems,
}: OrderingSheetProps<TItem>): React.ReactElement {
	const { t } = useTranslation("dataset");

	return (
		<BottomSheet
			open={open}
			onClose={onClose}
			title={t("ordering.listSettings")}
			actions={
				<Button size="lg" className="w-full" onClick={onClose}>
					{t("ordering.done")}
				</Button>
			}
		>
			<OrderingPanel ordering={ordering} sortItems={sortItems} groupItems={groupItems} />
		</BottomSheet>
	);
}
