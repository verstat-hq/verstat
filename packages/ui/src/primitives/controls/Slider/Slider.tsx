import { forwardRef, useId } from "react";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import {
	FormField,
	type FormFieldProps,
	formatErrorMessage,
	useFormField,
} from "../FormField/index.js";
import { NumberInput } from "../NumberInput/index.js";

/* ================================
 * Types
 * ================================ */

export interface SliderProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "size">,
		FormFieldProps {
	/** The current numeric value */
	value?: number;

	/** Called when the value changes */
	onChange?: (value: number) => void;

	/** The smallest value (0 by default) */
	min?: number;

	/** The largest value (100 by default) */
	max?: number;

	/** The step of a change (1 by default) */
	step?: number;

	/** Whether to show a field of numeric input from the keyboard next to the slider */
	showInput?: boolean;

	/** Whether to show the formatted value next to the track (true by default) */
	showValue?: boolean;

	/** The function that formats the value (such as v => `×${v}`) */
	formatValue?: (value: number) => string;

	/** The size of the slider (sm: 32px, md: 40px, lg: 48px) */
	size?: ControlSize;

	/** Whether the field is disabled */
	disabled?: boolean;
}

/* ================================
 * Styles
 * ================================ */

const sliderVariants = cva(
	"w-full appearance-none bg-transparent cursor-pointer disabled:opacity-[0.38] disabled:pointer-events-none focus:outline-none rounded-pill transition-all [&::-webkit-slider-runnable-track]:appearance-none [&::-webkit-slider-runnable-track]:bg-transparent",
	{
		variants: {
			size: {
				sm: "h-1.5 [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:-mt-[5px] [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4",
				md: "h-2 [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:-mt-[6px] [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5",
				lg: "h-2.5 [&::-webkit-slider-runnable-track]:h-2.5 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:-mt-[7px] [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6",
			},
		},
		defaultVariants: {
			size: "md",
		},
	},
);

/* ================================
 * The component
 * ================================ */

/**
 * Slider — a slider over a range of numbers, with a gradient track and input from the keyboard.
 *
 * @example
 * <Slider label="Price factor" min={0.5} max={1.5} step={0.1} value={val} onChange={setVal} formatValue={v => `×${v}`} showInput />
 */
const Slider = forwardRef<HTMLInputElement, SliderProps>(
	(
		{
			value = 0,
			onChange,
			min = 0,
			max = 100,
			step = 1,
			showInput = false,
			showValue = true,
			formatValue,
			size = "md",
			disabled = false,
			label,
			required,
			helperText,
			errorMessage,
			fullWidth = true,
			containerClassName,
			className,
			id,
			...props
		},
		ref,
	) => {
		const formFieldContext = useFormField();
		const fallbackId = useId();

		const effectiveId = id ?? formFieldContext?.id ?? fallbackId;
		const errorText = formatErrorMessage(errorMessage);
		const hasError = Boolean(errorText) || (formFieldContext?.hasError ?? false);
		const effectiveDisabled = disabled || (formFieldContext?.disabled ?? false);

		const helperTextContent = errorText || helperText;
		const effectiveHelperId = helperTextContent
			? `${effectiveId}-helper`
			: formFieldContext?.helperId;

		const clampedValue = Math.min(Math.max(value, min), max);
		const percentage = max > min ? ((clampedValue - min) / (max - min)) * 100 : 0;

		const formattedValue = formatValue ? formatValue(clampedValue) : String(clampedValue);

		const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
			const val = Number.parseFloat(e.target.value);
			if (!Number.isNaN(val)) {
				onChange?.(val);
			}
		};

		const handleNumberInputChange = (val: number | null) => {
			if (val !== null && !Number.isNaN(val)) {
				const clamped = Math.min(Math.max(val, min), max);
				onChange?.(clamped);
			}
		};

		// The gradient of the track follows the value
		const trackBackgroundStyle = {
			background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${percentage}%, var(--color-surface-container-highest) ${percentage}%, var(--color-surface-container-highest) 100%)`,
		};

		const sliderInputNode = (
			<div className="relative flex items-center w-full">
				<input
					ref={ref}
					id={effectiveId}
					type="range"
					min={min}
					max={max}
					step={step}
					value={clampedValue}
					disabled={effectiveDisabled}
					onChange={handleRangeChange}
					aria-valuenow={clampedValue}
					aria-valuemin={min}
					aria-valuemax={max}
					aria-valuetext={formattedValue}
					aria-invalid={hasError || undefined}
					aria-describedby={effectiveHelperId}
					style={trackBackgroundStyle}
					className={cn(
						sliderVariants({ size }),
						"rounded-pill transition-all",
						// The styles of the thumb
						"[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-elevation-1 [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:hover:scale-110",
						"[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-elevation-1 [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:hover:scale-110",
						"focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-primary focus-visible:[&::-webkit-slider-thumb]:ring-offset-2",
						"focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-primary focus-visible:[&::-moz-range-thumb]:ring-offset-2",
						hasError && "[&::-webkit-slider-thumb]:bg-error [&::-moz-range-thumb]:bg-error",
						className,
					)}
					{...props}
				/>
			</div>
		);

		const controlNode = (
			<div className="flex items-center gap-3 w-full">
				<div className="flex-1 min-w-0">{sliderInputNode}</div>

				{/*
				 * The current value is a part of the control, not of the label of the field: `label`
				 * stays a string in the whole design system (it comes from the layer of attributes),
				 * otherwise the contract of `FormField` would have to grow to `ReactNode` for the sake
				 * of one slider. `aria-hidden`, as `aria-valuetext` already announces the value.
				 */}
				{showValue && !showInput && (
					<span
						aria-hidden="true"
						className="shrink-0 font-mono text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-compact tabular-nums"
					>
						{formattedValue}
					</span>
				)}

				{showInput && (
					<div className="w-24 shrink-0">
						<NumberInput
							value={clampedValue}
							onChange={handleNumberInputChange}
							min={min}
							max={max}
							step={step}
							size={size}
							disabled={effectiveDisabled}
						/>
					</div>
				)}
			</div>
		);

		const hasOwnFormFieldProps =
			!formFieldContext &&
			Boolean(label || helperText || errorText || required || containerClassName);

		if (hasOwnFormFieldProps) {
			return (
				<FormField
					id={effectiveId}
					label={label}
					required={required}
					helperText={helperText}
					errorMessage={errorMessage}
					disabled={effectiveDisabled}
					fullWidth={fullWidth}
					containerClassName={containerClassName}
				>
					{controlNode}
				</FormField>
			);
		}

		return controlNode;
	},
);

Slider.displayName = "Slider";

export { Slider };
