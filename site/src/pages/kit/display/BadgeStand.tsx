import { useTranslation } from "@verstat/i18n";
import { Badge } from "@verstat/ui";
import { CircleCheck, CircleDot, CircleSlash, Loader } from "@verstat/ui/icons";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

export default function BadgeStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "label", type: "input", label: "label", defaultValue: t("badge.sample") },
			{
				name: "color",
				type: "select",
				label: t("badge.controls.color"),
				options: [
					"text-success",
					"text-error",
					"text-warning",
					"text-primary",
					"text-tertiary",
					"text-on-surface-variant",
				],
				defaultValue: "text-success",
			},
			{
				name: "withIcon",
				type: "switch",
				label: t("badge.controls.withIcon"),
				defaultValue: true,
			},
		],
		[t],
	);

	// This is how the dictionaries of enumerations look: the statuses of an employee and of an order.
	const examples = [
		{ id: "active", label: t("badge.examples.active"), icon: CircleCheck, color: "text-success" },
		{
			id: "dismissed",
			label: t("badge.examples.dismissed"),
			icon: CircleSlash,
			color: "text-on-surface-variant",
		},
		{ id: "fresh", label: t("badge.examples.fresh"), icon: CircleDot, color: "text-primary" },
		{
			id: "inProgress",
			label: t("badge.examples.inProgress"),
			icon: Loader,
			color: "text-tertiary",
		},
		{
			id: "cancelled",
			label: t("badge.examples.cancelled"),
			icon: CircleSlash,
			color: "text-error",
		},
	];

	return (
		<div className="space-y-8">
			<StandHeader title="Badge" lead={t("badge.lead")} component="badge" />

			<ComponentShowcase
				title="Badge"
				description={t("badge.description")}
				controls={controls}
				renderPreview={(props) => (
					<Badge
						label={String(props.label)}
						color={String(props.color)}
						icon={props.withIcon ? CircleCheck : undefined}
					/>
				)}
			/>

			<ShowcasePanel
				title={t("badge.examples.title")}
				lead={t("badge.examples.lead")}
				className="flex flex-wrap gap-2"
			>
				{examples.map((example) => (
					<Badge key={example.id} label={example.label} icon={example.icon} color={example.color} />
				))}
			</ShowcasePanel>
		</div>
	);
}
