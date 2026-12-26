import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { cva } from "../../../utils/variants.js";

const skeletonVariants = cva("block", {
	variants: {
		shape: {
			// As high as a line of the text around it: what comes takes the same place. The bar is as high
			// as the letters.
			text: [
				"relative h-[1lh] w-full before:absolute before:inset-x-0 before:top-1/2 before:h-[0.72em]",
				"before:-translate-y-1/2 before:rounded-compact before:bg-on-surface/12 before:content-['']",
			].join(" "),
			circle: "size-10 shrink-0 rounded-pill bg-on-surface/12",
			block: "w-full rounded-control bg-on-surface/12",
		},
	},
});

export interface SkeletonProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
	/**
	 * `"text"`: a line of the text it stands in, as high as that line will be. `"circle"`: an avatar, a
	 * dot. `"block"`: anything else, of the height its classes give.
	 */
	shape?: "text" | "circle" | "block";
}

/**
 * The place of one thing that hasn't come yet; its classes give its width. It stands in a
 * `SkeletonGroup`, which moves and speaks for all of them.
 */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(
	({ shape = "text", className, ...props }, ref) => (
		<span ref={ref} className={cn(skeletonVariants({ shape }), className)} {...props} />
	),
);

Skeleton.displayName = "Skeleton";
