import { type PlainDate, SemanticPeriod } from "@verstat/values";

/**
 * The key of the label of a period in the dictionary `ui`. The keys are literal types: applications
 * with typed dictionaries check every call of `t`, and a plain string wouldn't pass there.
 */
export const SEMANTIC_PERIOD_LABEL_KEYS = {
	[SemanticPeriod.Today]: "semanticPeriod.today",
	[SemanticPeriod.Yesterday]: "semanticPeriod.yesterday",
	[SemanticPeriod.Last2Days]: "semanticPeriod.last2Days",
	[SemanticPeriod.ThisWeek]: "semanticPeriod.thisWeek",
	[SemanticPeriod.PreviousWeek]: "semanticPeriod.previousWeek",
	[SemanticPeriod.Last7Days]: "semanticPeriod.last7Days",
	[SemanticPeriod.ThisMonth]: "semanticPeriod.thisMonth",
	[SemanticPeriod.PreviousMonth]: "semanticPeriod.previousMonth",
	[SemanticPeriod.Last30Days]: "semanticPeriod.last30Days",
	[SemanticPeriod.ThisQuarter]: "semanticPeriod.thisQuarter",
	[SemanticPeriod.PreviousQuarter]: "semanticPeriod.previousQuarter",
	[SemanticPeriod.Last90Days]: "semanticPeriod.last90Days",
	[SemanticPeriod.ThisYear]: "semanticPeriod.thisYear",
	[SemanticPeriod.PreviousYear]: "semanticPeriod.previousYear",
} as const satisfies Record<SemanticPeriod, string>;

/**
 * The unit of a period, by which the list is split into groups: days, weeks, months, quarters,
 * years. "Last 7 days" stands among the weeks, "last 30" among the months: so a group answers the
 * question "over what stretch", not how the period is named.
 */
export const SEMANTIC_PERIOD_GROUP: Record<SemanticPeriod, number> = {
	[SemanticPeriod.Today]: 0,
	[SemanticPeriod.Yesterday]: 0,
	[SemanticPeriod.Last2Days]: 0,
	[SemanticPeriod.ThisWeek]: 1,
	[SemanticPeriod.PreviousWeek]: 1,
	[SemanticPeriod.Last7Days]: 1,
	[SemanticPeriod.ThisMonth]: 2,
	[SemanticPeriod.PreviousMonth]: 2,
	[SemanticPeriod.Last30Days]: 2,
	[SemanticPeriod.ThisQuarter]: 3,
	[SemanticPeriod.PreviousQuarter]: 3,
	[SemanticPeriod.Last90Days]: 3,
	[SemanticPeriod.ThisYear]: 4,
	[SemanticPeriod.PreviousYear]: 4,
};

/**
 * The dates of a period, short: "05.10 – 11.10", one day "07.10". The year is written only if the
 * period is not wholly within the year of `today`: "01.01.2025 – 31.12.2025".
 *
 * No time: a period always consists of whole days, and 00:00 and 23:59 in the label say nothing.
 */
export function formatPeriodDays(from: PlainDate, to: PlainDate, today: PlainDate): string {
	const year = today.slice(0, 4);
	const withYear = from.slice(0, 4) !== year || to.slice(0, 4) !== year;
	const short = (date: PlainDate): string => {
		const dayMonth = `${date.slice(8, 10)}.${date.slice(5, 7)}`;
		return withYear ? `${dayMonth}.${date.slice(0, 4)}` : dayMonth;
	};
	return from === to ? short(from) : `${short(from)} – ${short(to)}`;
}
