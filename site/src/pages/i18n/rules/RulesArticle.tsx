import { useTranslation } from "@verstat/i18n";
import { sourceUrl } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { Prose } from "../../../article/Prose";

/**
 * The rules of text of `@verstat/i18n`, in the order of their section in the document of the
 * package. A line each, in the site's own words: the full text and the reasons stay in the document
 * (docs/decisions/0056-framework-site.md, point 2). `rules.test.tsx` holds that the page has a rule
 * for every rule of that section, and none the section lacks.
 */
const RULES = [
	"byKeys",
	"everyLanguage",
	"registered",
	"camelCase",
	"common",
	"notRepeated",
] as const;

/** The section of the rules in the document of the package, at the sources of this build. */
const RULES_TEXT = `${sourceUrl("packages/i18n/docs/i18n.md", "i18n")}#the-rules-of-text`;

export default function RulesArticle(): React.ReactElement {
	const { t } = useTranslation("i18nRules");

	return (
		<ArticlePage title={t("rules.title")} lead={t("rules.lead")}>
			<ArticleSection title={t("rules.list.title")}>
				<dl className="space-y-4">
					{RULES.map((rule) => (
						<div key={rule}>
							<dt>
								<ExternalLink href={RULES_TEXT}>
									<InlineText text={t(`rules.list.items.${rule}.name`)} />
								</ExternalLink>
							</dt>
							<dd className="mt-1 text-on-surface leading-relaxed">
								<InlineText text={t(`rules.list.items.${rule}.line`)} />
							</dd>
						</div>
					))}
				</dl>
			</ArticleSection>

			<ArticleSection title={t("rules.project.title")}>
				<Prose text={t("rules.project.digest")} />
				<Prose text={t("rules.project.site")} />
			</ArticleSection>

			<ArticleSection title={t("rules.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/i18n/languages", label: t("rules.next.languages") },
						{ to: "/i18n/dictionaries", label: t("rules.next.dictionaries") },
						{ to: "/i18n/text", label: t("rules.next.text") },
						{ to: "/method/rules", label: t("rules.next.method") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={RULES_TEXT}>
							<InlineText text={t("rules.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
