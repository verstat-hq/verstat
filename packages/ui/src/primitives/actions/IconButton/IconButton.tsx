import type { LucideIcon } from "lucide-react";
import { forwardRef } from "react";
import { pressable } from "../../../press/index.js";
import type { ControlSize } from "../../../types/size.js";
import { cn } from "../../../utils/cn.js";
import { cva, type VariantProps } from "../../../utils/variants.js";
import { Tooltip } from "../../display/Tooltip/index.js";
import { ACCENT_VARIANTS } from "../accent-variants.js";

/**
 * Variants of the button: the five accents of `Button` plus `standard`.
 *
 * `standard` is a transparent, muted button of the color `on-surface-variant`. The five
 * variants of `Button` describe a button **with a container**: it has a background, a
 * border or an accent color. The ✕ of a modal and the «…» of an action bar are different:
 * they are utility buttons, and `text` doesn't suit them, because it is `primary`.
 */
const iconButtonVariants = cva(
	[
		// Geometry: a square and a center instead of the horizontal padding of `Button`.
		"relative inline-flex items-center justify-center shrink-0",
		// The rounding is the same token as in `Button`, `Input` and `Select`: a round
		// button next to a rectangular one is exactly "two buttons from different systems".
		"rounded-control cursor-pointer transition-all duration-200",
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
		"disabled:opacity-[0.38] disabled:pointer-events-none",
		"aria-disabled:opacity-[0.38] aria-disabled:pointer-events-none",
		// A pseudo-element extends the area of a press to 44 px: the visible size belongs
		// to the design and must match the height of `Button` in a row, while the 44×44
		// requirement is about the finger, not the pixels of the picture. The
		// pseudo-element is out of the flow, so it doesn't move the layout.
		"before:absolute before:left-1/2 before:top-1/2",
		"before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
	].join(" "),
	{
		variants: {
			variant: {
				...ACCENT_VARIANTS,
				standard: "text-on-surface-variant bg-transparent hover:bg-on-surface/8",
			},
			size: {
				sm: "size-8 before:size-11",
				md: "size-10 before:size-11",
				// 48 already has its 44: nothing to add.
				lg: "size-12 before:size-12",
			},
		},
		defaultVariants: {
			// Covers all the utility buttons of an application; a variant with a container
			// is asked for explicitly where the button stands in a row with `Button`.
			variant: "standard",
			size: "md",
		},
	},
);

/** The icon by the size of the button: 16 · 20 · 24 — the same proportion as the font of `Button`. */
const ICON_SIZE: Record<ControlSize, string> = {
	sm: "size-4",
	md: "size-5",
	lg: "size-6",
};

export interface IconButtonProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "size" | "children">,
		Omit<VariantProps<typeof iconButtonVariants>, "size"> {
	/**
	 * The accessible name of the button. **Required:** the button has no text, and without
	 * a name a screen reader reads an empty button. Goes into `aria-label` and into `title`
	 * (the hint on hover on a desktop).
	 */
	label: string;

	/**
	 * The icon as a component, not a node — unlike `Button`.
	 *
	 * The size of the icon belongs to the button: with a `ReactNode`, every author would set
	 * `className="h-4 w-4"` by hand, and the sizes would drift apart exactly as they did in
	 * six hand-made copies before this component appeared.
	 */
	icon: LucideIcon;

	/** Height: sm 32 · md 40 · lg 48 — the same scale as `Button`. */
	size?: ControlSize;

	/** A spinner instead of the icon; the click is blocked. */
	loading?: boolean;

	/**
	 * Text of a hint, when more must be said than the name of the button — a plain string.
	 * The main case is a disabled button: its `title` isn't shown, and the reason it is
	 * unavailable is needed exactly there. With `tooltip`, the hint is shown by the kit's
	 * `Tooltip` — on hover, on focus and on a tap on a phone — and the native `title` is
	 * removed, so that there aren't two hints. Without `tooltip`, `title` holds the name.
	 */
	tooltip?: string;
}

/**
 * A button without a caption — an icon as an action of its own.
 *
 * **Stands in one row with `Button`:** the same scale of heights, the same rounding, the
 * same five variants of accent from the shared map `ACCENT_VARIANTS`. There are exactly
 * three differences: a square instead of padding, a required label, and the variant
 * `standard`.
 *
 * **A button inside a control doesn't belong here.** Clearing a field in `Input`, showing a
 * password, the `−`/`+` steps of `NumberInput` are built differently, on purpose: they are
 * out of the tab order (`tabIndex={-1}`), smaller than 44 by construction, and named by
 * `title`, because the field already has a name. The boundary: **`IconButton` is an
 * action of its own in the layout; a button inside a control belongs to the control.**
 *
 * **There is no `asChild`.** Radix `Slot` hands the content over to the child element, and
 * the content here belongs to the component: the icon simply wouldn't be drawn. No caller
 * needs a link today; when one does, that is decided separately.
 *
 * @example
 * <IconButton label={t("close")} icon={X} size="sm" onClick={onClose} />
 * <IconButton label="Add" icon={Plus} variant="filled" />
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
	(
		{
			className,
			label,
			icon: Icon,
			variant,
			size = "md",
			loading = false,
			disabled,
			tooltip,
			...props
		},
		ref,
	) => {
		const isDisabled = disabled || loading;

		const button = (
			<button
				{...pressable("button")}
				ref={ref}
				type={props.type ?? "button"}
				className={cn(iconButtonVariants({ variant, size }), className)}
				aria-label={label}
				// With the kit's hint, the native one is redundant: there would be two.
				title={tooltip ? undefined : label}
				disabled={isDisabled}
				{...props}
			>
				{loading ? (
					<svg
						className={cn("animate-spin", ICON_SIZE[size])}
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
						/>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
						/>
					</svg>
				) : (
					<Icon className={ICON_SIZE[size]} aria-hidden="true" />
				)}
			</button>
		);

		if (!tooltip) return button;

		return (
			<Tooltip content={tooltip} disabledTrigger={isDisabled}>
				{button}
			</Tooltip>
		);
	},
);

IconButton.displayName = "IconButton";

export { iconButtonVariants };
