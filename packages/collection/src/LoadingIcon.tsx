import { cn } from "@verstat/ui";
import { Loader2, type LucideIcon, type LucideProps } from "@verstat/ui/icons";
import { forwardRef } from "react";

/**
 * A spinner in the form of an icon, for where the state "it is read" stands in the place of an
 * icon: a button of the toolbar takes its icon as a component, and knows no state of loading. The
 * button sets the size, as of any icon.
 */
export const LoadingIcon: LucideIcon = forwardRef<SVGSVGElement, Omit<LucideProps, "ref">>(
	({ className, ...props }, ref) => (
		<Loader2 ref={ref} className={cn("animate-spin", className)} {...props} />
	),
);

LoadingIcon.displayName = "LoadingIcon";
