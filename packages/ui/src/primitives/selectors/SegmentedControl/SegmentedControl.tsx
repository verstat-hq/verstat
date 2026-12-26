import { useCallback, useEffect, useId, useRef } from "react";
import { pressable } from "../../../press/index.js";
import type { ChoiceState, ChoiceValue, Chosen, EmitChoice } from "../../../types/choice.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { renderIcon } from "../../../utils/render-icon.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { Count, itemCountOf } from "../../display/Count/index.js";
import { SEGMENT_TRACK, segmentVariants } from "../segment-variants.js";

/* ================================
 * Types
 * ================================ */

export type SegmentedControlValue = ChoiceValue;

export interface SegmentedControlProps<
	T extends object = Record<string, unknown>,
	TState extends ChoiceState = ChoiceState,
	TMultiple extends boolean = boolean,
	TClearable extends boolean = boolean,
> extends FormFieldProps {
	/** The items, as objects */
	items: T[];

	/** The key of the unique value (by default 'value' or 'id') */
	itemValue?: keyof T & string;

	/** The key of the displayed text (by default 'label', 'name' or 'title') */
	itemLabel?: keyof T & string;

	/** The key of the icon, an icon of Lucide or a ready node (by default 'icon') */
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
	value?: TState;

	/** Turns the multiple choice on explicitly (a reset gives [], and null in a single choice) */
	multiple?: TMultiple;

	/**
	 * Called when the selection changes, with a value of the type that `value` has: `Chosen`
	 * (a reset gives null in a single choice, [] in a multiple one)
	 */
	onChange?: (value: Chosen<TState, TMultiple, TClearable>) => void;

	/**
	 * How the buttons are laid out:
	 * - 'nowrap': one row with a horizontal scroll (the default)
	 * - 'wrap': the buttons wrap onto the next lines
	 */
	layout?: "nowrap" | "wrap";

	/** Stretch the items to the width of the container */
	fullWidthItems?: boolean;

	/** The size: the track is as high as a control of it */
	size?: ControlSize;

	/** Allow resetting the choice to null by a click on the active item (in a single choice) */
	clearable?: TClearable;

	/** An extra className of the container of the segments */
	className?: string;

	/** The name for a screen reader, where no `label` is seen: what is chosen here, such as "Status" */
	"aria-label"?: string;
}

/* ================================
 * Helpers that read the fields of an item
 * ================================ */

