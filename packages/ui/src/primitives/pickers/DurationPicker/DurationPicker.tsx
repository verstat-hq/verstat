import { useTranslation } from "@verstat/i18n";
import {
	type DurationUnitLabels,
	durationUnitLabels,
	formatDurationHuman,
	type IsoDuration,
	isoDurationToMs,
	msToIsoDuration,
} from "@verstat/values";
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

const MS_PER_MINUTE = 60_000;

export interface DurationPreset {
	label: string;
	minutes: number;
}

export interface DurationPickerProps extends FormFieldProps {
	/** The duration (IsoDuration, an ISO 8601 duration such as "PT1H30M") */
	value?: IsoDuration | null;
	/** Called when the value changes (always a canonical ISO 8601 duration, or null) */
	onChange?: (value: IsoDuration | null) => void;
	/** The fewest minutes (5 by default) */
	minMinutes?: number;
	/** The most minutes (480, 8 hours, by default) */
	maxMinutes?: number;
	/** The step of the minutes (15 by default) */
	/**
	 * The step of the minutes.
	 *
	 * `1` means "any minute": the list becomes complete rather than a handy set of marks. It is for
	 * a time recorded as it happened, not scheduled: an event happened at 14:37, and rounding to the
	 * nearest five minutes already distorts a record that is consulted later to settle a dispute.
	 */
	minuteStep?: 1 | 5 | 10 | 15 | 30;
	/** The quick chips of presets */
	presets?: DurationPreset[];
	/** A clearable field */
	clearable?: boolean;
	/** The placeholder */
	placeholder?: string;
	/** The size of the field */
	size?: ControlSize;
	/** A CSS class of the container */
	className?: string;
}

/**
 * The durations of the default presets; their labels are built from the units in the language of
 * the interface.
 */
const DEFAULT_PRESET_MINUTES = [30, 45, 60, 90, 120, 180];

function defaultPresets(labels: DurationUnitLabels): DurationPreset[] {
	return DEFAULT_PRESET_MINUTES.map((minutes) => ({
		minutes,
		label: minutes < 60 ? `${minutes} ${labels.minute}` : `${minutes / 60} ${labels.hourOption}`,
	}));
}

/**
 * DurationPicker — the control of a duration, an ISO 8601 duration such as "PT1H30M".
 * It has quick chips of presets and two columns to set the hours and the minutes.
 */
