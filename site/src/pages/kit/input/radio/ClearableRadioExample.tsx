import { Radio } from "@verstat/ui";
import { useId, useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";
import type { DeliveryOption } from "./delivery-option";

export interface ClearableRadioExampleProps {
	options: DeliveryOption[];
}

/**
 * A second press clears the choice. A native radio button can't do that, so the choice is led by
 * `onClick`, which stands on the whole label, not on the input.
 *
 * `preventDefault` is required: without it the label hands the press to its input, the press
 * bubbles back up to the label, and the handler fires a second time. `RadioGroup` does the same in
 * its mode `clearable`.
 */
export function ClearableRadioExample({ options }: ClearableRadioExampleProps): React.ReactElement {
	const name = useId();
	const [value, setValue] = useState<string | null>("pickup");

	return (
		<>
			<div className="flex flex-col gap-1">
				{options.map((option) => (
					<Radio
						key={option.id}
						name={name}
						value={option.id}
						checked={value === option.id}
						label={option.label}
						onClick={(event) => {
							event.preventDefault();
							setValue((prev) => (prev === option.id ? null : option.id));
						}}
					/>
				))}
			</div>
			<ExampleValue name="value" value={value} />
		</>
	);
}
