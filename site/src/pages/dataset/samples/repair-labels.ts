import type { EnumValueLabels, FieldLabels } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import type { repairListFields } from "./repair-list.fields";

/** The texts of the description: it is a constant, and knows no translations. */
export function useRepairLabels() {
	const { t } = useTranslation("datasetRepairs");

	return useMemo(() => {
		const fields: FieldLabels<typeof repairListFields> = {
			number: t("fields.number"),
			device: t("fields.device"),
			customer: t("fields.customer"),
			workers: t("fields.workers"),
			status: t("fields.status"),
			isWarranty: t("fields.isWarranty"),
			receivedAt: t("fields.receivedAt"),
			price: t("fields.price"),
		};
		const values: EnumValueLabels<typeof repairListFields> = {
			status: {
				new: { label: t("statuses.new") },
				in_progress: { label: t("statuses.inProgress") },
				ready: { label: t("statuses.ready") },
				returned: { label: t("statuses.returned") },
			},
		};
		// what the records with no value are called
		const empties = { customer: t("empties.customer"), workers: t("empties.workers") };

		return { fields, values, empties };
	}, [t]);
}
