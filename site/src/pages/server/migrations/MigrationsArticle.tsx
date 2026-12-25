import { useTranslation } from "@verstat/i18n";
import { sourceUrl } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";
import { UnpublishedNote } from "../../../article/UnpublishedNote";
import { MIGRATION_SAMPLE, RUN_SAMPLE } from "../samples/migrations";

export default function MigrationsArticle(): React.ReactElement {
	const { t } = useTranslation("serverMigrations");

	return (
		<ArticlePage title={t("migrations.title")} lead={t("migrations.lead")}>
			<UnpublishedNote packageName="server" />

			<ArticleSection title={t("migrations.file.title")}>
				<Prose text={t("migrations.file.lead")} />
				<CodeBlock code={MIGRATION_SAMPLE} />
				<ProseList
					items={[
						t("migrations.file.order"),
						t("migrations.file.transaction"),
						t("migrations.file.frozen"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("migrations.run.title")}>
				<Prose text={t("migrations.run.lead")} />
				<CodeBlock code={RUN_SAMPLE} />
				<Prose text={t("migrations.run.ledger")} />
			</ArticleSection>

			<ArticleSection title={t("migrations.guard.title")}>
				<Prose text={t("migrations.guard.lead")} />
				<ProseList
					items={[
						t("migrations.guard.sql"),
						t("migrations.guard.comments"),
						t("migrations.guard.line"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("migrations.twice.title")}>
				<Prose text={t("migrations.twice.lead")} />
				<Prose text={t("migrations.twice.test")} />
			</ArticleSection>

			<ArticleSection title={t("migrations.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/server/layers", label: t("migrations.next.layers") },
						{ to: "/contract/model", label: t("migrations.next.model") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/server/docs/migrations.md")}>
							<InlineText text={t("migrations.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/server/docs/testing.md")}>
							<InlineText text={t("migrations.next.testing")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
