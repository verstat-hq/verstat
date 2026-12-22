import { useTranslation } from "@verstat/i18n";
import { Input, SegmentedControl, useMoneyFormatter } from "@verstat/ui";
import {
	addMoney,
	formatMoney,
	minorToMoney,
	moneyToMinor,
	multiplyMoney,
	subtractMoney,
	sumMoney,
	zPrice,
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
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";

// The code of the samples is not translated: it is one for both languages. Each result after a
// call is what the call gives here, on the code of this release, so a sample can't drift from it.

const SAMPLE = [
	`0.1 + 0.2; // ${0.1 + 0.2}`,
	`addMoney("0.10", "0.20"); // ${JSON.stringify(addMoney("0.10", "0.20"))}`,
	"",
	`zPrice.parse("800.5"); // ${JSON.stringify(zPrice.parse("800.5"))}`,
	`zPrice.safeParse("-5").success; // ${zPrice.safeParse("-5").success}`,
	"",
	`addMoney("800.50", "199.50"); // ${JSON.stringify(addMoney("800.50", "199.50"))}`,
	`subtractMoney("800.50", "1000"); // ${JSON.stringify(subtractMoney("800.50", "1000"))}`,
	`sumMoney(["800.50", "0.10", "0.20"]); // ${JSON.stringify(sumMoney(["800.50", "0.10", "0.20"]))}`,
	`multiplyMoney("800.50", 1.5); // ${JSON.stringify(multiplyMoney("800.50", 1.5))}`,
	"",
	`moneyToMinor("800.50"); // ${JSON.stringify(moneyToMinor("800.50"))}`,
	`minorToMoney(80050); // ${JSON.stringify(minorToMoney(80050))}`,
	`moneyToMinor("800.00", "JPY"); // ${JSON.stringify(moneyToMinor("800.00", "JPY"))}`,
	`minorToMoney(1234, "KWD"); // ${JSON.stringify(minorToMoney(1234, "KWD"))}`,
	"",
	`formatMoney("800.50", { currency: "EUR", locale: "en" }); // ${JSON.stringify(formatMoney("800.50", { currency: "EUR", locale: "en" }))}`,
	`formatMoney("800.00", { currency: "JPY", locale: "en" }); // ${JSON.stringify(formatMoney("800.00", { currency: "JPY", locale: "en" }))}`,
].join("\n");

/** Currencies with two, none and three digits after the point. */
const CURRENCIES = ["UAH", "EUR", "JPY", "KWD"] as const;

export default function MoneyArticle(): React.ReactElement {
	const { t } = useTranslation("valuesMoney");
	// The currency of this site and the language of the interface, as the kit's formatter takes them.
	const { currency: siteCurrency, locale, formatPrice } = useMoneyFormatter();
	const [amount, setAmount] = useState("800.5");
	const [currency, setCurrency] = useState<string>(CURRENCIES[0]);

	const q = (value: unknown): string => JSON.stringify(value);
	const parsed = zPrice.safeParse(amount);
	const check = [
		parsed.success
			? `zPrice.safeParse(${q(amount)}).data; // ${q(parsed.data)}`
			: `zPrice.safeParse(${q(amount)}).error.issues[0].message; // ${q(parsed.error.issues[0]?.message)}`,
		`moneyToMinor(${q(amount)}, ${q(currency)}); // ${q(moneyToMinor(amount, currency))}`,
		`formatMoney(${q(amount)}, { currency: ${q(currency)}, locale: ${q(locale)} }); // ${q(formatMoney(amount, { currency, locale }))}`,
		"",
		`// the kit's formatter, in the currency of this site, ${siteCurrency}`,
		`formatPrice(${q(amount)}); // ${q(formatPrice(amount))}`,
	].join("\n");

	return (
		<ArticlePage title={t("money.title")} lead={t("money.lead")}>
			<ArticleSection title={t("money.value.title")}>
				<Prose text={t("money.value.string")} />
				<Prose text={t("money.value.currency")} />
				<Prose text={t("money.value.transport")} />
			</ArticleSection>

			<ArticleSection title={t("money.schema.title")}>
				<Prose text={t("money.schema.price")} />
				<Prose text={t("money.schema.currency")} />
			</ArticleSection>

			<ArticleSection title={t("money.math.title")}>
				<Prose text={t("money.math.arithmetic")} />
				<Prose text={t("money.math.map")} />
				<Prose text={t("money.math.sample")} />
				<CodeBlock code={SAMPLE} />
				<Prose text={t("money.math.format")} />
				<ShowcasePanel
					title={t("money.check.title")}
					lead={t("money.check.lead")}
					className="space-y-4"
				>
					<div className="grid gap-4 sm:grid-cols-2">
						<Input
							label={t("money.check.amount")}
							inputMode="decimal"
							value={amount}
							onChange={(event) => setAmount(event.target.value)}
						/>
						<SegmentedControl
							label={t("money.check.currency")}
							items={CURRENCIES.map((value) => ({ value, label: value }))}
							itemValue="value"
							itemLabel="label"
							value={currency}
							onChange={(next: string) => setCurrency(next)}
						/>
					</div>
					<CodeBlock code={check} />
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("money.input.title")}>
				<Prose text={t("money.input.control")} />
			</ArticleSection>

			<ArticleSection title={t("money.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/kit/input/number-input", label: t("money.next.numberInput") },
						{ to: "/values/dates", label: t("money.next.dates") },
						{ to: "/values/other", label: t("money.next.other") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/values/docs/values.md", "values")}>
							<InlineText text={t("money.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
