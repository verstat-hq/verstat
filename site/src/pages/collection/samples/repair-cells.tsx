import type { CellDisplays } from "@verstat/collection";
import { useDateFormatter } from "@verstat/ui";
import { useMemo } from "react";
import type { RepairItem } from "../../dataset/samples/repair.projection";
import type { repairListFields } from "../../dataset/samples/repair-list.fields";

/** A field shown in its own way: a sum with its currency. */
export function useRepairCells() {
	const { locale } = useDateFormatter();

	return useMemo<CellDisplays<typeof repairListFields, RepairItem>>(() => {
		const money = new Intl.NumberFormat(locale, {
			style: "currency",
			currency: "UAH",
			currencyDisplay: "narrowSymbol",
			minimumFractionDigits: 0,
		});
		return {
			// the text of a cell, and of the totals too
			price: { format: (price) => money.format(price) },
		};
	}, [locale]);
}
