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
import PROJECTION_SOURCE from "../samples/repair.projection.ts?raw";
import FIELDS_SOURCE from "../samples/repair-list.fields.ts?raw";
import { ProjectionDemo } from "./ProjectionDemo";

export default function ProjectionArticle(): React.ReactElement {
	const { t } = useTranslation("datasetProjection");

	return (
		<ArticlePage title={t("projection.title")} lead={t("projection.lead")}>
			<UnpublishedNote packageName="dataset" />

			<ArticleSection title={t("projection.see.title")}>
				<ProseList
					items={[
						t("projection.see.customer"),
						t("projection.see.workers"),
						t("projection.see.price"),
						t("projection.see.empty"),
					]}
				/>
				<ProjectionDemo />
			</ArticleSection>

			<ArticleSection title={t("projection.write.title")}>
				<Prose text={t("projection.write.projection")} />
				<CodeBlock code={PROJECTION_SOURCE.trimEnd()} />
				<Prose text={t("projection.write.after")} />
			</ArticleSection>

			<ArticleSection title={t("projection.fields.title")}>
				<Prose text={t("projection.fields.lead")} />
				<CodeBlock code={FIELDS_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("projection.fields.owner"),
						t("projection.fields.labels"),
						t("projection.fields.checked"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("projection.memory.title")}>
				<Prose text={t("projection.memory.lead")} />
				<Prose text={t("projection.memory.size")} />
			</ArticleSection>

			<ArticleSection title={t("projection.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/dataset/global-filters", label: t("projection.next.global") },
						{ to: "/dataset/local-filters", label: t("projection.next.local") },
						{ to: "/collection/live", label: t("projection.next.collection") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/projection.md")}>
							<InlineText text={t("projection.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/fields.md")}>
							<InlineText text={t("projection.next.fields")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
