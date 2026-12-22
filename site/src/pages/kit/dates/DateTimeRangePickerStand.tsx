import { useTranslation } from "@verstat/i18n";
import {
	type DateTimeRange,
	DateTimeRangePicker,
	type DateTimeRangeValue,
	useDateFormatter,
} from "@verstat/ui";
import {
	endOfDayUtc,
	isSemanticPeriod,
	SemanticPeriod,
	startOfDayUtc,
	toIsoDateTime,
	toTimeString,
} from "@verstat/values";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** The value of the picker with periods: a key or a pair. */
type Period = DateTimeRangeValue | null;
/** The value of the picker without periods: only a pair. */
type Range = DateTimeRange | null;

/** The current value: the key of a period, or both bounds. */
function ValueDisplay({ value }: { value: Period }): React.ReactElement {
	if (isSemanticPeriod(value)) {
		return (
			<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant overflow-x-auto">
				<span className="text-on-surface-variant/60 mr-1.5">period:</span>
				<span className="text-primary font-bold">"{value}"</span>
			</div>
		);
	}
	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant overflow-x-auto space-y-0.5">
			<div>
				<span className="text-on-surface-variant/60 mr-1.5">start:</span>
				<span className={value ? "text-primary font-bold" : "text-on-surface-variant/40 italic"}>
					{value?.[0] ?? "null"}
				</span>
			</div>
			<div>
				<span className="text-on-surface-variant/60 mr-1.5">end:</span>
				<span className={value ? "text-primary font-bold" : "text-on-surface-variant/40 italic"}>
					{value?.[1] ?? "null"}
				</span>
			</div>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and goes up as a copy, for the block of the value. */
function DateTimeRangePickerPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: Period) => void;
}): React.ReactElement {
	const [val, setVal] = useState<Period>(SemanticPeriod.ThisWeek);

	const handleChange = (v: Period): void => {
		setVal(v);
		onValueChange(v);
	};

	const months = props.numberOfMonths === "auto" ? "auto" : (Number(props.numberOfMonths) as 1 | 2);
	const maxRangeDays = Number(props.maxRangeDays) || undefined;
	// Without periods the value is only a pair: the picker without `periods` doesn't take a key
	// chosen before.
	const valueProps = props.periods
		? { periods: true as const, value: val, onChange: handleChange }
		: { value: isSemanticPeriod(val) ? null : val, onChange: handleChange };

	return (
		<div className="w-full max-w-sm">
			<DateTimeRangePicker
				{...valueProps}
				label={String(props.label)}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				startLabel={props.startLabel ? String(props.startLabel) : undefined}
				endLabel={props.endLabel ? String(props.endLabel) : undefined}
				separator={props.separator ? String(props.separator) : undefined}
				numberOfMonths={months}
				maxRangeDays={maxRangeDays}
				minDate={props.minDate ? toIsoDateTime(String(props.minDate)) : undefined}
				maxDate={props.maxDate ? toIsoDateTime(String(props.maxDate)) : undefined}
				defaultStartTime={
					props.defaultStartTime ? toTimeString(String(props.defaultStartTime)) : undefined
				}
				defaultEndTime={
					props.defaultEndTime ? toTimeString(String(props.defaultEndTime)) : undefined
				}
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

export default function DateTimeRangePickerStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const { timeZone } = useDateFormatter();
	const [showcaseVal, setShowcaseVal] = useState<Period>(SemanticPeriod.ThisWeek);
	const [periodsVal, setPeriodsVal] = useState<Period>(SemanticPeriod.Last7Days);
	const [ownListVal, setOwnListVal] = useState<Period>(null);
	const [limitedPeriodsVal, setLimitedPeriodsVal] = useState<Period>(null);
	// In UTC, as the picker gives the bounds out: 10:00 and 19:00 on the clock of Kyiv, in summer.
	const [basicVal, setBasicVal] = useState<Range>([
		toIsoDateTime("2026-07-20T07:00:00.000Z"),
		toIsoDateTime("2026-07-21T16:00:00.000Z"),
	]);
	const [limitedVal, setLimitedVal] = useState<Range>(null);
	const [boundedVal, setBoundedVal] = useState<Range>(null);
	const [workdayVal, setWorkdayVal] = useState<Range>(null);
	const [errorVal, setErrorVal] = useState<Range>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "periods",
				type: "switch",
				label: t("dateTimeRangePicker.controls.periods"),
				defaultValue: true,
			},
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("dateTimeRangePicker.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("dateTimeRangePicker.sample.helperText"),
			},
			{ name: "errorMessage", type: "input", label: "errorMessage", defaultValue: "" },
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: t("dateTimeRangePicker.sample.placeholder"),
			},
			{
				name: "startLabel",
				type: "input",
				label: "startLabel",
				defaultValue: t("dateTimeRangePicker.sample.startLabel"),
			},
			{
				name: "endLabel",
				type: "input",
				label: "endLabel",
				defaultValue: t("dateTimeRangePicker.sample.endLabel"),
			},
			{ name: "separator", type: "input", label: "separator", defaultValue: " — " },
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
				name: "numberOfMonths",
				type: "select",
				label: t("dateTimeRangePicker.controls.numberOfMonths"),
				options: ["auto", "1", "2"],
				defaultValue: "auto",
			},
			{
				name: "minuteStep",
				type: "select",
				label: "minuteStep",
				options: ["1", "5", "10", "15", "30"],
				defaultValue: "15",
			},
			{
				name: "maxRangeDays",
				type: "number",
				label: t("dateTimeRangePicker.controls.maxRangeDays"),
				defaultValue: 0,
			},
			{
				name: "minDate",
				type: "datetime",
				label: t("dateTimeRangePicker.controls.minDate"),
				defaultValue: "",
			},
			{
				name: "maxDate",
				type: "datetime",
				label: t("dateTimeRangePicker.controls.maxDate"),
				defaultValue: "",
			},
			{
				name: "defaultStartTime",
				type: "time",
				label: t("dateTimeRangePicker.controls.defaultStartTime"),
				defaultValue: "00:00",
			},
			{
				name: "defaultEndTime",
				type: "time",
				label: t("dateTimeRangePicker.controls.defaultEndTime"),
				defaultValue: "23:59",
			},
			{
				name: "clearable",
				type: "switch",
				label: t("dateTimeRangePicker.controls.clearable"),
				defaultValue: true,
			},
			{ name: "required", type: "switch", label: "required", defaultValue: false },
			{ name: "disabled", type: "switch", label: "disabled", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="DateTimeRangePicker"
				lead={<InlineText text={t("dateTimeRangePicker.lead")} />}
				component="date-time-range-picker"
			/>

			<ComponentShowcase
				title="DateTimeRangePicker"
				description={t("dateTimeRangePicker.description")}
				controls={controls}
				renderPreview={(props) => (
					<DateTimeRangePickerPreview props={props} onValueChange={setShowcaseVal} />
				)}
				renderValue={() =>
					isSemanticPeriod(showcaseVal)
						? { period: showcaseVal }
						: { start: showcaseVal?.[0] ?? null, end: showcaseVal?.[1] ?? null }
				}
			/>

			<ShowcasePanel
				title={t("dateTimeRangePicker.examples.title")}
				lead={t("dateTimeRangePicker.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.periods")}
						periods
						value={periodsVal}
						onChange={setPeriodsVal}
						clearable
						helperText={t("dateTimeRangePicker.examples.periodsHint")}
					/>
					<ValueDisplay value={periodsVal} />
				</div>

				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.ownList")}
						periods={[SemanticPeriod.Today, SemanticPeriod.ThisWeek, SemanticPeriod.ThisMonth]}
						value={ownListVal}
						onChange={setOwnListVal}
						clearable
					/>
					<ValueDisplay value={ownListVal} />
				</div>

				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.limitedPeriods")}
						periods
						value={limitedPeriodsVal}
						onChange={setLimitedPeriodsVal}
						maxRangeDays={31}
						helperText={t("dateTimeRangePicker.examples.limitedPeriodsHint")}
					/>
					<ValueDisplay value={limitedPeriodsVal} />
				</div>

				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.basic")}
						value={basicVal}
						onChange={setBasicVal}
					/>
					<ValueDisplay value={basicVal} />
				</div>

				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.limited")}
						value={limitedVal}
						onChange={setLimitedVal}
						maxRangeDays={7}
						clearable
					/>
					<ValueDisplay value={limitedVal} />
				</div>

				<div className="space-y-2">
					{/* July of the tenant's zone, from the start of its first day to the end of its last. */}
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.bounded")}
						value={boundedVal}
						onChange={setBoundedVal}
						minDate={startOfDayUtc("2026-07-01", timeZone)}
						maxDate={endOfDayUtc("2026-07-31", timeZone)}
						helperText={t("dateTimeRangePicker.examples.boundedHint")}
					/>
					<ValueDisplay value={boundedVal} />
				</div>

				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.workday")}
						value={workdayVal}
						onChange={setWorkdayVal}
						defaultStartTime={toTimeString("09:00")}
						defaultEndTime={toTimeString("18:00")}
						helperText={t("dateTimeRangePicker.examples.workdayHint")}
					/>
					<ValueDisplay value={workdayVal} />
				</div>

				<div className="space-y-2">
					<DateTimeRangePicker
						label={t("dateTimeRangePicker.examples.withError")}
						value={errorVal}
						onChange={setErrorVal}
						errorMessage={t("dateTimeRangePicker.examples.required")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>
		</div>
	);
}
