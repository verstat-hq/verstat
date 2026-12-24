import { useTranslation } from "@verstat/i18n";
import { type TimeString, toTimeString } from "@verstat/values";
import { ChevronDown, Clock, XCircle } from "lucide-react";
import type React from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { useDateFormatter } from "../../../utils/use-date-formatter.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { Input } from "../../controls/Input/index.js";
import { PickerWrapper } from "../PickerWrapper/index.js";

export interface TimePickerProps extends FormFieldProps {
	/** The time (TimeString, `HH:mm` or `HH:mm:ss`) */
	value?: TimeString | null;
	/** Called when the time changes */
	onChange?: (value: TimeString | null) => void;
	/**
	 * The step of the minutes.
	 *
	 * `1` means "any minute": the list becomes complete rather than a handy set of marks. It is for
	 * a time recorded as it happened, not scheduled: an event happened at 14:37, and rounding to the
	 * nearest five minutes already distorts a record that is consulted later to settle a dispute.
	 */
	minuteStep?: 1 | 5 | 10 | 15 | 30;
	/** A clearable field (the cross button while there is a value) */
	clearable?: boolean;
	/** The placeholder while the value is null */
	placeholder?: string;
	/** The variant: "input" (a field with a panel) or "inline" (the bare grid) */
	variant?: "input" | "inline";
	/** The size of the field */
	size?: ControlSize;
	/** A CSS class of the container */
	className?: string;
}

/**
 * TimePicker — the control of a time of day (TimeString, such as "15:30").
 * It works as a field of its own and as a built-in grid of the hours and the minutes, with the
 * columns as WAI-ARIA listboxes (role="listbox").
 */
