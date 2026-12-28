import type { LocalFilterItem } from "./items.js";
import type { LocalFilterOption } from "./types/define.js";
import { filterTypeOf, type LocalFilterValue } from "./types/registry.js";

/*
 * What is chosen in a filter, in words. The frame of the filters shows it in three places: as the
 * text of a chip, as "N selected" in the list of the filters, and as the summary of a line of the
 * sheet. It doesn't take the value of a type apart for that: the type gives the labels of what is
 * chosen.
 */

/** The labels of what is chosen in a filter. Empty, nothing is. */
export function chosenLabelsOf(
	item: LocalFilterItem,
	value: LocalFilterValue | undefined,
	options: readonly LocalFilterOption[],
): string[] {
	if (!value) return [];
	return filterTypeOf(item.type).chosenLabels(value, options);
}

/** How many labels a chip shows as they are; with more, the first one and "+N". */
const CHIP_LABELS = 2;

/**
 * The text of the value in a chip: up to two labels with a comma, and with more, the first one and
 * how many others. The chips stand in one line, and a long list would push the neighbors out.
 */
export function chipValueOf(labels: readonly string[]): string {
	if (labels.length <= CHIP_LABELS) return labels.join(", ");
	return `${labels[0]} +${labels.length - 1}`;
}
