import type { LucideIcon } from "lucide-react";
import { forwardRef } from "react";
import type { Tone } from "../../../types/tone.js";
import { cn } from "../../../utils/cn.js";

const TONE_CLASS: Record<Tone, string> = {
	info: "bg-info-container text-on-info-container",
	success: "bg-success-container text-on-success-container",
	warning: "bg-warning-container text-on-warning-container",
	error: "bg-error-container text-on-error-container",
	neutral: "bg-surface-container-highest text-on-surface-variant",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	label: string;
	icon?: LucideIcon;
	/**
	 * What the status means: `info`, `success`, `warning`, `error`, or `neutral`, the default. A tone is
	 * a pair of a text and its ground, the same in every product, whatever its main color: a status is
	 * recognized, and doesn't carry a taste.
	 */
	tone?: Tone;
	/**
	 * The class of a color from the theme's tokens (`text-success`, `text-error`, …), not a hex value:
	 * for a color that isn't a status, such as one of a chart. A status takes `tone`, whose text is
	 * readable on its ground; here the ground is the same color, transparent.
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
 * Made for enumerations: a status, a kind, a state of payment. Its label, icon and tone come from the
 * dictionary of the enumeration's values; the badge itself knows nothing of domains.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
	({ label, icon: Icon, tone, color, className, ...props }, ref) => (
		<span
			ref={ref}
			className={cn(
				"inline-flex h-5.5 max-w-full items-center gap-1.5 rounded-compact pr-2 font-semibold text-caption",
				Icon ? "pl-1.75" : "pl-2",
				color && !tone ? cn("bg-current/12", color) : TONE_CLASS[tone ?? "neutral"],
				className,
			)}
			{...props}
		>
			{Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
			<span className="truncate">{label}</span>
		</span>
	),
);

Badge.displayName = "Badge";
