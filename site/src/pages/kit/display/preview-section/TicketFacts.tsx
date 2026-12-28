import { useTranslation } from "@verstat/i18n";
import { ValueList, ValueRow } from "@verstat/ui";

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
		<ValueList>
			{facts.map((fact) => (
				<ValueRow key={fact.id} label={fact.label}>
					{fact.value}
				</ValueRow>
			))}
		</ValueList>
	);
}
