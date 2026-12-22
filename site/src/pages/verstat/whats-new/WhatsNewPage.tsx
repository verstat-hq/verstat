import { useTranslation } from "@verstat/i18n";
import { changesOf } from "../../../app/changelog";
import { SITE_VERSION, sourceUrl } from "../../../app/site";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";
import { upgradeNoteOf } from "./upgradeNotes";

/**
 * What's new in the version of the site: the entries of the changelogs of its packages, as they
 * are, in English in every language of the site, the maintainer's decision; the headings and the
 * explanations around them are translated. With no entry of the version, the page says so.
 */
export default function WhatsNewPage(): React.ReactElement {
	const { t } = useTranslation("verstatWhatsNew");
	const changes = changesOf(SITE_VERSION);
	const version = { version: SITE_VERSION };

	return (
		<ArticlePage title={t("whatsNew.title", version)} lead={t("whatsNew.lead")}>
			{changes.length === 0 && (
				<ArticleSection title={t("whatsNew.none.title")}>
					<Prose text={t("whatsNew.none.lead", version)} />
				</ArticleSection>
			)}

			{changes.map((change) => {
				const note = upgradeNoteOf(change.packageName, SITE_VERSION);

				return (
					<ArticleSection
						key={change.packageName}
						title={t("whatsNew.package", { name: change.packageName })}
					>
						{change.items.length > 0 ? (
							<ProseList items={change.items} />
						) : (
							<Prose text={t("whatsNew.noItems")} />
						)}
						{note && (
							<p className="text-on-surface leading-relaxed">
								<ExternalLink href={sourceUrl(note, change.packageName)}>
									<InlineText text={t("whatsNew.note", { name: change.packageName, ...version })} />
								</ExternalLink>
							</p>
						)}
					</ArticleSection>
				);
			})}

			<ArticleSection title={t("whatsNew.update.title")}>
				<Prose text={t("whatsNew.update.lead")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/method/install">{t("whatsNew.update.more")}</PageLink>
				</p>
			</ArticleSection>
		</ArticlePage>
	);
}
