import { useTranslation } from "@verstat/i18n";
import { Checkbox } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ExampleValue } from "../../../showcase/ExampleValue";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { SelectAllExample } from "./checkbox/SelectAllExample";
import { ExampleBlock } from "./shared/ExampleBlock";

export default function CheckboxStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState(false);
	const [cardVal, setCardVal] = useState(true);
	const [rowVal, setRowVal] = useState(false);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("checkbox.sample.label"),
			},
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: t("checkbox.sample.description"),
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["default", "card"],
				defaultValue: "default",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "showCount",
				type: "switch",
				label: t("checkbox.controls.showCount"),
				defaultValue: false,
			},
			{
				name: "indeterminate",
				type: "switch",
				label: "indeterminate",
				defaultValue: false,
			},
			{
				name: "disabled",
				type: "switch",
				label: "disabled",
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Checkbox" lead={t("checkbox.lead")} component="checkbox" />

			<ComponentShowcase
				title="Checkbox"
				description={t("checkbox.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className="w-full max-w-sm">
						<Checkbox
							label={props.label ? String(props.label) : undefined}
							description={props.description ? String(props.description) : undefined}
							count={props.showCount ? 12 : undefined}
							variant={props.variant as "default" | "card"}
							size={props.size as "sm" | "md" | "lg"}
							indeterminate={Boolean(props.indeterminate)}
							disabled={Boolean(props.disabled)}
							checked={showcaseVal}
							onChange={(event) => setShowcaseVal(event.target.checked)}
						/>
					</div>
				)}
				renderValue={() => ({
					checked: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("checkbox.examples.title")}
				lead={t("checkbox.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<ExampleBlock title={t("checkbox.examples.selectAll.title")}>
					<SelectAllExample />
				</ExampleBlock>

				<ExampleBlock title={t("checkbox.examples.card.title")}>
					<Checkbox
						variant="card"
						label={t("checkbox.examples.card.label")}
						description={t("checkbox.examples.card.description")}
						checked={cardVal}
						onChange={(event) => setCardVal(event.target.checked)}
					/>
					<ExampleValue name="checked" value={cardVal} />
				</ExampleBlock>

				<ExampleBlock title={t("checkbox.examples.row.title")}>
					<div className="flex items-center gap-2 rounded-container border border-outline-variant px-3 py-2">
						<Checkbox
							aria-label={t("checkbox.examples.row.ariaLabel")}
							checked={rowVal}
							onChange={(event) => setRowVal(event.target.checked)}
						/>
						<span className="text-sm text-on-surface">{t("checkbox.examples.row.text")}</span>
					</div>
					<ExampleValue name="checked" value={rowVal} />
				</ExampleBlock>
			</ShowcasePanel>
		</div>
	);
}
