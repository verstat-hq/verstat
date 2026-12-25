import { type ReactNode, useId, useRef } from "react";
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

export interface RadioProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "onClick"> {
	/** The text or the element of the label */
	label?: ReactNode;

	/** A hint, or an extra description of the option */
	description?: ReactNode;

	/** A number by the label, a quiet figure at the end of the line: how many records the option has */
	count?: number;

	/** The look (default: a plain list, card: a clickable card) */
	variant?: "default" | "card";

	/** The size of the radio button (sm: 16px, md: 20px, lg: 24px) */
	size?: "sm" | "md" | "lg";

	/** Extra CSS classes of the wrapper */
	containerClassName?: string;

	/** The click handler of the wrapper */
	onClick?: React.MouseEventHandler<HTMLLabelElement>;
}

const radioCircleVariants = cva(
	"relative rounded-pill border transition-colors shrink-0 flex items-center justify-center bg-surface",
	{
		variants: {
			size: {
				sm: "w-4 h-4",
				md: "w-5 h-5",
				lg: "w-6 h-6",
			},
			checked: {
				true: "border-primary bg-primary",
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

const dotVariants = cva(
	"rounded-pill bg-on-primary transition-transform duration-near ease-enter",
	{
		variants: {
			size: {
				sm: "w-1.5 h-1.5",
				md: "w-2 h-2",
				lg: "w-2.5 h-2.5",
			},
			checked: {
				true: "scale-100 opacity-100",
				false: "scale-0 opacity-0",
			},
		},
		defaultVariants: {
			size: "md",
			checked: false,
		},
	},
);

export function Radio({
	label,
	description,
	count,
	variant = "default",
	size = "md",
	checked = false,
	disabled = false,
	containerClassName,
	className,
	id,
	onClick,
	...props
}: RadioProps) {
	const generatedId = useId();
	const radioId = id ?? generatedId;

	const isCard = variant === "card";
	const hasCount = count !== undefined;

	/**
	 * One press, one call of `onClick`.
	 *
	 * The browser forwards a click on the label to the `<input>`, and the forwarded click
	 * bubbles back up to the label: the consumer's handler was called twice. The forwarded
	 * click comes in the same task, so the mark of it lives until the end of the task: a
	 * press from the keyboard is born on the `<input>` at once, with no mark before it, and
	 * reaches the handler as usual.
	 */
	const forwardedClickPending = useRef(false);
	const handleClick = (event: React.MouseEvent<HTMLLabelElement>): void => {
		const fromInput = event.target instanceof HTMLInputElement && event.target.id === radioId;
		if (fromInput && forwardedClickPending.current) {
			forwardedClickPending.current = false;
			return;
		}

		onClick?.(event);

		// The consumer cancelled the click: there will be no forwarding, nothing to wait for.
		if (!fromInput && !event.defaultPrevented) {
			forwardedClickPending.current = true;
			setTimeout(() => {
				forwardedClickPending.current = false;
			}, 0);
		}
	};

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: label element passes click event to radio input
		<label
			{...pressable("item")}
			htmlFor={radioId}
			onClick={onClick ? handleClick : undefined}
			className={cn(
				"group/choice relative flex items-start gap-3 select-none transition-colors",
				isCard ? [CHOICE_CARD, checked && CHOICE_CARD_CHOSEN] : CHOICE_LINE,
				containerClassName,
			)}
		>
			<input
				type="radio"
				id={radioId}
				checked={checked}
				disabled={disabled}
				readOnly
				className="sr-only"
				{...props}
			/>
			<div className="flex items-center justify-center shrink-0 h-5 mt-0.5">
				<div
					aria-hidden="true"
					className={cn(radioCircleVariants({ size, checked, disabled }), CHOICE_MARK, className)}
				>
					<span className={dotVariants({ size, checked })} />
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
								checked && "text-primary font-semibold",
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

Radio.displayName = "Radio";
