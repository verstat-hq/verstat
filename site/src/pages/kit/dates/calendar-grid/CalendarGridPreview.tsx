import { CalendarGrid } from "@verstat/ui";
import { useMemo } from "react";
import {
	type CalendarMode,
	type CalendarSelection,
	disabledDays,
	shiftMonth,
} from "./calendar-days";

export interface CalendarGridPreviewProps {
	/** The values of the settings of the showcase. */
	settings: Record<string, unknown>;
	/** The selection by modes: it lives on the page, so that the block of the value shows it. */
	selection: CalendarSelection;
	onSelectionChange: (selection: CalendarSelection) => void;
}

/**
 * The grid of the showcase. Three branches instead of one: the props of `react-day-picker` are a
 * union by `mode`, and each mode has its own form of `selected` and `onSelect`.
 */
export function CalendarGridPreview({
	settings,
	selection,
	onSelectionChange,
}: CalendarGridPreviewProps): React.ReactElement {
	const mode = settings.mode as CalendarMode;
	const bounded = Boolean(settings.bounded);

	// The edges of the range: two months each way from the current one.
	const bounds = useMemo(() => {
		const today = new Date();
		return { startMonth: shiftMonth(today, -2), endMonth: shiftMonth(today, 2) };
	}, []);

	const shared = {
		numberOfMonths: Number(settings.numberOfMonths) || 1,
		showOutsideDays: Boolean(settings.showOutsideDays),
		showTodayButton: Boolean(settings.showTodayButton),
		startMonth: bounded ? bounds.startMonth : undefined,
		endMonth: bounded ? bounds.endMonth : undefined,
		disabled: disabledDays(Boolean(settings.weekends), Boolean(settings.pastOnly)),
	};

	// The grid brings its month within the edges when it mounts, while here the edges are turned on
	// by a setting after that: the key builds the grid anew.
	const key = `${mode}:${bounded}`;

	return (
		<div className="inline-block max-w-full overflow-x-auto rounded-container border border-outline-variant bg-surface p-2">
			{mode === "multiple" ? (
				<CalendarGrid
					key={key}
					mode="multiple"
					selected={selection.multiple}
					onSelect={(days: Date[] | undefined) =>
						onSelectionChange({ ...selection, multiple: days })
					}
					{...shared}
				/>
			) : mode === "range" ? (
				<CalendarGrid
					key={key}
					mode="range"
					selected={selection.range}
					onSelect={(range) => onSelectionChange({ ...selection, range })}
					{...shared}
				/>
			) : (
				<CalendarGrid
					key={key}
					mode="single"
					selected={selection.single}
					onSelect={(day: Date | undefined) => onSelectionChange({ ...selection, single: day })}
					{...shared}
				/>
			)}
		</div>
	);
}
