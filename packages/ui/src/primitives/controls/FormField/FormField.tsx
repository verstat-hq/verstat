import { useTranslation } from "@verstat/i18n";
import { createContext, useContext, useId, useMemo } from "react";
import { cn } from "../../../utils/cn.js";

/* ================================
 * Types
 * ================================ */

export interface FormFieldProps {
	/** The label of the field */
	label?: string;

	/** Whether the field is required: adds a red asterisk * for the eye, and tells a screen reader */
	required?: boolean;

	/** A hint under the field */
	helperText?: string;

	/**
	 * The text of the error — a string or an array of strings.
	 * Its presence is the state of error: there is no separate flag, otherwise there are two
	 * sources of truth, and the question of which one wins.
	 */
	errorMessage?: string | string[];

	/** Disabled */
	disabled?: boolean;

	/** Stretch to the full width of the container (true by default) */
	fullWidth?: boolean;

	/**
	 * Classes of the wrapper, and the place of the width, such as `w-80`: it holds the field with its
	 * icons, its label and its hint. `className` of a control goes to the field inside.
	 */
	containerClassName?: string;

	/** The identifier of the element of input */
	id?: string;
}

/**
 * Brings the text of an error to one string. An empty array is not an error — otherwise
 * `errorMessage={[]}` would paint the field red without a single message under it.
 */
export function formatErrorMessage(errorMessage?: string | string[]): string | undefined {
	if (!errorMessage) return undefined;
	if (Array.isArray(errorMessage)) {
		return errorMessage.length > 0 ? errorMessage.join(", ") : undefined;
	}
	return errorMessage;
}

interface FormFieldContextValue {
	id: string;
	helperId?: string;
	hasError: boolean;
	disabled?: boolean;
	/** The control marks itself by `aria-required`: the asterisk is only for the eye. */
	required?: boolean;
	/**
	 * The asterisk, named "Required field". For `aria-describedby` of a control whose role takes no
	 * `aria-required`, such as a group of checkboxes.
	 */
	requiredId?: string;
	/**
	 * The id of the label. A `<label for>` names a field and not a group, such as a set of segments: a
	 * group takes its name by `aria-labelledby`.
	 */
	labelId?: string;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

/**
 * The hook that gives the context of the parent FormField inside any control.
 */
export function useFormField() {
	return useContext(FormFieldContext);
}

/**
 * A field that serves another one, such as the search inside a group of checkboxes: it isn't the field
 * of the form around it, and takes neither its `id` nor its error. Inner, not exported from the package.
 */
export function OutsideFormField({ children }: { children: React.ReactNode }) {
	return <FormFieldContext.Provider value={null}>{children}</FormFieldContext.Provider>;
}

/* ================================
 * The FormField component
 * ================================ */

export interface FormFieldContainerProps extends FormFieldProps {
	children: React.ReactNode;
}

/**
 * FormField — a container for any control of input.
 * Holds the markup of the label, of the texts of an error and a hint, and the attributes of
 * accessibility.
 */
export function FormField({
	label,
	required,
	helperText,
	errorMessage,
	disabled = false,
	fullWidth = true,
	containerClassName,
	id,
	children,
}: FormFieldContainerProps) {
	const { t } = useTranslation("ui");
	const generatedId = useId();
	const fieldId = id ?? generatedId;

	const errorText = formatErrorMessage(errorMessage);
	const hasError = Boolean(errorText);

	const helperTextContent = errorText || helperText;
	const helperId = helperTextContent ? `${fieldId}-helper` : undefined;

	// The value of the context stays one and the same while its content doesn't change: otherwise
	// every control inside would re-render on any render of the wrapper.
	const requiredId = required && label ? `${fieldId}-required` : undefined;
	const labelId = label ? `${fieldId}-label` : undefined;
	const contextValue = useMemo<FormFieldContextValue>(
		() => ({ id: fieldId, helperId, hasError, disabled, required, requiredId, labelId }),
		[fieldId, helperId, hasError, disabled, required, requiredId, labelId],
	);

	return (
		<FormFieldContext.Provider value={contextValue}>
			<div
				className={cn("flex flex-col gap-1.5", fullWidth ? "w-full" : "w-fit", containerClassName)}
			>
				{/* The label */}
				{label && (
					<label
						id={labelId}
						htmlFor={fieldId}
						className={cn(
							"text-body font-semibold transition-colors flex items-center gap-1 select-none",
							hasError ? "text-error" : "text-on-surface-variant",
							disabled && "cursor-not-allowed",
						)}
					>
						{label}
						{required && (
							<span
								id={requiredId}
								role="img"
								aria-label={t("formField.required")}
								className="text-error font-bold"
								title={t("formField.required")}
								aria-hidden="true"
							>
								*
							</span>
						)}
					</label>
				)}

				{/* The child control of input */}
				{children}

				{/* The text of the error, or the hint */}
				{helperTextContent && (
					<p
						id={helperId}
						className={cn(
							"text-caption transition-colors",
							hasError ? "text-error" : "text-on-surface-variant",
						)}
					>
						{helperTextContent}
					</p>
				)}
			</div>
		</FormFieldContext.Provider>
	);
}

FormField.displayName = "FormField";
