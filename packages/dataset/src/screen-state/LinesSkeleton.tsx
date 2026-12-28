import { cn, Skeleton, SkeletonGroup } from "@verstat/ui";

const WIDTHS = ["w-3/5", "w-2/5", "w-1/2", "w-1/3"];

export interface LinesSkeletonProps {
	/** How many lines to show in place of those not read yet. */
	count?: number;
	className?: string;
}

/** The place of lines inside a panel or a window while they are read. */
export function LinesSkeleton({ count = 5, className }: LinesSkeletonProps): React.ReactElement {
	return (
		<SkeletonGroup fade className={cn("flex flex-col gap-3 text-body", className)}>
			{Array.from({ length: count }, (_, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the places are the same, and their order never changes
				<Skeleton key={index} className={WIDTHS[index % WIDTHS.length]} />
			))}
		</SkeletonGroup>
	);
}
