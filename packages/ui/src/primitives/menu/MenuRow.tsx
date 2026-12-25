import { Check } from "lucide-react";
import { forwardRef } from "react";
import { pressable } from "../../press/index.js";
import { cn } from "../../utils/cn.js";

export interface MenuRowProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	/** An icon, or a sign such as a flag, at the first line. */
	icon?: React.ReactNode;
	/** The second line: one, cut by its end. */
	caption?: React.ReactNode;
	/** What stands at the right edge: a number of records, a calling code, dates. */
	trailing?: React.ReactNode;
	/** Whether it is the chosen one. Given, it keeps a column for the check in every row. */
	chosen?: boolean;
	/** What it does can't be undone. */
	danger?: boolean;
	/**
	 * The lit row is the one with the focus, and the pointer moves the focus: in a menu, where one goes
	 * by the arrows and by the mouse at once, two rows would be lit otherwise.
	 */
	litByFocus?: boolean;
	/** `sm` for a list beside something else, such as the periods beside a calendar. */
	size?: "sm" | "md";
}

const FADED = "group-aria-disabled/menu-row:opacity-disabled";

/**
 * A row of everything that opens over a panel: a menu, the list of `Select`, the countries of a phone,
 * the languages, the periods. As high as a control, so 36 px under a mouse and 44 under a finger.
 *
 * The chosen one has a check and a heavier text, and no fill: a filled row reads as the one under the
 * pointer. A name takes two lines and no more; the icon and the check stand at the first one.
 *
 * With `aria-disabled` it can still be reached, to read in `caption` why it does nothing: its name
 * fades, and the reason doesn't.
 *
 * Inner, not exported. The role, such as `option` or `menuitemradio`, is of whoever draws the list.
 */
export const MenuRow = forwardRef<HTMLButtonElement, MenuRowProps>(function MenuRow(
	{
		icon,
		caption,
		trailing,
		chosen,
		danger,
		litByFocus = false,
		size = "md",
		className,
		children,
		...props
	},
	ref,
) {
	return (
		<button
			ref={ref}
			type="button"
			{...pressable("item")}
			className={cn(
				"group/menu-row flex w-full items-start gap-2 rounded-control px-2.5 text-left text-body transition-colors",
				size === "sm"
					? "py-[calc((var(--md-control-sm)-20px)/2)]"
					: "py-[calc((var(--md-control)-20px)/2)]",
				litByFocus
					? "focus:bg-raised-hover"
					: "enabled:hover:bg-raised-hover focus-visible:bg-raised-hover",
				"disabled:opacity-disabled",
				danger ? "text-error" : "text-on-surface",
				chosen && "font-semibold",
				className,
			)}
			{...props}
		>
			{icon && (
				<span
					className={cn(
						"flex h-5 shrink-0 items-center [&>svg]:size-4",
						FADED,
						!danger && "text-on-surface-variant",
					)}
				>
					{icon}
				</span>
			)}
			<span className="min-w-0 flex-1">
				<span className={cn("line-clamp-2 wrap-anywhere", FADED)}>{children}</span>
				{caption && (
					<span className="block truncate font-normal text-caption text-on-surface-variant">
						{caption}
					</span>
				)}
			</span>
			{trailing}
			{chosen !== undefined && (
				<span className="flex h-5 w-4 shrink-0 items-center text-primary">
					{chosen && <Check className="size-4" aria-hidden="true" />}
				</span>
			)}
		</button>
	);
});
