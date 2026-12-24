import { useTranslation } from "@verstat/i18n";
import { type ReactNode, useId } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import { FormField, type FormFieldProps, useFormField } from "../FormField/index.js";

/* ================================
 * Types
 * ================================ */

export interface SwitchProps
	extends Omit<
			React.InputHTMLAttributes<HTMLInputElement>,
			"size" | "onChange" | "value" | "checked"
		>,
		FormFieldProps {
	/** The state of the switch: true (on), false (off) or null (not set, the knob in the middle) */
	checked?: boolean | null;

	/** An alias of checked */
	value?: boolean | null;

	/** Called when the state changes */
	onChange?: (checked: boolean | null) => void;

	/** Allow a click to return the state to null (when false, the state may start as null, but then works as true/false) */
	allowNull?: boolean;

	/** The position of the switch relative to the text of the label ('right' — the switch on the right, 'left' — on the left) */
	switchPosition?: "right" | "left";

	/** The variant of the style ('default' — a row of a list, 'card' — a highlighted card) */
	variant?: "default" | "card";

	/** The size of the switch ('sm': 32px, 'md': 44px, 'lg': 56px) */
	size?: ControlSize;

	/** The text of the label */
	label?: string;

	/** A hint or a description under the label */
	description?: ReactNode;
}

/* ================================
 * The styles of the track and the knob
 * ================================ */

const trackVariants = cva(
	"relative inline-flex shrink-0 border transition-colors duration-200 select-none cursor-pointer rounded-pill p-[2px]",
	{
		variants: {
			size: {
				sm: "w-8 h-[18px]",
				md: "w-11 h-6",
				lg: "w-14 h-[30px]",
			},
			switchState: {
				active: "bg-primary border-primary",
				inactive: "bg-surface-container-highest border-outline/40 group-hover:border-outline",
				neutral:
					"bg-surface-container border-outline-variant/60 group-hover:border-outline-variant",
			},
			disabled: {
				// The label as a whole sets the transparency of a disabled switch: a second one, on
				// the track itself, would multiply with it, and the switch nearly vanished.
				true: "cursor-not-allowed pointer-events-none",
				false: "",
			},
		},
		defaultVariants: {
			size: "md",
			switchState: "inactive",
			disabled: false,
		},
	},
);

const thumbVariants = cva(
	"absolute top-1/2 -translate-y-1/2 rounded-pill shadow-elevation-1 transition-all duration-200 ease-in-out flex items-center justify-center",
	{
		variants: {
			size: {
				sm: "w-3.5 h-3.5",
				md: "w-5 h-5",
				lg: "w-[26px] h-[26px]",
			},
			switchState: {
				active: "left-[calc(100%-2px)] -translate-x-full bg-on-primary",
				inactive:
					"left-[2px] translate-x-0 bg-on-surface-variant/70 group-hover:bg-on-surface-variant",
				neutral: "left-1/2 -translate-x-1/2 bg-outline/40 group-hover:bg-outline/70",
			},
		},
		defaultVariants: {
			size: "md",
			switchState: "inactive",
		},
	},
);

/* ================================
 * The inner component
 * ================================ */

