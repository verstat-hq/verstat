import { useTranslation } from "@verstat/i18n";
import { Minus, Plus } from "lucide-react";
import {
	type ChangeEvent,
	type FocusEvent,
	forwardRef,
	type KeyboardEvent,
	useEffect,
	useState,
} from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { Input, type InputProps } from "../Input/index.js";

/* ================================
 * Helpers of precision
 * ================================ */

/**
 * Counts the digits of a number after the decimal point. JavaScript writes a very small or a very
 * large number in the exponential form, and its digits are those of the mantissa moved by the
 * exponent: `1.5e-7` has 8, and `1.5e+21` none.
 */
function getDecimalsCount(num: number): number {
	if (!Number.isFinite(num)) return 0;
	const [mantissa = "", exponent = "0"] = num.toString().split("e");
	const [, fraction = ""] = mantissa.split(".");
	return Math.max(0, fraction.length - Number.parseInt(exponent, 10));
}

/**
 * Rounds a number to a multiple of `multipleOf` and to the given number of digits.
 */
function roundToMultiple(val: number, step: number, multipleOf?: number): number {
	const precisionFactor = multipleOf ?? step;
	const decimals = getDecimalsCount(precisionFactor);

	if (multipleOf && multipleOf > 0) {
		const stepsCount = Math.round(val / multipleOf);
		const rounded = stepsCount * multipleOf;
		return Number.parseFloat(rounded.toFixed(decimals));
	}

	return Number.parseFloat(val.toFixed(decimals));
}

/* ================================
 * Types
 * ================================ */

export interface NumberInputProps
	extends Omit<InputProps, "value" | "onChange" | "type" | "leadingIcon" | "trailingIcon"> {
	/** The numeric value */
	value?: number | null;

	/** Called when the value changes */
	onChange?: (value: number | null) => void;

	/** The smallest allowed value */
	min?: number;

	/** The largest allowed value */
	max?: number;

	/** The step of the stepper buttons and of the Arrow Up and Arrow Down keys (1 by default) */
	step?: number;

	/** The precision, the multiple of the value (such as 0.01 or 0.00001) */
	multipleOf?: number;

	/** Show the stepper buttons (-) and (+) on the sides of the field (true by default) */
	showSteppers?: boolean;

	/** Allow negative numbers (true by default, unless min is 0 or more) */
	allowNegative?: boolean;

	/** The text of the prefix (such as ₴ or $) */
	prefixText?: string;

	/** The text of the suffix (such as UAH, kg or min) */
	suffixText?: string;
}

/* ================================
 * The NumberInput component
 * ================================ */

