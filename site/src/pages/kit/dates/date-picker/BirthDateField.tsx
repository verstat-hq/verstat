import { DatePicker, useDateFormatter } from "@verstat/ui";
import { type PlainDate, todayInZone } from "@verstat/values";

export interface BirthDateFieldProps {
	label: string;
	helperText?: string;
	value: PlainDate | null;
	onChange: (value: PlainDate | null) => void;
}

/**
 * A field of a date of birth: the latest date is today in the tenant's zone, and there is no lower
 * bound. The checklists of `DatePicker` and `CalendarGrid` run their cases of the edges on it.
 */
export function BirthDateField({
	label,
	helperText,
	value,
	onChange,
}: BirthDateFieldProps): React.ReactElement {
	const { timeZone } = useDateFormatter();

	return (
		<DatePicker
			label={label}
			helperText={helperText}
			value={value}
			onChange={onChange}
			maxDate={todayInZone(timeZone)}
			clearable
		/>
	);
}
