import { useCallback, useEffect, useId, useRef } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { Count, itemCountOf } from "../../display/Count/index.js";

/* ================================
 * Types
 * ================================ */

export type SegmentedControlValue = string | number;

export interface SegmentedControlProps<T extends Record<string, unknown> = Record<string, unknown>>
	extends FormFieldProps {
	/** The items, as objects */
	items: T[];

	/** The key of the unique value (by default 'value' or 'id') */
	itemValue?: keyof T & string;

	/** The key of the displayed text (by default 'label', 'name' or 'title') */
	itemLabel?: keyof T & string;

	/** The key of the icon, optional (by default 'icon') */
	itemIcon?: keyof T & string;

	/** The key of whether an item is disabled, optional (by default 'disabled') */
	itemDisabled?: keyof T & string;

	/** The key of the number by the label: how many records the option has. Not named, no number */
	itemCount?: keyof T & string;

	/** A custom function that gets the value of an item */
	getItemValue?: (item: T) => SegmentedControlValue;

	/** A custom function that renders the displayed content */
	getItemLabel?: (item: T) => React.ReactNode;

	/** The selected value (a single one, an array in a multiple choice, or null) */
	value?: SegmentedControlValue | SegmentedControlValue[] | null;

	/** Turns the multiple choice on explicitly (a reset gives [], and null in a single choice) */
	multiple?: boolean;

	/** Called when the selection changes (a reset gives null in a single choice, [] in a multiple one) */
	// biome-ignore lint/suspicious/noExplicitAny: callback receives single value, null or array
	onChange?: (value: any) => void;

	/**
	 * How the buttons are laid out:
	 * - 'nowrap': one row with a horizontal scroll (the default)
	 * - 'wrap': the buttons wrap onto the next lines
	 */
	layout?: "nowrap" | "wrap";

	/** Stretch the items to the width of the container */
	fullWidthItems?: boolean;

	/** The size of the items (sm: 28px / h-7, md: 36px / h-9, lg: 44px / h-11) */
	size?: ControlSize;

	/** Allow resetting the choice to null by a click on the active item (in a single choice) */
	clearable?: boolean;

	/** An extra className of the container of the segments */
	className?: string;
}

/* ================================
 * The styles of the items
 * ================================ */

const itemVariants = cva(
	"inline-flex items-center justify-center font-medium transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded-control shrink-0",
	{
		variants: {
			size: {
				sm: "h-7 px-2.5 text-xs gap-1.5",
				md: "h-9 px-3.5 text-sm gap-2",
				lg: "h-11 px-4 text-base gap-2.5",
			},
			isActive: {
				true: "bg-surface text-primary font-semibold shadow-elevation-1 dark:bg-surface-container-high dark:text-primary",
				false: "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low/50",
			},
			disabled: {
				true: "opacity-40 cursor-not-allowed pointer-events-none",
				false: "",
			},
			fullWidth: {
				true: "flex-1 text-center",
				false: "",
			},
		},
		defaultVariants: {
			size: "md",
			isActive: false,
			disabled: false,
			fullWidth: false,
		},
	},
);

/* ================================
 * Helpers that read the fields of an item
 * ================================ */

function resolveItemValue<T extends Record<string, unknown>>(
	item: T,
	itemValueProp?: keyof T & string,
	getItemValueFn?: (item: T) => SegmentedControlValue,
): SegmentedControlValue {
	if (getItemValueFn) return getItemValueFn(item);
	if (itemValueProp && itemValueProp in item) return item[itemValueProp] as SegmentedControlValue;
	if ("value" in item) return item.value as SegmentedControlValue;
	if ("id" in item) return item.id as SegmentedControlValue;
	return String(item);
}

function resolveItemLabel<T extends Record<string, unknown>>(
	item: T,
	itemLabelProp?: keyof T & string,
	getItemLabelFn?: (item: T) => React.ReactNode,
): React.ReactNode {
	if (getItemLabelFn) return getItemLabelFn(item);
	if (itemLabelProp && itemLabelProp in item) return item[itemLabelProp] as React.ReactNode;
	if ("label" in item) return item.label as React.ReactNode;
	if ("name" in item) return item.name as React.ReactNode;
	if ("title" in item) return item.title as React.ReactNode;
	return String(item);
}

function resolveItemDisabled<T extends Record<string, unknown>>(
	item: T,
	itemDisabledProp?: keyof T & string,
): boolean {
	if (itemDisabledProp && itemDisabledProp in item) {
		return Boolean(item[itemDisabledProp]);
	}
	if ("disabled" in item) {
		return Boolean(item.disabled);
	}
	return false;
}

function resolveItemIcon<T extends Record<string, unknown>>(
	item: T,
	itemIconProp?: keyof T & string,
): React.ReactNode | null {
	if (itemIconProp && itemIconProp in item) {
		return item[itemIconProp] as React.ReactNode;
	}
	if ("icon" in item) {
		return item.icon as React.ReactNode;
	}
	return null;
}

/* ================================
 * The main component
 * ================================ */

