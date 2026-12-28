import type { EntityPreviewProps } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { PreviewSection, PreviewShell, useDateFormatter, useMoneyFormatter } from "@verstat/ui";
import { useEffect } from "react";
import { useCustomers, useRepairs, useWorkers } from "./entities";
import { useRepairLabels } from "./repair-labels";

/** One repair over the screen. It reads its record by itself: it gets only the identifier. */
export default function RepairPreview({ entityId, open, onClose, onExited }: EntityPreviewProps) {
	const { t } = useTranslation("datasetRepairs");
	const labels = useRepairLabels();
	const { formatDateTime } = useDateFormatter();
	const { formatPrice } = useMoneyFormatter();
	const { item, getItem, isLoadingItem, isLoadedItem, error } = useRepairs();
	const customers = useCustomers();
	const workers = useWorkers();

	const { getList: readCustomers } = customers;
	const { getList: readWorkers } = workers;
	useEffect(() => {
		void getItem(entityId);
		void readCustomers();
		void readWorkers();
	}, [getItem, entityId, readCustomers, readWorkers]);

	const repair = item?.id === entityId ? item : null;
	const customer = customers.items.find((it) => it.id === repair?.customerId);

	return (
		<PreviewShell
			open={open ?? true}
			onClose={onClose}
			onExited={onExited}
			title={repair ? `${repair.number} · ${repair.device}` : ""}
			isLoading={isLoadingItem && !repair}
			error={repair ? null : error}
			notFound={isLoadedItem && !item}
			onRetry={() => void getItem(entityId)}
			actions={[]}
		>
			{repair && (
				<>
					<PreviewSection title={t("preview.about")}>
						<p className="text-on-surface">{customer?.name ?? labels.empties.customer}</p>
						<p className="text-on-surface-variant text-sm">
							{labels.statuses.optionsByValue.get(repair.status)?.title} ·{" "}
							{formatDateTime(repair.receivedAt)}
						</p>
					</PreviewSection>
					<PreviewSection title={t("preview.jobs")}>
						<ul className="space-y-1">
							{repair.jobs.map((job) => (
								<li key={job.title} className="flex justify-between gap-4 text-on-surface">
									<span>
										{job.title}
										<span className="text-on-surface-variant text-sm">
											{" "}
											{workers.items.find((it) => it.id === job.workerId)?.name}
										</span>
									</span>
									<span className="tabular-nums">{formatPrice(job.price)}</span>
								</li>
							))}
						</ul>
					</PreviewSection>
				</>
			)}
		</PreviewShell>
	);
}
