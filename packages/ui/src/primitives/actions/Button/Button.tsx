import { Slot, Slottable } from "@radix-ui/react-slot";
import { forwardRef } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";
import { Tooltip } from "../../display/Tooltip/index.js";
import { ACCENT_VARIANTS } from "../accent-variants.js";
import { Spinner } from "../Spinner.js";

/** Variants of the button. Five levels of accent: filled > tonal > elevated > outlined > text */
const buttonVariants = cva(
	// As high as a control, and higher only where two lines don't fit into one: a long text in a narrow place.
	"inline-flex items-center justify-center gap-2 py-0.5 text-center font-semibold rounded-control transition-colors disabled:opacity-disabled aria-disabled:opacity-disabled",
	{
		variants: {
			// One map shared with `IconButton`: the promise of "the same variants" is kept
			// by a single source, not by the discipline of copying.
			variant: ACCENT_VARIANTS,
			size: {
				// Under a finger a small button is 36 px high, and answers in 44.
				sm: "min-h-control-sm px-3 text-caption before:absolute before:inset-x-0 before:top-1/2 before:h-touch before:-translate-y-1/2 before:content-['']",
				md: "min-h-control px-3.5 text-body",
				lg: "min-h-control-lg px-4 text-base",
			},
		},
		defaultVariants: {
			variant: "filled",
			size: "md",
		},
	},
);

export interface ButtonProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "size">,
		Omit<VariantProps<typeof buttonVariants>, "size"> {
	/** Size of the button, by the hand: `ControlSize` */
	size?: ControlSize;
	/** Loading state: shows a spinner and blocks the click */
	loading?: boolean;

	/** Icon (a ReactNode: any SVG or component) */
	icon?: React.ReactNode;

	/** Position of the icon relative to the text */
	iconPosition?: "start" | "end";

	/** Stretch to the full width of the container */
	fullWidth?: boolean;

	/**
	 * Text of a hint on hover and focus — a plain string, nothing else to pass. It works on
	 * a disabled button too, where it is needed most: it explains why the action is
	 * unavailable. The native `disabled` swallows events, so on a disabled button the hint
	 * is held by a wrapper; that is the button's concern, not the caller's.
	 */
	tooltip?: string;

	/**
	 * The Radix pattern: render as the child element instead of <button>.
	 * Lets Button wrap an <a>, a <Link> and the like.
	 */
	asChild?: boolean;
}

/** Holds a press off: neither the element's own handlers nor what a link does on it. */
function holdOff(event: React.MouseEvent): void {
	event.preventDefault();
	event.stopPropagation();
}

/**
 * Button — the main element of an action.
 *
 * @example
 * <Button variant="filled">Save</Button>
 * <Button variant="outlined" size="sm">Cancel</Button>
 * <Button variant="tonal" icon={<PlusIcon />}>Add</Button>
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			className,
			variant,
			size,
			loading = false,
			icon,
			iconPosition = "start",
			fullWidth = false,
			tooltip,
			asChild = false,
			disabled,
			children,
			...props
		},
		ref,
	) => {
		const Comp = asChild ? Slot : "button";
		const isDisabled = disabled || loading;

		const button = (
			<Comp
				{...pressable("button")}
				className={cn(buttonVariants({ variant, size }), fullWidth && "w-full", className)}
				ref={ref}
				// A native button gets `disabled`; with asChild (an a, a Link and the like) the
				// `disabled` attribute is invalid, so aria-disabled is used instead.
				disabled={asChild ? undefined : isDisabled}
				aria-disabled={asChild && isDisabled ? true : undefined}
				type={asChild ? undefined : (props.type ?? "button")}
				{...props}
				// `aria-disabled` only says it: a link is held off here, before its own handlers.
				onClickCapture={asChild && isDisabled ? holdOff : props.onClickCapture}
			>
				{/* A spinner while loading */}
				{loading && <Spinner />}

				{/* Icon (start) */}
				{!loading && icon && iconPosition === "start" && <span className="shrink-0">{icon}</span>}

				{/* With asChild, this is the child that takes the place of the button, with the rest inside it. */}
				<Slottable>{children}</Slottable>

				{/* Icon (end) */}
				{!loading && icon && iconPosition === "end" && <span className="shrink-0">{icon}</span>}
			</Comp>
		);

		if (!tooltip) return button;

		return (
			<Tooltip
				content={tooltip}
				disabledTrigger={isDisabled}
				// The wrapper of a disabled button must not shrink a full-width button.
				triggerClassName={fullWidth ? "flex w-full" : undefined}
			>
				{button}
			</Tooltip>
		);
	},
);

Button.displayName = "Button";

export { Button, buttonVariants };
