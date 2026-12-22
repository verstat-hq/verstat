import { useTranslation } from "@verstat/i18n";
import { Input, Select, useDateFormatter } from "@verstat/ui";
import {
	SEMANTIC_PERIODS,
	SemanticPeriod,
	semanticPeriodDays,
	semanticPeriodToUtc,
	todayInZone,
	zCountryCode,
	zCurrencyCode,
	zHexColor,
	zPhoneNumber,
	zSemanticPeriod,
	zTimeZone,
	zWeightKg,
} from "@verstat/values";
import { useState } from "react";
import { z } from "zod";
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

const q = (value: unknown): string => JSON.stringify(value);

/** The name of each period in the enum, by its key: `this_week` → `ThisWeek`. */
const MEMBERS: Readonly<Record<string, string>> = Object.fromEntries(
	Object.entries(SemanticPeriod).map(([member, key]) => [key, member]),
);

const zProductCurrency = zCurrencyCode.pipe(z.enum(["UAH", "KZT"]));

const NARROW_SAMPLE = [
	'import { zCurrencyCode } from "@verstat/values";',
	'import { z } from "zod";',
	"",
	'const zProductCurrency = zCurrencyCode.pipe(z.enum(["UAH", "KZT"]));',
	"",
	`zProductCurrency.safeParse("UAH").success; // ${zProductCurrency.safeParse("UAH").success}`,
	`zProductCurrency.safeParse("EUR").success; // ${zProductCurrency.safeParse("EUR").success}`,
].join("\n");

interface Checked {
	readonly schema: z.ZodType;
	/** The value the field starts with when the schema is chosen. */
	readonly example: string;
	/** The schema takes a number, so the text of the field is read as one. */
	readonly numeric?: boolean;
}

/** The schemas of this page, by their names in the package. The phone number is a fictional one. */
const SCHEMAS: Readonly<Record<string, Checked>> = {
	zCountryCode: { schema: zCountryCode, example: "UA" },
	zCurrencyCode: { schema: zCurrencyCode, example: "UAH" },
	zTimeZone: { schema: zTimeZone, example: "Europe/Kyiv" },
	zPhoneNumber: { schema: zPhoneNumber, example: "+15555550123" },
	zHexColor: { schema: zHexColor, example: "#1A73E8" },
	zWeightKg: { schema: zWeightKg, example: "2.5", numeric: true },
	zSemanticPeriod: { schema: zSemanticPeriod, example: "this_week" },
};

/** What a schema answers for a value, as the lines of code that read it. */
function checkLines(name: string, text: string): string {
	const checked = SCHEMAS[name] as Checked;
	const value = checked.numeric ? Number(text) : text;
	const result = checked.schema.safeParse(value);

	return [
		// A number that isn't one is written as `NaN`, as code writes it, not as JSON's `null`.
		`const result = ${name}.safeParse(${typeof value === "number" ? String(value) : q(value)});`,
		`result.success; // ${result.success}`,
		result.success
			? `result.data; // ${q(result.data)}`
			: `result.error.issues[0].code; // ${q(result.error.issues[0]?.code)}`,
	].join("\n");
}

export default function OtherValuesArticle(): React.ReactElement {
	const { t } = useTranslation("valuesOther");
	// The zone of this site, as the kit's formatter takes it.
	const { timeZone } = useDateFormatter();
	const [schemaName, setSchemaName] = useState("zCountryCode");
	const [text, setText] = useState(SCHEMAS.zCountryCode?.example ?? "");

	const today = todayInZone(timeZone);
	const periods = [
		`const today = todayInZone(${q(timeZone)}); // ${q(today)}`,
		"",
		...SEMANTIC_PERIODS.map(
			(period) =>
				`semanticPeriodDays(SemanticPeriod.${MEMBERS[period]}, today); // ${q(semanticPeriodDays(period, today))}`,
		),
		"",
		`semanticPeriodToUtc(SemanticPeriod.ThisWeek, ${q(timeZone)});`,
		`// ${q(semanticPeriodToUtc(SemanticPeriod.ThisWeek, timeZone))}`,
	].join("\n");

	return (
		<ArticlePage title={t("other.title")} lead={t("other.lead")}>
			<ArticleSection title={t("other.periods.title")}>
				<Prose text={t("other.periods.what")} />
				<ProseList
					items={[t("other.periods.list"), t("other.periods.days"), t("other.periods.utc")]}
				/>
				<Prose text={t("other.periods.bounds")} />
				<Prose text={t("other.periods.live", { zone: timeZone })} />
				<CodeBlock code={periods} />
			</ArticleSection>

			<ArticleSection title={t("other.codes.title")}>
				<Prose text={t("other.codes.open")} />
				<Prose text={t("other.codes.schemas")} />
				<Prose text={t("other.codes.narrow")} />
				<CodeBlock code={NARROW_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("other.simple.title")}>
				<ProseList
					items={[t("other.simple.phone"), t("other.simple.color"), t("other.simple.weight")]}
				/>
				<ShowcasePanel
					title={t("other.check.title")}
					lead={t("other.check.lead")}
					className="space-y-4"
				>
					<div className="grid gap-4 sm:grid-cols-2">
						<Select
							label={t("other.check.schema")}
							items={Object.keys(SCHEMAS).map((value) => ({ value, label: value }))}
							itemValue="value"
							itemLabel="label"
							value={schemaName}
							onChange={(next: string) => {
								setSchemaName(next);
								setText(SCHEMAS[next]?.example ?? "");
							}}
						/>
						<Input
							label={t("other.check.value")}
							value={text}
							onChange={(event) => setText(event.target.value)}
						/>
					</div>
					<CodeBlock code={checkLines(schemaName, text)} />
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("other.tags.title")}>
				<Prose text={t("other.tags.domain")} />
				<Prose text={t("other.tags.codes")} />
			</ArticleSection>

			<ArticleSection title={t("other.next.title")}>
				<ArticleLinks
					links={[
						{
							to: "/kit/dates/date-time-range-picker",
							label: t("other.next.dateTimeRangePicker"),
						},
						{ to: "/kit/input/phone-input", label: t("other.next.phoneInput") },
						{ to: "/kit/input/color-picker", label: t("other.next.colorPicker") },
						{ to: "/values/dates", label: t("other.next.dates") },
						{ to: "/values/money", label: t("other.next.money") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/values/docs/values.md", "values")}>
							<InlineText text={t("other.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
