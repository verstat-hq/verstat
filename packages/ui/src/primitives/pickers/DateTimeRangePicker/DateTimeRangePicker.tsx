import { useTranslation } from "@verstat/i18n";
import {
	type IsoDateTime,
	type PlainDate,
	SEMANTIC_PERIODS,
	type SemanticPeriod,
	semanticPeriodDays,
	type TimeString,
	todayInZone,
	utcToZonedParts,
} from "@verstat/values";
import { differenceInCalendarDays, startOfMonth, subMonths } from "date-fns";
import { CalendarClock, ChevronDown, XCircle } from "lucide-react";
import type React from "react";
import { useEffect, useId, useMemo, useState } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { DateFormatterProvider, useDateFormatter } from "../../../utils/use-date-formatter.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { Input } from "../../controls/Input/index.js";
import { CalendarGrid } from "../CalendarGrid/index.js";
import { DatePicker } from "../DatePicker/index.js";
import {
	type DateTimeRange,
	type DateTimeRangeValue,
	draftToRangeValue,
	jsDateToPlainDate,
	periodToDraft,
	plainDateToJsDate,
	type RangeDraft,
	type RangeEdge,
	sameRangeValue,
	useRangeDraft,
	valueToDraft,
} from "../internal/range-draft.js";
import { PickerWrapper } from "../PickerWrapper/index.js";
import { TimePicker } from "../TimePicker/index.js";
import { SemanticPeriodList } from "./SemanticPeriodList.js";
import { useDateTimeRangeText } from "./use-date-time-range-text.js";

export type { DateTimeRange, DateTimeRangeValue } from "../internal/range-draft.js";

interface DateTimeRangePickerBaseProps extends FormFieldProps {
	/**
	 * The time zone of the picker: of its text, its wall clock, its periods and its today. By
	 * default, the one of DateFormatterProvider, and where none is set, the device's
	 */
	timeZone?: string;
	/** The lower bound of the choice (brought to the start of its day in the tenant's zone) */
	minDate?: IsoDateTime | null;
	/** The upper bound of the choice (brought to the end of its day in the tenant's zone) */
	maxDate?: IsoDateTime | null;
	/** Days disabled by a function of its own; the Date is a cell of the calendar, not a moment */
	disabledDates?: (date: Date) => boolean;
	/** The greatest width of a period, in calendar days; 0 is no limit (the default) */
	maxRangeDays?: number;
	/**
	 * The step of the minutes in both selectors of the time (15 by default).
	 *
	 * `1` means "any minute": the list becomes complete rather than a handy set of marks. It is for
	 * a time recorded as it happened, not scheduled: an event happened at 14:37, and rounding to the
	 * nearest five minutes already distorts a record that is consulted later to settle a dispute.
	 */
	minuteStep?: 1 | 5 | 10 | 15 | 30;
	/** The time of the start for an empty value (by default "00:00": whole days) */
	defaultStartTime?: TimeString;
	/** The time of the end for an empty value (by default "23:59": whole days) */
	defaultEndTime?: TimeString;
	/** The button that clears the trigger field */
	clearable?: boolean;
	/** The placeholder while the value is empty */
	placeholder?: string;
	/** The placeholder of the fields of the date in the head of the panel */
	dateFieldPlaceholder?: string;
	/** The label of the left bound */
	startLabel?: string;
	/** The label of the right bound */
	endLabel?: string;
	/** The separator of the bounds in the text of the trigger */
	separator?: string;
	/** Months in the grid: "auto" is 2 on a desktop and 1 on a phone */
	numberOfMonths?: 1 | 2 | "auto";
	/** The variant: "input" or "inline" */
	variant?: "input" | "inline";
	/** The size of the field */
	size?: ControlSize;
	/** A CSS class */
	className?: string;
}

/** The picker without semantic periods: the value is only a pair of bounds. */
export interface DateTimeRangePickerDatesProps extends DateTimeRangePickerBaseProps {
	periods?: false;
	/** The selected period: both bounds in ISO 8601 */
	value?: DateTimeRange | null;
	/** Called only on "Apply" (and with null on the button that clears) */
	onChange?: (value: DateTimeRange | null) => void;
}

