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
import SEARCH_SOURCE from "../samples/RepairSearch.tsx?raw";
import FILTERS_SOURCE from "../samples/repair-search.filters.ts?raw";
import { GlobalFiltersDemo } from "./GlobalFiltersDemo";

export default function GlobalFiltersArticle(): React.ReactElement {
	const { t } = useTranslation("datasetGlobal");

	return (
		<ArticlePage title={t("global.title")} lead={t("global.lead")}>
			<UnpublishedNote packageName="dataset" />

			<ArticleSection title={t("global.see.title")}>
				<ProseList
					items={[
						t("global.see.draft"),
						t("global.see.period"),
						t("global.see.optional"),
						t("global.see.address"),
					]}
				/>
				<GlobalFiltersDemo />
			</ArticleSection>

			<ArticleSection title={t("global.write.title")}>
				<Prose text={t("global.write.declaration")} />
				<CodeBlock code={FILTERS_SOURCE.trimEnd()} />
				<Prose text={t("global.write.component")} />
				<CodeBlock code={SEARCH_SOURCE.trimEnd()} />
			</ArticleSection>

			<ArticleSection title={t("global.rules.title")}>
				<ProseList
					items={[
						t("global.rules.owner"),
						t("global.rules.loadData"),
						t("global.rules.order"),
						t("global.rules.zone"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("global.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/dataset/local-filters", label: t("global.next.local") },
						{ to: "/collection/component", label: t("global.next.component") },
						{ to: "/values/dates", label: t("global.next.dates") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/global-filters.md")}>
							<InlineText text={t("global.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/address.md")}>
							<InlineText text={t("global.next.address")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
