import { useTranslation } from "@verstat/i18n";
import { sourceUrl } from "../../../app/site";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { RULES, type Rule, rulePath } from "./rules";

/** The rules of a group: the name of each, its line, and a link to its full text at the tag. */
function RuleList({ group }: { group: Rule["group"] }): React.ReactElement {
	const { t } = useTranslation("methodRules");

	return (
		<ul className="space-y-4">
			{RULES.filter((rule) => rule.group === group).map((rule) => (
				<li key={rule.file} className="space-y-1">
					<p className="font-semibold text-on-surface">{t(`rules.list.${rule.key}.name`)}</p>
					<p className="text-on-surface leading-relaxed">
						<InlineText text={t(`rules.list.${rule.key}.line`)} />{" "}
						<ExternalLink href={sourceUrl(rulePath(rule))}>{t("rules.fullText")}</ExternalLink>
					</p>
				</li>
			))}
		</ul>
	);
}

/**
 * The rules of the method, a line each in the site's own words, with the full text at the tag: the
 * rules and their reasons live in the documents of the framework, not on the site
 * (docs/decisions/0056-framework-site.md, point 2).
 */
export default function RulesPage(): React.ReactElement {
	const { t } = useTranslation("methodRules");

	return (
		<ArticlePage title={t("rules.title")} lead={t("rules.lead")}>
			<ArticleSection title={t("rules.work.title")}>
				<RuleList group="work" />
			</ArticleSection>

			<ArticleSection title={t("rules.documentation.title")}>
				<RuleList group="documentation" />
			</ArticleSection>

			<ArticleSection title={t("rules.digest.title")}>
				<Prose text={t("rules.digest.lead")} />
				<Prose text={t("rules.digest.release")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/method/how-it-works">{t("rules.digest.more")}</PageLink>
				</p>
			</ArticleSection>
		</ArticlePage>
	);
}
