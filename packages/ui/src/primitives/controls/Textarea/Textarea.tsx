import { useTranslation } from "@verstat/i18n";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import {
	type ChangeEvent,
	forwardRef,
	useCallback,
	useEffect,
	useId,
	useImperativeHandle,
	useRef,
	useState,
} from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import {
	FormField,
	type FormFieldProps,
	formatErrorMessage,
	useFormField,
} from "../FormField/index.js";

/* ================================
 * The CVA styles of Textarea
 * ================================ */
export const textareaVariants = cva(
	"w-full rounded-control border text-sm transition-colors duration-150 focus:outline-none resize-none overflow-hidden",
	{
		variants: {
			variant: {
				outlined:
					"bg-transparent text-on-surface border-outline focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/50",
				filled:
					"bg-surface-container text-on-surface border-transparent focus:border-primary focus:bg-surface focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/50",
			},
			size: {
				sm: "px-3 py-1.5 text-xs leading-5 min-h-[32px]",
				md: "px-3.5 py-2 text-sm leading-6 min-h-[40px]",
				lg: "px-4 py-2.5 text-base leading-7 min-h-[48px]",
			},
		},
		defaultVariants: {
			variant: "outlined",
			size: "md",
		},
	},
);

/* ================================
 * The TextareaProps interface
 * ================================ */
export interface TextareaProps
	extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size" | "disabled" | "id">,
		Omit<VariantProps<typeof textareaVariants>, "size">,
		FormFieldProps {
	/** The size of the field (sm: min 32px, md: min 40px, lg: min 48px) */
	size?: ControlSize;
	/** The smallest number of rows (1 by default) */
	minRows?: number;

	/** The largest number of rows (6 by default) */
	maxRows?: number;

	/** Show the counter of characters (true by default when maxLength is set) */
	showCharacterCount?: boolean;

	/**
	 * Show the button that clears the field when it isn't empty.
	 *
	 * The button is in the top right corner, not in the line of input: the text has many lines,
	 * and a cross tied to the first line goes out of sight as soon as the text is longer than the
	 * screen.
	 */
	clearable?: boolean;
}

/* ================================
 * The Textarea component (AutoResize)
 * ================================ */