/**
 * NumberInput — a control for entering whole and decimal numbers.
 * Supports the stepper buttons (-/+), the bounds min/max, the precision multipleOf,
 * the numeric keyboard of phones (inputmode="decimal") and a prefix and a suffix.
 *
 * @example
 * <NumberInput label="Price" prefixText="₴" step={50} multipleOf={0.01} value={price} onChange={setPrice} />
 * <NumberInput label="Quantity" min={1} max={10} value={count} onChange={setCount} />
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
	(
		{
			value,
			onChange,
			min,
			max,
			step = 1,
			multipleOf,
			showSteppers = true,
			allowNegative = min === undefined || min < 0,
			prefixText,
			suffixText,
			disabled,
			onBlur,
			onKeyDown,
			className,
			placeholder = "0",
			...props
		},
		ref,
	) => {
		const { t } = useTranslation("ui");
		// A local state of the string, for the intermediate input of the user (such as "-" or "1.")
		const [inputValue, setInputValue] = useState<string>(() =>
			value !== undefined && value !== null ? String(value) : "",
		);

		// Follow the prop value when it changes from outside
		useEffect(() => {
			if (value !== undefined && value !== null) {
				setInputValue((prev) => {
					const numValue = Number.parseFloat(prev.replace(",", "."));
					if (Number.isNaN(numValue) || numValue !== value) {
						return String(value);
					}
					return prev;
				});
			} else {
				setInputValue("");
			}
		}, [value]);

		/* --------------------------------
		 * Keeping within min/max
		 * -------------------------------- */
		const clampValue = (val: number): number => {
			let clamped = val;
			if (min !== undefined && clamped < min) clamped = min;
			if (max !== undefined && clamped > max) clamped = max;
			return roundToMultiple(clamped, step, multipleOf);
		};

		/* --------------------------------
		 * A step (- / +)
		 * -------------------------------- */
		const handleStepChange = (deltaMultiplier: number) => {
			if (disabled) return;

			const currentNum =
				value !== undefined && value !== null
					? value
					: Number.parseFloat(inputValue.replace(",", ".")) || 0;

			const delta = step * deltaMultiplier;
			const nextNum = clampValue(currentNum + delta);

			setInputValue(String(nextNum));
			onChange?.(nextNum);
		};

		/* --------------------------------
		 * Typing
		 * -------------------------------- */
		const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
			let raw = e.target.value.replace(",", ".");

			// Whether a minus is allowed
			if (!allowNegative && raw.includes("-")) {
				raw = raw.replace(/-/g, "");
			}

			// Only digits, one point and a minus at the start are allowed
			if (raw !== "" && raw !== "-" && !/^-?\d*\.?\d*$/.test(raw)) {
				return;
			}

			setInputValue(raw);

			if (raw === "" || raw === "-") {
				onChange?.(null);
				return;
			}

			const parsed = Number.parseFloat(raw);
			if (!Number.isNaN(parsed)) {
				onChange?.(parsed);
			}
		};

		/* --------------------------------
		 * Losing focus (blur) — normalization
		 * -------------------------------- */
		const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
			onBlur?.(e);

			if (inputValue === "" || inputValue === "-") {
				setInputValue("");
				onChange?.(null);
				return;
			}

			const parsed = Number.parseFloat(inputValue.replace(",", "."));
			if (Number.isNaN(parsed)) {
				setInputValue("");
				onChange?.(null);
			} else {
				const clamped = clampValue(parsed);
				setInputValue(String(clamped));
				onChange?.(clamped);
			}
		};

		/* --------------------------------
		 * The Arrow Up and Arrow Down keys
		 * -------------------------------- */
		const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
			onKeyDown?.(e);

			if (e.key === "ArrowUp") {
				e.preventDefault();
				handleStepChange(1);
			} else if (e.key === "ArrowDown") {
				e.preventDefault();
				handleStepChange(-1);
			}
		};

		/* --------------------------------
		 * The stepper buttons
		 * -------------------------------- */
		const currentNumeric = value ?? Number.parseFloat(inputValue.replace(",", ".")) ?? 0;

		const isMinusDisabled = disabled || (min !== undefined && currentNumeric <= min);
		const isPlusDisabled = disabled || (max !== undefined && currentNumeric >= max);

		const inputSize = props.size || "md";

		const stepperBtnSizeClass =
			inputSize === "sm" ? "h-5 w-5" : inputSize === "lg" ? "h-7 w-7" : "h-6 w-6";
		const stepperIconSizeClass =
			inputSize === "sm" ? "h-3 w-3" : inputSize === "lg" ? "h-4 w-4" : "h-3.5 w-3.5";

		const stepperDecrementBtn = showSteppers && (
			<button
				type="button"
				{...pressable("button")}
				onClick={() => handleStepChange(-1)}
				disabled={isMinusDisabled}
				tabIndex={-1}
				title={t("numberInput.decrease")}
				className={cn(
					"flex items-center justify-center rounded-control text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high focus:outline-none transition-colors",
					stepperBtnSizeClass,
					isMinusDisabled && "opacity-40 cursor-not-allowed hover:bg-transparent",
				)}
			>
				<Minus className={stepperIconSizeClass} />
			</button>
		);

		const stepperIncrementBtn = showSteppers && (
			<button
				type="button"
				{...pressable("button")}
				onClick={() => handleStepChange(1)}
				disabled={isPlusDisabled}
				tabIndex={-1}
				title={t("numberInput.increase")}
				className={cn(
					"flex items-center justify-center rounded-control text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high focus:outline-none transition-colors",
					stepperBtnSizeClass,
					isPlusDisabled && "opacity-40 cursor-not-allowed hover:bg-transparent",
				)}
			>
				<Plus className={stepperIconSizeClass} />
			</button>
		);

		// The prefix and the suffix, together with the steppers
		const hasLeadingContent = showSteppers || Boolean(prefixText);
		const hasTrailingContent = showSteppers || Boolean(suffixText);

		const leadingNode = hasLeadingContent && (
			<span className="flex items-center gap-1.5 select-none">
				{showSteppers && stepperDecrementBtn}
				{prefixText && (
					<span
						className={cn(
							"font-semibold text-on-surface-variant",
							inputSize === "sm" ? "text-xs" : inputSize === "lg" ? "text-base" : "text-sm",
						)}
					>
						{prefixText}
					</span>
				)}
			</span>
		);

		const trailingNode = hasTrailingContent && (
			<span className="flex items-center gap-1.5 select-none">
				{suffixText && (
					<span
						className={cn(
							"font-semibold text-on-surface-variant",
							inputSize === "sm" ? "text-xs" : inputSize === "lg" ? "text-base" : "text-sm",
						)}
					>
						{suffixText}
					</span>
				)}
				{showSteppers && stepperIncrementBtn}
			</span>
		);

		const hasBothLeading = showSteppers && Boolean(prefixText);
		const hasBothTrailing = showSteppers && Boolean(suffixText);

		const leadingPadding =
			hasBothLeading && (inputSize === "sm" ? "!pl-14" : inputSize === "lg" ? "!pl-20" : "!pl-16");

		const trailingPadding =
			hasBothTrailing && (inputSize === "sm" ? "!pr-14" : inputSize === "lg" ? "!pr-20" : "!pr-16");

		return (
			<Input
				ref={ref}
				type="text"
				inputMode="decimal"
				value={inputValue}
				onChange={handleChange}
				onBlur={handleBlur}
				onKeyDown={handleKeyDown}
				disabled={disabled}
				placeholder={placeholder}
				leadingIcon={leadingNode || undefined}
				trailingIcon={trailingNode || undefined}
				showPasswordToggle={false}
				className={cn("font-mono", leadingPadding, trailingPadding, className)}
				{...props}
			/>
		);
	},
);

NumberInput.displayName = "NumberInput";
