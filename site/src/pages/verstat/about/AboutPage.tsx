import { useTranslation } from "@verstat/i18n";
import { demoUrl } from "../../../app/links";
import { SITE_VERSION } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { ExternalLink } from "../../../article/ExternalLink";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";

/**
 * The first page of the site: what Verstat is, the packages of this release, and the version the
 * site belongs to, which its title names (docs/decisions/0056-framework-site.md, point 10).
 */
export default function AboutPage(): React.ReactElement {
	const { t } = useTranslation("verstatAbout");
	const version = { version: SITE_VERSION };

	return (
		<ArticlePage title={t("about.title", version)} lead={t("about.lead")}>
			<ArticleSection title={t("about.idea.title")}>
				<Prose text={t("about.idea.code")} />
				<Prose text={t("about.idea.method")} />
				<Prose text={t("about.idea.product")} />
			</ArticleSection>

			<ArticleSection title={t("about.release.title")}>
				<Prose text={t("about.release.lead", version)} />
				<ProseList
					items={[
						t("about.release.method"),
						t("about.release.values"),
						t("about.release.i18n"),
						t("about.release.ui"),
						t("about.release.contract"),
						t("about.release.apiClient"),
						t("about.release.server"),
						t("about.release.auth"),
						t("about.release.forms"),
						t("about.release.dataset"),
						t("about.release.collection"),
					]}
				/>
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/verstat/packages">{t("about.release.more")}</PageLink>
				</p>
			</ArticleSection>

			<ArticleSection title={t("about.choices.title")}>
				<ProseList
					items={[t("about.choices.tools"), t("about.choices.language"), t("about.choices.stack")]}
				/>
			</ArticleSection>

			<ArticleSection title={t("about.site.title")}>
				<Prose text={t("about.site.version", version)} />
				<Prose text={t("about.site.live")} />
				<p className="text-on-surface leading-relaxed">
					{t("about.site.together")}{" "}
					<ExternalLink href={demoUrl()}>{t("about.site.demo")}</ExternalLink>
				</p>
				<ArticleLinks
					links={[
						{ to: "/verstat/start", label: t("about.site.start") },
						{ to: "/method/how-it-works", label: t("about.site.method") },
						{ to: "/kit/foundations/colors", label: t("about.site.kit") },
					]}
				/>
			</ArticleSection>
		</ArticlePage>
	);
}
