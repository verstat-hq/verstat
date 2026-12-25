import { useTranslation } from "@verstat/i18n";
import { Badge, type BadgeProps } from "@verstat/ui";
import { CircleCheck, CircleDot, CircleSlash, Loader } from "@verstat/ui/icons";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

const TONES = ["info", "success", "warning", "error", "neutral"] as const;

export default function BadgeStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "label", type: "input", label: "label", defaultValue: t("badge.sample") },
			{
				name: "tone",
				type: "select",
				label: "tone",
				options: [...TONES],
				defaultValue: "success",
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
	const examples: (BadgeProps & { id: string })[] = [
		{ id: "active", label: t("badge.examples.active"), icon: CircleCheck, tone: "success" },
		{
			id: "dismissed",
			label: t("badge.examples.dismissed"),
			icon: CircleSlash,
			tone: "neutral",
		},
		{ id: "fresh", label: t("badge.examples.fresh"), icon: CircleDot, tone: "info" },
		{
			id: "inProgress",
			label: t("badge.examples.inProgress"),
			icon: Loader,
			tone: "warning",
		},
		{
			id: "cancelled",
			label: t("badge.examples.cancelled"),
			icon: CircleSlash,
			tone: "error",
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
						tone={props.tone as BadgeProps["tone"]}
						icon={props.withIcon ? CircleCheck : undefined}
					/>
				)}
			/>

			<ShowcasePanel
				title={t("badge.examples.title")}
				lead={t("badge.examples.lead")}
				className="flex flex-wrap gap-2"
			>
				{examples.map(({ id, ...example }) => (
					<Badge key={id} {...example} />
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("badge.colors.title")}
				lead={t("badge.colors.lead")}
				className="flex flex-wrap gap-2"
			>
				{["text-primary", "text-tertiary", "text-chart-1", "text-chart-2"].map((color) => (
					<Badge key={color} label={color} color={color} />
				))}
			</ShowcasePanel>
		</div>
	);
}
