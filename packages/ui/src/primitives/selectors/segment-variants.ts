import { cva } from "../../utils/variants.js";

/**
 * The track of segments, one for `SegmentedControl`, `Tabs` and the tabs of a phone: a sunk track as
 * high as a control, and a raised segment on it, lighter than the track in both themes.
 */
export const SEGMENT_TRACK = "rounded-control bg-track p-0.75";

/**
 * A segment. It fills the height of the track, and answers up to its edges: a finger that misses the
 * segment by the 3 px of the padding meant it all the same.
 */
export const segmentVariants = cva(
	"inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-compact transition-colors before:absolute before:inset-x-0 before:-inset-y-0.75 before:content-[''] disabled:opacity-disabled",
	{
		variants: {
			size: {
				sm: "h-[calc(var(--md-control-sm)-6px)] gap-1.5 px-2.5 text-caption",
				md: "h-[calc(var(--md-control)-6px)] gap-2 px-3.5 text-body",
				lg: "h-[calc(var(--md-control-lg)-6px)] gap-2.5 px-4 text-base",
			},
			isActive: {
				true: "bg-track-chosen font-semibold text-on-surface shadow-control",
				false: "font-medium text-on-surface-variant enabled:hover:text-on-surface",
			},
			fullWidth: {
				// Equal shares of the track, and no less than the words: when they don't fit, the track scrolls.
				true: "flex-1 px-2",
				false: "",
			},
		},
		defaultVariants: { size: "md", isActive: false, fullWidth: false },
	},
);
