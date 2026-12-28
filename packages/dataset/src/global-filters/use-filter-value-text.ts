import { useTranslation } from "@verstat/i18n";
import { type DateTimeRangeValue, useDateTimeRangeParts } from "@verstat/ui";
import { useCallback } from "react";
import { type ChoiceOption, GlobalFilterType } from "./define.js";
import type { GlobalFilterItem } from "./view-types.js";

/** The chosen value of a filter as a text: the main thing, and what makes it exact. */
export interface FilterValueText {
	/**
	 * The main thing: the name of a period, the text of a search. For a pair of dates, the dates
	 * themselves.
	 */
	text: string;
	/**
	 * What makes it exact: the dates of a period chosen by its meaning. With nothing to add, empty.
	 */
	detail: string;
	/**
	 * Whether the choice is named in words. If not, the options haven't come yet or the chosen one is
	 * no longer among them, and the text says how many are chosen: without the name of the filter it
	 * isn't clear of what.
	 */
	isNamed: boolean;
}

const NOTHING: FilterValueText = { text: "", detail: "", isNamed: true };

function named(text: string, detail = ""): FilterValueText {
	return { text, detail, isNamed: true };
}

/**
 * The text of the chosen value, by the type of the filter.
 *
 * It is needed where the value is only shown: in the summary, by a filter fixed by the place, in
 * the title of a section of the sheet. A period has the same parts that the picker writes into its
 * own field.
 *
 * The name of a chosen record comes from the component, `EntityFilterTexts.nameOf`: the filter
 * knows only the identifier.
 */
export function useFilterValueText(): (item: GlobalFilterItem, value: unknown) => FilterValueText {
	const rangeParts = useDateTimeRangeParts();
	const { t } = useTranslation("dataset");

	return useCallback(
		(item, value) => {
			if (value == null) return NOTHING;
			const unnamed = (count: number): FilterValueText => ({
				text: t("globalFilters.chosenCount", { count }),
				detail: "",
				isNamed: false,
			});

			switch (item.type) {
				case GlobalFilterType.Period: {
					const { name, dates } = rangeParts(value as DateTimeRangeValue);
					return name ? named(name, dates) : named(dates);
				}
				case GlobalFilterType.Text:
					return named(String(value));
				case GlobalFilterType.Entity: {
					const name = item.nameOf?.(String(value));
					return name ? named(name) : unnamed(1);
				}
				// The labels of the chosen options come from the data of the filter. When at least one has
				// no label, since it hasn't come or the link is old, it is how many are chosen, and not a
				// part of them.
				case GlobalFilterType.OneOf:
				case GlobalFilterType.ManyOf: {
					const options = (item.data ?? []) as readonly ChoiceOption[];
					const picked = new Set(Array.isArray(value) ? (value as string[]) : [String(value)]);
					const labels = options.filter((o) => picked.has(o.value)).map((o) => o.label);
					return labels.length === picked.size ? named(labels.join(", ")) : unnamed(picked.size);
				}
			}
		},
		[rangeParts, t],
	);
}

/**
 * Everything that is chosen in one line: "Last 30 days · Main branch".
 *
 * It has only the main things: a period chosen by its meaning has no dates here. With nothing
 * chosen it is "No filters", and not an empty line: a button without a text doesn't say what to
 * press it for. What can't be named comes with the name of the filter: "Services: 2 selected". The
 * summary and the button of the toolbar have the same line: both name the same applied values.
 */
export function useFilterSummaryText(): (
	items: readonly GlobalFilterItem[],
	values: Readonly<Record<string, unknown>>,
) => string {
	const valueText = useFilterValueText();
	const { t } = useTranslation("dataset");

	return useCallback(
		(items, values) => {
			const parts: string[] = [];
			for (const item of items) {
				const { text, isNamed } = valueText(item, values[item.key]);
				if (text) parts.push(isNamed ? text : `${item.label}: ${text}`);
			}
			return parts.length > 0 ? parts.join(" · ") : t("globalFilters.none");
		},
		[valueText, t],
	);
}
