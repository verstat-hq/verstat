import { Skeleton, SkeletonGroup } from "../Skeleton/index.js";

const ROWS = 8;

export interface VirtualListSkeletonProps {
	/** The height of a row, px. */
	height: number;
	/** The distance between the rows, px. */
	gap: number;
	/** The skeleton of a row; without it, two lines of text. */
	renderRow: ((index: number) => React.ReactNode) | undefined;
}

/** The rows of the first load, of the height of the promised row, paler downwards. */
export function VirtualListSkeleton({
	height,
	gap,
	renderRow,
}: VirtualListSkeletonProps): React.ReactElement {
	return (
		<SkeletonGroup fade className="flex flex-col" style={{ gap }}>
			{Array.from({ length: ROWS }, (_, index) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: the placeholders are never reordered
					key={index}
					className="flex shrink-0 flex-col justify-center overflow-hidden border-outline-variant border-b px-3"
					style={{ height }}
				>
					{renderRow ? (
						renderRow(index)
					) : (
						<>
							<div className="text-body">
								<Skeleton className="w-3/5" />
							</div>
							<div className="text-caption">
								<Skeleton className="w-2/5" />
							</div>
						</>
					)}
				</div>
			))}
		</SkeletonGroup>
	);
}
