import { useTranslation } from "@verstat/i18n";
import { AutoResizeTextarea, Textarea } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

function TextareaPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: string) => void;
}): React.ReactElement {
	const [text, setText] = useState("");

	const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
		setText(e.target.value);
		onValueChange(e.target.value);
	};

	return (
		<div className="w-full max-w-sm">
			<Textarea
				label={String(props.label)}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				variant={props.variant as "outlined" | "filled"}
				size={props.size as "sm" | "md" | "lg"}
				minRows={Number(props.minRows) || 1}
				maxRows={Number(props.maxRows) || 6}
				maxLength={props.maxLength ? Number(props.maxLength) : undefined}
				showCharacterCount={props.showCharacterCount as boolean}
				clearable={props.clearable as boolean}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				fullWidth={props.fullWidth as boolean}
				value={text}
				onChange={handleChange}
			/>
		</div>
	);
}

export default function TextareaStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [textValue, setTextValue] = useState("");
	const [aliasValue, setAliasValue] = useState("");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("textarea.sample.label"),
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: t("textarea.sample.placeholder"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("textarea.sample.helperText"),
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
				name: "minRows",
				type: "number",
				label: "minRows",
				defaultValue: 1,
			},
			{
				name: "maxRows",
				type: "number",
				label: "maxRows",
				defaultValue: 6,
			},
			{
				name: "maxLength",
				type: "number",
				label: "maxLength",
				defaultValue: 300,
			},
			{
				name: "showCharacterCount",
				type: "switch",
				label: "showCharacterCount",
				defaultValue: true,
			},
			{
				name: "clearable",
				type: "switch",
				label: "clearable",
				defaultValue: false,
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
			<StandHeader title="Textarea" lead={t("textarea.lead")} component="textarea" />

			<ComponentShowcase
				title="Textarea"
				description={t("textarea.description")}
				controls={controls}
				renderPreview={(props) => <TextareaPreview props={props} onValueChange={setTextValue} />}
				renderValue={() => ({
					value: textValue,
					length: textValue.length,
					lineCount: textValue ? textValue.split("\n").length : 0,
				})}
			/>

			{/* The second name of the same component. */}
			<ShowcasePanel
				title="AutoResizeTextarea"
				lead={t("textarea.alias.lead")}
				className="space-y-3"
			>
				<div className="w-full max-w-sm">
					<AutoResizeTextarea
						label={t("textarea.alias.label")}
						placeholder={t("textarea.alias.placeholder")}
						minRows={2}
						maxRows={5}
						value={aliasValue}
						onChange={(e) => setAliasValue(e.target.value)}
					/>
				</div>
				<p className="flex flex-wrap items-center gap-2 font-mono text-xs text-on-surface-variant">
					<code>AutoResizeTextarea === Textarea</code>
					<span aria-hidden="true">→</span>
					<code className="font-bold text-primary">{String(AutoResizeTextarea === Textarea)}</code>
				</p>
			</ShowcasePanel>
		</div>
	);
}
