import { useTranslation } from "@verstat/i18n";
import { Input } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

/** The preview, with the value of the field followed. */
function InputPreview({
	props,
	value,
	onValueChange,
}: {
	props: Record<string, unknown>;
	value: string;
	onValueChange: (value: string) => void;
}): React.ReactElement {
	return (
		<div className="w-full max-w-sm">
			<Input
				variant={props.variant as "outlined"}
				size={props.size as "md"}
				type={String(props.type)}
				label={String(props.label)}
				required={props.required as boolean}
				placeholder={String(props.placeholder)}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				showPasswordToggle={props.showPasswordToggle as boolean}
				clearable={props.clearable as boolean}
				value={value}
				disabled={props.disabled as boolean}
				fullWidth={props.fullWidth as boolean}
				onChange={(e) => onValueChange(e.target.value)}
			/>
		</div>
	);
}

export default function InputStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [inputValue, setInputValue] = useState("");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("input.sample.label"),
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: t("input.sample.placeholder"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("input.sample.helperText"),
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
				name: "type",
				type: "select",
				label: "type",
				options: ["text", "password", "email", "number"],
				defaultValue: "text",
			},
			{
				name: "showPasswordToggle",
				type: "switch",
				label: "showPasswordToggle",
				defaultValue: true,
			},
			{
				name: "clearable",
				type: "switch",
				label: "clearable",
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
			<StandHeader title="Input" lead={t("input.lead")} component="input" />

			<ComponentShowcase
				title="Input"
				description={t("input.description")}
				controls={controls}
				renderPreview={(props) => (
					<InputPreview props={props} value={inputValue} onValueChange={setInputValue} />
				)}
				renderValue={() => ({
					value: inputValue,
					length: inputValue.length,
				})}
			/>
		</div>
	);
}
