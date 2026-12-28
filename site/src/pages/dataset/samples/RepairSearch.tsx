import {
	type ChoiceOption,
	type GlobalFilterItem,
	GlobalFilterPanel,
	stableKey,
	useGlobalFilters,
	useLoader,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { useState } from "react";
import { DEVICES } from "../demo/workshop-data";
import { useRepairs } from "./entities";
import type { RepairStatus } from "./models";
import { useRepairLabels } from "./repair-labels";
import { repairSearchFilters } from "./repair-search.filters";

const devices: ChoiceOption[] = DEVICES.map((device) => ({ value: device, label: device }));

export function RepairSearch() {
	const { t } = useTranslation("datasetGlobal");
	const { fields, values } = useRepairLabels();
	const repairs = useRepairs();

	const filters = useGlobalFilters(repairSearchFilters, { scope: "repairSearch" });
	const { isLoading } = useLoader({
		filters,
		loadData: ({ period, search, customer, device, statuses }) => [
			repairs.getList({
				dateFrom: period.from,
				dateTo: period.to,
				customerId: customer,
				device,
				status: statuses as RepairStatus[] | undefined,
				search,
			}),
		],
	});

	const labels: Record<keyof typeof repairSearchFilters, string> = {
		period: t("global.filters.period"),
		search: t("global.filters.search"),
		customer: fields.customer,
		device: fields.device,
		statuses: fields.status,
	};
	// what the controls of a choice are given
	const data: Record<string, ChoiceOption[]> = {
		device: devices,
		statuses: Object.entries(values.status).map(([value, { label }]) => ({ value, label })),
	};
	const items = Object.entries(repairSearchFilters).map(
		([key, filter]): GlobalFilterItem => ({
			key,
			type: filter.type,
			control: filter.control,
			required: filter.required,
			collection: filter.collection,
			fixed: filters.fixedKeys.has(key),
			label: labels[key as keyof typeof labels],
			placeholder: t("global.filters.any"),
			data: data[key],
		}),
	);

	// a change makes a draft, and "Apply" makes one request of all of it
	const [draft, setDraft] = useState<Record<string, unknown>>({});
	const applied: Record<string, unknown> = filters.filter;
	const current = { ...applied, ...draft };
	const changedKeys = new Set(
		Object.keys(draft).filter((key) => stableKey(draft[key]) !== stableKey(applied[key])),
	);

	return (
		<GlobalFilterPanel
			items={items}
			values={current}
			isReady
			isLoading={isLoading}
			changedKeys={changedKeys}
			changeCount={changedKeys.size}
			canApply={items.every((item) => !item.required || current[item.key] != null)}
			onChange={(key, value) => setDraft((before) => ({ ...before, [key]: value }))}
			onApply={() => {
				filters.setFilter(draft);
				setDraft({});
			}}
			onReset={() => setDraft({})}
		/>
	);
}
