import { useTranslation } from "@verstat/i18n";
import { DateTimePicker, useDateFormatter } from "@verstat/ui";
import type { IsoDateTime } from "@verstat/values";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { EventRecordExample } from "./date-time-picker/EventRecordExample";

/** The current value. */
function ValueDisplay({ value }: { value: IsoDateTime | null | undefined }): React.ReactElement {
	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant overflow-x-auto">
			<span className="text-on-surface-variant/60 mr-1.5">isoDateTime:</span>
			<span className={value ? "text-primary font-bold" : "text-on-surface-variant/40 italic"}>
				{value ?? "null"}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and goes up as a copy, for the block of the value. */
function DateTimePickerPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: IsoDateTime | null) => void;
}): React.ReactElement {
	// 14:30 on the clock of Kyiv, in summer: the picker gives out a moment in UTC.
	const [val, setVal] = useState<IsoDateTime | null>("2026-07-23T11:30:00.000Z" as IsoDateTime);

	const handleChange = (v: IsoDateTime | null): void => {
		setVal(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<DateTimePicker
				label={String(props.label)}
				value={val}
				onChange={handleChange}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				timePickerLabel={props.timePickerLabel ? String(props.timePickerLabel) : undefined}
				size={props.size as "sm" | "md" | "lg"}
				variant={props.variant as "input" | "inline"}
				minuteStep={Number(props.minuteStep) as 1 | 5 | 10 | 15 | 30}
				clearable={props.clearable as boolean}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
			/>
		</div>
	);
}

export default function DateTimePickerStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const { timeZone } = useDateFormatter();
	// The moments are in UTC, as the picker gives them out: 14:30, 09:00 and 14:15 on the clock of
	// Kyiv, in summer.
	const [showcaseVal, setShowcaseVal] = useState<IsoDateTime | null>(
		"2026-07-23T11:30:00.000Z" as IsoDateTime,
	);
	const [basicVal, setBasicVal] = useState<IsoDateTime | null>(
		"2026-07-24T06:00:00.000Z" as IsoDateTime,
	);
	const [clearableVal, setClearableVal] = useState<IsoDateTime | null>(
		"2026-07-25T11:15:00.000Z" as IsoDateTime,
	);
	const [errorVal, setErrorVal] = useState<IsoDateTime | null>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("dateTimePicker.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("dateTimePicker.sample.helperText"),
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
				defaultValue: t("dateTimePicker.sample.placeholder"),
			},
			{
				name: "timePickerLabel",
				type: "input",
				label: "timePickerLabel",
				defaultValue: t("dateTimePicker.sample.timePickerLabel"),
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
				name: "minuteStep",
				type: "select",
				label: "minuteStep",
				options: ["1", "5", "10", "15", "30"],
				defaultValue: "15",
			},
			{
				name: "clearable",
				type: "switch",
				label: t("dateTimePicker.controls.clearable"),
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
				title="DateTimePicker"
				lead={<InlineText text={t("dateTimePicker.lead")} />}
				component="date-time-picker"
			/>

			<ComponentShowcase
				title="DateTimePicker"
				description={t("dateTimePicker.description", { timeZone })}
				controls={controls}
				renderPreview={(props) => (
					<DateTimePickerPreview props={props} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					isoDateTime: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("dateTimePicker.examples.title")}
				lead={t("dateTimePicker.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<DateTimePicker
						label={t("dateTimePicker.examples.basic")}
						value={basicVal}
						onChange={setBasicVal}
					/>
					<ValueDisplay value={basicVal} />
				</div>

				<div className="space-y-2">
					<DateTimePicker
						label={t("dateTimePicker.examples.clearable")}
						value={clearableVal}
						onChange={setClearableVal}
						clearable
						minuteStep={15}
					/>
					<ValueDisplay value={clearableVal} />
				</div>

				<div className="space-y-2">
					<DateTimePicker
						label={t("dateTimePicker.examples.withError")}
						value={errorVal}
						onChange={setErrorVal}
						errorMessage={t("dateTimePicker.examples.required")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>

			<ShowcasePanel
				title={t("dateTimePicker.record.title")}
				lead={t("dateTimePicker.record.lead")}
			>
				<EventRecordExample />
			</ShowcasePanel>
		</div>
	);
}
