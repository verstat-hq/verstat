import { CollectionShell, useCollectionManager } from "@verstat/collection";
import { useTranslation } from "@verstat/i18n";
import { useToast } from "@verstat/ui";
import { Copy } from "@verstat/ui/icons";
import { useCustomers, useRepairs, useWorkers } from "../../dataset/samples/entities";
import { repairProjection } from "../../dataset/samples/repair.projection";
import { useRepairLabels } from "../../dataset/samples/repair-labels";
import { repairListFields } from "../../dataset/samples/repair-list.fields";
import { repairListFilters } from "../../dataset/samples/repair-list.filters";
import { useRepairCells } from "./repair-cells";

const newestFirst = [{ field: "receivedAt", direction: "desc" }] as const;

export function RepairCollection() {
	const { t } = useTranslation("collectionLive");
	const toast = useToast();
	const labels = useRepairLabels();
	const cells = useRepairCells();
	const repairs = useRepairs();
	const customers = useCustomers();
	const workers = useWorkers();

	const collection = useCollectionManager({
		projection: repairProjection,
		fields: repairListFields,
		fieldLabels: labels.fields,
		valueLabels: labels.values,
		emptyLabels: labels.empties,
		cells,
		initialSort: newestFirst,
		filters: repairListFilters,
		filterTexts: {
			period: { label: t("live.filters.period") },
			customer: {
				label: t("live.filters.customer"),
				placeholder: t("live.filters.anyCustomer"),
				nameOf: (id) => customers.items.find((customer) => customer.id === id)?.name,
			},
		},
		source: repairs,
		lookups: { customers, workers },
		// every reading of the screen: the records, and all they are joined with
		loadData: ({ period, customer }) => [
			repairs.getList({ dateFrom: period.from, dateTo: period.to, customerId: customer }),
			customers.getList(),
			workers.getList(),
		],
	});

	return (
		<CollectionShell
			collection={collection}
			title={t("live.title")}
			searchPlaceholder={t("live.search")}
			rowMenu={(repair) => ({
				label: repair.number,
				items: [
					{
						label: t("live.copy"),
						icon: Copy,
						onSelect: async () => {
							await navigator.clipboard.writeText(repair.number);
							toast(t("live.copied", { number: repair.number }));
						},
					},
				],
			})}
		/>
	);
}