export function SegmentedControlInner<T extends Record<string, unknown> = Record<string, unknown>>({
	items,
	itemValue,
	itemLabel,
	itemIcon,
	itemDisabled,
	itemCount,
	getItemValue,
	getItemLabel,
	value,
	multiple = false,
	onChange,
	layout = "nowrap",
	fullWidthItems = false,
	size = "md",
	clearable = false,
	disabled = false,
	className,
	id,
}: SegmentedControlProps<T>) {
	const formFieldCtx = useFormField();
	const effectiveDisabled = disabled || (formFieldCtx?.disabled ?? false);
	const effectiveError = formFieldCtx?.hasError ?? false;
	const generatedId = useId();
	const controlId = id ?? formFieldCtx?.id ?? generatedId;

	const isMulti = multiple || Array.isArray(value);

	const isChecked = useCallback(
		(val: SegmentedControlValue) => {
			if (isMulti) {
				return Array.isArray(value) && value.includes(val);
			}
			return value === val;
		},
		[value, isMulti],
	);

	const handleItemClick = (val: SegmentedControlValue, isDisabled: boolean) => {
		if (effectiveDisabled || isDisabled) return;

		if (isMulti) {
			const currentArray = Array.isArray(value) ? [...value] : [];
			const index = currentArray.indexOf(val);
			if (index >= 0) {
				currentArray.splice(index, 1);
			} else {
				currentArray.push(val);
			}
			onChange?.(currentArray);
		} else {
			if (clearable && value === val) {
				onChange?.(null);
			} else {
				onChange?.(val);
			}
		}
	};

	const containerRef = useRef<HTMLDivElement>(null);
	const activeItemRef = useRef<HTMLButtonElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll position updates when selected value, layout, or items change
	useEffect(() => {
		if (layout !== "nowrap") return;

		const timer = setTimeout(() => {
			if (activeItemRef.current && containerRef.current) {
				const container = containerRef.current;
				const activeEl = activeItemRef.current;

				const targetLeft =
					activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2;

				container.scrollTo({
					left: Math.max(0, targetLeft),
					behavior: "smooth",
				});
			}
		}, 0);

		return () => clearTimeout(timer);
	}, [value, layout, items]);

	const containerLayoutClasses =
		layout === "wrap"
			? "flex flex-wrap gap-1.5"
			: "flex flex-nowrap gap-1 overflow-x-auto scrollbar-none scroll-smooth py-0.5 px-0.5";

	let hasAttachedActiveRef = false;

	return (
		// biome-ignore lint/a11y/useAriaPropsSupportedByRole: `aria-required` goes only with the role `radiogroup`, which takes it
		<div
			ref={containerRef}
			id={controlId}
			role={isMulti ? "group" : "radiogroup"}
			aria-disabled={effectiveDisabled}
			aria-required={(!isMulti && formFieldCtx?.required) || undefined}
			// A group takes no `aria-required`: the asterisk of the label describes it instead.
			aria-describedby={
				[isMulti && formFieldCtx?.requiredId, formFieldCtx?.helperId].filter(Boolean).join(" ") ||
				undefined
			}
			className={cn(
				"bg-surface-container-highest/60 p-1 rounded-control border border-outline-variant/30 transition-colors",
				containerLayoutClasses,
				effectiveError && "border-error/60 ring-1 ring-error/30",
				effectiveDisabled && "opacity-50 pointer-events-none",
				className,
			)}
		>
			{items.map((item) => {
				const val = resolveItemValue(item, itemValue, getItemValue);
				const labelContent = resolveItemLabel(item, itemLabel, getItemLabel);
				const iconContent = resolveItemIcon(item, itemIcon);
				const isItemDisabled = resolveItemDisabled(item, itemDisabled);
				const count = itemCountOf(item, itemCount);
				const active = isChecked(val);

				const shouldAttachRef = active && !hasAttachedActiveRef;
				if (shouldAttachRef) {
					hasAttachedActiveRef = true;
				}

				return (
					// biome-ignore lint/a11y/useAriaPropsSupportedByRole: button layout with role radio/checkbox supports aria-checked
					<button
						key={String(val)}
						ref={shouldAttachRef ? activeItemRef : null}
						type="button"
						// One row scrolls; the wrapped lines don't.
						{...pressable(layout === "wrap" ? "cell" : "item")}
						role={isMulti ? "checkbox" : "radio"}
						aria-checked={active}
						aria-disabled={isItemDisabled || effectiveDisabled}
						disabled={isItemDisabled || effectiveDisabled}
						onClick={() => handleItemClick(val, isItemDisabled)}
						className={itemVariants({
							size,
							isActive: active,
							disabled: isItemDisabled || effectiveDisabled,
							fullWidth: fullWidthItems,
						})}
					>
						{iconContent && <span className="shrink-0 flex items-center">{iconContent}</span>}
						<span>{labelContent}</span>
						{count !== undefined && <Count value={count} />}
					</button>
				);
			})}
		</div>
	);
}

/**
 * SegmentedControl — a segmented switch between options.
 * A single choice (reset to null) or a multiple one (reset to []), one scrolling row or
 * wrapped lines, items of any shape, and FormField built in.
 */
export function SegmentedControl<T extends Record<string, unknown> = Record<string, unknown>>({
	label,
	required,
	helperText,
	errorMessage,
	disabled,
	fullWidth = true,
	containerClassName,
	id,
	...props
}: SegmentedControlProps<T>) {
	const hasFieldWrapper = Boolean(label || errorMessage || helperText);

	if (hasFieldWrapper) {
		return (
			<FormField
				label={label}
				required={required}
				helperText={helperText}
				errorMessage={errorMessage}
				disabled={disabled}
				fullWidth={fullWidth}
				containerClassName={containerClassName}
				id={id}
			>
				<SegmentedControlInner<T> {...props} disabled={disabled} id={id} />
			</FormField>
		);
	}

	return <SegmentedControlInner<T> {...props} disabled={disabled} id={id} />;
}

SegmentedControl.displayName = "SegmentedControl";
