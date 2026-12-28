import { Card, Skeleton, SkeletonGroup } from "@verstat/ui";

/** The widths of the lines in turn: real records differ in them too. */
const TITLE_WIDTHS = ["w-2/5", "w-1/2", "w-1/3"];
const CAPTION_WIDTHS = ["w-3/5", "w-2/5", "w-1/2"];

export interface CardsSkeletonProps {
	/** How many cards to show in place of those not read yet. */
	count?: number;
	className?: string;
}

/** The place of a list of cards while it is read: a name, and a line under it. */
export function CardsSkeleton({ count = 6, className }: CardsSkeletonProps): React.ReactElement {
	return (
		<SkeletonGroup fade className={className ?? "flex flex-col gap-2"}>
			{Array.from({ length: count }, (_, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the places are the same, and their order never changes
				<Card key={index} padding="sm">
					<div className="text-body">
						<Skeleton className={TITLE_WIDTHS[index % TITLE_WIDTHS.length]} />
					</div>
					<div className="text-caption">
						<Skeleton className={CAPTION_WIDTHS[index % CAPTION_WIDTHS.length]} />
					</div>
				</Card>
			))}
		</SkeletonGroup>
	);
}
