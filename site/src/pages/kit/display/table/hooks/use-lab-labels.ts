import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { LabStatus } from "../generate";
import type { LabLabels } from "../lab-labels";

/**
 * The labels of the data of the stand in the current language of the site.
 *
 * The reference stays the same while the language does: the columns of the table depend on it, and
 * a new reference to the columns renders all the visible rows again.
 */
export function useLabLabels(): LabLabels {
	const { t } = useTranslation("kitDisplay");

	return useMemo<LabLabels>(
		() => ({
			columns: {
				number: t("table.columns.number"),
				date: t("table.columns.date"),
				client: t("table.columns.client"),
				services: t("table.columns.services"),
				total: t("table.columns.total"),
				status: t("table.columns.status"),
				phone: t("table.columns.phone"),
				master: t("table.columns.master"),
				paid: t("table.columns.paid"),
				comment: t("table.columns.comment"),
				actions: t("table.columns.actions"),
				extra: (number) => t("table.columns.extra", { number }),
			},
			paid: { yes: t("table.paid.yes"), no: t("table.paid.no") },
			status: {
				[LabStatus.New]: t("table.status.new"),
				[LabStatus.Confirmed]: t("table.status.confirmed"),
				[LabStatus.Done]: t("table.status.done"),
				[LabStatus.Cancelled]: t("table.status.cancelled"),
				[LabStatus.NoShow]: t("table.status.noShow"),
			},
		}),
		[t],
	);
}
