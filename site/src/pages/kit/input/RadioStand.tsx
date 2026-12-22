import { useTranslation } from "@verstat/i18n";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { ClearableRadioExample } from "./radio/ClearableRadioExample";
import type { DeliveryOption } from "./radio/delivery-option";
import { RadioSetPreview } from "./radio/RadioSetPreview";
import { RadioWithFieldExample } from "./radio/RadioWithFieldExample";
import { ExampleBlock } from "./shared/ExampleBlock";

export default function RadioStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState("pickup");

	const options = useMemo<DeliveryOption[]>(
		() => [
			{
				id: "pickup",
				label: t("radio.delivery.pickup.label"),
				description: t("radio.delivery.pickup.description"),
				count: 148,
			},
			{
				id: "courier",
				label: t("radio.delivery.courier.label"),
				description: t("radio.delivery.courier.description"),
				count: 37,
			},
			{
				id: "locker",
				label: t("radio.delivery.locker.label"),
				description: t("radio.delivery.locker.description"),
				count: 9,
			},
		],
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("radio.delivery.pickup.label"),
			},
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: t("radio.delivery.pickup.description"),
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
				label: t("radio.controls.showCount"),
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
			<StandHeader title="Radio" lead={t("radio.lead")} component="radio" />

			<ComponentShowcase
				title="Radio"
				description={t("radio.description")}
				controls={controls}
				renderPreview={(props) => (
					<RadioSetPreview
						settings={props}
						options={options}
						value={showcaseVal}
						onValueChange={setShowcaseVal}
					/>
				)}
				renderValue={() => ({
					value: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("radio.examples.title")}
				lead={t("radio.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<ExampleBlock title={t("radio.examples.field.title")}>
					<RadioWithFieldExample options={options} />
				</ExampleBlock>

				<ExampleBlock title={t("radio.examples.clearable.title")}>
					<ClearableRadioExample options={options} />
				</ExampleBlock>
			</ShowcasePanel>
		</div>
	);
}