/**
 * Textarea — a field of input of many lines that changes its height to the text (auto-resize),
 * with minRows/maxRows (in lines), a counter of characters and FormField built in.
 *
 * @example
 * <Textarea label="Notes" minRows={1} maxRows={6} value={text} onChange={(e) => setText(e.target.value)} />
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	(
		{
			// FormFieldProps
			label,
			required,
			helperText,
			errorMessage,
			disabled,
			fullWidth = true,
			containerClassName,
			id: explicitId,

			// TextareaProps
			minRows = 1,
			maxRows = 6,
			showCharacterCount,
			clearable = false,
			maxLength,
			variant = "outlined",
			size = "md",
			className,
			value,
			defaultValue,
			onChange,
			enterKeyHint = "enter",
			placeholder,
			...props
		},
		ref,
	) => {
		const { t } = useTranslation("ui");
		const formFieldContext = useFormField();
		const innerRef = useRef<HTMLTextAreaElement | null>(null);

		// The props are linked with the context of FormField, if the field is nested in one
		const effectiveDisabled = disabled ?? formFieldContext?.disabled ?? false;
		const hasError =
			Boolean(formatErrorMessage(errorMessage)) || (formFieldContext?.hasError ?? false);

		const isNestedInFormField = Boolean(formFieldContext);
		const shouldWrapWithFormField =
			!isNestedInFormField &&
			(Boolean(label) || Boolean(helperText) || Boolean(errorMessage) || Boolean(required));

		// There is always an identifier: when the field wraps itself in `FormField`, it has no
		// context of the wrapper yet, and without an `id` of its own the label would point to an
		// identifier the `<textarea>` doesn't have.
		const generatedId = useId();
		const fieldId = explicitId || formFieldContext?.id || generatedId;

		// The description is the element of the hint or the error, and only when it is drawn:
		// inside somebody else's wrapper, that wrapper knows its identifier; in its own, it comes
		// together with the text.
		const hasOwnHelper = Boolean(formatErrorMessage(errorMessage) || helperText);
		const describedBy = formFieldContext
			? formFieldContext.helperId
			: hasOwnHelper
				? `${fieldId}-helper`
				: undefined;

		/**
		 * The counter of characters of an uncontrolled field. A controlled one has none at all —
		 * there `value` knows the length, and it is computed below, right in the render.
		 *
		 * There used to be one state for both cases, initialized with the value of the first
		 * render. For a controlled field that is a lie: a form puts the value in after loading a
		 * record, that is, surely later — and the counter stayed `0 / N` under a text that wasn't
		 * empty, until a key was pressed in the field.
		 */
		const [uncontrolledCount, setUncontrolledCount] = useState<number>(() =>
			typeof defaultValue === "string" ? defaultValue.length : 0,
		);

		// For a controlled field, the source of the length is the value itself, not a memory of past
		// key presses: otherwise the counter drifts apart from the text at any change of the value
		// from outside (a reset of the form, a template filled in, a value from the server).
		const charCount =
			value === undefined || value === null ? uncontrolledCount : String(value).length;

		useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);

		/* --------------------------------
		 * Fitting the height
		 * -------------------------------- */
		const adjustHeight = useCallback(() => {
			const textarea = innerRef.current;
			if (!textarea) return;

			// The height is reset to measure scrollHeight exactly
			textarea.style.height = "auto";

			const computedStyle = window.getComputedStyle(textarea);
			const lineHeight = Number.parseFloat(computedStyle.lineHeight) || 20;
			const paddingTop = Number.parseFloat(computedStyle.paddingTop) || 8;
			const paddingBottom = Number.parseFloat(computedStyle.paddingBottom) || 8;

			const minHeight = minRows * lineHeight + paddingTop + paddingBottom;
			const maxHeight = maxRows
				? maxRows * lineHeight + paddingTop + paddingBottom
				: Number.POSITIVE_INFINITY;

			const scrollHeight = textarea.scrollHeight;
			const targetHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);

			textarea.style.height = `${targetHeight}px`;
			textarea.style.overflowY = scrollHeight > maxHeight ? "auto" : "hidden";
		}, [minRows, maxRows]);

		// The height is fitted on mount and when value changes
		useEffect(() => {
			if (value !== undefined || defaultValue !== undefined) {
				adjustHeight();
			} else {
				adjustHeight();
			}
		}, [adjustHeight, value, defaultValue]);

		/* --------------------------------
		 * The handler of input
		 * -------------------------------- */
		const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
			// Only for the uncontrolled case: for a controlled one, `value` gives the length, and a
			// second counter next to it would inevitably drift apart from the first.
			if (value === undefined || value === null) setUncontrolledCount(e.target.value.length);
			adjustHeight();
			onChange?.(e);
		};

		const effectiveShowCharCount = showCharacterCount ?? (maxLength !== undefined && maxLength > 0);

		const hasValue = value !== undefined && value !== null && String(value).length > 0;

		/**
		 * Clearing is an ordinary change of the value, so an ordinary `onChange` goes out, with an
		 * empty string. There is no separate `onClear`, on purpose: it doesn't matter to the
		 * consumer whether the text was erased by the button or by keys, and a second channel of the
		 * same event would inevitably drift apart from the first: one prop, one meaning.
		 */
		const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			e.stopPropagation();

			// Only the uncontrolled counter: for a controlled one, `value` recounts the length once
			// the consumer applies the clearing.
			if (value === undefined || value === null) setUncontrolledCount(0);

			if (onChange) {
				const syntheticEvent = {
					...e,
					target: { ...e.target, value: "" },
					currentTarget: { ...e.currentTarget, value: "" },
				} as unknown as ChangeEvent<HTMLTextAreaElement>;
				onChange(syntheticEvent);
			}
		};

		const clearButton = clearable && !effectiveDisabled && !props.readOnly && hasValue && (
			<button
				type="button"
				{...pressable("button")}
				onClick={handleClear}
				className="absolute right-2 top-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-pill bg-surface-container-highest text-on-surface-variant hover:bg-outline-variant hover:text-on-surface focus:outline-none transition-colors cursor-pointer"
				title={t("input.clear")}
				tabIndex={-1}
			>
				<X className="h-3.5 w-3.5" />
			</button>
		);

		// The text area itself
		const textareaNode = (
			<div className={cn("relative flex flex-col", fullWidth ? "w-full" : "w-fit")}>
				<textarea
					ref={innerRef}
					id={fieldId}
					disabled={effectiveDisabled}
					maxLength={maxLength}
					value={value}
					defaultValue={defaultValue}
					onChange={handleChange}
					placeholder={placeholder}
					enterKeyHint={enterKeyHint}
					aria-invalid={hasError || undefined}
					aria-required={required || formFieldContext?.required || undefined}
					aria-describedby={describedBy}
					className={cn(
						textareaVariants({ variant, size }),
						hasError &&
							"border-error focus:border-error focus:ring-error text-error placeholder:text-error/50",
						effectiveDisabled &&
							"opacity-50 cursor-not-allowed bg-surface-container-high border-outline-variant",
						className,
					)}
					{...props}
				/>

				{clearButton}

				{/* The counter of characters under the field, if it is on */}
				{effectiveShowCharCount && (
					<div className="flex justify-end pt-1 px-1">
						<span className="text-[11px] font-mono text-on-surface-variant/70 select-none">
							{charCount}
							{maxLength !== undefined ? ` / ${maxLength}` : ""}
						</span>
					</div>
				)}
			</div>
		);

		// When the field has to be wrapped in FormField
		if (shouldWrapWithFormField) {
			return (
				<FormField
					label={label}
					required={required}
					helperText={helperText}
					errorMessage={errorMessage}
					disabled={effectiveDisabled}
					fullWidth={fullWidth}
					containerClassName={containerClassName}
					id={fieldId}
				>
					{textareaNode}
				</FormField>
			);
		}

		return textareaNode;
	},
);

Textarea.displayName = "Textarea";

export const AutoResizeTextarea = Textarea;
