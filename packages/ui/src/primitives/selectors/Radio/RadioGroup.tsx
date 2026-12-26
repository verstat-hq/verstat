import { useId } from "react";
import type { ChoiceValue, Chosen, EmitChoice } from "../../../types/choice.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { itemCountOf } from "../../display/Count/index.js";
import { Radio } from "./Radio.js";

/* ================================
 * Types
 * ================================ */

export type RadioGroupValue = ChoiceValue;

type RadioGroupState = RadioGroupValue | null | undefined;

export interface RadioGroupProps<
	T extends object = Record<string, unknown>,
	TState extends RadioGroupState = RadioGroupState,
	TClearable extends boolean = boolean,
> extends FormFieldProps {
	/** The items of the group */
	items: T[];

	/** The key of the unique value (by default 'value' or 'id') */
	itemValue?: keyof T & string;

	/** The key of the displayed name (by default 'label', 'name' or 'title') */
	itemLabel?: keyof T & string;

	/** The key of the optional description (by default 'description') */
	itemDescription?: keyof T & string;

	/** The key of whether an item is disabled (by default 'disabled') */
	itemDisabled?: keyof T & string;

	/** The key of the number by the label: how many records the option has. Not named, no number */
	itemCount?: keyof T & string;

	/** A custom function that gets the value */
	getItemValue?: (item: T) => RadioGroupValue;

	/** A custom function that renders the label */
	getItemLabel?: (item: T) => React.ReactNode;

	/** A custom function that renders the description */
	getItemDescription?: (item: T) => React.ReactNode;

	/** The value selected now, or null */
	value?: TState;

	/** Called on a change, with a value of the type that `value` has (null when the choice is reset) */
	onChange?: (value: Chosen<TState, false, TClearable>) => void;

	/** The direction of the list (vertical: a column, horizontal: a row) */
	orientation?: "vertical" | "horizontal";

	/** The look (default: a classic list, card: cards) */
	variant?: "default" | "card";

	/** The size of the items */
	size?: ControlSize;

	/** Allow resetting the choice to null by a second click on the active option */
	clearable?: TClearable;

	/** The HTML name of the radio group */
	name?: string;

	/** Extra CSS classes of the group's wrapper */
	className?: string;

	/** The name for a screen reader, where no `label` is seen: what is chosen here, such as "Status" */
	"aria-label"?: string;
}

/* ================================
 * Reading the fields of an item
 * ================================ */

function resolveItemValue<T extends object>(
	item: T,
	itemValueProp?: keyof T & string,
	getItemValueFn?: (item: T) => RadioGroupValue,
): RadioGroupValue {
	if (getItemValueFn) return getItemValueFn(item);
	if (itemValueProp && itemValueProp in item) return item[itemValueProp] as RadioGroupValue;
	if ("value" in item) return item.value as RadioGroupValue;
	if ("id" in item) return item.id as RadioGroupValue;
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

function resolveItemDescription<T extends object>(
	item: T,
	itemDescProp?: keyof T & string,
	getItemDescFn?: (item: T) => React.ReactNode,
): React.ReactNode | null {
	if (getItemDescFn) return getItemDescFn(item);
	if (itemDescProp && itemDescProp in item) return item[itemDescProp] as React.ReactNode;
	if ("description" in item) return item.description as React.ReactNode;
	return null;
}

function resolveItemDisabled<T extends object>(
	item: T,
	itemDisabledProp?: keyof T & string,
): boolean {
	if (itemDisabledProp && itemDisabledProp in item) return Boolean(item[itemDisabledProp]);
	if ("disabled" in item) return Boolean(item.disabled);
	return false;
}

/* ================================
 * The inner component
 * ================================ */

export function RadioGroupInner<
	T extends object,
	TState extends RadioGroupState,
	TClearable extends boolean,
>({
	items,
	itemValue,
	itemLabel,
	itemDescription,
	itemDisabled,
	itemCount,
	getItemValue,
	getItemLabel,
	getItemDescription,
	value,
	onChange,
	orientation = "vertical",
	variant = "default",
	size = "md",
	clearable,
	disabled = false,
	name,
	className,
	id,
	"aria-label": ariaLabel,
}: RadioGroupProps<T, TState, TClearable>) {
	// The caller knows the type of its state; in here a value is a string or a number.
	const emit = onChange as EmitChoice | undefined;
	const formFieldCtx = useFormField();
	const effectiveDisabled = disabled || (formFieldCtx?.disabled ?? false);
	const generatedId = useId();
	const groupName = name ?? `radio-group-${generatedId}`;
	const groupId = id ?? formFieldCtx?.id ?? generatedId;

	const handleRadioClick = (val: RadioGroupValue, isItemDisabled: boolean) => {
		if (effectiveDisabled || isItemDisabled) return;

		if (clearable && value === val) {
			emit?.(null);
		} else {
			emit?.(val);
		}
	};

	return (
		<div
			id={groupId}
			role="radiogroup"
			aria-label={formFieldCtx?.labelId ? undefined : ariaLabel}
			aria-labelledby={formFieldCtx?.labelId}
			aria-disabled={effectiveDisabled}
			aria-required={formFieldCtx?.required || undefined}
			aria-describedby={formFieldCtx?.helperId}
			className={cn(
				"flex transition-colors",
				orientation === "vertical"
					? variant === "card"
						? "flex-col gap-2"
						: "flex-col gap-1"
					: "flex-row flex-wrap gap-3",
				className,
			)}
		>
			{items.map((item) => {
				const val = resolveItemValue(item, itemValue, getItemValue);
				const labelContent = resolveItemLabel(item, itemLabel, getItemLabel);
				const descContent = resolveItemDescription(item, itemDescription, getItemDescription);
				const isItemDisabled = resolveItemDisabled(item, itemDisabled);
				const isChecked = value === val;

				return (
					<Radio
						key={String(val)}
						name={groupName}
						value={String(val)}
						checked={isChecked}
						disabled={isItemDisabled || effectiveDisabled}
						label={labelContent}
						description={descContent}
						count={itemCountOf(item, itemCount)}
						variant={variant}
						size={size}
						onClick={(e) => {
							e.preventDefault();
							handleRadioClick(val, isItemDisabled);
						}}
					/>
				);
			})}
		</div>
	);
}

/**
 * RadioGroup — a group of radio buttons for a single choice.
 * Lays out vertically or horizontally, has the card variant `variant="card"`, takes items
 * of any shape, and resets to null with clearable.
 */
export function RadioGroup<
	T extends object = Record<string, unknown>,
	TState extends RadioGroupState = RadioGroupValue | null,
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
}: RadioGroupProps<T, TState, TClearable>) {
	const hasWrapper = Boolean(label || errorMessage || helperText);

	if (hasWrapper) {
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
				<RadioGroupInner {...props} disabled={disabled} id={id} />
			</FormField>
		);
	}

	return <RadioGroupInner {...props} disabled={disabled} id={id} />;
}

RadioGroup.displayName = "RadioGroup";
