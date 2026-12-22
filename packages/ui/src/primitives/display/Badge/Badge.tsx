import type { LucideIcon } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	label: string;
	icon?: LucideIcon;
	/**
	 * The class of a color from the theme's tokens (`text-success`, `text-error`, …), not a hex value.
	 *
	 * The same format as `EnumOption.color`: the dictionary of an enumeration's
	 * values gives the color exactly so, and the badge uses it without translating it.
	 *
	 * It overrides the native `color`, a legacy attribute that has nothing to do in
	 * the markup; it doesn't reach the DOM, because it is taken apart here.
	 */
	color?: string;
}

/**
 * Badge: a value that reads as a state rather than as text.
 *
 * Made for enumerations: a status, a kind, a state of payment. Its label, icon and
 * color come from the dictionary of the enumeration's values; the badge itself
 * knows nothing of domains.
 *
 * The background is taken from the same color through transparency, not from a
 * token of its own: otherwise every color would need a pair, kept in agreement.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
	({ label, icon: Icon, color, className, ...props }, ref) => (
		<span
			ref={ref}
			className={cn(
				"inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5",
				"text-xs font-semibold bg-current/12",
				color ?? "text-on-surface-variant",
				className,
			)}
			{...props}
		>
			{Icon && <Icon className="size-3.5" aria-hidden="true" />}
			{label}
		</span>
	),
);

Badge.displayName = "Badge";