export function TimePicker({
	value,
	onChange,
	minuteStep = 5,
	clearable = false,
	placeholder = "00:00",
	variant = "input",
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
	size = "md",
}: TimePickerProps) {
	// A field is disabled by the `FormField` around it too.
	const formField = useFormField();
	const disabled = ownDisabled || formField?.disabled;
	const generatedId = useId();
	// The id given goes to the field, so that a label of the form points at it.
	const fieldId = id ?? generatedId;
	const formatter = useDateFormatter();
	const { t } = useTranslation("ui");
	const [isOpen, setIsOpen] = useState(false);

	// The refs of the columns, for scrolling to the selected items
	const hoursContainerRef = useRef<HTMLDivElement>(null);
	const minutesContainerRef = useRef<HTMLDivElement>(null);

	// The current value split into the hour and the minute
	const parsed = useMemo(() => {
		if (!value || typeof value !== "string") {
			return { hour: 9, minute: 0 };
		}
		const parts = value.split(":");
		const h = Number.parseInt(parts[0] ?? "9", 10);
		const m = Number.parseInt(parts[1] ?? "0", 10);
		return {
			hour: Number.isNaN(h) ? 9 : h,
			minute: Number.isNaN(m) ? 0 : m,
		};
	}, [value]);

	// The draft of the current choice, for the "Reset" and "Apply" buttons
	const [draft, setDraft] = useState(parsed);

	// The inline variant has no "Apply" button, so the draft is not the source of truth there: the
	// grid shows the value it was given, and every tap emits onChange at once.
	const selection = variant === "inline" ? parsed : draft;

	const handlePick = (next: { hour: number; minute: number }) => {
		setDraft(next);
		if (variant === "inline") {
			const hStr = String(next.hour).padStart(2, "0");
			const mStr = String(next.minute).padStart(2, "0");
			onChange?.(toTimeString(`${hStr}:${mStr}`));
		}
	};

	// Syncs the draft on opening
	const handleOpenChange = (open: boolean) => {
		if (open) {
			setDraft(parsed);
		}
		setIsOpen(open);
	};

	// Scrolls the columns to the selected hour and minute.
	//
	// The container itself is scrolled, not through scrollIntoView: that one drags all the
	// ancestors along and jerks the page under the popover. There are two passes — the first at
	// once, the second after the animation of the panel's rise: while it moves, the sizes of the
	// column are not final yet, and a single early scroll misses (in the panel of a period it shows
	// on both TimePickers at once).
	useEffect(() => {
		if (!isOpen && variant !== "inline") return;

		const scrollToSelected = (container: HTMLDivElement | null, smooth: boolean) => {
			if (!container) return;
			const selected = container.querySelector<HTMLElement>('[aria-selected="true"]');
			if (!selected) return;

			const targetTop =
				selected.offsetTop -
				container.offsetTop -
				container.clientHeight / 2 +
				selected.clientHeight / 2;
			container.scrollTo({ top: targetTop, behavior: smooth ? "smooth" : "auto" });
		};

		const sync = (smooth: boolean) => {
			scrollToSelected(hoursContainerRef.current, smooth);
			scrollToSelected(minutesContainerRef.current, smooth);
		};

		sync(false);
		const timer = setTimeout(() => sync(true), 220);

		return () => clearTimeout(timer);
	}, [isOpen, variant]);

	// The list of the hours (0..23)
	const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);

	// The list of the minutes by the step minuteStep.
	//
	// The current value is added to the grid even if it is not a multiple of the step: otherwise
	// such minutes (23:59 at the bound of a period, say) are not highlighted, and the column looks
	// empty though a value is chosen.
	const minutes = useMemo(() => {
		const list: number[] = [];
		for (let m = 0; m < 60; m += minuteStep) {
			list.push(m);
		}
		if (!list.includes(selection.minute) && selection.minute >= 0 && selection.minute < 60) {
			list.push(selection.minute);
			list.sort((a, b) => a - b);
		}
		return list;
	}, [minuteStep, selection.minute]);

	// The time written for the field
	const formattedText = useMemo(() => {
		if (!value) return "";
		return formatter.formatTime(value);
	}, [value, formatter]);

	// Applies the chosen hour and minute
	const handleApply = () => {
		const hStr = String(draft.hour).padStart(2, "0");
		const mStr = String(draft.minute).padStart(2, "0");
		const newTime = toTimeString(`${hStr}:${mStr}`);
		onChange?.(newTime);
	};

	// Resets to the value as it was on "Reset"
	const handleRevert = () => {
		setDraft(parsed);
	};

	// Clears the value to null at once
	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		onChange?.(null);
	};

	// The bare grid of the hours and the minutes (inline)
	const renderGrid = () => (
		<div className="flex flex-col gap-3 min-w-[280px]">
			<div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold text-on-surface-variant select-none">
				<span>{t("picker.hours")}</span>
				<span>{t("picker.minutes")}</span>
			</div>
			<div className="grid grid-cols-2 gap-2 max-h-[220px]">
				{/* The list of the hours */}
				<div
					ref={hoursContainerRef}
					role="listbox"
					aria-label={t("timePicker.chooseHours")}
					className="flex flex-col gap-1 overflow-y-auto pr-1 scrollbar-thin max-h-[200px]"
				>
					{hours.map((h) => {
						const isSelected = selection.hour === h;
						return (
							<button
								key={h}
								type="button"
								{...pressable("item")}
								role="option"
								aria-selected={isSelected}
								onClick={() => handlePick({ ...selection, hour: h })}
								className={cn(
									"h-8 rounded-control text-sm font-medium transition-colors text-center cursor-pointer shrink-0",
									isSelected
										? "bg-primary text-on-primary font-semibold"
										: "hover:bg-on-surface/8 text-on-surface",
								)}
							>
								{String(h).padStart(2, "0")}
							</button>
						);
					})}
				</div>

				{/* The list of the minutes */}
				<div
					ref={minutesContainerRef}
					role="listbox"
					aria-label={t("timePicker.chooseMinutes")}
					className="flex flex-col gap-1 overflow-y-auto pr-1 scrollbar-thin max-h-[200px]"
				>
					{minutes.map((m) => {
						const isSelected = selection.minute === m;
						return (
							<button
								key={m}
								type="button"
								{...pressable("item")}
								role="option"
								aria-selected={isSelected}
								onClick={() => handlePick({ ...selection, minute: m })}
								className={cn(
									"h-8 rounded-control text-sm font-medium transition-colors text-center cursor-pointer shrink-0",
									isSelected
										? "bg-primary text-on-primary font-semibold"
										: "hover:bg-on-surface/8 text-on-surface",
								)}
							>
								{String(m).padStart(2, "0")}
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);

	if (variant === "inline") {
		return renderGrid();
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
			leadingIcon={<Clock className="w-4 h-4 text-on-surface-variant" />}
			trailingIcon={
				// A button inside the field answers by itself: the field being disabled doesn't stop it.
				clearable && value && !disabled ? (
					<button
						type="button"
						{...pressable("button")}
						onClick={handleClear}
						className="p-1 rounded-pill text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
						aria-label={t("timePicker.clear")}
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
			title={t("timePicker.placeholder")}
			onApply={handleApply}
			onRevert={handleRevert}
			disabled={disabled}
		>
			{renderGrid()}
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
