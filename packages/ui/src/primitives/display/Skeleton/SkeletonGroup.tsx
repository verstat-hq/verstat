import { useTranslation } from "@verstat/i18n";
import { forwardRef, useEffect, useState } from "react";
import { cn } from "../../../utils/cn.js";
import { getSkeletonConfig, type SkeletonMotion } from "./config.js";

/** A quicker answer shows no skeleton and says nothing. The same time is in `globals.css`. */
const DELAY = 200;

export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
	/** What a screen reader says once, in place of the blocks. The common words by default. */
	label?: string;
	/** How this one moves. By default, as `configureSkeleton` sets for the application. */
	motion?: SkeletonMotion;
	/** Paler downwards: for a list, where how many records will come isn't known. */
	fade?: boolean;
}

/**
 * The skeleton of a screen or of a part of it, as one thing: it comes after 200 ms, all of its blocks
 * move together, and a screen reader hears one line.
 */
export const SkeletonGroup = forwardRef<HTMLDivElement, SkeletonGroupProps>(
	({ label, motion, fade = false, className, children, ...props }, ref) => {
		const { t } = useTranslation("ui");
		// The region is there before its words: one that comes together with them may not be read out.
		const [isSpoken, setIsSpoken] = useState(false);
		useEffect(() => {
			const timer = setTimeout(() => setIsSpoken(true), DELAY);
			return () => clearTimeout(timer);
		}, []);

		return (
			<div
				ref={ref}
				data-skeleton={motion ?? getSkeletonConfig().motion}
				data-fade={fade || undefined}
				className={cn("relative", className)}
				{...props}
			>
				<span role="status" className="sr-only">
					{isSpoken && (label ?? t("select.loading"))}
				</span>
				{/* `contents`: the blocks lie in the layout of the group itself. */}
				<div aria-hidden="true" className="contents">
					{children}
				</div>
			</div>
		);
	},
);

SkeletonGroup.displayName = "SkeletonGroup";
