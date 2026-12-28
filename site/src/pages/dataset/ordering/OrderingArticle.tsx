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
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { RepairSummary } from "../samples/RepairSummary";
import SUMMARY_SOURCE from "../samples/RepairSummary.tsx?raw";
import { Root } from "../samples/Root";

const TOTAL_SAMPLE = `workers: referenceListField({
	key: "id",
	label: "name",
	group: true,
	from: { list: "jobs", path: "worker.id" },
}),
price: numberField({ total: "sum", from: { list: "jobs", path: "price" } }),`;

export default function OrderingArticle(): React.ReactElement {
	const { t } = useTranslation("datasetOrdering");

	return (
		<ArticlePage title={t("ordering.title")} lead={t("ordering.lead")}>
			<UnpublishedNote packageName="dataset" />

			<ArticleSection title={t("ordering.see.title")}>
				<ProseList
					items={[
						t("ordering.see.header"),
						t("ordering.see.group"),
						t("ordering.see.workers"),
						t("ordering.see.total"),
					]}
				/>
				<ShowcasePanel title={t("ordering.live.title")} lead={t("ordering.live.lead")}>
					<Root>
						<RepairSummary />
					</Root>
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("ordering.totals.title")}>
				<Prose text={t("ordering.totals.lead")} />
				<CodeBlock code={TOTAL_SAMPLE} />
				<Prose text={t("ordering.totals.after")} />
			</ArticleSection>

			<ArticleSection title={t("ordering.own.title")}>
				<Prose text={t("ordering.own.lead")} />
				<CodeBlock code={SUMMARY_SOURCE.trimEnd()} />
			</ArticleSection>

			<ArticleSection title={t("ordering.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/collection/live", label: t("ordering.next.collection") },
						{ to: "/dataset/projection", label: t("ordering.next.projection") },
						{ to: "/kit/display/table", label: t("ordering.next.table") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/ordering.md")}>
							<InlineText text={t("ordering.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/own-view.md")}>
							<InlineText text={t("ordering.next.ownView")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
