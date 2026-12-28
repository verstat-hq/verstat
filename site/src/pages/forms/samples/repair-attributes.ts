import { ControlKind, type EntityAttributes } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { buildEnumOptions } from "@verstat/ui";
import { useMemo } from "react";
import { type Repair, RepairStatus, type repairModel } from "./repair-model";

/** What the model can't tell: the labels, the units, the words, and where the options come from. */
export function useRepairAttributes(): EntityAttributes<typeof repairModel> {
	const { t } = useTranslation("formsForm");

	return useMemo(() => {
		const statuses = buildEnumOptions<Repair["status"]>([
			{ value: RepairStatus.New, title: t("form.statuses.new"), tone: "info" },
			{ value: RepairStatus.InProgress, title: t("form.statuses.inProgress"), tone: "warning" },
			{ value: RepairStatus.Ready, title: t("form.statuses.ready"), tone: "success" },
		]);

		return {
			number: {
				label: t("form.labels.number"),
				placeholder: "R-1044",
				errorMessages: { NUMBER_PREFIX: () => t("form.errors.numberPrefix") },
			},
			device: { label: t("form.labels.device") },
			customerId: {
				label: t("form.labels.customer"),
				source: { kind: "entity", collection: "customers" },
				creatable: true,
			},
			problem: { label: t("form.labels.problem"), control: ControlKind.Textarea },
			status: {
				label: t("form.labels.status"),
				source: { kind: "enum", options: statuses.options },
			},
			dueDate: { label: t("form.labels.dueDate") },
			hours: { label: t("form.labels.hours"), measure: t("form.labels.hoursMeasure") },
			warranty: { label: t("form.labels.warranty") },
		};
	}, [t]);
}
