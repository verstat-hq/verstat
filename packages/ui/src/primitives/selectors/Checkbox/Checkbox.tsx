import { type ReactNode, useEffect, useId, useRef } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import { Count } from "../../display/Count/index.js";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
	/** The text or the element of the label */
	label?: ReactNode;

	/** A hint, or an extra description of the option */
	description?: ReactNode;

	/** A number by the label, a quiet figure at the end of the line: how many records the option has */
	count?: number;

	/** The look (default: a plain list, card: a clickable card) */
	variant?: "default" | "card";

	/** The indeterminate state (a partial selection in a tree or a list) */
	indeterminate?: boolean;

	/** The size of the checkbox (sm: 16px, md: 20px, lg: 24px) */
	size?: "sm" | "md" | "lg";

	/** Extra CSS classes of the wrapper */
	containerClassName?: string;
}

const checkboxBoxVariants = cva(
	"relative rounded-control border transition-all duration-200 shrink-0 flex items-center justify-center bg-surface",
	{
		variants: {
			size: {
				sm: "w-4 h-4 rounded-compact",
				md: "w-5 h-5 rounded-control",
				lg: "w-6 h-6 rounded-control",
			},
			checked: {
				true: "border-primary bg-primary text-on-primary",
				false: "border-outline group-hover:border-primary/70",
			},
			disabled: {
				// The label as a whole sets the opacity of a disabled option: a second one, on
				// the box itself, would multiply with it, and the box almost disappeared.
				true: "border-outline/50 bg-surface-container-low cursor-not-allowed",
				false: "cursor-pointer",
			},
		},
		defaultVariants: {
			size: "md",
			checked: false,
			disabled: false,
		},
	},
);

const iconVariants = cva("transition-transform duration-150 stroke-[3]", {
	variants: {
		size: {
			sm: "w-3 h-3",
			md: "w-3.5 h-3.5",
			lg: "w-4.5 h-4.5",
		},
	},
	defaultVariants: {
		size: "md",
	},
});

export function Checkbox({
	label,
	description,
	count,
	variant = "default",
	indeterminate = false,
	size = "md",
	checked = false,
	disabled = false,
	containerClassName,
	className,
	id,
	...props
}: CheckboxProps) {
	const generatedId = useId();
	const checkboxId = id ?? generatedId;
	const inputRef = useRef<HTMLInputElement>(null);

	// "Partly checked" is a property of the element, with no attribute in the markup:
	// without this assignment, assistive technologies would hear only "checked" or "not checked".
	useEffect(() => {
		if (inputRef.current) inputRef.current.indeterminate = indeterminate;
	}, [indeterminate]);

	const isCard = variant === "card";
	const isChecked = Boolean(checked || indeterminate);
	const hasCount = count !== undefined;

	return (
		<label
			{...pressable("item")}
			htmlFor={checkboxId}
			className={cn(
				"group relative flex items-start gap-3 select-none cursor-pointer transition-all duration-200",
				isCard
					? [
							"p-3.5 rounded-container border border-outline-variant/60 bg-surface min-h-[44px]",
							"hover:border-primary/60 hover:bg-surface-container-lowest",
							isChecked &&
								"border-primary bg-primary-container/15 ring-1 ring-primary shadow-elevation-1",
						]
					: "py-1 px-1.5 rounded-control hover:bg-surface-container-low/40",
				disabled && "opacity-40 cursor-not-allowed pointer-events-none",
				containerClassName,
			)}
		>
			<input
				ref={inputRef}
				type="checkbox"
				id={checkboxId}
				checked={checked}
				disabled={disabled}
				className="peer sr-only"
				{...props}
			/>
			<div className="flex items-center justify-center shrink-0 h-5 mt-0.5">
				<div
					aria-hidden="true"
					className={cn(
						checkboxBoxVariants({ size, checked: isChecked, disabled }),
						"peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
						className,
					)}
				>
					{indeterminate ? (
						<svg
							className={iconVariants({ size })}
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							aria-hidden="true"
						>
							<path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
						</svg>
					) : (
						checked && (
							<svg
								className={iconVariants({ size })}
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								aria-hidden="true"
							>
								<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
							</svg>
						)
					)}
				</div>
			</div>

			{(label || description || hasCount) && (
				// With a number, the column of the label takes the whole line, and the number
				// stands at the right edge.
				<div className={cn("flex flex-col text-left justify-center", hasCount && "min-w-0 flex-1")}>
					{(label || hasCount) && (
						<span
							className={cn(
								"font-medium text-on-surface transition-colors leading-5",
								size === "sm" && "text-xs leading-4",
								size === "md" && "text-sm leading-5",
								size === "lg" && "text-base leading-6 font-semibold",
								isChecked && "text-primary font-semibold",
								hasCount && "flex items-baseline gap-2",
							)}
						>
							{hasCount ? (
								<>
									<span className="min-w-0 flex-1">{label}</span>
									<Count value={count} />
								</>
							) : (
								label
							)}
						</span>
					)}
					{description && (
						<span className="text-xs text-on-surface-variant mt-0.5 leading-normal">
							{description}
						</span>
					)}
				</div>
			)}
		</label>
	);
}

Checkbox.displayName = "Checkbox";
