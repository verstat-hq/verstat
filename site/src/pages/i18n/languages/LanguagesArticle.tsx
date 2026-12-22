import {
	buildResources,
	getSupportedLanguages,
	toAppLanguage,
	useTranslation,
} from "@verstat/i18n";
import { Input, uiLocales } from "@verstat/ui";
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

// The code of the samples is not translated: it is one for both languages. The sample of the setup
// is a product in two languages with the kit's dictionary, set up the way this site sets itself up
// (`i18n/config.ts`), with neutral names of dictionaries.
const SETUP_SAMPLE = `import { AppLanguage, setupI18n } from "@verstat/i18n";
import { uiLocales } from "@verstat/ui";
import enCommon from "./locales/en/common.json";
import enRepair from "./locales/en/repair.json";
import ukCommon from "./locales/uk/common.json";
import ukRepair from "./locales/uk/repair.json";

export const resources = {
	// the dictionary of the kit, in every language it ships
	ui: uiLocales,
	// the dictionaries of the product, a namespace for each module
	common: { en: enCommon, uk: ukCommon },
	repair: { en: enRepair, uk: ukRepair },
} as const;

export default setupI18n({
	supportedLngs: [AppLanguage.Uk, AppLanguage.En],
	defaultLng: AppLanguage.Uk,
	fallbackLng: AppLanguage.En,
	namespaces: Object.entries(resources).map(([ns, nsResources]) => ({
		ns,
		resources: nsResources,
	})),
	defaultNS: "common",
});`;

const q = (value: unknown): string => JSON.stringify(value) ?? "undefined";

/** The resources as languages and their namespaces, the dictionaries themselves left out. */
function shapeOf(resources: ReturnType<typeof buildResources>): string {
	const languages = Object.entries(resources).map(
		([language, namespaces]) =>
			`${language}: { ${Object.keys(namespaces)
				.map((ns) => `${ns}: {…}`)
				.join(", ")} }`,
	);
	return `{ ${languages.join(", ")} }`;
}

/**
 * What the checks of the setup say of a code declared as the whole set, with the kit's dictionary:
 * `buildResources` runs them without setting i18next up, so the site's own setup stays as it is.
 */
function declare(code: string): string {
	let outcome: string;
	try {
		outcome = shapeOf(
			buildResources({
				supportedLngs: [code],
				defaultLng: code,
				fallbackLng: code,
				namespaces: [{ ns: "ui", resources: uiLocales }],
			}),
		);
	} catch (error) {
		outcome = String(error);
	}

	return [
		"buildResources({",
		`\tsupportedLngs: [${q(code)}],`,
		`\tdefaultLng: ${q(code)},`,
		`\tfallbackLng: ${q(code)},`,
		'\tnamespaces: [{ ns: "ui", resources: uiLocales }],',
		"});",
		`// ${outcome}`,
		"",
		`toAppLanguage(${q(code)}); // ${q(toAppLanguage(code))}`,
	].join("\n");
}

export default function LanguagesArticle(): React.ReactElement {
	const { t, i18n } = useTranslation("i18nLanguages");
	const [code, setCode] = useState("pt-BR");

	// Read at each render: the page renders again when the language changes.
	const screen = [
		`getSupportedLanguages(i18n); // ${q(getSupportedLanguages(i18n))}`,
		`i18n.resolvedLanguage; // ${q(i18n.resolvedLanguage)}`,
		`document.documentElement.lang; // ${q(document.documentElement.lang)}`,
	].join("\n");

	return (
		<ArticlePage title={t("languages.title")} lead={t("languages.lead")}>
			<ArticleSection title={t("languages.set.title")}>
				<Prose text={t("languages.set.open")} />
				<Prose text={t("languages.set.product")} />
			</ArticleSection>

			<ArticleSection title={t("languages.setup.title")}>
				<Prose text={t("languages.setup.lead")} />
				<CodeBlock code={SETUP_SAMPLE} />
				<ProseList
					items={[
						t("languages.setup.supported"),
						t("languages.setup.start"),
						t("languages.setup.namespaces"),
						t("languages.setup.defaultNs"),
						t("languages.setup.storage"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("languages.codes.title")}>
				<Prose text={t("languages.codes.alone")} />
				<Prose text={t("languages.codes.runtime")} />
				<ShowcasePanel
					title={t("languages.codes.tryTitle")}
					lead={t("languages.codes.tryLead")}
					className="space-y-4"
				>
					<Input
						label={t("languages.codes.code")}
						value={code}
						onChange={(event) => setCode(event.target.value)}
					/>
					{/* The error of a refusal is long: the block wraps it rather than scroll. */}
					<CodeBlock code={declare(code)} className="whitespace-pre-wrap break-words" />
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("languages.screen.title")}>
				<Prose text={t("languages.screen.supported")} />
				<Prose text={t("languages.screen.html")} />
				<CodeBlock code={screen} />
			</ArticleSection>

			<ArticleSection title={t("languages.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/i18n/dictionaries", label: t("languages.next.dictionaries") },
						{ to: "/i18n/text", label: t("languages.next.text") },
						{ to: "/i18n/rules", label: t("languages.next.rules") },
						{ to: "/kit/overlays/language-toggle", label: t("languages.next.languageToggle") },
						{ to: "/verstat/start", label: t("languages.next.start") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/i18n/docs/i18n.md", "i18n")}>
							<InlineText text={t("languages.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
