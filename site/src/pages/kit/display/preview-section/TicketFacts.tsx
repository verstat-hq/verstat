import { useTranslation } from "@verstat/i18n";

/** A block of the content of a section: the pairs "label — value" of a ticket. It knows nothing of the section around it. */
export function TicketFacts(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const facts = [
		{
			id: "device",
			label: t("previewSection.facts.device"),
			value: t("previewSection.facts.deviceValue"),
		},
		{
			id: "customer",
			label: t("previewSection.facts.customer"),
			value: t("previewSection.facts.customerValue"),
		},
		{
			id: "technician",
			label: t("previewSection.facts.technician"),
			value: t("previewSection.facts.technicianValue"),
		},
	];

	return (
		<dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2.5">
			{facts.map((fact) => (
				<div key={fact.id} className="contents">
					<dt className="text-on-surface-variant text-xs">{fact.label}</dt>
					<dd className="text-right text-on-surface text-sm">{fact.value}</dd>
				</div>
			))}
		</dl>
	);
}
