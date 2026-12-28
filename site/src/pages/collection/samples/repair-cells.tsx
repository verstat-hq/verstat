import type { CellDisplays } from "@verstat/collection";
import { Badge, type Tone, useDateFormatter } from "@verstat/ui";
import { useMemo } from "react";
import type { RepairStatus } from "../../dataset/samples/models";
import type { RepairItem } from "../../dataset/samples/repair.projection";
import { useRepairLabels } from "../../dataset/samples/repair-labels";
import type { repairListFields } from "../../dataset/samples/repair-list.fields";

export const STATUS_TONES: Record<RepairStatus, Tone> = {
	new: "info",
	in_progress: "warning",
	ready: "success",
	returned: "neutral",
};

/** Two fields shown in their own way: a sum with its currency, a status as a badge. */
export function useRepairCells() {
	const { locale } = useDateFormatter();
	const { values } = useRepairLabels();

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
			status: {
				render: ({ status }) => (
					<Badge label={values.status[status].label} tone={STATUS_TONES[status]} />
				),
			},
		};
	}, [locale, values]);
}
