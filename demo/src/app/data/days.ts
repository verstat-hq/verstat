import { useTranslation } from "@verstat/i18n";
import { addDaysToPlainDate, type PlainDate } from "@verstat/values";
import { useMemo } from "react";
import { useWorkshop } from "./store";

/** A day in words: "Today", "Tomorrow", or "Sunday, 27 December". */
export function useDayName(): (date: PlainDate) => string {
	const { t, i18n } = useTranslation();
	const { today } = useWorkshop();

	return useMemo(() => {
		const near = new Map<string, string>([
			[addDaysToPlainDate(today, -1), t("yesterday")],
			[today, t("today")],
			[addDaysToPlainDate(today, 1), t("tomorrow")],
		]);
		// A plain date is a day of a calendar, not a moment: it is read at noon of UTC, in UTC.
		const format = new Intl.DateTimeFormat(i18n.language, {
			weekday: "long",
			day: "numeric",
			month: "long",
			timeZone: "UTC",
		});
		return (date) => {
			const name = near.get(date);
			if (name) return name;
			const text = format.format(new Date(`${date}T12:00:00Z`));
			return text.charAt(0).toLocaleUpperCase(i18n.language) + text.slice(1);
		};
	}, [t, i18n.language, today]);
}