/** The picker with semantic periods: the value is the key of a period, or a pair of bounds. */
export interface DateTimeRangePickerPeriodsProps extends DateTimeRangePickerBaseProps {
	/**
	 * The semantic periods in the panel: `true` is the whole list, an array is a list of one's own,
	 * in its order. A period that doesn't fit into `maxRangeDays`, `minDate` or `maxDate` is not
	 * offered.
	 */
	periods: true | readonly SemanticPeriod[];
	/** The key of a period ("this week") or a pair of bounds in ISO 8601 */
	value?: DateTimeRangeValue | null;
	/**
	 * Called only on "Apply" (and with null on the button that clears). A chosen period comes as
	 * its key; if the date or the time was corrected after the choice, as a pair.
	 */
	onChange?: (value: DateTimeRangeValue | null) => void;
}

export type DateTimeRangePickerProps =
	DateTimeRangePickerDatesProps | DateTimeRangePickerPeriodsProps;

/**
 * The paddings of the fields in the head of the panel: 8 px between the text and an icon, not the
 * 12 of the kit's fields.
 *
 * A date and a time stand in one row of a phone, where the text of a field is 16 px: with 12 px the
 * time lost its last digit, and a wider field would cut the date next to it on a screen of 360 px.
 * The text of a field in Vuetify is nearer to its icon than the icon to the border too, 6 px to 12;
 * 8 is that on the grid of 4.
 */
const HEAD_FIELD_PADDING = "pl-9 pr-9";

/**
 * The first month of the grid on opening.
 *
 * An empty value opens on the month of today, in the zone of the picker, and a pair of dates on the
 * month of its start. A period opens on the month of today, if today is inside the period, and
 * otherwise on the month of its end: "this year" shows the current month, not January. With two
 * months in the grid, that month stands on the right if the period began earlier, so that both the
 * start and today are seen.
 */
function firstVisibleMonth(draft: RangeDraft, today: PlainDate, months: number): Date {
	const todayCell = plainDateToJsDate(today);
	if (!draft.period || !draft.startDate || !draft.endDate) {
		return startOfMonth(draft.startDate ?? todayCell);
	}
	const focus =
		todayCell >= draft.startDate && todayCell <= draft.endDate ? todayCell : draft.endDate;
	const focusMonth = startOfMonth(focus);
	return months === 2 && draft.startDate < focusMonth ? subMonths(focusMonth, 1) : focusMonth;
}

/**
 * DateTimeRangePicker — the control of a period with an exact time of both bounds.
 * It takes and gives a pair of `IsoDateTime`, and works with the wall clock of the tenant inside.
 *
 * The panel is a composition of ready controls: in its head, a `DatePicker` and a `TimePicker` for
 * each bound (each with its own popup panel and its own value), and under them the calendar of the
 * range, always visible. Bounds chosen "the wrong way round" swap places by themselves (an
 * auto-swap by the moment).
 *
 * With the prop `periods`, the panel gets a list of semantic periods — a column on the left on a
 * desktop, a row over the fields on a phone — and the value can be the key of a period. The key
 * keeps the meaning: "this week" is still this week tomorrow. The field writes the name and the
 * dates: "This week · 05.10 – 11.10".
 */
