import { useTranslation } from "@verstat/i18n";
import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";

export interface CountProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
	/** The number to show. */
	value: number;
}

/** The formatters by language: making one costs more than showing a number, and a list has hundreds of options. */
const formatters = new Map<string, Intl.NumberFormat>();

function formatCount(value: number, language: string | undefined): string {
	const key = language ?? "";
	let formatter = formatters.get(key);

	if (!formatter) {
		formatter = new Intl.NumberFormat(language);
		formatters.set(key, formatter);
	}

	return formatter.format(value);
}

/**
 * A number by a label, a quiet figure: how many records an option has, how many
 * items a section holds.
 *
 * One part for the whole kit: the components of choice don't each draw the number
 * in their own way, they put `Count`, each in its own place. All a component
 * decides itself is where the number stands.
 *
 * **Quiet:** a muted color and a regular weight, whatever the label next to it: a
 * chosen option becomes bold and colored, the number doesn't. The number takes the
 * size of its font from the line it stands in.
 *
 * **The digit groups follow the language of the interface,** and the figures are
 * of one width: the numbers in a column of options stand digit under digit and
 * don't twitch when a value changes.
 *
 * **A space goes before the number, and `Count` puts it itself.** The number
 * usually stands inside the label of an option and is part of its name for a
 * screen reader: without the space, "Paid" and "17" would merge into "Paid17". In a
 * row with gaps the space isn't seen; in a line of text it separates the number
 * from the word. Leaving it to each component would mean forgetting it in one of
 * them.
 */
export const Count = forwardRef<HTMLSpanElement, CountProps>(
	({ value, className, ...props }, ref) => {
		const { i18n } = useTranslation("ui");

		return (
			<span
				ref={ref}
				className={cn("shrink-0 font-normal text-on-surface-variant tabular-nums", className)}
				{...props}
			>
				{" "}
				{formatCount(value, i18n.language)}
			</span>
		);
	},
);

Count.displayName = "Count";
