import { useTranslation } from "@verstat/i18n";
import { Input, Radio } from "@verstat/ui";
import { useId, useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";
import type { DeliveryOption } from "./delivery-option";

export interface RadioWithFieldExampleProps {
	options: DeliveryOption[];
}

/**
 * A layout of the set of its own: under the chosen way of delivery a field of the address opens.
 * `RadioGroup` draws its options in a row, and nothing of your own can go between them: that is
 * what the `Radio` themselves are taken for.
 */
export function RadioWithFieldExample({ options }: RadioWithFieldExampleProps): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const name = useId();
	const [value, setValue] = useState("pickup");
	const [address, setAddress] = useState("");

	return (
		<>
			<div className="flex flex-col gap-1">
				{options.map((option) => (
					<div key={option.id} className="flex flex-col gap-1">
						<Radio
							name={name}
							value={option.id}
							checked={value === option.id}
							onChange={() => setValue(option.id)}
							label={option.label}
						/>
						{option.id === "courier" && value === "courier" && (
							<div className="pb-1 pl-9">
								<Input
									size="sm"
									value={address}
									onChange={(event) => setAddress(event.target.value)}
									placeholder={t("radio.examples.field.placeholder")}
									aria-label={t("radio.examples.field.placeholder")}
								/>
							</div>
						)}
					</div>
				))}
			</div>
			<ExampleValue name="value" value={value} />
		</>
	);
}
