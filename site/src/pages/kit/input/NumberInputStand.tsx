import { useTranslation } from "@verstat/i18n";
import { NumberInput } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

function NumberInputPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: number | null) => void;
}): React.ReactElement {
	const [val, setVal] = useState<number | null>(500);

	const handleChange = (newVal: number | null): void => {
		setVal(newVal);
		onValueChange(newVal);
	};

	return (
		<div className="w-full max-w-sm">
			<NumberInput
				label={String(props.label)}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				variant={props.variant as "outlined" | "filled"}
				size={props.size as "sm" | "md" | "lg"}
				prefixText={props.prefixText ? String(props.prefixText) : undefined}
				suffixText={props.suffixText ? String(props.suffixText) : undefined}
				step={Number(props.step) || 1}
				multipleOf={Number(props.multipleOf) || undefined}
				min={props.min !== undefined && props.min !== "" ? Number(props.min) : undefined}
				max={props.max !== undefined && props.max !== "" ? Number(props.max) : undefined}
				showSteppers={props.showSteppers as boolean}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				fullWidth={props.fullWidth as boolean}
				value={val}
				onChange={handleChange}
			/>
		</div>
	);
}

export default function NumberInputStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [numericValue, setNumericValue] = useState<number | null>(500);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("numberInput.sample.label"),
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: "0",
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("numberInput.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["outlined", "filled"],
				defaultValue: "outlined",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "step",
				type: "number",
				label: "step",
				defaultValue: 50,
			},
			{
				name: "multipleOf",
				type: "number",
				label: "multipleOf",
				defaultValue: 0.01,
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
				defaultValue: 10000,
			},
			{
				name: "prefixText",
				type: "input",
				label: "prefixText",
				defaultValue: "₴",
			},
			{
				name: "suffixText",
				type: "input",
				label: "suffixText",
				defaultValue: t("numberInput.sample.suffixText"),
			},
			{
				name: "showSteppers",
				type: "switch",
				label: "showSteppers",
				defaultValue: true,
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
			{
				name: "fullWidth",
				type: "switch",
				label: "fullWidth",
				defaultValue: true,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="NumberInput" lead={t("numberInput.lead")} component="number-input" />

			<ComponentShowcase
				title="NumberInput"
				description={t("numberInput.description")}
				controls={controls}
				renderPreview={(props) => (
					<NumberInputPreview props={props} onValueChange={setNumericValue} />
				)}
				renderValue={() => ({
					value: numericValue,
					type: numericValue === null ? "null" : typeof numericValue,
				})}
			/>
		</div>
	);
}
