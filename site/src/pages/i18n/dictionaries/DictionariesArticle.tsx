import { buildResources, useTranslation } from "@verstat/i18n";
import { NumberInput, uiLocales } from "@verstat/ui";
import { useState } from "react";
import { sourceUrl } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { Prose } from "../../../article/Prose";
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "../../../i18n/config";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";

// The code of the samples is not translated: it is one for both languages. Each result after a
// call is what the call gives here, on the code of this release, so a sample can't drift from it.

const q = (value: unknown): string => JSON.stringify(value) ?? "undefined";

const FILES_SAMPLE = `src/i18n/
	config.ts           // the one call of setupI18n
	locales/
		en/common.json    // the keys every module shares
		en/repair.json    // the keys of the module of repairs
		uk/common.json
		uk/repair.json`;

const LANGUAGES = [...SUPPORTED_LANGUAGES];

const BUILD_SAMPLE = [
	`Object.keys(uiLocales); // ${q(Object.keys(uiLocales))}`,
	"",
	"Object.keys(",
	"\tbuildResources({",
	`\t\tsupportedLngs: ${q(LANGUAGES)},`,
	`\t\tdefaultLng: ${q(DEFAULT_LANGUAGE)},`,
	`\t\tfallbackLng: ${q(DEFAULT_LANGUAGE)},`,
	'\t\tnamespaces: [{ ns: "ui", resources: uiLocales }],',
	"\t}),",
	`); // ${q(
		Object.keys(
			buildResources({
				supportedLngs: LANGUAGES,
				defaultLng: DEFAULT_LANGUAGE,
				fallbackLng: DEFAULT_LANGUAGE,
				namespaces: [{ ns: "ui", resources: uiLocales }],
			}),
		),
	)}`,
].join("\n");

/** The refusal of a namespace whose Ukrainian dictionary was forgotten. */
function refusal(): string {
	try {
		buildResources({
			supportedLngs: LANGUAGES,
			defaultLng: DEFAULT_LANGUAGE,
			fallbackLng: DEFAULT_LANGUAGE,
			namespaces: [{ ns: "repair", resources: { en: { title: "Repairs" } } }],
		});
		return "// no refusal";
	} catch (error) {
		return `// ${String(error)}`;
	}
}

const REFUSAL_SAMPLE = [
	"buildResources({",
	`\tsupportedLngs: ${q(LANGUAGES)},`,
	`\tdefaultLng: ${q(DEFAULT_LANGUAGE)},`,
	`\tfallbackLng: ${q(DEFAULT_LANGUAGE)},`,
	'\tnamespaces: [{ ns: "repair", resources: { en: { title: "Repairs" } } }],',
	"});",
	refusal(),
].join("\n");

export default function DictionariesArticle(): React.ReactElement {
	const { t, i18n } = useTranslation("i18nDictionaries");
	const [count, setCount] = useState(5);

	const language = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;
	const phrase = t("dictionaries.plural.repairs", { count });
	const plural = [
		`new Intl.PluralRules(${q(language)}).select(${count}); // ${q(new Intl.PluralRules(language).select(count))}`,
		`t("dictionaries.plural.repairs", { count: ${count} }); // ${q(phrase)}`,
	].join("\n");

	return (
		<ArticlePage title={t("dictionaries.title")} lead={t("dictionaries.lead")}>
			<ArticleSection title={t("dictionaries.namespaces.title")}>
				<Prose text={t("dictionaries.namespaces.files")} />
				<CodeBlock code={FILES_SAMPLE} />
				<Prose text={t("dictionaries.namespaces.resource")} />
				<Prose text={t("dictionaries.namespaces.site")} />
			</ArticleSection>

			<ArticleSection title={t("dictionaries.packages.title")}>
				<Prose text={t("dictionaries.packages.ui")} />
				<Prose text={t("dictionaries.packages.build")} />
				<CodeBlock code={BUILD_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("dictionaries.refusal.title")}>
				<Prose text={t("dictionaries.refusal.start")} />
				<CodeBlock code={REFUSAL_SAMPLE} className="whitespace-pre-wrap break-words" />
				<Prose text={t("dictionaries.refusal.keys")} />
			</ArticleSection>

			<ArticleSection title={t("dictionaries.plural.title")}>
				<Prose text={t("dictionaries.plural.suffixes")} />
				<Prose text={t("dictionaries.plural.kit")} />
				<ShowcasePanel
					title={t("dictionaries.plural.tryTitle")}
					lead={t("dictionaries.plural.tryLead")}
					className="space-y-4"
				>
					<NumberInput
						label={t("dictionaries.plural.count")}
						multipleOf={1}
						min={0}
						value={count}
						onChange={(next) => setCount(next ?? 0)}
					/>
					<p className="font-semibold text-lg text-on-surface">{phrase}</p>
					<CodeBlock code={plural} />
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("dictionaries.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/i18n/languages", label: t("dictionaries.next.languages") },
						{ to: "/i18n/text", label: t("dictionaries.next.text") },
						{ to: "/i18n/rules", label: t("dictionaries.next.rules") },
						{ to: "/kit/input/form-section", label: t("dictionaries.next.formSection") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/i18n/docs/i18n.md")}>
							<InlineText text={t("dictionaries.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
