import { useTranslation } from "@verstat/i18n";
import { DateTimePicker, Select, useDateFormatter } from "@verstat/ui";
import {
	addMonthsToPlainMonth,
	type DateFormatPreset,
	dayRangeToUtc,
	formatDateInZone,
	formatDurationHuman,
	type IsoDateTime,
	isoDurationToMs,
	isoWeekOfPlainDate,
	todayInZone,
	toIsoDateTime,
	utcToZonedParts,
	zIsoDuration,
	zonedWallTimeToUtc,
} from "@verstat/values";
import { useState } from "react";
import { sourceUrl } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";

// The code of the samples is not translated: it is one for both languages. Each result after a
// call is what the call gives here, on the code of this release, so a sample can't drift from it.

const SAMPLE = [
	"// a time on the wall clock of a zone -> a moment, and back",
	`zonedWallTimeToUtc("2026-07-23", "14:30", "Europe/Kyiv"); // ${JSON.stringify(zonedWallTimeToUtc("2026-07-23", "14:30", "Europe/Kyiv"))}`,
	`utcToZonedParts("2026-07-23T11:30:00.000Z", "Europe/Kyiv"); // ${JSON.stringify(utcToZonedParts("2026-07-23T11:30:00.000Z", "Europe/Kyiv"))}`,
	`todayInZone("Europe/Kyiv"); // ${JSON.stringify(todayInZone("Europe/Kyiv"))}`,
	"",
	"// two calendar days -> the bounds of a query",
	'dayRangeToUtc("2026-07-01", "2026-07-31", "Europe/Kyiv");',
	`// ${JSON.stringify(dayRangeToUtc("2026-07-01", "2026-07-31", "Europe/Kyiv"))}`,
	"",
	`isoWeekOfPlainDate("2027-01-03"); // ${JSON.stringify(isoWeekOfPlainDate("2027-01-03"))}`,
	`addMonthsToPlainMonth("2026-12", 1); // ${JSON.stringify(addMonthsToPlainMonth("2026-12", 1))}`,
	`zIsoDuration.parse("PT90M"); // ${JSON.stringify(zIsoDuration.parse("PT90M"))}`,
	`isoDurationToMs("PT1H30M"); // ${JSON.stringify(isoDurationToMs("PT1H30M"))}`,
	"",
	'formatDateInZone("2026-07-23T11:30:00.000Z", {',
	'\ttimeZone: "Europe/Kyiv",',
	'\tlocale: "en",',
	'\tpreset: "dateTime",',
	`}); // ${JSON.stringify(formatDateInZone("2026-07-23T11:30:00.000Z", { timeZone: "Europe/Kyiv", locale: "en", preset: "dateTime" }))}`,
	`formatDurationHuman("PT1H30M", "en"); // ${JSON.stringify(formatDurationHuman("PT1H30M", "en"))}`,
].join("\n");

/** The zones of the clocks: two with summer time, changed on different days, and one without. */
const ZONES = ["Europe/Kyiv", "America/New_York", "Asia/Tokyo"] as const;

const PRESETS: readonly DateFormatPreset[] = [
	"shortDate",
	"mediumDate",
	"fullDate",
	"shortTime",
	"dateTime",
	"dayTime",
	"relative",
];

export default function DatesArticle(): React.ReactElement {
	const { t } = useTranslation("valuesDates");
	// The language of the interface, as the kit's formatter takes it.
	const { locale } = useDateFormatter();
	const [zone, setZone] = useState<string>(ZONES[0]);
	const [moment, setMoment] = useState<IsoDateTime | null>(
		toIsoDateTime("2026-07-23T11:30:00.000Z"),
	);

	const clock = [
		`const moment = ${JSON.stringify(moment)};`,
		...ZONES.map(
			(each) =>
				`utcToZonedParts(moment, ${JSON.stringify(each)}); // ${JSON.stringify(utcToZonedParts(moment, each))}`,
		),
	].join("\n");

	const presets = [
		`// formatDateInZone(moment, { timeZone: ${JSON.stringify(zone)}, locale: ${JSON.stringify(locale)}, preset })`,
		...PRESETS.map(
			(preset) =>
				`${`${preset}:`.padEnd(12)}${JSON.stringify(formatDateInZone(moment, { timeZone: zone, locale, preset }))}`,
		),
	].join("\n");

	return (
		<ArticlePage title={t("dates.title")} lead={t("dates.lead")}>
			<ArticleSection title={t("dates.types.title")}>
				<ProseList
					items={[
						t("dates.types.plainDate"),
						t("dates.types.isoDateTime"),
						t("dates.types.timeString"),
						t("dates.types.isoDuration"),
						t("dates.types.isoWeek"),
						t("dates.types.plainMonth"),
					]}
				/>
				<Prose text={t("dates.types.wire")} />
			</ArticleSection>

			<ArticleSection title={t("dates.zone.title")}>
				<Prose text={t("dates.zone.edges")} />
				<ProseList
					items={[
						t("dates.zone.wallTime"),
						t("dates.zone.today"),
						t("dates.zone.range"),
						t("dates.zone.period"),
					]}
				/>
				<Prose text={t("dates.zone.calendar")} />
				<Prose text={t("dates.zone.sample")} />
				<CodeBlock code={SAMPLE} />
				<ShowcasePanel
					title={t("dates.clock.title")}
					lead={t("dates.clock.lead")}
					className="space-y-4"
				>
					<div className="grid gap-4 sm:grid-cols-2">
						<Select
							label={t("dates.clock.zone")}
							items={ZONES.map((value) => ({ value, label: value }))}
							itemValue="value"
							itemLabel="label"
							value={zone}
							onChange={(next: string) => setZone(next)}
						/>
						<DateTimePicker
							label={t("dates.clock.moment")}
							timeZone={zone}
							value={moment}
							onChange={setMoment}
						/>
					</div>
					<CodeBlock code={clock} />
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("dates.format.title")}>
				<Prose text={t("dates.format.function")} />
				<CodeBlock code={presets} />
				<Prose text={t("dates.format.duration")} />
				<Prose text={t("dates.format.react")} />
				<Prose text={t("dates.format.device")} />
			</ArticleSection>

			<ArticleSection title={t("dates.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/kit/dates/date-picker", label: t("dates.next.datePicker") },
						{ to: "/kit/dates/date-time-picker", label: t("dates.next.dateTimePicker") },
						{
							to: "/kit/dates/date-time-range-picker",
							label: t("dates.next.dateTimeRangePicker"),
						},
						{ to: "/kit/dates/time-picker", label: t("dates.next.timePicker") },
						{ to: "/kit/dates/duration-picker", label: t("dates.next.durationPicker") },
						{ to: "/values/money", label: t("dates.next.money") },
						{ to: "/values/other", label: t("dates.next.other") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/values/docs/values.md", "values")}>
							<InlineText text={t("dates.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/values/docs/device-time-zone.md", "values")}>
							<InlineText text={t("dates.next.deviceTimeZone")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
