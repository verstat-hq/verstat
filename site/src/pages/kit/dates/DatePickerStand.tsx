import { useTranslation } from "@verstat/i18n";
import { DatePicker } from "@verstat/ui";
import type { PlainDate } from "@verstat/values";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { BirthDateField } from "./date-picker/BirthDateField";
import { BirthDateFormExample } from "./date-picker/BirthDateFormExample";

/** The current value. */
function ValueDisplay({ value }: { value: PlainDate | null | undefined }): React.ReactElement {
	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">date:</span>
			<span className={value ? "text-primary font-bold" : "text-on-surface-variant/40 italic"}>
				{value ?? "null"}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and goes up as a copy, for the block of the value. */
function DatePickerPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: PlainDate | null) => void;
}): React.ReactElement {
	const [val, setVal] = useState<PlainDate | null>("2026-07-23" as PlainDate);

	const handleChange = (v: PlainDate | null): void => {
		setVal(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<DatePicker
				label={String(props.label)}
				value={val}
				onChange={handleChange}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				size={props.size as "sm" | "md" | "lg"}
				variant={props.variant as "input" | "inline"}
				clearable={props.clearable as boolean}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
			/>
		</div>
	);
}

export default function DatePickerStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const [showcaseVal, setShowcaseVal] = useState<PlainDate | null>("2026-07-23" as PlainDate);
	const [basicVal, setBasicVal] = useState<PlainDate | null>("2026-08-01" as PlainDate);
	const [clearableVal, setClearableVal] = useState<PlainDate | null>("2026-07-25" as PlainDate);
	const [errorVal, setErrorVal] = useState<PlainDate | null>(null);
	const [birthDateVal, setBirthDateVal] = useState<PlainDate | null>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("datePicker.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("datePicker.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: t("datePicker.sample.placeholder"),
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["input", "inline"],
				defaultValue: "input",
			},
			{
				name: "clearable",
				type: "switch",
				label: t("datePicker.controls.clearable"),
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
			<StandHeader
				title="DatePicker"
				lead={<InlineText text={t("datePicker.lead")} />}
				component="date-picker"
			/>

			<ComponentShowcase
				title="DatePicker"
				description={t("datePicker.description")}
				controls={controls}
				renderPreview={(props) => (
					<DatePickerPreview props={props} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					date: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("datePicker.examples.title")}
				lead={t("datePicker.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<DatePicker
						label={t("datePicker.examples.basic")}
						value={basicVal}
						onChange={setBasicVal}
					/>
					<ValueDisplay value={basicVal} />
				</div>

				<div className="space-y-2">
					<DatePicker
						label={t("datePicker.examples.clearable")}
						value={clearableVal}
						onChange={setClearableVal}
						clearable
					/>
					<ValueDisplay value={clearableVal} />
				</div>

				<div className="space-y-2">
					<DatePicker
						label={t("datePicker.examples.withError")}
						value={errorVal}
						onChange={setErrorVal}
						errorMessage={t("datePicker.examples.required")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>

				<div className="space-y-2">
					<BirthDateField
						label={t("datePicker.examples.birthDate")}
						helperText={t("datePicker.examples.birthDateHint")}
						value={birthDateVal}
						onChange={setBirthDateVal}
					/>
					<ValueDisplay value={birthDateVal} />
				</div>
			</ShowcasePanel>

			<ShowcasePanel title={t("datePicker.form.title")} lead={t("datePicker.form.lead")}>
				<BirthDateFormExample />
			</ShowcasePanel>
		</div>
	);
}
