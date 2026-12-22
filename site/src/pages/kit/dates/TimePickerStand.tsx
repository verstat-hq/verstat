import { useTranslation } from "@verstat/i18n";
import { TimePicker } from "@verstat/ui";
import type { TimeString } from "@verstat/values";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** The current value. */
function ValueDisplay({ value }: { value: TimeString | null | undefined }): React.ReactElement {
	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">time:</span>
			<span className={value ? "text-primary font-bold" : "text-on-surface-variant/40 italic"}>
				{value ?? "null"}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and goes up as a copy, for the block of the value. */
function TimePickerPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: TimeString | null) => void;
}): React.ReactElement {
	const [val, setVal] = useState<TimeString | null>("14:30" as TimeString);

	const handleChange = (v: TimeString | null): void => {
		setVal(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<TimePicker
				label={String(props.label)}
				value={val}
				onChange={handleChange}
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

export default function TimePickerStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const [showcaseVal, setShowcaseVal] = useState<TimeString | null>("14:30" as TimeString);
	const [basicVal, setBasicVal] = useState<TimeString | null>("09:00" as TimeString);
	const [clearableVal, setClearableVal] = useState<TimeString | null>("16:45" as TimeString);
	const [errorVal, setErrorVal] = useState<TimeString | null>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("timePicker.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("timePicker.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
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
				label: t("timePicker.controls.clearable"),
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
				title="TimePicker"
				lead={<InlineText text={t("timePicker.lead")} />}
				component="time-picker"
			/>

			<ComponentShowcase
				title="TimePicker"
				description={t("timePicker.description")}
				controls={controls}
				renderPreview={(props) => (
					<TimePickerPreview props={props} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					time: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("timePicker.examples.title")}
				lead={t("timePicker.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<TimePicker
						label={t("timePicker.examples.basic")}
						value={basicVal}
						onChange={setBasicVal}
					/>
					<ValueDisplay value={basicVal} />
				</div>

				<div className="space-y-2">
					<TimePicker
						label={t("timePicker.examples.clearable")}
						value={clearableVal}
						onChange={setClearableVal}
						clearable
						minuteStep={15}
					/>
					<ValueDisplay value={clearableVal} />
				</div>

				<div className="space-y-2">
					<TimePicker
						label={t("timePicker.examples.withError")}
						value={errorVal}
						onChange={setErrorVal}
						errorMessage={t("timePicker.examples.required")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>
		</div>
	);
}
