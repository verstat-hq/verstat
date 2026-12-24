import { useTranslation } from "@verstat/i18n";
import { type PlainDate, toPlainDate } from "@verstat/values";
import { Calendar as CalendarIcon, ChevronDown, XCircle } from "lucide-react";
import type React from "react";
import { useId, useMemo, useState } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { useDateFormatter } from "../../../utils/use-date-formatter.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { Input } from "../../controls/Input/index.js";
import { CalendarGrid } from "../CalendarGrid/index.js";
import { PickerWrapper } from "../PickerWrapper/index.js";

export interface DatePickerProps extends FormFieldProps {
	/** The selected date (PlainDate, `YYYY-MM-DD`) */
	value?: PlainDate | null;
	/** Called when the date changes */
	onChange?: (value: PlainDate | null) => void;
	/** The earliest date allowed */
	minDate?: PlainDate | null;
	/** The latest date allowed */
	maxDate?: PlainDate | null;
	/** A function that disables days of its own */
	disabledDates?: (date: Date) => boolean;
	/** A clearable field: shows a cross when there is a value */
	clearable?: boolean;
	/** The placeholder while no date is selected */
	placeholder?: string;
	/** The variant: "input" (with a trigger field) or "inline" (the bare grid) */
	variant?: "input" | "inline";
	/** The size of the field */
	size?: ControlSize;
	/** One more CSS class */
	className?: string;
}

/**
 * Parses a `PlainDate` into a JS Date for the calendar grid, part by part rather than through
 * `new Date(string)`: the engine parses `YYYY-MM-DD` as UTC, and on devices west of Greenwich that
 * moves the day back.
 */
function parseToJsDate(input?: PlainDate | null): Date | undefined {
	if (!input) return undefined;
	const parts = input.split("-");
	if (parts.length !== 3) return undefined;
	// The length is checked above, so the three parts are there.
	const y = Number.parseInt(parts[0]!, 10);
	const m = Number.parseInt(parts[1]!, 10) - 1;
	const d = Number.parseInt(parts[2]!, 10);
	if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return undefined;
	return new Date(y, m, d);
}

/**
 * Turns a JS Date into a PlainDate (YYYY-MM-DD)
 */
function formatJsDateToPlainDate(date?: Date): PlainDate | null {
	if (!date || Number.isNaN(date.getTime())) return null;
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return toPlainDate(`${y}-${m}-${d}`);
}

/**
 * DatePicker — the picker of a calendar date, a PlainDate (YYYY-MM-DD).
 */
export function DatePicker({
	value,
	onChange,
	minDate,
	maxDate,
	disabledDates,
	clearable = false,
	placeholder: placeholderProp,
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
}: DatePickerProps): React.ReactElement {
	// A field is disabled by the `FormField` around it too.
	const formField = useFormField();
	const disabled = ownDisabled || formField?.disabled;
	const generatedId = useId();
	// The id given goes to the field, so that a label of the form points at it.
	const fieldId = id ?? generatedId;
	const formatter = useDateFormatter();
	const { t } = useTranslation("ui");
	const placeholder = placeholderProp ?? t("datePicker.placeholder");
	const [isOpen, setIsOpen] = useState(false);

	// The current value as a JS Date
	const selectedJsDate = useMemo(() => parseToJsDate(value), [value]);

	// The draft of the current choice, for the "Reset" and "Apply" buttons
	const [draftDate, setDraftDate] = useState<Date | undefined>(selectedJsDate);

	// The limiting dates, at the start and at the end of their days
	const minJsDate = useMemo(() => {
		const parsed = parseToJsDate(minDate);
		return parsed ? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()) : undefined;
	}, [minDate]);

	const maxJsDate = useMemo(() => {
		const parsed = parseToJsDate(maxDate);
		return parsed
			? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59, 999)
			: undefined;
	}, [maxDate]);

	// The rules of the disabled days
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
			setDraftDate(selectedJsDate);
		}
		setIsOpen(open);
	};

	// The formatted value of the trigger field
	const formattedText = useMemo(() => {
		if (!value) return "";
		return formatter.formatDate(value);
	}, [value, formatter]);

	// The "Apply" button
	const handleApply = () => {
		const plainDate = formatJsDateToPlainDate(draftDate);
		onChange?.(plainDate);
	};

	// The "Reset" button
	const handleRevert = () => {
		setDraftDate(selectedJsDate);
	};

	// Clears the value at once
	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		onChange?.(null);
	};

	// The bare grid of the "inline" variant
	const renderInlineGrid = () => (
		<CalendarGrid
			mode="single"
			selected={draftDate}
			// The calendar opens on the month of the selected date, not on today's: the panel mounts
			// anew on every opening, and without this a person who opened a field with a date of
			// birth in 1993 landed thirty-three years away each time and searched for it again.
			defaultMonth={draftDate}
			onSelect={(d: Date | undefined) => {
				setDraftDate(d);
				if (variant === "inline") {
					const plainDate = formatJsDateToPlainDate(d);
					onChange?.(plainDate);
				}
			}}
			disabled={disabledMatchers}
			// The bounds go to the grid apart from the matcher `disabled`: a function "is this day
			// disabled" can't tell where the range ends, and the overlay of choosing the month and the
			// year needs the edges themselves.
			startMonth={minJsDate}
			endMonth={maxJsDate}
		/>
	);

	if (variant === "inline") {
		return renderInlineGrid();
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
			leadingIcon={<CalendarIcon className="w-4 h-4 text-on-surface-variant" />}
			trailingIcon={
				// A button inside the field answers by itself: the field being disabled doesn't stop it.
				clearable && value && !disabled ? (
					<button
						type="button"
						{...pressable("button")}
						onClick={handleClear}
						className="p-1 rounded-pill text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
						aria-label={t("datePicker.clear")}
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
			title={t("datePicker.placeholder")}
			onApply={handleApply}
			onRevert={handleRevert}
			disabled={disabled}
		>
			<CalendarGrid
				mode="single"
				selected={draftDate}
				defaultMonth={draftDate}
				onSelect={(d: Date | undefined) => setDraftDate(d)}
				disabled={disabledMatchers}
				// The bounds go to the grid apart from the matcher `disabled`: a function "is this day
				// disabled" can't tell where the range ends, and the overlay of choosing the month and
				// the year needs the edges themselves.
				startMonth={minJsDate}
				endMonth={maxJsDate}
			/>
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
