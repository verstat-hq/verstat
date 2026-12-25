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
import type { ControlSize } from "../../../types/size.js";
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

/** The side of a stepper: the field without 4 px at each edge. */
const STEPPER_SIZE: Record<ControlSize, string> = {
	sm: "size-[calc(var(--md-control-sm)-8px)]",
	md: "size-[calc(var(--md-control)-8px)]",
	lg: "size-[calc(var(--md-control-lg)-8px)]",
};

const CONTROL_HEIGHT: Record<ControlSize, string> = {
	sm: "--md-control-sm",
	md: "--md-control",
	lg: "--md-control-lg",
};

/** The prefix and the suffix are as big as the number between them. */
const AFFIX_TEXT: Record<ControlSize, string> = {
	sm: "text-caption",
	md: "text-body",
	lg: "text-base",
};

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
			style,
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

		// A stepper is a square 4 px from the edges of the field, so it grows with it: under a finger, too.
		const stepper = (direction: 1 | -1) => (
			<button
				type="button"
				{...pressable("button")}
				onClick={() => handleStepChange(direction)}
				disabled={direction > 0 ? isPlusDisabled : isMinusDisabled}
				tabIndex={-1}
				title={t(direction > 0 ? "numberInput.increase" : "numberInput.decrease")}
				className={cn(
					"flex shrink-0 items-center justify-center rounded-compact text-on-surface-variant transition-colors",
					"enabled:hover:bg-surface-container-high enabled:hover:text-on-surface disabled:opacity-disabled",
					// Under a finger it answers up to the edges of the field.
					"before:absolute before:-inset-1 before:content-['']",
					STEPPER_SIZE[inputSize],
					direction > 0 ? "-mr-2" : "-ml-2",
				)}
			>
				{direction > 0 ? (
					<Plus className="size-4" aria-hidden="true" />
				) : (
					<Minus className="size-4" aria-hidden="true" />
				)}
			</button>
		);

		const affix = (text: string) => (
			<span className={cn("text-on-surface-variant", AFFIX_TEXT[inputSize])}>{text}</span>
		);

		const leadingNode = (showSteppers || prefixText) && (
			<span className="flex select-none items-center gap-1.5">
				{showSteppers && stepper(-1)}
				{prefixText && affix(prefixText)}
			</span>
		);

		const trailingNode = (showSteppers || suffixText) && (
			<span className="flex select-none items-center gap-1.5">
				{suffixText && affix(suffixText)}
				{showSteppers && stepper(1)}
			</span>
		);

		/** The room for what stands at an edge: a stepper as wide as the field is high, and a text by its length. */
		const room = (text: string | undefined): string | undefined => {
			if (!showSteppers && !text) return undefined;
			const edge = showSteppers ? `var(${CONTROL_HEIGHT[inputSize]})` : "0.75rem";
			return text ? `calc(${edge} + ${text.length}ch + 0.5rem)` : `calc(${edge} + 0.25rem)`;
		};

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
				className={className}
				style={{ paddingLeft: room(prefixText), paddingRight: room(suffixText), ...style }}
				{...props}
			/>
		);
	},
);

NumberInput.displayName = "NumberInput";
