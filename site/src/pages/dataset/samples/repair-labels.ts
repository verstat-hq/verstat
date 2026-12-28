import type { FieldLabels } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { buildEnumOptions } from "@verstat/ui";
import { useMemo } from "react";
import type { RepairStatus } from "./models";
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
		// one dictionary for a cell, a filter, a group and a badge: an option with a tone is a badge
		const statuses = buildEnumOptions<RepairStatus>([
			{ value: "new", title: t("statuses.new"), tone: "info" },
			{ value: "in_progress", title: t("statuses.inProgress"), tone: "warning" },
			{ value: "ready", title: t("statuses.ready"), tone: "success" },
			{ value: "returned", title: t("statuses.returned"), tone: "neutral" },
		]);
		// what the records with no value are called
		const empties = { customer: t("empties.customer"), workers: t("empties.workers") };

		return { fields, statuses, values: { status: statuses }, empties };
	}, [t]);
}
