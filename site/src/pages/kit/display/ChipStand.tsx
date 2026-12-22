import { useTranslation } from "@verstat/i18n";
import { Chip, ChipRow } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

export default function ChipStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	// The removed chips by their identifiers, not their labels: a label changes with the language.
	const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("chip.row.chips.status.label"),
			},
			{
				name: "value",
				type: "input",
				label: "value",
				defaultValue: t("chip.row.chips.status.value"),
			},
			{
				name: "shape",
				type: "select",
				label: t("chip.controls.shape"),
				options: ["compact", "pill"],
				defaultValue: "compact",
			},
			{
				name: "removable",
				type: "switch",
				label: t("chip.controls.removable"),
				defaultValue: true,
			},
		],
		[t],
	);

	// More chips than a row holds: the sideways scroll and the fade at the edge show.
	const chips = useMemo(
		() => [
			{
				id: "status",
				label: t("chip.row.chips.status.label"),
				value: t("chip.row.chips.status.value"),
			},
			{
				id: "client",
				label: t("chip.row.chips.client.label"),
				value: t("chip.row.chips.client.value"),
			},
			{
				id: "master",
				label: t("chip.row.chips.master.label"),
				value: t("chip.row.chips.master.value"),
			},
			{
				id: "service",
				label: t("chip.row.chips.service.label"),
				value: t("chip.row.chips.service.value"),
			},
			{
				id: "paid",
				label: t("chip.row.chips.paid.label"),
				value: t("chip.row.chips.paid.value"),
			},
			{
				id: "paymentMethod",
				label: t("chip.row.chips.paymentMethod.label"),
				value: t("chip.row.chips.paymentMethod.value"),
			},
			{
				id: "source",
				label: t("chip.row.chips.source.label"),
				value: t("chip.row.chips.source.value"),
			},
			{
				id: "tag",
				label: t("chip.row.chips.tag.label"),
				value: t("chip.row.chips.tag.value"),
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Chip · ChipRow" lead={t("chip.lead")} component="chip" />

			<ComponentShowcase
				title="Chip"
				description={t("chip.description")}
				controls={controls}
				renderPreview={(props) =>
					props.removable ? (
						<Chip
							label={String(props.label)}
							value={String(props.value)}
							shape={props.shape === "pill" ? "pill" : "compact"}
							onRemove={() => {}}
							removeLabel={t("chip.remove", { label: String(props.label) })}
						/>
					) : (
						<Chip
							label={String(props.label)}
							value={String(props.value)}
							shape={props.shape === "pill" ? "pill" : "compact"}
						/>
					)
				}
			/>

			<ShowcasePanel title="ChipRow" lead={t("chip.row.lead")} className="max-w-xl">
				<ChipRow aria-label={t("chip.row.ariaLabel")}>
					{chips
						.filter((chip) => !removed.has(chip.id))
						.map((chip) => (
							<Chip
								key={chip.id}
								label={chip.label}
								value={chip.value}
								onRemove={() => setRemoved((current) => new Set(current).add(chip.id))}
								removeLabel={t("chip.remove", { label: chip.label })}
							/>
						))}
				</ChipRow>
			</ShowcasePanel>
		</div>
	);
}
