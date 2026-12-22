import { cn, Radio } from "@verstat/ui";
import { useId } from "react";
import type { DeliveryOption } from "./delivery-option";

export interface RadioSetPreviewProps {
	/** The values of the settings of the showcase. */
	settings: Record<string, unknown>;
	/** The options of the set; the showcase sets up the first. */
	options: DeliveryOption[];
	/** The chosen option: it lives on the page, and the block of the value shows it. */
	value: string;
	onValueChange: (value: string) => void;
}

/**
 * The set of the showcase: three `Radio` with one `name`, laid out by hand.
 *
 * A single radio button makes no choice — a press can't clear it — so two more stand next to the
 * one that is set up. `label`, `description` and `disabled` belong to the first, the other
 * settings to all three.
 */
export function RadioSetPreview({
	settings,
	options,
	value,
	onValueChange,
}: RadioSetPreviewProps): React.ReactElement {
	const name = useId();
	const variant = settings.variant as "default" | "card";

	return (
		<div className={cn("flex w-full max-w-sm flex-col", variant === "card" ? "gap-2" : "gap-1")}>
			{options.map((option, index) => {
				const isConfigured = index === 0;

				return (
					<Radio
						key={option.id}
						name={name}
						value={option.id}
						checked={value === option.id}
						onChange={() => onValueChange(option.id)}
						label={isConfigured ? String(settings.label) : option.label}
						description={
							isConfigured
								? settings.description
									? String(settings.description)
									: undefined
								: option.description
						}
						count={settings.showCount ? option.count : undefined}
						variant={variant}
						size={settings.size as "sm" | "md" | "lg"}
						disabled={isConfigured && Boolean(settings.disabled)}
					/>
				);
			})}
		</div>
	);
}