export function SwitchInner({
	checked,
	value,
	onChange,
	allowNull = false,
	switchPosition = "right",
	variant = "default",
	size = "md",
	label,
	description,
	disabled = false,
	containerClassName,
	className,
	id,
	// The props of the FormField wrapper are taken apart here too: the rest goes into `...props`
	// of the <input>, and React complains about DOM attributes it doesn't know.
	required = false,
	helperText: _helperText,
	errorMessage: _errorMessage,
	fullWidth: _fullWidth,
	...props
}: SwitchProps) {
	const { t } = useTranslation("ui");
	const formFieldCtx = useFormField();
	const effectiveDisabled = disabled || (formFieldCtx?.disabled ?? false);
	const effectiveError = formFieldCtx?.hasError ?? false;
	const generatedId = useId();
	const switchId = id ?? formFieldCtx?.id ?? generatedId;

	// value is taken as an alias of checked
	const effectiveChecked = checked !== undefined ? checked : (value ?? null);

	const switchState: "active" | "inactive" | "neutral" =
		effectiveChecked === true ? "active" : effectiveChecked === false ? "inactive" : "neutral";

	const handleClick = (e: React.MouseEvent<HTMLLabelElement>) => {
		e.preventDefault();
		if (effectiveDisabled) return;

		if (effectiveChecked === null) {
			onChange?.(true);
		} else if (effectiveChecked === true) {
			onChange?.(false);
		} else {
			// false
			if (allowNull) {
				onChange?.(null);
			} else {
				onChange?.(true);
			}
		}
	};

	const isCard = variant === "card";
	const isSwitchRight = switchPosition === "right";

	const switchNode = (
		<div className="flex items-center justify-center shrink-0 h-5">
			<div
				aria-hidden="true"
				className={cn(
					trackVariants({ size, switchState, disabled: effectiveDisabled }),
					effectiveError && "ring-2 ring-error/50 border-error",
					className,
				)}
			>
				<span className={thumbVariants({ size, switchState })} />
			</div>
		</div>
	);

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: label element handles click for screen readers and input toggle
		<label
			{...pressable("item")}
			htmlFor={switchId}
			onClick={handleClick}
			className={cn(
				"group relative flex items-center justify-between gap-3 select-none cursor-pointer transition-all duration-200 w-full",
				isCard && [
					"p-3.5 rounded-container border border-outline-variant/60 bg-surface min-h-[48px]",
					"hover:border-primary/60 hover:bg-surface-container-lowest",
					effectiveChecked === true &&
						"border-primary bg-primary-container/15 ring-1 ring-primary shadow-elevation-1",
				],
				!isCard && "py-1.5 px-1 rounded-control hover:bg-surface-container-low/30",
				effectiveDisabled && "opacity-40 cursor-not-allowed pointer-events-none",
				containerClassName,
			)}
		>
			<input
				type="checkbox"
				id={switchId}
				role="switch"
				aria-checked={effectiveChecked === null ? "mixed" : effectiveChecked}
				aria-disabled={effectiveDisabled}
				aria-required={required || formFieldCtx?.required || undefined}
				checked={effectiveChecked === true}
				disabled={effectiveDisabled}
				readOnly
				className="peer sr-only"
				{...props}
			/>

			{!isSwitchRight && switchNode}

			{(label || description) && (
				<div className="flex flex-col text-left justify-center flex-1 min-w-0 leading-snug">
					{label && (
						<span
							className={cn(
								"font-medium text-on-surface transition-colors leading-5",
								size === "sm" && "text-xs leading-4",
								size === "md" && "text-sm leading-5",
								size === "lg" && "text-base leading-6 font-semibold",
								effectiveChecked === true && "text-primary font-semibold",
							)}
						>
							{label}
							{/* The asterisk is here, not in `FormField`: the switch draws its label
							    itself, and the wrapper has nowhere to put it. */}
							{required && (
								<span
									className="ml-1 text-error font-bold"
									title={t("formField.required")}
									aria-hidden="true"
								>
									*
								</span>
							)}
						</span>
					)}
					{description && (
						<span className="text-xs text-on-surface-variant mt-0.5 leading-normal">
							{description}
						</span>
					)}
				</div>
			)}

			{isSwitchRight && switchNode}
		</label>
	);
}

/**
 * Switch (TouchSwitch) — a toggle switch with three states (true, false, null), the knob in the
 * middle of the oval at null, and a flexible placement: the label on the left and the switch on
 * the right, or the other way round.
 */
export function Switch(props: SwitchProps) {
	const {
		required,
		helperText,
		errorMessage,
		disabled,
		fullWidth = true,
		containerClassName,
		id,
	} = props;

	const hasWrapper = Boolean(errorMessage || helperText);

	if (hasWrapper) {
		return (
			<FormField
				required={required}
				helperText={helperText}
				errorMessage={errorMessage}
				disabled={disabled}
				fullWidth={fullWidth}
				containerClassName={containerClassName}
				id={id}
			>
				{/* The class of the wrapper is already on `FormField` — a second time, on the label,
				    it would double the padding and the width. */}
				<SwitchInner {...props} containerClassName={undefined} />
			</FormField>
		);
	}

	return <SwitchInner {...props} />;
}

/**
 * The alias TouchSwitch, kept for parity with the specification of the controls of the interface.
 *
 * It is the same function, so the alias has no `displayName` of its own: writing one would
 * rename `Switch` itself.
 */
export const TouchSwitch = Switch;

Switch.displayName = "Switch";
