import { Skeleton, SkeletonGroup } from "../../display/Skeleton/index.js";

/** The widths of the lines, by turns: the values of a record aren't of one length. */
const WIDTHS = ["w-3/5", "w-4/5", "w-2/5", "w-1/2"] as const;

/** A record that is being read: two sections with their lines, as most previews are. */
export function PreviewSkeleton(): React.ReactElement {
	return (
		<SkeletonGroup className="flex flex-col gap-8 pt-2 text-body">
			{[4, 3].map((lines) => (
				<div key={lines} className="flex flex-col gap-2.5">
					<Skeleton className="mb-1 w-24" />
					{WIDTHS.slice(0, lines).map((width) => (
						<div key={width} className="flex items-center gap-2.5">
							<Skeleton shape="circle" className="size-4" />
							<Skeleton className={width} />
						</div>
					))}
				</div>
			))}
		</SkeletonGroup>
	);
}
