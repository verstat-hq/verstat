import * as Popover from "@radix-ui/react-popover";
import { useTranslation } from "@verstat/i18n";
import { Check, ChevronDown, X } from "lucide-react";
import { forwardRef, useId, useState } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import {
	FormField,
	type FormFieldProps,
	formatErrorMessage,
	useFormField,
} from "../../controls/FormField/index.js";
import { BottomSheet } from "../../feedback/BottomSheet/index.js";

/* ================================
 * Types and constants
 * ================================ */

/** The standard palette of 16 colors for the events of a calendar and for categories */
export const CALENDAR_PALETTE = [
	"#E53935",
	"#D81B60",
	"#8E24AA",
	"#5E35B1",
	"#3949AB",
	"#1E88E5",
	"#039BE5",
	"#00ACC1",
	"#00897B",
	"#43A047",
	"#7CB342",
	"#C0CA33",
	"#FDD835",
	"#FFB300",
	"#FB8C00",
	"#F4511E",
];

const triggerVariants = cva(
	"w-full text-left text-on-surface font-sans transition-colors duration-200 focus:outline-none disabled:opacity-[0.38] disabled:pointer-events-none cursor-pointer flex items-center justify-between gap-2 select-none",
	{
		variants: {
			variant: {
				outlined:
					"bg-transparent border border-outline rounded-control focus:border-primary focus:ring-1 focus:ring-primary",
				filled:
					"bg-surface-container-highest border-b-2 border-on-surface-variant/40 rounded-t-control focus:border-primary focus:bg-surface-container-high",
			},
			triggerSize: {
				sm: "h-8 px-2.5 text-xs",
				md: "h-10 px-3.5 text-sm",
				lg: "h-12 px-4 text-base",
			},
		},
		defaultVariants: {
			variant: "outlined",
			triggerSize: "md",
		},
	},
);

export interface ColorPickerProps extends FormFieldProps {
	/** The selected color in HEX (such as "#E53935") */
	value?: string | null;

	/** Called when the color changes */
	onChange?: (value: string | null) => void;

	/** The palette to choose from (CALENDAR_PALETTE by default) */
	palette?: string[];

	/** The placeholder when nothing is selected */
	placeholder?: string;

	/** The look of the trigger */
	variant?: "outlined" | "filled";

	/** The size of the field (sm: 32px, md: 40px, lg: 48px) */
	size?: ControlSize;

	/** Whether the color can be reset to null */
	clearable?: boolean;

	/** Whether the picker is disabled */
	disabled?: boolean;

	/** Whether to stretch to the full width of the parent (true by default) */
	fullWidth?: boolean;

	/** Custom CSS classes of the trigger */
	className?: string;

	/** The id of the input element */
	id?: string;
}

/* ================================
 * The component
 * ================================ */

/**
 * ColorPicker — a color picker in the style of Select.
 * Desktop: a Radix Popover drop-down. Mobile: a BottomSheet.
 * The trigger shows a swatch of the selected color and its HEX code.
 *
 * @example
 * <ColorPicker label="Color" value={color} onChange={setColor} clearable />
 */
