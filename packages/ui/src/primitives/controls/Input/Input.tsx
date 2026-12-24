import { useTranslation } from "@verstat/i18n";
import { Eye, EyeOff, X } from "lucide-react";
import { forwardRef, useId, useState } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";
import {
	FormField,
	type FormFieldProps,
	formatErrorMessage,
	useFormField,
} from "../FormField/index.js";

/**
 * The variants of a text field, after Material Design 3.
 */
const inputVariants = cva(
	"w-full text-on-surface font-sans transition-colors duration-200 placeholder:text-on-surface-variant/60 focus:outline-none disabled:opacity-[0.38] disabled:pointer-events-none",
	{
		variants: {
			variant: {
				outlined:
					"bg-transparent border border-outline rounded-control focus:border-primary focus:ring-1 focus:ring-primary",
				filled:
					"bg-surface-container-highest border-b-2 border-on-surface-variant/40 rounded-t-control focus:border-primary focus:bg-surface-container-high",
			},
			inputSize: {
				sm: "h-8 px-3 text-xs",
				md: "h-10 px-3.5 text-sm",
				lg: "h-12 px-4 text-base",
			},
		},
		defaultVariants: {
			variant: "outlined",
			inputSize: "md",
		},
	},
);

export interface InputProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
		Omit<VariantProps<typeof inputVariants>, "inputSize">,
		FormFieldProps {
	/** The size of the field (sm: 32px, md: 40px, lg: 48px) */
	size?: ControlSize;

	/** An icon on the left */
	leadingIcon?: React.ReactNode;

	/** An icon or an action on the right */
	trailingIcon?: React.ReactNode;

	/** Show the toggle of the visibility of a password (the eye) for type="password" */
	showPasswordToggle?: boolean;

	/**
	 * Show the button that clears the field (a cross) when the value isn't empty.
	 *
	 * There is no separate `onClear`, on purpose: clearing is an ordinary change of the value, and
	 * the same `onChange` goes out, with an empty string. A second channel of the same event would
	 * inevitably drift apart from the first: one prop, one meaning.
	 */
	clearable?: boolean;
}

/**
 * Input — a text field.
 * Works on its own, with label and errorMessage, and nested inside a FormField.
 *
 * @example
 * <Input label="Name" placeholder="Enter a name" required />
 * <Input label="Password" type="password" errorMessage="Wrong password" />
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
	(
		{
			className,
			variant,
			size = "md",
			label,
			required,
			helperText,
			errorMessage,
			fullWidth = true,
			containerClassName,
			leadingIcon,
			trailingIcon,
			showPasswordToggle = true,
			clearable = false,
			id,
			type,
			disabled,
			...props
		},
		ref,
	) => {
		const { t } = useTranslation("ui");
		const [showPassword, setShowPassword] = useState(false);
		const formFieldContext = useFormField();
		const fallbackId = useId();

		// The final properties, with the parent FormField taken into account (if there is one)
		const effectiveId = id ?? formFieldContext?.id ?? fallbackId;
		const errorText = formatErrorMessage(errorMessage);
		const hasError = Boolean(errorText) || (formFieldContext?.hasError ?? false);
		const effectiveDisabled = disabled || (formFieldContext?.disabled ?? false);
		const isRequired = required || formFieldContext?.required;

		const helperTextContent = errorText || helperText;
		const effectiveHelperId = helperTextContent
			? `${effectiveId}-helper`
			: formFieldContext?.helperId;

		const isPassword = type === "password";
		// Radix PopoverTrigger (asChild) passes type="button" down, which turns the <input> into an
		// <input type="button">, and for that one the browser hides the placeholder, by the HTML spec.
		const effectiveType =
			type === "button" && props.readOnly
				? "text"
				: isPassword
					? showPassword
						? "text"
						: "password"
					: (type ?? "text");

		const hasValue =
			props.value !== undefined && props.value !== null && String(props.value).length > 0;

		const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			e.stopPropagation();

			if (props.onChange) {
				const syntheticEvent = {
					...e,
					target: { ...e.target, value: "" },
					currentTarget: { ...e.currentTarget, value: "" },
				} as unknown as React.ChangeEvent<HTMLInputElement>;
				props.onChange(syntheticEvent);
			}
		};

		const clearButtonIcon = clearable && !effectiveDisabled && !props.readOnly && hasValue && (
			<button
				type="button"
				{...pressable("button")}
				onClick={handleClear}
				className="flex h-5 w-5 shrink-0 items-center justify-center rounded-pill bg-surface-container-highest text-on-surface-variant hover:bg-outline-variant hover:text-on-surface focus:outline-none transition-colors cursor-pointer"
				title={t("input.clear")}
				tabIndex={-1}
			>
				<X className="h-3.5 w-3.5" />
			</button>
		);

		const passwordToggleIcon = isPassword && showPasswordToggle && !trailingIcon && (
			<button
				type="button"
				{...pressable("button")}
				onClick={() => setShowPassword((prev) => !prev)}
				className="flex h-7 w-7 items-center justify-center rounded-control text-on-surface-variant hover:text-on-surface focus:outline-none transition-colors"
				title={showPassword ? t("input.hidePassword") : t("input.showPassword")}
				tabIndex={-1}
				disabled={effectiveDisabled}
			>
				{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
			</button>
		);

		const hasTrailingElements = Boolean(clearButtonIcon || passwordToggleIcon || trailingIcon);

		const effectiveTrailingIcon = hasTrailingElements ? (
			<div className="flex items-center gap-1.5 shrink-0">
				{clearButtonIcon}
				{passwordToggleIcon}
				{trailingIcon}
			</div>
		) : null;

		// The bare text field, without the FormField wrapper
		const inputControlNode = (
			<div className={cn("relative flex items-center", fullWidth ? "w-full" : "w-fit")}>
				{/* The icon on the left */}
				{leadingIcon && (
					<span className="absolute left-3 text-on-surface-variant flex items-center">
						{leadingIcon}
					</span>
				)}

				{/* Input */}
				<input
					ref={ref}
					id={effectiveId}
					type={effectiveType}
					disabled={effectiveDisabled}
					className={cn(
						inputVariants({ variant, inputSize: size }),
						leadingIcon && "pl-10",
						effectiveTrailingIcon && "pr-10",
						hasError &&
							variant === "outlined" &&
							"border-error focus:border-error focus:ring-error/20",
						hasError && variant === "filled" && "border-error focus:border-error",
						className,
					)}
					aria-invalid={hasError || undefined}
					aria-required={isRequired || undefined}
					aria-describedby={effectiveHelperId}
					{...props}
				/>

				{/* The icon on the right */}
				{effectiveTrailingIcon && (
					<span className="absolute right-3 text-on-surface-variant">{effectiveTrailingIcon}</span>
				)}
			</div>
		);

		// The properties of a label or an error passed straight to Input, outside a parent FormField:
		const hasOwnFormFieldProps =
			!formFieldContext &&
			(label || helperText || errorMessage !== undefined || required || containerClassName);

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
					{inputControlNode}
				</FormField>
			);
		}

		return inputControlNode;
	},
);

Input.displayName = "Input";

export { Input, inputVariants };
