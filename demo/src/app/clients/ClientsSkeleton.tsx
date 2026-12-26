import { Card, Skeleton, SkeletonGroup } from "@verstat/ui";

/** The grid of the cards of clients: the skeleton stands on the same one. */
export const CARDS = "grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3";

const NAMES = ["w-4/5", "w-3/5", "w-2/3"] as const;
const ADDRESSES = ["w-1/2", "w-2/3"] as const;

/** The cards of clients that haven't come yet: the same card, with places in it. */
export function ClientCardsSkeleton(): React.ReactElement {
	return (
		<SkeletonGroup className={CARDS}>
			{Array.from({ length: 8 }, (_, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the placeholders are never reordered
				<Card key={index} className="h-full">
					<div className="flex items-center gap-3">
						<Skeleton shape="circle" />
						<div className="min-w-0 flex-1">
							<div className="text-card-title">
								<Skeleton className={NAMES[index % NAMES.length]} />
							</div>
							<div className="text-body">
								<Skeleton className={ADDRESSES[index % ADDRESSES.length]} />
							</div>
						</div>
					</div>
					<div className="mt-3 text-caption">
						<Skeleton className="w-16" />
					</div>
				</Card>
			))}
		</SkeletonGroup>
	);
}

/** A client in the list of a phone. */
export function ClientRowSkeleton({ index }: { index: number }): React.ReactElement {
	return (
		<div className="flex items-center gap-3">
			<Skeleton shape="circle" />
			<div className="min-w-0 flex-1">
				<div className="text-body">
					<Skeleton className={NAMES[index % NAMES.length]} />
				</div>
				<div className="text-caption">
					<Skeleton className={ADDRESSES[index % ADDRESSES.length]} />
				</div>
			</div>
		</div>
	);
}