const ColorPicker = forwardRef<HTMLButtonElement, ColorPickerProps>(
	(
		{
			value,
			onChange,
			palette = CALENDAR_PALETTE,
			placeholder,
			variant = "outlined",
			size = "md",
			clearable = false,
			disabled = false,
			label,
			required,
			helperText,
			errorMessage,
			fullWidth = true,
			containerClassName,
			className,
			id,
		},
		ref,
	) => {
		const { t } = useTranslation("ui");
		const [isOpen, setIsOpen] = useState(false);
		const isMobile = useLayoutMode() === "mobile";
		const formFieldContext = useFormField();

		const generatedId = useId();
		const triggerId = id ?? formFieldContext?.id ?? `color-picker-trigger-${generatedId}`;
		const popoverId = `color-picker-popover-${generatedId}`;

		const errorText = formatErrorMessage(errorMessage);
		const hasError = Boolean(errorText) || (formFieldContext?.hasError ?? false);
		const effectiveDisabled = disabled || (formFieldContext?.disabled ?? false);

		const helperTextContent = errorText || helperText;
		const effectiveHelperId = helperTextContent
			? `${triggerId}-helper`
			: formFieldContext?.helperId;

		/**
		 * Selecting a color. A second click on the selected color resets the value: that
		 * is how `clearable` clears from the palette. There is no cross button inside the
		 * trigger on purpose: a `<button>` can't be nested in a `<button>`, and a
		 * `<span role="button">` can't be reached from the keyboard. `Select` does the same.
		 */
		const handleSelectColor = (hex: string) => {
			if (effectiveDisabled) return;
			if (clearable && value?.toLowerCase() === hex.toLowerCase()) {
				onChange?.(null);
			} else {
				onChange?.(hex);
			}
			setIsOpen(false);
		};

		/* --------------------------------
		 * Trigger content
		 * -------------------------------- */
		const triggerContent = (
			<div className="flex items-center gap-2.5 min-w-0 flex-1">
				{value ? (
					<>
						<span
							className="w-4 h-4 sm:w-5 sm:h-5 rounded-pill shrink-0 border border-outline-variant shadow-elevation-1"
							style={{ backgroundColor: value }}
						/>
						<span className="truncate font-mono text-xs sm:text-sm font-semibold uppercase text-on-surface">
							{value}
						</span>
					</>
				) : (
					<span className="truncate text-on-surface-variant/60">
						{placeholder ?? t("colorPicker.placeholder")}
					</span>
				)}
			</div>
		);

		/**
		 * Clearing is a separate button **next to** the trigger, not inside it.
		 *
		 * It can't go inside: a `<button>` in a `<button>` is invalid markup, and a
		 * `<span role="button">` can't be reached from the keyboard. A span was here once,
		 * and clearing was left only to a second click on the selected swatch: a gesture
		 * the user has no way to learn about.
		 */
		const showClearButton = clearable && Boolean(value) && !effectiveDisabled;

		const triggerClassName = cn(
			triggerVariants({ variant, triggerSize: size }),
			hasError && variant === "outlined" && "border-error focus:border-error focus:ring-error/20",
			hasError && variant === "filled" && "border-error focus:border-error",
			className,
		);

		const clearButton = showClearButton && (
			<button
				type="button"
				{...pressable("button")}
				onClick={() => onChange?.(null)}
				className={cn(
					"absolute top-1/2 -translate-y-1/2 right-9 z-10",
					"flex h-5 w-5 items-center justify-center rounded-pill",
					"bg-surface-container-highest text-on-surface-variant",
					"hover:bg-outline-variant hover:text-on-surface transition-colors cursor-pointer",
				)}
				title={t("colorPicker.reset")}
				aria-label={t("colorPicker.reset")}
			>
				<X className="h-3.5 w-3.5" />
			</button>
		);

		const triggerProps = {
			id: triggerId,
			type: "button" as const,
			role: "combobox",
			"aria-expanded": isOpen,
			"aria-haspopup": "dialog" as const,
			"aria-controls": isOpen ? popoverId : undefined,
			"aria-invalid": hasError || undefined,
			"aria-required": required || formFieldContext?.required || undefined,
			"aria-describedby": effectiveHelperId,
			disabled: effectiveDisabled,
			className: triggerClassName,
		};

		/* --------------------------------
		 * Grid Palette render
		 * -------------------------------- */
		const renderPaletteGrid = (isSheet = false) => (
			<div
				id={popoverId}
				// listbox and option, not radiogroup and radio: the same pattern as `Select`
				// (a single choice in a popover). The radio role would need a real
				// `<input type="radio">` under each swatch.
				role="listbox"
				className={cn(
					"grid grid-cols-8 gap-2.5 sm:gap-3.5 justify-items-center",
					isSheet ? "py-4 px-1 w-full max-w-md mx-auto" : "p-3 sm:p-4",
				)}
			>
				{palette.map((colorHex) => {
					const isSelected = value?.toLowerCase() === colorHex.toLowerCase();

					return (
						<button
							key={colorHex}
							type="button"
							{...pressable("button")}
							role="option"
							aria-selected={isSelected}
							aria-label={colorHex}
							disabled={effectiveDisabled}
							onClick={() => handleSelectColor(colorHex)}
							className={cn(
								"relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-pill transition-all duration-200 cursor-pointer outline-none shrink-0",
								"hover:scale-110 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
								isSelected
									? "ring-2 ring-primary ring-offset-2 ring-offset-surface shadow-elevation-2 scale-105"
									: "hover:shadow-elevation-1",
							)}
							style={{ backgroundColor: colorHex }}
						>
							{/* The swatch is a color of the user's, the same in both themes, so its mark
							    takes the roles that are the same in both themes too: the paper, with a
							    halo of the ink. It reads on a dark color by itself, and on a light one by
							    its halo. A role of the theme, such as `on-surface`, would turn with the
							    theme while the swatch stays, and vanish on a swatch of its own tone. */}
							{isSelected && (
								<Check
									className="w-4 h-4 sm:w-5 sm:h-5 text-paper drop-shadow-sm drop-shadow-ink/60"
									strokeWidth={3}
									aria-hidden="true"
								/>
							)}
						</button>
					);
				})}
			</div>
		);

		/* --------------------------------
		 * Control Node (Mobile vs Desktop)
		 * -------------------------------- */
		const selectControlNode = isMobile ? (
			/* ---- Mobile: BottomSheet ---- */
			<>
				<div className={cn("relative", fullWidth ? "w-full" : "w-fit")}>
					<button ref={ref} {...triggerProps} onClick={() => setIsOpen(true)}>
						{triggerContent}
						<div className="flex items-center gap-1 shrink-0">
							{/* Room for the clear button: it is positioned absolutely, and without
							    a spacer the text would run under it. */}
							{showClearButton && <span className="w-6 shrink-0" aria-hidden="true" />}
							<ChevronDown
								className={cn(
									"w-4 h-4 text-on-surface-variant transition-transform duration-200",
									isOpen && "rotate-180",
								)}
							/>
						</div>
					</button>
					{clearButton}
				</div>

				<BottomSheet
					open={isOpen}
					onClose={() => setIsOpen(false)}
					title={label || placeholder || t("colorPicker.placeholder")}
				>
					{renderPaletteGrid(true)}
				</BottomSheet>
			</>
		) : (
			/* ---- Desktop: Radix Popover ---- */
			<Popover.Root open={isOpen} onOpenChange={setIsOpen}>
				<div className={cn("relative", fullWidth ? "w-full" : "w-fit")}>
					<Popover.Trigger asChild>
						<button ref={ref} {...triggerProps}>
							{triggerContent}
							<div className="flex items-center gap-1 shrink-0">
								{showClearButton && <span className="w-6 shrink-0" aria-hidden="true" />}
								<ChevronDown
									className={cn(
										"w-4 h-4 text-on-surface-variant transition-transform duration-200",
										isOpen && "rotate-180",
									)}
								/>
							</div>
						</button>
					</Popover.Trigger>
					{clearButton}
				</div>

				<Popover.Portal>
					<Popover.Content
						side="bottom"
						align="start"
						sideOffset={4}
						className={cn(
							"z-50 outline-none",
							"bg-surface-container-low rounded-container border border-outline-variant shadow-elevation-2",
							"animate-in fade-in-0 zoom-in-95",
							"data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
						)}
					>
						{renderPaletteGrid(false)}
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		);

		const hasOwnFormFieldProps =
			!formFieldContext &&
			Boolean(label || helperText || errorText || required || containerClassName);

		if (hasOwnFormFieldProps) {
			return (
				<FormField
					id={triggerId}
					label={label}
					required={required}
					helperText={helperText}
					errorMessage={errorMessage}
					disabled={effectiveDisabled}
					fullWidth={fullWidth}
					containerClassName={containerClassName}
				>
					{selectControlNode}
				</FormField>
			);
		}

		return selectControlNode;
	},
);

ColorPicker.displayName = "ColorPicker";

export { ColorPicker };
