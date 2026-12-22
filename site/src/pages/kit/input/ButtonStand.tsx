import { useTranslation } from "@verstat/i18n";
import { Button } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

export default function ButtonStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["filled", "tonal", "elevated", "outlined", "text"],
				defaultValue: "filled",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "children",
				type: "input",
				label: "children",
				defaultValue: t("button.sample"),
			},
			{
				name: "loading",
				type: "switch",
				label: "loading",
				defaultValue: false,
			},
			{
				name: "disabled",
				type: "switch",
				label: "disabled",
				defaultValue: false,
			},
			{
				name: "fullWidth",
				type: "switch",
				label: "fullWidth",
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Button" lead={t("button.lead")} component="button" />

			<ComponentShowcase
				title="Button"
				description={t("button.description")}
				controls={controls}
				renderPreview={(props) => (
					<Button
						variant={props.variant as "filled"}
						size={props.size as "md"}
						loading={props.loading as boolean}
						disabled={props.disabled as boolean}
						fullWidth={props.fullWidth as boolean}
					>
						{String(props.children)}
					</Button>
				)}
			/>

			{/* All the variants side by side. The labels are values of the prop `variant`, not translated. */}
			<ShowcasePanel title={t("button.variants.title")} className="flex flex-wrap gap-3">
				<Button variant="filled">Filled</Button>
				<Button variant="tonal">Tonal</Button>
				<Button variant="elevated">Elevated</Button>
				<Button variant="outlined">Outlined</Button>
				<Button variant="text">Text</Button>
			</ShowcasePanel>
		</div>
	);
}
