import {
	CardsSkeleton,
	groupFieldItemsOf,
	LoadFailed,
	OrderingButton,
	type SortWordsByKind,
	sortFieldItemsOf,
	useOrdering,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { Table, type TableColumn, useMoneyFormatter } from "@verstat/ui";
import { useMemo } from "react";
import type { RepairItem } from "./repair.projection";
import { useRepairLabels } from "./repair-labels";
import { repairListFields } from "./repair-list.fields";
import { useRepairItems } from "./use-repair-items";

const newestFirst = [{ field: "receivedAt", direction: "desc" }] as const;

export function RepairSummary() {
	const { t, i18n } = useTranslation("datasetRepairs");
	const labels = useRepairLabels();
	const { formatPrice } = useMoneyFormatter();
	const { items, groupIndex, isReady, error, reload } = useRepairItems("repairSummary");
	const ordering = useOrdering(
		{ items, passed: null, groupIndex },
		repairListFields,
		i18n.language,
		{ yes: t("yes"), no: t("no"), enums: labels.values },
		newestFirst,
	);

	const words: SortWordsByKind = {
		date: { desc: t("sort.newest"), asc: t("sort.oldest") },
		number: { desc: t("sort.largest"), asc: t("sort.smallest") },
		text: { asc: t("sort.az"), desc: t("sort.za") },
	};
	const sum = (value: number | null | undefined) => formatPrice(String(value ?? 0));
	const columns = useMemo<TableColumn<RepairItem>[]>(
		() => [
			{ key: "number", header: labels.fields.number, width: 110, sortable: true },
			{
				key: "customer",
				header: labels.fields.customer,
				width: 150,
				grow: 1,
				sortable: true,
				format: (repair) => repair.customer?.name ?? "",
			},
			{
				key: "price",
				header: labels.fields.price,
				width: 130,
				align: "end",
				sortable: true,
				format: (repair) => formatPrice(String(repair.price)),
			},
		],
		[labels, formatPrice],
	);

	if (!isReady) return error ? <LoadFailed onRetry={reload} /> : <CardsSkeleton count={3} />;

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-on-surface">
					{t("total", { count: items.length, sum: sum(ordering.totals?.price) })}
				</p>
				<OrderingButton
					ordering={ordering}
					sortItems={sortFieldItemsOf(repairListFields, labels.fields, words)}
					groupItems={groupFieldItemsOf(repairListFields, labels.fields)}
				/>
			</div>
			<div className="h-96">
				<Table
					rows={ordering.rows}
					rowKey="id"
					columns={columns}
					groups={ordering.groups}
					renderGroupHeader={({ header }) =>
						`${header.label ?? t("notSpecified")} · ${header.count} · ${sum(header.totals.price)}`
					}
					collapsedGroupKeys={ordering.collapsed}
					onGroupToggle={ordering.toggleGroup}
					sort={ordering.sorts.map(({ field, direction }) => ({ column: field, direction }))}
					onSortRequest={(column, { additive }) => ordering.requestSort(column, additive)}
				/>
			</div>
		</div>
	);
}
