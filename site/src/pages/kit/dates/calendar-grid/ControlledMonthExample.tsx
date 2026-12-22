import { useTranslation } from "@verstat/i18n";
import { Button, CalendarGrid } from "@verstat/ui";
import { useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";
import { shiftMonth, toDayString, toMonthString } from "./calendar-days";

/**
 * The month of the grid is driven from outside: the buttons move it through `month`, and the grid
 * reports its own navigation back through `onMonthChange`.
 */
export function ControlledMonthExample(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const [month, setMonth] = useState<Date>(() => shiftMonth(new Date(), 0));
	const [selected, setSelected] = useState<Date | undefined>(undefined);

	return (
		<div className="flex flex-col items-start gap-3">
			<div className="flex flex-wrap gap-2">
				<Button variant="outlined" size="sm" onClick={() => setMonth(shiftMonth(month, -12))}>
					{t("calendarGrid.month.yearBack")}
				</Button>
				<Button variant="outlined" size="sm" onClick={() => setMonth(shiftMonth(month, 12))}>
					{t("calendarGrid.month.yearForward")}
				</Button>
				<Button variant="text" size="sm" onClick={() => setMonth(shiftMonth(new Date(), 0))}>
					{t("calendarGrid.month.current")}
				</Button>
			</div>

			<div className="inline-block max-w-full overflow-x-auto rounded-container border border-outline-variant bg-surface p-2">
				<CalendarGrid
					mode="single"
					month={month}
					onMonthChange={setMonth}
					selected={selected}
					onSelect={(day: Date | undefined) => setSelected(day)}
					showTodayButton={false}
				/>
			</div>

			<div className="flex flex-wrap gap-2">
				<ExampleValue name="month" value={toMonthString(month)} />
				<ExampleValue name="selected" value={selected ? toDayString(selected) : undefined} />
			</div>
		</div>
	);
}
