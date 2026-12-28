import {
	CardsSkeleton,
	LoadFailed,
	LocalFilterBar,
	LocalFilterCount,
	localFilterItemsOf,
	localFilterOptionsOf,
	useLocalFilters,
	withLocalCounts,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { useRepairLabels } from "./repair-labels";
import { repairListFields } from "./repair-list.fields";
import { useRepairItems } from "./use-repair-items";

export function RepairFinder() {
	const { t, i18n } = useTranslation("datasetRepairs");
	const labels = useRepairLabels();
	const { items, facets, isReady, error, reload } = useRepairItems("repairFinder");
	const local = useLocalFilters(items, repairListFields, facets);

	const filters = useMemo(() => localFilterItemsOf(repairListFields, labels.fields), [labels]);
	// the options once for a reading, and their numbers after every choice
	const loaded = useMemo(
		() =>
			localFilterOptionsOf(
				repairListFields,
				facets,
				{ language: i18n.language, yes: t("yes"), no: t("no"), empty: t("notSpecified") },
				labels.values,
				labels.empties,
			),
		[facets, i18n.language, labels, t],
	);

	if (!isReady) return error ? <LoadFailed onRetry={reload} /> : <CardsSkeleton count={3} />;

	return (
		<div className="space-y-3">
			<LocalFilterBar
				filters={local}
				items={filters}
				options={withLocalCounts(loaded, local.counts)}
				searchPlaceholder={t("search")}
			/>
			<LocalFilterCount filters={local} />
			<ul className="divide-y divide-outline-variant">
				{local.visible.slice(0, 8).map((repair) => (
					<li key={repair.id} className="flex justify-between gap-4 py-2 text-on-surface">
						<span className="min-w-0 truncate">
							{repair.number} · {repair.device}
						</span>
						<span className="shrink-0 text-on-surface-variant">
							{repair.customer?.name ?? labels.empties.customer}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
