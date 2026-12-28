import { useTranslation } from "@verstat/i18n";
import { Badge, Card, ValueList, type ValueListDensity, ValueRow } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** The attributes of a repair: a text, a status, a sum and a value too long for one line. */
function RepairValues({
	density,
	label,
}: {
	density?: ValueListDensity;
	/** The name of the first row, to try a long one. */
	label?: string;
}): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	return (
		<ValueList density={density}>
			<ValueRow label={label ?? t("valueList.rows.device")}>
				{t("valueList.values.device")}
			</ValueRow>
			<ValueRow label={t("valueList.rows.status")}>
				<Badge tone="success" label={t("valueList.values.status")} />
			</ValueRow>
			<ValueRow label={t("valueList.rows.price")}>€ 1,240.00</ValueRow>
			<ValueRow label={t("valueList.rows.paid")}>€ 111.10</ValueRow>
			<ValueRow label={t("valueList.rows.note")}>{t("valueList.values.note")}</ValueRow>
		</ValueList>
	);
}

export default function ValueListStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "density",
				type: "select",
				label: "density",
				options: ["standard", "compact"],
				defaultValue: "standard",
			},
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("valueList.rows.device"),
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="ValueList" lead={t("valueList.lead")} component="value-list" />

			<ComponentShowcase
				title="ValueList"
				description={t("valueList.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className="w-full max-w-sm">
						<RepairValues
							density={props.density as ValueListDensity}
							label={String(props.label) || undefined}
						/>
					</div>
				)}
			/>

			<ShowcasePanel
				title={t("valueList.examples.title")}
				lead={t("valueList.examples.lead")}
				className="grid grid-cols-1 gap-8 sm:grid-cols-2"
			>
				<div className="space-y-2">
					<p className="text-caption text-on-surface-variant">{t("valueList.examples.preview")}</p>
					<RepairValues />
				</div>
				<div className="space-y-2">
					<p className="text-caption text-on-surface-variant">{t("valueList.examples.card")}</p>
					<Card>
						<Card.Content>
							<RepairValues density="compact" />
						</Card.Content>
					</Card>
				</div>
			</ShowcasePanel>
		</div>
	);
}
