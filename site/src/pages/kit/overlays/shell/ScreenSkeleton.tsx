import { cn } from "@verstat/ui";

export interface ScreenSkeletonProps {
	/** How many placeholder rows to draw. */
	rows?: number;
	className?: string;
}

/** The widths of the rows, in turn: an even column would read as a table, not as content. */
const WIDTHS = ["w-11/12", "w-3/4", "w-5/6", "w-2/3"] as const;

/**
 * A placeholder of the content of a screen: rows with no text. It stands where an application would
 * have its screen, so that a panel of the shell is seen in its place, not in emptiness.
 */
export function ScreenSkeleton({ rows = 4, className }: ScreenSkeletonProps): React.ReactElement {
	return (
		<div aria-hidden="true" className={cn("space-y-3", className)}>
			{Array.from({ length: rows }, (_, index) => index).map((row) => (
				<div
					key={row}
					className={cn("h-10 rounded-control bg-surface-container", WIDTHS[row % WIDTHS.length])}
				/>
			))}
		</div>
	);
}
