import { useTranslation } from "@verstat/i18n";
import { ColorPicker } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * The current value: the code of the color and its swatch. The swatch is painted with the value
 * itself: a color the person picked is data here, not a style.
 */
function ValueDisplay({ value }: { value: string | null }): React.ReactElement {
	const { t } = useTranslation("kitInput");

	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant flex items-center gap-2">
			<span className="text-on-surface-variant/60">value:</span>
			<span className="text-primary font-bold">{value || t("colorPicker.empty")}</span>
			{value && (
				<span
					className="w-4 h-4 rounded-pill inline-block border border-outline-variant"
					style={{ backgroundColor: value }}
				/>
			)}
		</div>
	);
}

/** The preview of the showcase: the value lives here, and a copy goes up, for the block of the value. */
function ColorPickerPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: string | null) => void;
}): React.ReactElement {
	const [color, setColor] = useState<string | null>("#E53935");

	const handleChange = (val: string | null): void => {
		setColor(val);
		onValueChange(val);
	};

	return (
		<div className="w-full max-w-sm space-y-4">
			<ColorPicker
				value={color}
				onChange={handleChange}
				label={props.label ? String(props.label) : undefined}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				variant={props.variant as "outlined" | "filled"}
				size={props.size as "sm" | "md" | "lg"}
				clearable={Boolean(props.clearable)}
				required={Boolean(props.required)}
				disabled={Boolean(props.disabled)}
			/>
		</div>
	);
}

export default function ColorPickerStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [currentValue, setCurrentValue] = useState<string | null>("#E53935");
	const [customColor, setCustomColor] = useState<string | null>("#1E88E5");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("colorPicker.sample.label"),
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: t("colorPicker.sample.placeholder"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("colorPicker.sample.helperText"),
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
				name: "clearable",
				type: "switch",
				label: t("colorPicker.controls.clearable"),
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
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="ColorPicker" lead={t("colorPicker.lead")} component="color-picker" />

			<ComponentShowcase
				title="ColorPicker"
				description={t("colorPicker.description")}
				controls={controls}
				renderPreview={(props) => (
					<ColorPickerPreview props={props} onValueChange={setCurrentValue} />
				)}
				renderValue={() => ({
					value: currentValue,
				})}
			/>

			<ShowcasePanel
				title={t("colorPicker.examples.title")}
				lead={t("colorPicker.examples.lead")}
				className="space-y-6 max-w-md"
			>
				<div className="space-y-2">
					<h4 className="text-sm font-semibold text-on-surface">
						{t("colorPicker.examples.customTitle")}
					</h4>
					<ColorPicker
						label={t("colorPicker.examples.customLabel")}
						value={customColor}
						onChange={setCustomColor}
						palette={["#1E88E5", "#43A047", "#FDD835", "#E53935"]}
						clearable
					/>
					<ValueDisplay value={customColor} />
				</div>

				<div className="space-y-2">
					<h4 className="text-sm font-semibold text-on-surface">
						{t("colorPicker.examples.errorTitle")}
					</h4>
					<ColorPicker
						label={t("colorPicker.examples.errorLabel")}
						value={null}
						errorMessage={t("colorPicker.examples.errorMessage")}
						required
					/>
				</div>

				<div className="space-y-2">
					<h4 className="text-sm font-semibold text-on-surface">
						{t("colorPicker.examples.disabledTitle")}
					</h4>
					<ColorPicker label={t("colorPicker.examples.disabledLabel")} value="#8E24AA" disabled />
				</div>
			</ShowcasePanel>
		</div>
	);
}
