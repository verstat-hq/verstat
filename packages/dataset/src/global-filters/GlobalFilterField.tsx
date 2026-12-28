import { DateTimeRangePicker, type DateTimeRangeValue, Input, Select } from "@verstat/ui";
import { Search } from "@verstat/ui/icons";
import {
	type ChoiceOption,
	GlobalFilterControl,
	GlobalFilterType,
	type PeriodLimits,
} from "./define.js";
import { useEntityFilterSelect } from "./entity-filter-selects.js";
import type { GlobalFilterItem } from "./view-types.js";

export interface GlobalFilterFieldProps {
	item: GlobalFilterItem;
	value: unknown;
	onChange: (value: unknown) => void;
	/** The filters aren't prepared yet: the control is shown, and can't be changed. */
	disabled?: boolean;
	/** Enter in the field of the search is the same as "Apply". Without it Enter does nothing. */
	onSubmit?: () => void;
}

/**
 * The control of one global filter, by its description. It has no label: whoever places the control
 * sets it, the panel over the field and the sheet in the title of a section.
 *
 * This is the only place where the data of a filter is turned into the form that a component takes:
 * for the picker of a period the limits become `minDate` and `maxDate`. The data belongs to the
 * filter and doesn't depend on the control; only this translation does.
 *
 * A period is the field of the picker on both screens: on a wide one it opens the panel of the
 * picker beside it, on a narrow one its sheet over the sheet of the filters.
 */
export function GlobalFilterField({
	item,
	value,
	onChange,
	disabled = false,
	onSubmit,
}: GlobalFilterFieldProps): React.ReactElement {
	switch (item.control) {
		case GlobalFilterControl.PeriodPicker: {
			const limits = (item.data ?? {}) as PeriodLimits;

			return (
				<DateTimeRangePicker
					periods
					value={(value ?? null) as DateTimeRangeValue | null}
					onChange={onChange}
					minDate={limits.min ?? null}
					maxDate={limits.max ?? null}
					placeholder={item.placeholder}
					clearable={!item.required}
					disabled={disabled}
				/>
			);
		}

		// The options are as the function that loads them gave them: `{ value, label, count }`. The
		// select is told their fields, and the number only when at least one option has it. An empty
		// choice of several is "not set", `null`, and not an empty list: otherwise a cleared filter
		// would look like a change, and go into the reading as an empty list.
		case GlobalFilterControl.Select: {
			const options = (item.data ?? []) as readonly ChoiceOption[];
			const multiple = item.type === GlobalFilterType.ManyOf;

			return (
				<Select
					items={options.map(({ value, label, count }) => ({ value, label, count }))}
					itemValue="value"
					itemLabel="label"
					itemCount={options.some((option) => option.count != null) ? "count" : undefined}
					multiple={multiple}
					searchable
					value={(value ?? null) as string | string[] | null}
					onChange={(next: string | string[] | null) =>
						onChange(Array.isArray(next) && next.length === 0 ? null : next)
					}
					placeholder={item.placeholder}
					clearable={!item.required}
					disabled={disabled}
				/>
			);
		}

		// Spaces alone are "not set" too: there is nothing to search by.
		case GlobalFilterControl.TextField:
			return (
				<Input
					aria-label={item.label}
					placeholder={item.placeholder}
					leadingIcon={<Search className="h-4 w-4" />}
					enterKeyHint="search"
					autoCorrect="off"
					spellCheck={false}
					value={typeof value === "string" ? value : ""}
					onChange={(event) =>
						onChange(event.target.value.trim() === "" ? null : event.target.value)
					}
					onKeyDown={(event) => {
						if (event.key === "Enter" && !event.nativeEvent.isComposing) onSubmit?.();
					}}
					clearable={!item.required}
					disabled={disabled}
				/>
			);

		case GlobalFilterControl.EntitySelect:
			return (
				<EntityFilterField item={item} value={value} onChange={onChange} disabled={disabled} />
			);
	}
}

/**
 * The choice of a record is drawn by the select of its collection, the one that the application
 * gave to the provider.
 */
function EntityFilterField({
	item,
	value,
	onChange,
	disabled,
}: Omit<GlobalFilterFieldProps, "onSubmit">): React.ReactElement {
	const EntitySelect = useEntityFilterSelect(item.collection);

	return (
		<EntitySelect
			value={typeof value === "string" ? value : null}
			onChange={onChange}
			placeholder={item.placeholder}
			clearable={!item.required}
			disabled={disabled}
		/>
	);
}
