import { type ReactNode, useEffect, useId, useRef } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";
import { Count } from "../../display/Count/index.js";
import {
	CHOICE_CARD,
	CHOICE_CARD_CHOSEN,
	CHOICE_LABEL,
	CHOICE_LINE,
	CHOICE_MARK,
} from "../choice-variants.js";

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
	"relative border transition-colors shrink-0 flex items-center justify-center bg-surface",
	{
		variants: {
			size: {
				// The corner of a small plate, not of a control: at 20 px that one would make a circle.
				sm: "w-4 h-4 rounded-compact",
				md: "w-5 h-5 rounded-compact",
				lg: "w-6 h-6 rounded-compact",
			},
			checked: {
				true: "border-primary bg-primary text-on-primary",
				false: "border-outline",
			},
			disabled: {
				true: "",
				false: "",
			},
		},
		compoundVariants: [
			{ checked: false, disabled: false, className: "group-hover/choice:border-primary/70" },
		],
		defaultVariants: {
			size: "md",
			checked: false,
			disabled: false,
		},
	},
);

const iconVariants = cva("stroke-[3]", {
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
				"group/choice relative flex items-start gap-3 select-none transition-colors",
				isCard ? [CHOICE_CARD, isChecked && CHOICE_CARD_CHOSEN] : CHOICE_LINE,
				containerClassName,
			)}
		>
			<input
				ref={inputRef}
				type="checkbox"
				id={checkboxId}
				checked={checked}
				disabled={disabled}
				className="sr-only"
				{...props}
			/>
			<div className="flex items-center justify-center shrink-0 h-5 mt-0.5">
				<div
					aria-hidden="true"
					className={cn(
						checkboxBoxVariants({ size, checked: isChecked, disabled }),
						CHOICE_MARK,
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
								CHOICE_LABEL,
								size === "sm" && "text-caption",
								size === "md" && "text-body",
								size === "lg" && "text-base font-semibold",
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
						<span className="text-caption text-on-surface-variant mt-0.5">{description}</span>
					)}
				</div>
			)}
		</label>
	);
}

Checkbox.displayName = "Checkbox";
