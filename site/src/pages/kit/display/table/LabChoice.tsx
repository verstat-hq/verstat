/**
 * A switch of the stand: a label and a drop-down list of values.
 *
 * The value of a prop is shown as it is; `optionLabel` is for the options that have a label in the
 * language of the site.
 */
export function LabChoice<T extends string | number>({
	label,
	value,
	options,
	optionLabel,
	onChange,
}: {
	label: string;
	value: T;
	options: readonly T[];
	optionLabel?: (option: T) => string;
	onChange: (value: T) => void;
}): React.ReactElement {
	return (
		<label className="flex min-w-0 select-none items-center gap-1">
			<span className="text-on-surface-variant">{label}</span>
			<select
				className="min-w-0 rounded-control border border-outline-variant bg-surface px-1 py-1"
				value={value}
				onChange={(event) => {
					// The list gives a string: the option is found by it, so a value of its own type goes out.
					const picked = options.find((option) => String(option) === event.target.value);
					if (picked !== undefined) onChange(picked);
				}}
			>
				{options.map((option) => (
					<option key={option} value={option}>
						{optionLabel ? optionLabel(option) : option}
					</option>
				))}
			</select>
		</label>
	);
}
