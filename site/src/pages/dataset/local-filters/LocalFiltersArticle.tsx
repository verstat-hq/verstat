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
import { RepairFinder } from "../samples/RepairFinder";
import FINDER_SOURCE from "../samples/RepairFinder.tsx?raw";
import { Root } from "../samples/Root";

const DECLARATION_SAMPLE = `status: enumField({
	values: Object.values(RepairStatus),
	filter: anyOfFilter({ control: LocalFilterControl.Select }),
}),
daysInWork: numberField({ filter: rangeFilter({ scale: "compressed", presets: [7, 30] }) }),
isArchived: booleanField({ filter: booleanFilter({ initial: false }) }),`;

export default function LocalFiltersArticle(): React.ReactElement {
	const { t } = useTranslation("datasetLocal");

	return (
		<ArticlePage title={t("local.title")} lead={t("local.lead")}>
			<UnpublishedNote packageName="dataset" />

			<ArticleSection title={t("local.see.title")}>
				<ProseList
					items={[
						t("local.see.counts"),
						t("local.see.together"),
						t("local.see.empty"),
						t("local.see.search"),
						t("local.see.range"),
					]}
				/>
				<ShowcasePanel title={t("local.live.title")} lead={t("local.live.lead")}>
					<Root>
						<RepairFinder />
					</Root>
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("local.types.title")}>
				<Prose text={t("local.types.lead")} />
				<ProseList
					items={[t("local.types.anyOf"), t("local.types.boolean"), t("local.types.range")]}
				/>
				<Prose text={t("local.types.explicit")} />
				<CodeBlock code={DECLARATION_SAMPLE} />
				<Prose text={t("local.types.missing")} />
			</ArticleSection>

			<ArticleSection title={t("local.write.title")}>
				<Prose text={t("local.write.lead")} />
				<CodeBlock code={FINDER_SOURCE.trimEnd()} />
				<Prose text={t("local.write.phone")} />
			</ArticleSection>

			<ArticleSection title={t("local.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/dataset/projection", label: t("local.next.fields") },
						{ to: "/dataset/ordering", label: t("local.next.ordering") },
						{ to: "/collection/live", label: t("local.next.collection") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/dataset/docs/local-filters.md")}>
							<InlineText text={t("local.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
