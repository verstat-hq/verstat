import { useTranslation } from "@verstat/i18n";
import { type LucideIcon, Search } from "lucide-react";
import { useId, useState } from "react";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { IconButton } from "../../actions/IconButton/index.js";
import {
	FormField,
	type FormFieldProps,
	OutsideFormField,
	useFormField,
} from "../../controls/FormField/index.js";
import { Input } from "../../controls/Input/index.js";
import { itemCountOf } from "../../display/Count/index.js";
import { Menu } from "../../menu/Menu/index.js";
import { matchesQuery } from "../Select/matches-query.js";
import { Checkbox } from "./Checkbox.js";

/* ================================
 * Types
 * ================================ */

export type CheckboxGroupValue = string | number;

/** An order of the items that a person can choose, such as by the name or by the number. */
export interface CheckboxGroupOrder {
	value: string;
	label: string;
	/** Stands on the button while this order is on, so that it says which one it is. */
	icon: LucideIcon;
}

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

	/**
	 * A line of search over the items. `"auto"` shows it when there are more than ten: a short list is
	 * seen at a glance. The search goes by the label and the description.
	 *
	 * With it the list scrolls, and the search stays: the group is no higher than 24 rem, or than
	 * `className` says.
	 */
	searchable?: boolean | "auto";

	/** The words of the search line (by default, the kit's "Search") */
	searchPlaceholder?: string;

	/**
	 * The orders to choose from, by a button beside the search: without a search there is no button. The
	 * group only asks, and shows `items` as they come: whoever gives them puts them in the order chosen.
	 */
	orders?: readonly CheckboxGroupOrder[];

	/** Which of `orders` is on */
	order?: string;

	/** Called when another order is chosen */
	onOrderChange?: (order: string) => void;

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

/** From how many items `searchable: "auto"` shows the search: more than this. */
const SEARCH_THRESHOLD = 10;

/**
 * What the search reads: the label and the description as they are seen. Of a drawn one, which isn't a
 * text, it reads the field that `itemLabel` or `itemDescription` names.
 */
function textsOf<T extends object>(
	item: T,
	{
		itemLabel,
		itemDescription,
		getItemLabel,
		getItemDescription,
	}: Pick<
		CheckboxGroupProps<T>,
		"itemLabel" | "itemDescription" | "getItemLabel" | "getItemDescription"
	>,
): string[] {
	const isText = (node: React.ReactNode) => typeof node === "string" || typeof node === "number";
	const label = getItemLabel?.(item);
	const description = getItemDescription?.(item);
	return [
		isText(label) ? label : resolveItemLabel(item, itemLabel),
		isText(description) ? description : resolveItemDescription(item, itemDescription),
	]
		.filter(isText)
		.map(String);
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
	searchable = false,
	searchPlaceholder,
	orders,
	order,
	onOrderChange,
	className,
	id,
	"aria-label": ariaLabel,
}: CheckboxGroupProps<T>) {
	const { t } = useTranslation("ui");
	const [query, setQuery] = useState("");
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

	const hasSearch = searchable === "auto" ? items.length > SEARCH_THRESHOLD : searchable;
	const shown =
		hasSearch && query.trim()
			? items.filter((item) =>
					textsOf(item, { itemLabel, itemDescription, getItemLabel, getItemDescription }).some(
						(text) => matchesQuery(text, query),
					),
				)
			: items;
	const layout =
		orientation === "vertical"
			? variant === "card"
				? "flex-col gap-2"
				: "flex-col gap-1"
			: "flex-row flex-wrap gap-3";

	const boxes = shown.map((item) => {
		const val = resolveItemValue(item, itemValue, getItemValue);
		const isItemDisabled = resolveItemDisabled(item, itemDisabled);

		return (
			<Checkbox
				key={String(val)}
				value={String(val)}
				checked={Array.isArray(value) && value.includes(val)}
				disabled={isItemDisabled || effectiveDisabled}
				label={resolveItemLabel(item, itemLabel, getItemLabel)}
				description={resolveItemDescription(item, itemDescription, getItemDescription)}
				count={itemCountOf(item, itemCount)}
				variant={variant}
				size={size}
				onChange={() => handleCheckboxChange(val, isItemDisabled)}
			/>
		);
	});

	const current = orders?.find(({ value }) => value === order) ?? orders?.[0];
	const searchLabel = searchPlaceholder ?? t("select.searchPlaceholder");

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
			// Where the group is all there is in a panel or a sheet, it takes the room they have, and its
			// list alone scrolls. With one scroll inside another, the last items stay under the edge.
			data-fills={hasSearch || undefined}
			className={cn(
				"flex transition-colors",
				hasSearch ? "max-h-96 min-h-32 flex-col gap-2" : layout,
				className,
			)}
		>
			{hasSearch ? (
				<>
					<div className="flex shrink-0 items-center gap-1">
						<OutsideFormField>
							<Input
								inputMode="search"
								enterKeyHint="search"
								autoComplete="off"
								autoCorrect="off"
								spellCheck={false}
								aria-label={searchLabel}
								placeholder={searchLabel}
								leadingIcon={<Search className="size-4" />}
								clearable
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								onKeyDown={(event) => {
									// The list is narrowed as it is typed. Enter would save the form around the group.
									if (event.key === "Enter") event.preventDefault();
								}}
							/>
						</OutsideFormField>
						{orders && current && (
							<Menu
								label={t("checkboxGroup.order")}
								items={[
									{
										label: t("checkboxGroup.order"),
										choice: "one",
										items: orders.map(({ value: next, label: name }) => ({
											label: name,
											checked: next === current.value,
											onSelect: () => onOrderChange?.(next),
										})),
									},
								]}
								trigger={
									<IconButton
										size="sm"
										icon={current.icon}
										label={t("checkboxGroup.orderIs", { order: current.label })}
									/>
								}
							/>
						)}
					</div>
					{/* The search and the button stay, and the list scrolls. The room at the sides is for the
					    outline of the focus, which the scrolling would cut off. */}
					<div
						className={cn(
							"-mx-1 flex min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-0.5",
							layout,
						)}
					>
						{boxes}
						<p
							role="status"
							className={cn(
								"text-body text-on-surface-variant",
								shown.length === 0 && "px-1.5 py-1.5",
							)}
						>
							{shown.length === 0 ? t("select.noMatches") : ""}
						</p>
					</div>
				</>
			) : (
				boxes
			)}
		</div>
	);
}

/**
 * CheckboxGroup — a group of checkboxes for a multiple choice.
 * Lays out vertically or horizontally, has the card variant `variant="card"`, takes items
 * of any shape, and always gives an array: `[]` when every mark is cleared.
 * A long list has a search, `searchable`, and a choice of its order beside it, `orders`.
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
