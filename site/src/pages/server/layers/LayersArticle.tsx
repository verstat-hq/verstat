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
import OWNERS_SOURCE from "../samples/owners.ts?raw";
import SCHEMA_SOURCE from "../samples/schema.ts?raw";
import SERVICE_SOURCE from "../samples/services-service.ts?raw";

// The samples are files of this site, compiled with the rest: the code on the page is the code that
// the compiler and `server.test.ts` have seen.

export default function LayersArticle(): React.ReactElement {
	const { t } = useTranslation("serverLayers");

	return (
		<ArticlePage title={t("layers.title")} lead={t("layers.lead")}>
			<UnpublishedNote packageName="server" />

			<ArticleSection title={t("layers.three.title")}>
				<ProseList
					items={[
						t("layers.three.repository"),
						t("layers.three.service"),
						t("layers.three.routes"),
					]}
				/>
				<Prose text={t("layers.three.stack")} />
			</ArticleSection>

			<ArticleSection title={t("layers.entity.title")}>
				<Prose text={t("layers.entity.table")} />
				<CodeBlock code={SCHEMA_SOURCE.trimEnd()} />
				<Prose text={t("layers.entity.service")} />
				<CodeBlock code={SERVICE_SOURCE.trimEnd()} />
				<Prose text={t("layers.entity.model")} />
			</ArticleSection>

			<ArticleSection title={t("layers.owner.title")}>
				<Prose text={t("layers.owner.lead")} />
				<CodeBlock code={OWNERS_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("layers.owner.visible"),
						t("layers.owner.stamp"),
						t("layers.owner.shared"),
						t("layers.owner.forgotten"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("layers.base.title")}>
				<ProseList
					items={[
						t("layers.base.scope"),
						t("layers.base.delete"),
						t("layers.base.filters"),
						t("layers.base.errors"),
						t("layers.base.mask"),
						t("layers.base.hooks"),
						t("layers.base.together"),
					]}
				/>
				<Prose text={t("layers.base.not")} />
			</ArticleSection>

			<ArticleSection title={t("layers.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/server/routes", label: t("layers.next.routes") },
						{ to: "/server/migrations", label: t("layers.next.migrations") },
						{ to: "/contract/model", label: t("layers.next.model") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/server/docs/repository-and-service.md")}>
							<InlineText text={t("layers.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
