/** A check box of the stand: a yes-or-no setting with a label. */
export function LabToggle({
	label,
	value,
	onChange,
}: {
	label: string;
	value: boolean;
	onChange: (value: boolean) => void;
}): React.ReactElement {
	return (
		<label className="flex select-none items-center gap-1">
			<input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
			<span>{label}</span>
		</label>
	);
}
