import { useTranslation } from "@verstat/i18n";
import {
	formatDateInZone,
	type IsoDateTime,
	type TimeString,
	toPlainDate,
	toTimeString,
	utcToZonedParts,
	zonedWallTimeToUtc,
} from "@verstat/values";
import { endOfDay } from "date-fns";
import { CalendarClock, ChevronDown, XCircle } from "lucide-react";
import type React from "react";
import { useId, useMemo, useState } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { DateFormatterProvider, useDateFormatter } from "../../../utils/use-date-formatter.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { Input } from "../../controls/Input/index.js";
import { CalendarGrid } from "../CalendarGrid/index.js";
import { plainDateToJsDate } from "../internal/range-draft.js";
import { PickerWrapper } from "../PickerWrapper/index.js";
import { TimePicker } from "../TimePicker/index.js";

export interface DateTimePickerProps extends FormFieldProps {
	/** The selected moment (IsoDateTime, UTC ISO 8601) */
	value?: IsoDateTime | null;
	/** Called when the moment changes */
	onChange?: (value: IsoDateTime | null) => void;
	/**
	 * The time zone of the field: of its text, its wall clock and its today. By default, the one of
	 * DateFormatterProvider, and where none is set, the device's
	 */
	timeZone?: string;
	/** The earliest moment allowed: its day in the zone of the field and the days after it */
	minDate?: IsoDateTime | null;
	/** The latest moment allowed: its day in the zone of the field and the days before it */
	maxDate?: IsoDateTime | null;
	/** A function that disables days of its own */
	disabledDates?: (date: Date) => boolean;
	/** The step of the minutes in the lists (5, 10, 15, 30; 15 by default) */
	/**
	 * The step of the minutes.
	 *
	 * `1` means "any minute": the list becomes complete rather than a handy set of marks. It is for
	 * a time recorded as it happened, not scheduled: an event happened at 14:37, and rounding to the
	 * nearest five minutes already distorts a record that is consulted later to settle a dispute.
	 */
	minuteStep?: 1 | 5 | 10 | 15 | 30;
	/** A clearable field (the cross button) */
	clearable?: boolean;
	/** The placeholder while there is no value */
	placeholder?: string;
	/** The title of the block of the time on the right (by default, the kit's "Time") */
	timePickerLabel?: string;
	/** The variant: "input" or "inline" */
	variant?: "input" | "inline";
	/** The size of the field */
	size?: ControlSize;
	/** A CSS class */
	className?: string;
}

/**
 * DateTimePicker — the control of an exact date and time (IsoDateTime, UTC).
 * It unpacks the moment into the wall clock of the tenant's time zone (timeZone) for the person,
 * and gives back the moment as a UTC ISO 8601 string.
 */
