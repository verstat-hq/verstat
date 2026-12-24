import { useTranslation } from "@verstat/i18n";
import { type PlainDate, type SemanticPeriod, semanticPeriodDays } from "@verstat/values";
import type React from "react";
import { useEffect, useRef } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import {
	formatPeriodDays,
	SEMANTIC_PERIOD_GROUP,
	SEMANTIC_PERIOD_LABEL_KEYS,
} from "./semantic-period-labels.js";

export interface SemanticPeriodListProps {
	/** The periods in the order of display, already without those that don't fit the picker's limits */
	periods: readonly SemanticPeriod[];
	/** The period chosen in the draft */
	selected?: SemanticPeriod;
	/** Today in the tenant's zone: the dates next to a name are counted from it */
	today: PlainDate;
	/**
	 * `"column"` — a column left of the calendar, groups by units and dates next to the names
	 * (a desktop). `"chips"` — a row over the fields of the bounds, scrolling sideways (a phone): a
	 * narrow screen has no room for the column.
	 */
	layout: "column" | "chips";
	/** The choice of a period: the picker shows its dates in the fields and in the calendar */
	onSelect: (period: SemanticPeriod) => void;
}

/** Splits the periods into groups by units, keeping their order. */
function groupByUnit(periods: readonly SemanticPeriod[]): SemanticPeriod[][] {
	const groups: SemanticPeriod[][] = [];
	for (const period of periods) {
		const current = groups[groups.length - 1];
		// A group is created with its first period, so it is never empty.
		if (current && SEMANTIC_PERIOD_GROUP[current[0]!] === SEMANTIC_PERIOD_GROUP[period]) {
			current.push(period);
		} else {
			groups.push([period]);
		}
	}
	return groups;
}

/**
 * Scrolls the list so that the selected period is seen: the row of chips sideways, the column
 * down. It moves only the list itself, not the page or the sheet, and only if the selected one is
 * not wholly seen: a click on a visible item doesn't jerk the list.
 */
function revealSelected(container: HTMLElement | null, axis: "x" | "y"): void {
	const active = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
	if (!container || !active) return;
	const box = container.getBoundingClientRect();
	const item = active.getBoundingClientRect();
	if (axis === "x" && (item.left < box.left || item.right > box.right)) {
		container.scrollLeft += item.left - box.left - (box.width - item.width) / 2;
	}
	if (axis === "y" && (item.top < box.top || item.bottom > box.bottom)) {
		container.scrollTop += item.top - box.top - (box.height - item.height) / 2;
	}
}

/**
 * The list of semantic periods in the panel of `DateTimeRangePicker`.
 *
 * A click only chooses a period in the draft: the value goes out on "Apply", as a pair of dates
 * does.
 */
export function SemanticPeriodList({
	periods,
	selected,
	today,
	layout,
	onSelect,
}: SemanticPeriodListProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const title = t("dateTimeRangePicker.periods");
	const chipsRef = useRef<HTMLFieldSetElement>(null);
	const columnRef = useRef<HTMLElement>(null);

	// When the panel opens, the selected period may be beyond the edge of the list: "This week" is
	// the fourth chip on a phone, "This year" is under the scroll in the column.
	useEffect(() => {
		if (!selected) return;
		if (layout === "chips") revealSelected(chipsRef.current, "x");
		else revealSelected(columnRef.current, "y");
	}, [selected, layout]);

	if (layout === "chips") {
		return (
			<fieldset
				ref={chipsRef}
				aria-label={title}
				className="flex gap-2 overflow-x-auto pb-1 m-0 p-0 border-0 min-w-0"
			>
				{periods.map((period) => {
					const active = period === selected;
					return (
						<button
							key={period}
							type="button"
							{...pressable("item")}
							aria-pressed={active}
							onClick={() => onSelect(period)}
							className={cn(
								"shrink-0 h-8 px-3 rounded-pill text-sm whitespace-nowrap transition-colors cursor-pointer",
								"outline-none focus-visible:ring-2 focus-visible:ring-primary",
								active
									? "bg-primary text-on-primary font-semibold"
									: "bg-surface-container-lowest text-on-surface ring-1 ring-inset ring-outline-variant hover:bg-surface-container",
							)}
						>
							{t(SEMANTIC_PERIOD_LABEL_KEYS[period])}
						</button>
					);
				})}
			</fieldset>
		);
	}

	return (
		// The place the column is put in sets its height and width: in the picker, the height of the
		// calendar, and a long list scrolls rather than stretching the panel past the edge of the
		// window.
		<nav
			ref={columnRef}
			aria-label={title}
			className="w-full h-full overflow-y-auto flex flex-col pr-3 border-r"
		>
			<span className="px-2.5 pb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-on-surface-variant select-none">
				{title}
			</span>
			{groupByUnit(periods).map((group, index) => (
				<div key={group[0]} className={cn("flex flex-col py-1", index > 0 && "border-t")}>
					{group.map((period) => {
						const active = period === selected;
						const { from, to } = semanticPeriodDays(period, today);
						return (
							<button
								key={period}
								type="button"
								{...pressable("item")}
								aria-pressed={active}
								onClick={() => onSelect(period)}
								className={cn(
									"flex items-baseline justify-between gap-3 px-2.5 py-1 rounded-control text-sm text-left transition-colors cursor-pointer",
									"outline-none focus-visible:ring-2 focus-visible:ring-primary",
									active
										? "bg-primary-container text-on-primary-container font-semibold"
										: "text-on-surface hover:bg-surface-container",
								)}
							>
								<span className="whitespace-nowrap">{t(SEMANTIC_PERIOD_LABEL_KEYS[period])}</span>
								<span
									className={cn(
										"text-xs tabular-nums whitespace-nowrap",
										active ? "text-on-primary-container" : "text-on-surface-variant",
									)}
								>
									{formatPeriodDays(from, to, today)}
								</span>
							</button>
						);
					})}
				</div>
			))}
		</nav>
	);
}