export function DateTimeRangePicker(props: DateTimeRangePickerProps): React.ReactElement {
	const {
		value,
		onChange,
		periods,
		timeZone: customTimeZone,
		minDate,
		maxDate,
		disabledDates,
		maxRangeDays = 0,
		minuteStep = 15,
		defaultStartTime,
		defaultEndTime,
		clearable = false,
		placeholder: placeholderProp,
		dateFieldPlaceholder: dateFieldPlaceholderProp,
		startLabel: startLabelProp,
		endLabel: endLabelProp,
		separator = " — ",
		numberOfMonths = "auto",
		variant = "input",
		size = "md",
		className,
		// FormFieldProps
		label,
		helperText,
		errorMessage,
		disabled: ownDisabled,
		required,
		fullWidth,
		containerClassName,
		id,
	} = props;
	// Without `periods` the draft never gets a key, so a key won't reach a handler that expects only
	// a pair: the type narrows the props, not this call.
	const emit = onChange as ((next: DateTimeRangeValue | null) => void) | undefined;

	// A field is disabled by the `FormField` around it too.
	const formField = useFormField();
	const disabled = ownDisabled || formField?.disabled;
	const generatedId = useId();
	// The id given goes to the field, so that a label of the form points at it.
	const fieldId = id ?? generatedId;
	const formatter = useDateFormatter();
	const { t } = useTranslation("ui");
	const placeholder = placeholderProp ?? t("dateTimeRangePicker.placeholder");
	const dateFieldPlaceholder = dateFieldPlaceholderProp ?? t("datePicker.placeholder");
	const startLabel = startLabelProp ?? t("dateTimeRangePicker.start");
	const endLabel = endLabelProp ?? t("dateTimeRangePicker.end");
	const isMobile = useLayoutMode() === "mobile";
	const activeTimeZone = customTimeZone ?? formatter.timeZone;
	// The tenant's today for this render: the keys in the field and in the list unfold from it.
	const today = todayInZone(activeTimeZone);

	const [isOpen, setIsOpen] = useState(false);

	const defaultTimes = useMemo(
		() => ({ startTime: defaultStartTime, endTime: defaultEndTime }),
		[defaultStartTime, defaultEndTime],
	);

	const { draft, pickPeriod, pickRangeDay, pickDate, pickTime, reset, isComplete } = useRangeDraft({
		value,
		timeZone: activeTimeZone,
		defaultTimes,
	});

	const monthsInGrid = numberOfMonths === "auto" ? (isMobile ? 1 : 2) : numberOfMonths;

	// The picker leads the month of the grid: choosing a period moves the calendar to its dates.
	const [calendarMonth, setCalendarMonth] = useState<Date>(() =>
		firstVisibleMonth(valueToDraft(value, activeTimeZone, defaultTimes), today, monthsInGrid),
	);

	// The bounds of the choice are calendar cells in the tenant's zone, not moments: otherwise a
	// minDate at 14:30 would disable its whole day.
	const minCell = useMemo(() => {
		const parts = utcToZonedParts(minDate, activeTimeZone);
		return parts ? plainDateToJsDate(parts.date) : undefined;
	}, [minDate, activeTimeZone]);

	const maxCell = useMemo(() => {
		const parts = utcToZonedParts(maxDate, activeTimeZone);
		return parts ? plainDateToJsDate(parts.date) : undefined;
	}, [maxDate, activeTimeZone]);

	// The periods that fit into the limits of the picker. One that doesn't fit is not offered: when
	// the width is limited, a choice that won't fit into it isn't shown at all.
	const offeredPeriods = useMemo((): readonly SemanticPeriod[] => {
		if (!periods) return [];
		const list = periods === true ? SEMANTIC_PERIODS : periods;
		return list.filter((period) => {
			const { from, to } = semanticPeriodDays(period, today);
			const fromCell = plainDateToJsDate(from);
			const toCell = plainDateToJsDate(to);
			if (!fromCell || !toCell) return false;
			if (maxRangeDays && differenceInCalendarDays(toCell, fromCell) + 1 > maxRangeDays) {
				return false;
			}
			if (minCell && fromCell < minCell) return false;
			if (maxCell && toCell > maxCell) return false;
			return true;
		});
	}, [periods, today, maxRangeDays, minCell, maxCell]);

	/**
	 * Builds the rule of the disabled days: the common bounds of the choice, plus the limit of the
	 * width of the window from the anchor given. The limit is measured both ways: the auto-swap lets
	 * the end be chosen before the start.
	 */
	const buildDayMatcher = useMemo(
		() =>
			(anchor: Date | undefined): ((d: Date) => boolean) | undefined => {
				const matchers: Array<(d: Date) => boolean> = [];
				if (minCell) matchers.push((d) => d < minCell);
				if (maxCell) matchers.push((d) => d > maxCell);
				if (disabledDates) matchers.push(disabledDates);
				if (maxRangeDays && anchor) {
					matchers.push((d) => Math.abs(differenceInCalendarDays(d, anchor)) > maxRangeDays - 1);
				}
				return matchers.length > 0 ? (d: Date) => matchers.some((m) => m(d)) : undefined;
			},
		[minCell, maxCell, disabledDates, maxRangeDays],
	);

	// In the calendar of the range, the anchor is the start already chosen, while the end is awaited.
	const rangeCalendarMatchers = useMemo(
		() => buildDayMatcher(draft.endDate ? undefined : draft.startDate),
		[buildDayMatcher, draft.startDate, draft.endDate],
	);

	// In a field of a date, the anchor is the opposite bound: the start is edited, so the measure is
	// from the end.
	const edgeDateMatchers = (target: RangeEdge) =>
		buildDayMatcher(target === "start" ? draft.endDate : draft.startDate);

	// The value built from the current draft: the key of a period, a pair, or null while not the whole
	// pair is chosen.
	const draftValue = useMemo(
		() => draftToRangeValue(draft, activeTimeZone),
		[draft, activeTimeZone],
	);

	// The inline variant has no "Apply" button: the value is emitted as soon as it is complete
	useEffect(() => {
		if (variant !== "inline" || !draftValue) return;
		if (sameRangeValue(value, draftValue)) return;
		emit?.(draftValue);
	}, [variant, draftValue, value, emit]);

	const handleOpenChange = (open: boolean) => {
		if (open) {
			reset();
			setCalendarMonth(
				firstVisibleMonth(valueToDraft(value, activeTimeZone, defaultTimes), today, monthsInGrid),
			);
		}
		setIsOpen(open);
	};

	const handlePickPeriod = (period: SemanticPeriod) => {
		pickPeriod(period);
		setCalendarMonth(firstVisibleMonth(periodToDraft(period, today), today, monthsInGrid));
	};

	const handleApply = () => {
		emit?.(draftValue);
	};

	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		emit?.(null);
	};

	// A shared hook builds the text of the field: the same text shows the value where it is only
	// read.
	const rangeText = useDateTimeRangeText({ timeZone: activeTimeZone, separator });
	const formattedText = rangeText(value);

	// The fields of the head are ordinary DatePicker and TimePicker with their own popup panels. Each
	// edits exactly its own value in the draft and knows nothing of the other bound.
	const renderEdgeFields = (target: RangeEdge) => {
		const edgeDate = target === "start" ? draft.startDate : draft.endDate;
		const edgeTime = target === "start" ? draft.startTime : draft.endTime;

		return (
			<div className="flex flex-col gap-1 min-w-0">
				<span className="text-[0.6875rem] font-semibold uppercase tracking-wide text-on-surface-variant select-none">
					{target === "start" ? startLabel : endLabel}
				</span>
				<div className="flex items-start gap-2">
					<div className="flex-1 min-w-0">
						<DatePicker
							size="sm"
							value={edgeDate ? jsDateToPlainDate(edgeDate) : null}
							onChange={(plainDate) => {
								const day = plainDate ? plainDateToJsDate(plainDate) : undefined;
								if (day) pickDate(target, day);
							}}
							minDate={minCell ? jsDateToPlainDate(minCell) : null}
							maxDate={maxCell ? jsDateToPlainDate(maxCell) : null}
							disabledDates={edgeDateMatchers(target)}
							placeholder={dateFieldPlaceholder}
							className={HEAD_FIELD_PADDING}
						/>
					</div>
					<div className="w-[7.5rem] shrink-0">
						<TimePicker
							size="sm"
							value={edgeTime}
							onChange={(time) => time && pickTime(target, time)}
							minuteStep={minuteStep}
							className={HEAD_FIELD_PADDING}
						/>
					</div>
				</div>
			</div>
		);
	};

	// The calendar of the range is always visible and lives by its own cycle: a click is the start,
	// a click is the end. It doesn't touch the time of the bounds: the TimePickers of the head do.
	const calendar = (
		<CalendarGrid
			mode="range"
			numberOfMonths={monthsInGrid}
			month={calendarMonth}
			onMonthChange={setCalendarMonth}
			selected={{ from: draft.startDate, to: draft.endDate }}
			// Without onSelect, react-day-picker keeps ITS OWN inner range and draws it instead of our
			// selected (`useRange`: selected = !onSelect ? internallySelected : initiallySelected). An
			// empty handler makes the grid controlled: the highlight follows the draft only, and
			// onDayClick leads the logic of the choice.
			onSelect={() => undefined}
			onDayClick={(day: Date) => pickRangeDay(day)}
			disabled={rangeCalendarMatchers}
			showTodayButton={false}
		/>
	);

	const edgesAndCalendar = (
		<div className="flex flex-col gap-3 min-w-0">
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
				{renderEdgeFields("start")}
				{renderEdgeFields("end")}
			</div>
			<div className="border-t border-outline-variant/40 pt-3 flex justify-center">{calendar}</div>
		</div>
	);

	// The list of periods: a column on the left on a wide screen, a row over the fields on a phone
	// and on a narrow desktop. With the column and two months of the grid the panel is ~1030px wide
	// (measured on a stand), so the column starts only from `xl` (1280px); narrower, the panel would
	// go past the edge of the window.
	//
	// The column lies in an absolute layer: the fields and the calendar set the height of the panel,
	// and the list scrolls if it is longer. Otherwise 14 periods stretched the panel below the edge
	// of the window — the popover is fixed, and the "Apply" button was out of reach.
	const renderPeriodList = (layout: "column" | "chips") => (
		<SemanticPeriodList
			periods={offeredPeriods}
			selected={draft.period}
			today={today}
			layout={layout}
			onSelect={handlePickPeriod}
		/>
	);

	let content = edgesAndCalendar;
	if (offeredPeriods.length > 0 && isMobile) {
		content = (
			<div className="flex flex-col gap-3">
				{renderPeriodList("chips")}
				{edgesAndCalendar}
			</div>
		);
	} else if (offeredPeriods.length > 0) {
		content = (
			<div className="flex flex-col gap-3 xl:flex-row xl:gap-4">
				{/* `w-0 min-w-full`: the row of chips takes no part in the width of the panel; it
				    takes the width set by the fields and the calendar, and scrolls sideways. Without
				    this, the popover, as wide as its content, stretched for all 14 chips. */}
				<div className="xl:hidden w-0 min-w-full">{renderPeriodList("chips")}</div>
				{/* The width fits the longest line: "Last year" with the dates of another year. */}
				<div className="hidden xl:block relative w-[17.5rem] shrink-0">
					<div className="absolute inset-0">{renderPeriodList("column")}</div>
				</div>
				{edgesAndCalendar}
			</div>
		);
	}

	// The panel is in the zone of the picker: the calendars inside, those of the two date fields too,
	// take their today from the provider, and the one of the application may be in another zone.
	const panel = (
		<DateFormatterProvider timeZone={activeTimeZone} locale={formatter.locale}>
			{content}
		</DateFormatterProvider>
	);

	if (variant === "inline") {
		return panel;
	}

	const hasWrapper = Boolean(label || errorMessage || helperText || containerClassName);

	const triggerInput = (
		<Input
			id={fieldId}
			readOnly
			inputMode="none"
			disabled={disabled}
			size={size}
			fullWidth={fullWidth}
			value={formattedText}
			placeholder={placeholder}
			leadingIcon={<CalendarClock className="w-4 h-4 text-on-surface-variant" />}
			trailingIcon={
				// No cross in the disabled state: the readOnly field stops the input, but a button inside
				// it lives its own life and would clear the value.
				clearable && value && !disabled ? (
					<button
						type="button"
						{...pressable("button")}
						onClick={handleClear}
						className="p-1 rounded-pill text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
						aria-label={t("dateTimeRangePicker.clear")}
					>
						<XCircle className="w-4 h-4" />
					</button>
				) : (
					<ChevronDown className="w-4 h-4 text-on-surface-variant" />
				)
			}
			className={cn("cursor-pointer select-none", className)}
		/>
	);

	const pickerContent = (
		<PickerWrapper
			open={isOpen}
			onOpenChange={handleOpenChange}
			trigger={triggerInput}
			title={t("dateTimeRangePicker.placeholder")}
			onApply={handleApply}
			onRevert={reset}
			applyDisabled={!isComplete}
			disabled={disabled}
		>
			{panel}
		</PickerWrapper>
	);

	if (hasWrapper) {
		return (
			<FormField
				id={fieldId}
				label={label}
				required={required}
				helperText={helperText}
				errorMessage={errorMessage}
				disabled={disabled}
				fullWidth={fullWidth}
				containerClassName={containerClassName}
			>
				{pickerContent}
			</FormField>
		);
	}

	return pickerContent;
}
