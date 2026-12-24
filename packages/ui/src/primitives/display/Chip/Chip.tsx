import { X } from "lucide-react";
import { forwardRef } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";

interface ChipBaseProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "value"> {
	/** What it is: the name of a filter, a field, a property. Shown muted, with a colon. */
	label: string;
	/** The value: what the chip is there for. Shown in bold. */
	value: string;
	/** The shape: a plate with the rounding of a small element, or a pill. */
	shape?: "compact" | "pill";
	/** The classes of the chip's root. The native props and `ref` go to the button with the value. */
	className?: string;
}

interface ChipRemovableProps extends ChipBaseProps {
	/** The cross was pressed. When it is given, the chip has a cross. */
	onRemove: () => void;
	/** The accessible name of the cross, such as "Remove the filter “Status”". The caller gives the text. */
	removeLabel: string;
}

interface ChipPlainProps extends ChipBaseProps {
	onRemove?: undefined;
	removeLabel?: undefined;
}

/** With a cross, the name of the cross is required: there must be no button without an accessible name. */
export type ChipProps = ChipRemovableProps | ChipPlainProps;

/**
 * Chip: a chosen value as one plate, "Status: New, Paid", and a cross.
 *
 * Two buttons in one plate. The first is the label with the value: on a press, the
 * caller opens what edits the value. The second is the cross: remove the value
 * entirely. What comes of either, the chip doesn't know.
 *
 * **`ref` and the native props go to the first button,** not to the root: so the
 * chip can be given as the trigger of a popup panel — a press on the value opens
 * it, and the cross doesn't touch the panel.
 */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
	({ label, value, shape = "compact", onRemove, removeLabel, className, ...props }, ref) => {
		const radius = shape === "pill" ? "rounded-pill" : "rounded-compact";

		return (
			<span
				className={cn(
					"inline-flex h-8 max-w-full shrink-0 items-center bg-primary-container/40 text-on-surface",
					"ring-1 ring-primary/25 ring-inset",
					radius,
					className,
				)}
			>
				<button
					ref={ref}
					type="button"
					{...pressable("item")}
					className={cn(
						"inline-flex h-full min-w-0 cursor-pointer items-center gap-1.5 pl-2.5 text-[0.8125rem]",
						onRemove ? "pr-0.5" : "pr-2.5",
						radius,
						"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
					)}
					{...props}
				>
					<span className="shrink-0 text-on-surface-variant">{label}:</span>
					<span className="truncate font-semibold">{value}</span>
				</button>

				{onRemove && (
					<button
						type="button"
						{...pressable("item")}
						aria-label={removeLabel}
						onClick={onRemove}
						className={cn(
							"relative flex h-full w-7 shrink-0 cursor-pointer items-center justify-center text-on-surface-variant",
							// The area to press is extended by a pseudo-element: the cross itself stays small.
							"before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
							radius,
							"hover:text-on-surface",
							"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
						)}
					>
						<X aria-hidden="true" className="size-3.5" />
					</button>
				)}
			</span>
		);
	},
);

Chip.displayName = "Chip";