export function DateTimePicker({
	value,
	onChange,
	timeZone: customTimeZone,
	minDate,
	maxDate,
	disabledDates,
	minuteStep = 15,
	clearable = false,
	placeholder: placeholderProp,
	timePickerLabel: timePickerLabelProp,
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
}: DateTimePickerProps): React.ReactElement {
	// A field is disabled by the `FormField` around it too.
	const formField = useFormField();
	const disabled = ownDisabled || formField?.disabled;
	const generatedId = useId();
	// The id given goes to the field, so that a label of the form points at it.
	const fieldId = id ?? generatedId;
	const formatter = useDateFormatter();
	const { t } = useTranslation("ui");
	const placeholder = placeholderProp ?? t("dateTimePicker.placeholder");
	const timePickerLabel = timePickerLabelProp ?? t("dateTimePicker.time");
	const activeTimeZone = customTimeZone ?? formatter.timeZone;
	const [isOpen, setIsOpen] = useState(false);

	// The UTC value unpacked into the wall date and time of the tenant
	const zonedParts = useMemo(() => utcToZonedParts(value, activeTimeZone), [value, activeTimeZone]);

	// The current value as a JS Date for the calendar grid
	const calendarDate = useMemo(() => {
		if (!zonedParts?.date) return undefined;
		const [y, m, d] = zonedParts.date.split("-").map((s) => Number.parseInt(s, 10));
		// A PlainDate of utcToZonedParts is always YYYY-MM-DD: the three parts are there.
		return new Date(y!, m! - 1, d!);
	}, [zonedParts?.date]);

	// The drafts of the choice
	const [draftDate, setDraftDate] = useState<Date | undefined>(calendarDate);
	const [draftTime, setDraftTime] = useState<TimeString>(zonedParts?.time ?? toTimeString("09:00"));

	// The limiting dates, at the start and at the end of their days. The day of a bound is the
	// calendar day of the moment in the zone of the field, as the day of the value is: taken in the
	// device's zone, near midnight it was the day before or the day after.
	const minJsDate = useMemo(() => {
		const parts = utcToZonedParts(minDate, activeTimeZone);
		return parts ? plainDateToJsDate(parts.date) : undefined;
	}, [minDate, activeTimeZone]);

	const maxJsDate = useMemo(() => {
		const parts = utcToZonedParts(maxDate, activeTimeZone);
		const day = parts ? plainDateToJsDate(parts.date) : undefined;
		return day ? endOfDay(day) : undefined;
	}, [maxDate, activeTimeZone]);

	const disabledMatchers = useMemo(() => {
		const matchers: Array<(d: Date) => boolean> = [];
		if (minJsDate) matchers.push((d) => d < minJsDate);
		if (maxJsDate) matchers.push((d) => d > maxJsDate);
		if (disabledDates) matchers.push(disabledDates);
		return matchers.length > 0 ? (d: Date) => matchers.some((m) => m(d)) : undefined;
	}, [minJsDate, maxJsDate, disabledDates]);

	// Syncs the draft on opening
	const handleOpenChange = (open: boolean) => {
		if (open) {
			setDraftDate(calendarDate);
			setDraftTime(zonedParts?.time ?? toTimeString("09:00"));
		}
		setIsOpen(open);
	};

	// The value written for the field, in the zone its panel counts in. The formatter of the provider
	// writes in the provider's zone, and the field and the panel would name different hours.
	const formattedText = useMemo(
		() => formatDateInZone(value, { timeZone: activeTimeZone, locale: formatter.locale }),
		[value, activeTimeZone, formatter.locale],
	);

	// Applies the choice
	const handleApply = () => {
		if (!draftDate) {
			onChange?.(null);
			return;
		}
		const y = draftDate.getFullYear();
		const m = String(draftDate.getMonth() + 1).padStart(2, "0");
		const d = String(draftDate.getDate()).padStart(2, "0");
		const plainDate = toPlainDate(`${y}-${m}-${d}`);

		// The tenant's zone takes part in COMPUTING the moment from the chosen wall clock; the form of
		// the record doesn't change: "...Z" and "...+03:00" are one moment.
		onChange?.(zonedWallTimeToUtc(plainDate, draftTime, activeTimeZone));
	};

	// Resets the choice
	const handleRevert = () => {
		setDraftDate(calendarDate);
		setDraftTime(zonedParts?.time ?? toTimeString("09:00"));
	};

	// Clears the value
	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		onChange?.(null);
	};

	// The content of the picker's panel
	const renderContent = () => (
		<div className="w-full flex flex-col sm:flex-row gap-4 items-center sm:items-start">
			{/* The grid of the date */}
			<div className="w-full sm:w-auto shrink-0 border-b sm:border-b-0 sm:border-r border-outline-variant/40 pb-4 sm:pb-0 sm:pr-4 flex justify-center">
				<CalendarGrid
					mode="single"
					selected={draftDate}
					// The calendar opens on the month of the selected moment, not on today's: the panel
					// mounts anew on every opening.
					defaultMonth={draftDate}
					onSelect={(d: Date | undefined) => {
						setDraftDate(d);
						if (variant === "inline" && d) {
							const y = d.getFullYear();
							const m = String(d.getMonth() + 1).padStart(2, "0");
							const dayStr = String(d.getDate()).padStart(2, "0");
							const plainDate = toPlainDate(`${y}-${m}-${dayStr}`);
							onChange?.(zonedWallTimeToUtc(plainDate, draftTime, activeTimeZone));
						}
					}}
					disabled={disabledMatchers}
					// The bounds go to the grid apart from the matcher `disabled`: a function "is this day
					// disabled" can't tell where the range ends, and the overlay of choosing the month
					// and the year needs the edges themselves.
					startMonth={minJsDate}
					endMonth={maxJsDate}
				/>
			</div>

			{/* The time of day */}
			<div className="w-full sm:w-auto flex flex-col items-center sm:items-start gap-2 pt-1">
				<span className="text-xs font-semibold text-on-surface-variant text-center sm:text-left">
					{timePickerLabel}
				</span>
				<TimePicker
					variant="inline"
					value={draftTime}
					onChange={(t) => {
						if (t) {
							setDraftTime(t);
							if (variant === "inline" && draftDate) {
								const y = draftDate.getFullYear();
								const m = String(draftDate.getMonth() + 1).padStart(2, "0");
								const dayStr = String(draftDate.getDate()).padStart(2, "0");
								const plainDate = toPlainDate(`${y}-${m}-${dayStr}`);
								onChange?.(zonedWallTimeToUtc(plainDate, t, activeTimeZone));
							}
						}
					}}
					minuteStep={minuteStep}
				/>
			</div>
		</div>
	);

	// The panel is in the zone of the field: the calendar inside takes its today from the provider,
	// and the one of the application may be in another zone.
	const panel = (
		<DateFormatterProvider timeZone={activeTimeZone} locale={formatter.locale}>
			{renderContent()}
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
			onClick={() => !disabled && handleOpenChange(true)}
			leadingIcon={<CalendarClock className="w-4 h-4 text-on-surface-variant" />}
			trailingIcon={
				// A button inside the field answers by itself: the field being disabled doesn't stop it.
				clearable && value && !disabled ? (
					<button
						type="button"
						{...pressable("button")}
						onClick={handleClear}
						className="p-1 rounded-pill text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
						aria-label={t("dateTimePicker.clear")}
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
			title={t("dateTimePicker.placeholder")}
			onApply={handleApply}
			onRevert={handleRevert}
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