export function DurationPicker({
	value,
	onChange,
	minMinutes = 5,
	maxMinutes = 480,
	minuteStep = 15,
	presets: presetsProp,
	clearable = false,
	placeholder: placeholderProp,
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
}: DurationPickerProps) {
	// A field is disabled by the `FormField` around it too.
	const formField = useFormField();
	const disabled = ownDisabled || formField?.disabled;
	const generatedId = useId();
	// The id given goes to the field, so that a label of the form points at it.
	const fieldId = id ?? generatedId;
	const formatter = useDateFormatter();
	const { t } = useTranslation("ui");
	const placeholder = placeholderProp ?? t("durationPicker.placeholder");
	const [isOpen, setIsOpen] = useState(false);

	// The refs of the columns, for scrolling to the selected items
	const hoursContainerRef = useRef<HTMLDivElement>(null);
	const minutesContainerRef = useRef<HTMLDivElement>(null);

	// Inside, the picker lives in minutes: both columns are marked in them. The minutes don't go
	// out: at the border the value is always ISO.
	const currentMinutes = useMemo(() => {
		const ms = isoDurationToMs(value);
		return ms === null ? null : Math.round(ms / MS_PER_MINUTE);
	}, [value]);

	// The draft of the current choice, in minutes
	const [draftMinutes, setDraftMinutes] = useState<number>(currentMinutes ?? 60);

	// The draft split into hours and the remaining minutes
	const draftHours = Math.floor(draftMinutes / 60);
	const draftRemainingMinutes = draftMinutes % 60;

	// The current value written for the field
	const formattedText = useMemo(() => {
		if (currentMinutes === null || currentMinutes <= 0) return "";
		return formatDurationHuman(value, formatter.locale);
	}, [value, currentMinutes, formatter.locale]);

	// The labels of the units come from @verstat/values, in the language of the interface: the
	// picker knows no particular language.
	const unitLabels = durationUnitLabels(formatter.locale);
	const presets = useMemo(
		() => presetsProp ?? defaultPresets(unitLabels),
		[presetsProp, unitLabels],
	);

	// Syncs the draft on opening
	const handleOpenChange = (open: boolean) => {
		if (open) {
			setDraftMinutes(currentMinutes ?? 60);
		}
		setIsOpen(open);
	};

	// Scrolls to the selected hours and minutes after opening, with the browser's own API
	// (scrollIntoView, or scrollTo where it is missing)
	useEffect(() => {
		if (!isOpen) return;

		const timer = setTimeout(() => {
			if (hoursContainerRef.current) {
				const selectedHourEl =
					hoursContainerRef.current.querySelector<HTMLElement>('[aria-selected="true"]');
				if (selectedHourEl) {
					if (typeof selectedHourEl.scrollIntoView === "function") {
						selectedHourEl.scrollIntoView({ behavior: "smooth", block: "center" });
					} else {
						const targetTop =
							selectedHourEl.offsetTop -
							hoursContainerRef.current.offsetTop -
							hoursContainerRef.current.clientHeight / 2 +
							selectedHourEl.clientHeight / 2;
						hoursContainerRef.current.scrollTo({ top: targetTop, behavior: "smooth" });
					}
				}
			}

			if (minutesContainerRef.current) {
				const selectedMinEl =
					minutesContainerRef.current.querySelector<HTMLElement>('[aria-selected="true"]');
				if (selectedMinEl) {
					if (typeof selectedMinEl.scrollIntoView === "function") {
						selectedMinEl.scrollIntoView({ behavior: "smooth", block: "center" });
					} else {
						const targetTop =
							selectedMinEl.offsetTop -
							minutesContainerRef.current.offsetTop -
							minutesContainerRef.current.clientHeight / 2 +
							selectedMinEl.clientHeight / 2;
						minutesContainerRef.current.scrollTo({ top: targetTop, behavior: "smooth" });
					}
				}
			}
		}, 80);

		return () => clearTimeout(timer);
	}, [isOpen]);

	// Saves the choice on "Apply"
	const handleApply = () => {
		onChange?.(msToIsoDuration(draftMinutes * MS_PER_MINUTE));
	};

	// Resets to the value as it was on "Reset"
	const handleRevert = () => {
		setDraftMinutes(currentMinutes ?? 60);
	};

	// Clears to null at once
	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		onChange?.(null);
	};

	// The hours available (0..8)
	const hourOptions = useMemo(() => {
		const maxH = Math.min(Math.floor(maxMinutes / 60), 12);
		return Array.from({ length: maxH + 1 }, (_, i) => i);
	}, [maxMinutes]);

	// The minutes available (0, 5, 10, 15... 55)
	const minuteOptions = useMemo(() => {
		const list: number[] = [];
		for (let m = 0; m < 60; m += minuteStep) {
			list.push(m);
		}
		return list;
	}, [minuteStep]);

	// Chooses the hours
	const handleSelectHour = (h: number) => {
		const total = Math.max(minMinutes, Math.min(maxMinutes, h * 60 + draftRemainingMinutes));
		setDraftMinutes(total);
	};

	// Chooses the minutes
	const handleSelectMinute = (m: number) => {
		const total = Math.max(minMinutes, Math.min(maxMinutes, draftHours * 60 + m));
		setDraftMinutes(total);
	};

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
						aria-label={t("durationPicker.clear")}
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
			title={t("durationPicker.placeholder")}
			onApply={handleApply}
			onRevert={handleRevert}
			disabled={disabled}
		>
			<div className="flex flex-col gap-4 min-w-[280px]">
				{/* The quick chips of presets */}
				{presets.length > 0 && (
					<div className="flex flex-wrap gap-1.5">
						{presets.map((preset) => {
							const isSelected = draftMinutes === preset.minutes;
							return (
								<button
									key={preset.minutes}
									type="button"
									{...pressable("button")}
									onClick={() => setDraftMinutes(preset.minutes)}
									className={cn(
										"px-3 h-8 rounded-control text-xs font-medium transition-all cursor-pointer border",
										isSelected
											? "bg-primary text-on-primary border-primary shadow-elevation-1 font-semibold"
											: "bg-surface-container border-outline-variant/60 text-on-surface hover:bg-on-surface/8",
									)}
								>
									{preset.label}
								</button>
							);
						})}
					</div>
				)}

				{/* Two columns: the hours and the minutes */}
				<div className="flex flex-col gap-2">
					<div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold text-on-surface-variant select-none">
						<span>{t("picker.hours")}</span>
						<span>{t("picker.minutes")}</span>
					</div>
					<div className="grid grid-cols-2 gap-2 max-h-[200px]">
						{/* The column of the hours */}
						<div
							ref={hoursContainerRef}
							role="listbox"
							aria-label={t("durationPicker.chooseHours")}
							className="flex flex-col gap-1 overflow-y-auto pr-1 scrollbar-thin max-h-[190px]"
						>
							{hourOptions.map((h) => {
								const isSelected = draftHours === h;
								const hourLabel = `${h} ${unitLabels.hourOption}`;
								return (
									<button
										key={h}
										type="button"
										{...pressable("item")}
										role="option"
										aria-selected={isSelected}
										onClick={() => handleSelectHour(h)}
										className={cn(
											"h-8 rounded-control text-xs font-medium transition-colors text-center cursor-pointer shrink-0",
											isSelected
												? "bg-primary text-on-primary font-semibold"
												: "hover:bg-on-surface/8 text-on-surface bg-surface-container-low",
										)}
									>
										{hourLabel}
									</button>
								);
							})}
						</div>

						{/* The column of the minutes */}
						<div
							ref={minutesContainerRef}
							role="listbox"
							aria-label={t("durationPicker.chooseMinutes")}
							className="flex flex-col gap-1 overflow-y-auto pr-1 scrollbar-thin max-h-[190px]"
						>
							{minuteOptions.map((m) => {
								const isSelected = draftRemainingMinutes === m;
								const minLabel = `${m} ${unitLabels.minute}`;
								return (
									<button
										key={m}
										type="button"
										{...pressable("item")}
										role="option"
										aria-selected={isSelected}
										onClick={() => handleSelectMinute(m)}
										className={cn(
											"h-8 rounded-control text-xs font-medium transition-colors text-center cursor-pointer shrink-0",
											isSelected
												? "bg-primary text-on-primary font-semibold"
												: "hover:bg-on-surface/8 text-on-surface bg-surface-container-low",
										)}
									>
										{minLabel}
									</button>
								);
							})}
						</div>
					</div>
				</div>
			</div>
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
