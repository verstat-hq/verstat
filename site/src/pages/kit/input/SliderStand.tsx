import { useTranslation } from "@verstat/i18n";
import { Slider } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

function SliderPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: number) => void;
}): React.ReactElement {
	const [val, setVal] = useState<number>(50);

	const handleChange = (newVal: number): void => {
		setVal(newVal);
		onValueChange(newVal);
	};

	return (
		<div className="w-full max-w-md p-2">
			<Slider
				value={val}
				onChange={handleChange}
				label={props.label ? String(props.label) : undefined}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				min={Number(props.min ?? 0)}
				max={Number(props.max ?? 100)}
				step={Number(props.step ?? 1)}
				showInput={Boolean(props.showInput)}
				showValue={Boolean(props.showValue)}
				size={props.size as "sm" | "md" | "lg"}
				required={Boolean(props.required)}
				disabled={Boolean(props.disabled)}
			/>
		</div>
	);
}

export default function SliderStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [currentValue, setCurrentValue] = useState<number>(50);
	const [coeff, setCoeff] = useState<number>(1.2);
	const [duration, setDuration] = useState<number>(60);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("slider.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("slider.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "min",
				type: "number",
				label: "min",
				defaultValue: 0,
			},
			{
				name: "max",
				type: "number",
				label: "max",
				defaultValue: 100,
			},
			{
				name: "step",
				type: "number",
				label: "step",
				defaultValue: 5,
			},
			{
				name: "showInput",
				type: "switch",
				label: t("slider.controls.showInput"),
				defaultValue: true,
			},
			{
				name: "showValue",
				type: "switch",
				label: t("slider.controls.showValue"),
				defaultValue: true,
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "required",
				type: "switch",
				label: "required",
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
			<StandHeader title="Slider" lead={t("slider.lead")} component="slider" />

			<ComponentShowcase
				title="Slider"
				description={t("slider.description")}
				controls={controls}
				renderPreview={(props) => <SliderPreview props={props} onValueChange={setCurrentValue} />}
				renderValue={() => ({
					value: currentValue,
				})}
			/>

			<ShowcasePanel
				title={t("slider.examples.title")}
				lead={t("slider.examples.lead")}
				className="space-y-6 max-w-md"
			>
				<div className="space-y-2">
					<Slider
						label={t("slider.examples.multiplier")}
						min={0.5}
						max={2.0}
						step={0.1}
						value={coeff}
						onChange={setCoeff}
						formatValue={(v) => `×${v.toFixed(1)}`}
						showInput
					/>
				</div>

				<div className="space-y-2">
					<Slider
						label={t("slider.examples.duration")}
						min={15}
						max={180}
						step={15}
						value={duration}
						onChange={setDuration}
						formatValue={(v) => t("slider.examples.minutes", { value: v })}
						showInput
					/>
				</div>

				<div className="space-y-2">
					<Slider
						label={t("slider.examples.error")}
						min={0}
						max={100}
						value={85}
						errorMessage={t("slider.examples.errorMessage")}
					/>
				</div>

				<div className="space-y-2">
					<Slider
						label={t("slider.examples.disabled")}
						min={0}
						max={100}
						value={40}
						disabled
						showInput
					/>
				</div>
			</ShowcasePanel>
		</div>
	);
}