function resolveItemValue<T extends object>(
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

function resolveItemLabel<T extends object>(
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

function resolveItemDisabled<T extends object>(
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

function resolveItemIcon<T extends object>(
	item: T,
	itemIconProp?: keyof T & string,
): React.ReactNode | null {
	if (itemIconProp && itemIconProp in item) {
		return renderIcon(item[itemIconProp]);
	}
	if ("icon" in item) {
		return renderIcon(item.icon);
	}
	return null;
}

/* ================================
 * The main component
 * ================================ */

export function SegmentedControlInner<
	T extends object,
	TState extends ChoiceState,
	TMultiple extends boolean,
	TClearable extends boolean,
>({
	items,
	itemValue,
	itemLabel,
	itemIcon,
	itemDisabled,
	itemCount,
	getItemValue,
	getItemLabel,
	value,
	multiple,
	onChange,
	layout = "nowrap",
	fullWidthItems = false,
	size = "md",
	clearable,
	disabled = false,
	className,
	id,
	"aria-label": ariaLabel,
}: SegmentedControlProps<T, TState, TMultiple, TClearable>) {
	// The caller knows the type of its state; in here a value is a string or a number.
	const emit = onChange as EmitChoice | undefined;
	const formFieldCtx = useFormField();
	const effectiveDisabled = disabled || (formFieldCtx?.disabled ?? false);
	const effectiveError = formFieldCtx?.hasError ?? false;
	const generatedId = useId();
	const controlId = id ?? formFieldCtx?.id ?? generatedId;

	const isMulti = Boolean(multiple) || Array.isArray(value);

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
			const currentArray: ChoiceValue[] = Array.isArray(value) ? [...value] : [];
			const index = currentArray.indexOf(val);
			if (index >= 0) {
				currentArray.splice(index, 1);
			} else {
				currentArray.push(val);
			}
			emit?.(currentArray);
		} else {
			if (clearable && value === val) {
				emit?.(null);
			} else {
				emit?.(val);
			}
		}
	};

	const enabledValues = items
		.filter((item) => !effectiveDisabled && !resolveItemDisabled(item, itemDisabled))
		.map((item) => resolveItemValue(item, itemValue, getItemValue));
	const tabStop = enabledValues.find((val) => isChecked(val)) ?? enabledValues[0];

	/** The arrows of a radio group: they move and choose at once, around the edge, past the disabled. */
	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		if (!step || enabledValues.length < 2) return;
		event.preventDefault();
		const from = enabledValues.indexOf(tabStop!);
		const next = enabledValues[(from + step + enabledValues.length) % enabledValues.length]!;
		emit?.(next);
		const buttons = event.currentTarget.querySelectorAll<HTMLElement>(
			'[role="radio"]:not(:disabled)',
		);
		buttons[enabledValues.indexOf(next)]?.focus();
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
			? "flex flex-wrap gap-0.5"
			: "flex flex-nowrap gap-0.5 overflow-x-auto no-scrollbar scroll-smooth";

	let hasAttachedActiveRef = false;

	return (
		// biome-ignore lint/a11y/useAriaPropsSupportedByRole: `aria-required` goes only with the role `radiogroup`, which takes it
		// biome-ignore lint/a11y/noStaticElementInteractions: the role is `radiogroup` or `group`, and the arrows are its own
		<div
			ref={containerRef}
			id={controlId}
			role={isMulti ? "group" : "radiogroup"}
			aria-label={formFieldCtx?.labelId ? undefined : ariaLabel}
			aria-labelledby={formFieldCtx?.labelId}
			onKeyDown={isMulti ? undefined : handleKeyDown}
			aria-disabled={effectiveDisabled}
			aria-required={(!isMulti && formFieldCtx?.required) || undefined}
			// A group takes no `aria-required`: the asterisk of the label describes it instead.
			aria-describedby={
				[isMulti && formFieldCtx?.requiredId, formFieldCtx?.helperId].filter(Boolean).join(" ") ||
				undefined
			}
			className={cn(
				SEGMENT_TRACK,
				containerLayoutClasses,
				effectiveError && "ring-1 ring-error",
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
						// One stop of `Tab` for the whole choice: inside it, the arrows move. Each option of a
						// multiple one is a checkbox, with a stop of its own.
						tabIndex={isMulti || val === tabStop ? 0 : -1}
						aria-disabled={isItemDisabled || effectiveDisabled}
						disabled={isItemDisabled || effectiveDisabled}
						onClick={() => handleItemClick(val, isItemDisabled)}
						className={segmentVariants({ size, isActive: active, fullWidth: fullWidthItems })}
					>
						{iconContent && <span className="shrink-0 flex items-center">{iconContent}</span>}
						<span>{labelContent}</span>
						{count !== undefined && (
							<Count value={count} className={active ? "text-on-surface" : undefined} />
						)}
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
export function SegmentedControl<
	T extends object = Record<string, unknown>,
	TState extends ChoiceState = ChoiceValue | null,
	TMultiple extends boolean = false,
	TClearable extends boolean = false,
>({
	label,
	required,
	helperText,
	errorMessage,
	disabled,
	fullWidth = true,
	containerClassName,
	id,
	...props
}: SegmentedControlProps<T, TState, TMultiple, TClearable>) {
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
				<SegmentedControlInner {...props} disabled={disabled} id={id} />
			</FormField>
		);
	}

	return <SegmentedControlInner {...props} disabled={disabled} id={id} />;
}

SegmentedControl.displayName = "SegmentedControl";
