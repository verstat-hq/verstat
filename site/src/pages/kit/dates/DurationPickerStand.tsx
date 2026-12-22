import { useTranslation } from "@verstat/i18n";
import { DurationPicker } from "@verstat/ui";
import { type IsoDuration, toIsoDuration } from "@verstat/values";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** The current value. */
function ValueDisplay({ value }: { value: string | null | undefined }): React.ReactElement {
	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">isoDuration:</span>
			<span className={value ? "text-primary font-bold" : "text-on-surface-variant/40 italic"}>
				{value ?? "null"}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and goes up as a copy, for the block of the value. */
function DurationPickerPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: IsoDuration | null) => void;
}): React.ReactElement {
	const [val, setVal] = useState<IsoDuration | null>(toIsoDuration("PT1H30M"));

	const handleChange = (v: IsoDuration | null): void => {
		setVal(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<DurationPicker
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

export default function DurationPickerStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const [showcaseVal, setShowcaseVal] = useState<IsoDuration | null>(toIsoDuration("PT1H30M"));
	const [basicVal, setBasicVal] = useState<IsoDuration | null>(toIsoDuration("PT45M"));
	const [clearableVal, setClearableVal] = useState<IsoDuration | null>(toIsoDuration("PT2H"));

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("durationPicker.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("durationPicker.sample.helperText"),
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
				label: t("durationPicker.controls.clearable"),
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
				title="DurationPicker"
				lead={<InlineText text={t("durationPicker.lead")} />}
				component="duration-picker"
			/>

			<ComponentShowcase
				title="DurationPicker"
				description={t("durationPicker.description")}
				controls={controls}
				renderPreview={(props) => (
					<DurationPickerPreview props={props} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					isoDuration: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("durationPicker.examples.title")}
				lead={t("durationPicker.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<DurationPicker
						label={t("durationPicker.examples.basic")}
						value={basicVal}
						onChange={setBasicVal}
					/>
					<ValueDisplay value={basicVal} />
				</div>

				<div className="space-y-2">
					<DurationPicker
						label={t("durationPicker.examples.clearable")}
						value={clearableVal}
						onChange={setClearableVal}
						clearable
					/>
					<ValueDisplay value={clearableVal} />
				</div>
			</ShowcasePanel>
		</div>
	);
}
