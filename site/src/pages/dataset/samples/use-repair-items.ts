import { useGlobalFilters, useLoader, useProjection } from "@verstat/dataset";
import { useCustomers, useRepairs, useWorkers } from "./entities";
import { repairProjection } from "./repair.projection";
import { repairListFields } from "./repair-list.fields";
import { repairListFilters } from "./repair-list.filters";

/** The repairs of the last 30 days, joined with their customers and workers. */
export function useRepairItems(scope: string) {
	const repairs = useRepairs();
	const customers = useCustomers();
	const workers = useWorkers();

	const filters = useGlobalFilters(repairListFilters, { scope });
	const { reload, isLoading } = useLoader({
		filters,
		loadData: ({ period, customer }) => [
			repairs.getList({ dateFrom: period.from, dateTo: period.to, customerId: customer }),
			customers.getList(),
			workers.getList(),
		],
	});
	const projected = useProjection(
		repairProjection,
		{ source: repairs, lookups: { customers, workers } },
		repairListFields,
	);

	return { ...projected, records: repairs.items, reload, isLoading };
}
