import { useTranslation } from "@verstat/i18n";
import type { PlainDate } from "@verstat/values";
import { useMemo, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ExampleValue } from "../../../showcase/ExampleValue";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import { CalendarGridPreview } from "./calendar-grid/CalendarGridPreview";
import { ControlledMonthExample } from "./calendar-grid/ControlledMonthExample";
import {
	type CalendarMode,
	type CalendarSelection,
	EMPTY_SELECTION,
	selectedValue,
} from "./calendar-grid/calendar-days";
import { BirthDateField } from "./date-picker/BirthDateField";

export default function CalendarGridStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const [selection, setSelection] = useState<CalendarSelection>(EMPTY_SELECTION);
	const [birthDate, setBirthDate] = useState<PlainDate | null>(null);

	// The prop `locale` is not on the showcase: the grid takes its language from
	// DateFormatterProvider, which on the site is the language of the interface, so switching the
	// language of the site switches the grid too.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "mode",
				type: "select",
				label: "mode",
				options: ["single", "multiple", "range"],
				defaultValue: "single",
			},
			{
				name: "numberOfMonths",
				type: "select",
				label: "numberOfMonths",
				options: ["1", "2"],
				defaultValue: "1",
			},
			{
				name: "showOutsideDays",
				type: "switch",
				label: "showOutsideDays",
				defaultValue: true,
			},
			{
				name: "showTodayButton",
				type: "switch",
				label: "showTodayButton",
				defaultValue: true,
			},
			{
				name: "bounded",
				type: "switch",
				label: t("calendarGrid.controls.bounds"),
				defaultValue: false,
			},
			{
				name: "weekends",
				type: "switch",
				label: t("calendarGrid.controls.weekends"),
				defaultValue: false,
			},
			{
				name: "pastOnly",
				type: "switch",
				label: t("calendarGrid.controls.pastOnly"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="CalendarGrid"
				lead={<InlineText text={t("calendarGrid.lead")} />}
				component="calendar-grid"
			/>

			<ComponentShowcase
				title="CalendarGrid"
				description={t("calendarGrid.description")}
				controls={controls}
				renderPreview={(props) => (
					<CalendarGridPreview
						settings={props}
						selection={selection}
						onSelectionChange={setSelection}
					/>
				)}
				renderValue={(props) => ({
					selected: selectedValue(props.mode as CalendarMode, selection),
				})}
			/>

			<ShowcasePanel title={t("calendarGrid.month.title")} lead={t("calendarGrid.month.lead")}>
				<ControlledMonthExample />
			</ShowcasePanel>

			<ShowcasePanel
				title={t("calendarGrid.edges.title")}
				lead={t("calendarGrid.edges.lead")}
				className="max-w-sm space-y-2"
			>
				<BirthDateField
					label={t("calendarGrid.edges.field")}
					value={birthDate}
					onChange={setBirthDate}
				/>
				<ExampleValue name="value" value={birthDate} />
			</ShowcasePanel>

			<StandNotes
				title={t("calendarGrid.notes.title")}
				notes={[
					t("calendarGrid.notes.value"),
					t("calendarGrid.notes.overlay"),
					t("calendarGrid.notes.bounds"),
					t("calendarGrid.notes.today"),
					t("calendarGrid.notes.swipe"),
				]}
			/>
		</div>
	);
}
