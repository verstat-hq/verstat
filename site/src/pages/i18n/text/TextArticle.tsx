import { Trans, useTranslation } from "@verstat/i18n";
import { sourceUrl } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { Prose } from "../../../article/Prose";

// The code of the samples is not translated: it is one for both languages.

const TYPES_SAMPLE = `// i18next.d.ts: the type of the English dictionaries gives the keys their types
import type { resources } from "./config";

declare module "i18next" {
	interface CustomTypeOptions {
		defaultNS: "common";
		resources: { [Ns in keyof typeof resources]: (typeof resources)[Ns]["en"] };
	}
}`;

const ERROR_SAMPLE = `const { t } = useTranslation("repair");

t("title"); // the text of the key in the dictionary of repair
t("titel"); // a compile error: the dictionary of repair has no such key`;

const q = (value: unknown): string => JSON.stringify(value) ?? "undefined";

/** A frame around what a page draws of a string, apart from the text of the page. */
function Drawn({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<div className="rounded-control border border-outline-variant px-4 py-3 text-on-surface">
			{children}
		</div>
	);
}

export default function TextArticle(): React.ReactElement {
	// The page's own namespace first, and the kit's, for the sample of a key of another namespace.
	const { t, i18n } = useTranslation(["i18nText", "ui"]);
	const language = i18n.resolvedLanguage ?? i18n.language;

	const live = [
		'const { t } = useTranslation(["i18nText", "ui"]);',
		"",
		`i18n.getResource(${q(language)}, "i18nText", "text.hook.done");`,
		`// ${q(i18n.getResource(language, "i18nText", "text.hook.done"))}`,
		`t("text.hook.done", { done: 3, total: 5 }); // ${q(t("text.hook.done", { done: 3, total: 5 }))}`,
		`t("ui:close"); // ${q(t("ui:close"))}`,
	].join("\n");

	return (
		<ArticlePage title={t("text.title")} lead={t("text.lead")}>
			<ArticleSection title={t("text.hook.title")}>
				<Prose text={t("text.hook.what")} />
				<Prose text={t("text.hook.values")} />
				<Prose text={t("text.hook.live")} />
				<CodeBlock code={live} />
			</ArticleSection>

			<ArticleSection title={t("text.trans.title")}>
				<Prose text={t("text.trans.what")} />
				<Prose text={t("text.trans.live")} />
				<CodeBlock code={q(i18n.getResource(language, "i18nText", "text.trans.sample"))} />
				<Drawn>
					<Trans
						t={t}
						i18nKey="text.trans.sample"
						components={{ strong: <strong />, em: <em /> }}
					/>
				</Drawn>
			</ArticleSection>

			<ArticleSection title={t("text.types.title")}>
				<Prose text={t("text.types.how")} />
				<CodeBlock code={TYPES_SAMPLE} />
				<Prose text={t("text.types.error")} />
				<CodeBlock code={ERROR_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("text.site.title")}>
				<Prose text={t("text.site.how")} />
				<Prose text={t("text.site.raw")} />
				<CodeBlock code={t("text.site.sample")} />
				<Prose text={t("text.site.drawn")} />
				<Drawn>
					<InlineText text={t("text.site.sample")} />
				</Drawn>
			</ArticleSection>

			<ArticleSection title={t("text.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/i18n/dictionaries", label: t("text.next.dictionaries") },
						{ to: "/i18n/languages", label: t("text.next.languages") },
						{ to: "/i18n/rules", label: t("text.next.rules") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/i18n/docs/i18n.md", "i18n")}>
							<InlineText text={t("text.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("site/src/article/InlineText.tsx")}>
							<InlineText text={t("text.next.inlineText")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
