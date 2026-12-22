import { useTranslation } from "@verstat/i18n";
import { Badge, Button, Tooltip } from "@verstat/ui";
import { BookOpen } from "@verstat/ui/icons";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

export default function TooltipStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	// One set of settings for both showcases: each takes what it needs from it.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "tooltip",
				type: "input",
				label: t("tooltip.controls.tooltip"),
				defaultValue: t("tooltip.sample"),
			},
			{
				name: "disabled",
				type: "switch",
				label: t("tooltip.controls.disabled"),
				defaultValue: true,
			},
			{
				name: "fullWidth",
				type: "switch",
				label: t("tooltip.controls.fullWidth"),
				defaultValue: false,
			},
			{
				name: "side",
				type: "select",
				label: t("tooltip.controls.side"),
				options: ["top", "right", "bottom", "left"],
				defaultValue: "top",
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Tooltip" lead={t("tooltip.lead")} component="tooltip" />

			<ComponentShowcase
				title={t("tooltip.button.title")}
				description={t("tooltip.button.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className={props.fullWidth ? "w-72" : undefined}>
						<Button
							variant="outlined"
							disabled={Boolean(props.disabled)}
							fullWidth={Boolean(props.fullWidth)}
							tooltip={String(props.tooltip)}
						>
							{t("tooltip.button.label")}
						</Button>
					</div>
				)}
			/>

			<ComponentShowcase
				title={t("tooltip.primitive.title")}
				description={t("tooltip.primitive.description")}
				controls={controls}
				renderPreview={(props) => (
					<Tooltip
						content={String(props.tooltip)}
						side={props.side as "top" | "right" | "bottom" | "left"}
					>
						<Badge label={t("tooltip.primitive.label")} icon={BookOpen} color="text-primary" />
					</Tooltip>
				)}
			/>
		</div>
	);
}
