import { useId } from "react";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { FormField, type FormFieldProps, useFormField } from "../../controls/FormField/index.js";
import { itemCountOf } from "../../display/Count/index.js";
import { Checkbox } from "./Checkbox.js";

/* ================================
 * Types
 * ================================ */

export type CheckboxGroupValue = string | number;

export interface CheckboxGroupProps<T extends object = Record<string, unknown>>
	extends FormFieldProps {
	/** The items of the group */
	items: T[];

	/** The key of the unique value (by default 'value' or 'id') */
	itemValue?: keyof T & string;

	/** The key of the displayed name (by default 'label', 'name' or 'title') */
	itemLabel?: keyof T & string;

	/** The key of the optional description; not named, no description */
	itemDescription?: keyof T & string;

	/** The key of whether an item is disabled (by default 'disabled') */
	itemDisabled?: keyof T & string;

	/** The key of the number by the label: how many records the option has. Not named, no number */
	itemCount?: keyof T & string;

	/** A custom function that gets the value */
	getItemValue?: (item: T) => CheckboxGroupValue;

	/** A custom function that renders the label */
	getItemLabel?: (item: T) => React.ReactNode;

	/** A custom function that renders the description */
	getItemDescription?: (item: T) => React.ReactNode;

	/** The values selected now */
	value?: CheckboxGroupValue[];

	/** Called when the selection changes (with [] when every mark is cleared) */
	onChange?: (value: CheckboxGroupValue[]) => void;

	/** The direction of the list (vertical: a column, horizontal: a row) */
	orientation?: "vertical" | "horizontal";

	/** The look (default: a classic list, card: cards) */
	variant?: "default" | "card";

	/** The size of the items */
	size?: ControlSize;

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
	getItemValueFn?: (item: T) => CheckboxGroupValue,
): CheckboxGroupValue {
	if (getItemValueFn) return getItemValueFn(item);
	if (itemValueProp && itemValueProp in item) return item[itemValueProp] as CheckboxGroupValue;
	if ("value" in item) return item.value as CheckboxGroupValue;
	if ("id" in item) return item.id as CheckboxGroupValue;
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

export function CheckboxGroupInner<T extends object = Record<string, unknown>>({
	items,
	itemValue,
	itemLabel,
	itemDescription,
	itemDisabled,
	itemCount,
	getItemValue,
	getItemLabel,
	getItemDescription,
	value = [],
	onChange,
	orientation = "vertical",
	variant = "default",
	size = "md",
	disabled = false,
	className,
	id,
	"aria-label": ariaLabel,
}: CheckboxGroupProps<T>) {
	const formFieldCtx = useFormField();
	const effectiveDisabled = disabled || (formFieldCtx?.disabled ?? false);
	const generatedId = useId();
	const groupId = id ?? formFieldCtx?.id ?? generatedId;

	const handleCheckboxChange = (val: CheckboxGroupValue, isItemDisabled: boolean) => {
		if (effectiveDisabled || isItemDisabled) return;

		const currentArray = Array.isArray(value) ? [...value] : [];
		const index = currentArray.indexOf(val);
		if (index >= 0) {
			currentArray.splice(index, 1);
		} else {
			currentArray.push(val);
		}
		onChange?.(currentArray);
	};

	return (
		// biome-ignore lint/a11y/useSemanticElements: flex div container with explicit group role for form fields
		<div
			id={groupId}
			role="group"
			aria-label={formFieldCtx?.labelId ? undefined : ariaLabel}
			aria-labelledby={formFieldCtx?.labelId}
			aria-disabled={effectiveDisabled}
			// A group takes no `aria-required`: the asterisk of the label describes it instead.
			aria-describedby={
				[formFieldCtx?.requiredId, formFieldCtx?.helperId].filter(Boolean).join(" ") || undefined
			}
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
				const isChecked = Array.isArray(value) && value.includes(val);

				return (
					<Checkbox
						key={String(val)}
						value={String(val)}
						checked={isChecked}
						disabled={isItemDisabled || effectiveDisabled}
						label={labelContent}
						description={descContent}
						count={itemCountOf(item, itemCount)}
						variant={variant}
						size={size}
						onChange={() => handleCheckboxChange(val, isItemDisabled)}
					/>
				);
			})}
		</div>
	);
}

/**
 * CheckboxGroup — a group of checkboxes for a multiple choice.
 * Lays out vertically or horizontally, has the card variant `variant="card"`, takes items
 * of any shape, and always gives an array: `[]` when every mark is cleared.
 */
export function CheckboxGroup<T extends object = Record<string, unknown>>({
	label,
	required,
	helperText,
	errorMessage,
	disabled,
	fullWidth = true,
	containerClassName,
	id,
	...props
}: CheckboxGroupProps<T>) {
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
				<CheckboxGroupInner<T> {...props} disabled={disabled} id={id} />
			</FormField>
		);
	}

	return <CheckboxGroupInner<T> {...props} disabled={disabled} id={id} />;
}

CheckboxGroup.displayName = "CheckboxGroup";
