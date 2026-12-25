import { cva } from "../../utils/variants.js";

/**
 * A cell of a picker: an hour, a minute, a month, a year. The chosen one is filled, as a day of the
 * calendar is, since they are read together.
 */
export const pickerCellVariants = cva(
	"flex shrink-0 items-center justify-center rounded-control text-body transition-colors disabled:opacity-disabled",
	{
		variants: {
			isChosen: {
				true: "bg-primary font-semibold text-on-primary",
				false: "font-medium text-on-surface enabled:hover:bg-on-surface/8",
			},
			size: {
				// In a column that scrolls.
				row: "h-touch mouse:h-control-sm",
				// In a grid of twelve.
				tile: "h-control",
			},
		},
		defaultVariants: { isChosen: false, size: "row" },
	},
);
