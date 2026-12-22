import {
	DateTimePicker,
	Input,
	SegmentedControl,
	Select,
	Switch,
	TimePicker,
	useLayoutMode,
} from "@verstat/ui";
import { toIsoDateTime, toTimeString } from "@verstat/values";
import { useId } from "react";
import type { ShowcaseControl } from "./types";

/** The control of one setting of a showcase. */
export function ControlRenderer({
	control,
	value,
	onChange,
}: {
	control: ShowcaseControl;
	value: unknown;
	onChange: (value: unknown) => void;
}): React.ReactElement {
	const { type, label, options, name } = control;
	// The name of a prop is not unique on a page: a page can have two showcases, both with `size`.
	const scope = useId();
	const controlId = `${scope}control-${name}`;
	const isMobile = useLayoutMode() === "mobile";

	const selectItems = options ? options.map((opt) => ({ value: opt, label: opt })) : [];
	const currentVal = String(value ?? options?.[0] ?? "");

	return (
		<div className="flex flex-col gap-1.5">
			{type === "select" &&
				options &&
				(isMobile && options.length <= 4 ? (
					<SegmentedControl
						id={controlId}
						label={label}
						size="sm"
						items={selectItems}
						itemValue="value"
						itemLabel="label"
						value={currentVal}
						onChange={(val) => onChange(val)}
					/>
				) : (
					<Select
						id={controlId}
						label={label}
						size="sm"
						items={selectItems}
						itemValue="value"
						itemLabel="label"
						value={currentVal}
						onChange={(val) => onChange(val)}
					/>
				))}

			{type === "switch" && (
				<Switch
					id={controlId}
					label={label}
					size="sm"
					checked={Boolean(value)}
					onChange={(checked: boolean | null) => onChange(checked)}
				/>
			)}

			{type === "input" && (
				<Input
					id={controlId}
					label={label}
					size="sm"
					value={String(value ?? "")}
					onChange={(e) => onChange(e.target.value)}
				/>
			)}

			{type === "number" && (
				<Input
					id={controlId}
					label={label}
					type="number"
					size="sm"
					value={String(value ?? 0)}
					onChange={(e) => onChange(Number(e.target.value))}
				/>
			)}

			{/* A date or a time is set with a real picker, not as a string in a text field. The value
			    comes from an arbitrary setting, so it is branded explicitly: the constructor of the type
			    is there for that. */}
			{type === "datetime" && (
				<DateTimePicker
					label={label}
					size="sm"
					clearable
					value={value ? toIsoDateTime(String(value)) : null}
					onChange={(val) => onChange(val ?? "")}
				/>
			)}

			{type === "time" && (
				<TimePicker
					label={label}
					size="sm"
					value={value ? toTimeString(String(value)) : null}
					onChange={(val) => onChange(val ?? "")}
				/>
			)}
		</div>
	);
}
