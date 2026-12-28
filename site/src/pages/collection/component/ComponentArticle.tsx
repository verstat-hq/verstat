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
import ROOT_SOURCE from "../../dataset/samples/Root.tsx?raw";
import FILTERS_SOURCE from "../../dataset/samples/repair-list.filters.ts?raw";
import COLLECTION_SOURCE from "../samples/RepairCollection.tsx?raw";
import CELLS_SOURCE from "../samples/repair-cells.tsx?raw";

const STYLES_SAMPLE = `@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "@verstat/dataset/styles.css";
@import "@verstat/collection/styles.css";`;

const CARD_SAMPLE = `const card = useMemo<CollectionCard<RepairItem>>(
	() => ({
		height: 44,
		render: (repair) => {
			const status = statuses.optionsByValue.get(repair.status);
			return (
				<div className="flex h-11 items-center justify-between gap-3">
					<span className="truncate font-semibold">{repair.device}</span>
					{status && <Badge label={status.title} tone={status.tone} />}
				</div>
			);
		},
	}),
	[statuses],
);

<CollectionShell
	collection={collection}
	title={t("repairs")}
	card={card}
	itemName={(repair) => repair.number}
/>`;

export default function ComponentArticle(): React.ReactElement {
	const { t } = useTranslation("collectionComponent");

	return (
		<ArticlePage title={t("component.title")} lead={t("component.lead")}>
			<UnpublishedNote packageName="collection" />

			<ArticleSection title={t("component.write.title")}>
				<ProseList items={[t("component.write.projection"), t("component.write.fields")]} />
				<Prose text={t("component.write.filters")} />
				<CodeBlock code={FILTERS_SOURCE.trimEnd()} />
				<Prose text={t("component.write.component")} />
				<CodeBlock code={COLLECTION_SOURCE.trimEnd()} />
				<Prose text={t("component.write.loadData")} />
			</ArticleSection>

			<ArticleSection title={t("component.values.title")}>
				<Prose text={t("component.values.lead")} />
				<CodeBlock code={CELLS_SOURCE.trimEnd()} />
				<Prose text={t("component.values.card")} />
				<CodeBlock code={CARD_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("component.needs.title")}>
				<Prose text={t("component.needs.root")} />
				<CodeBlock code={ROOT_SOURCE.trimEnd()} />
				<Prose text={t("component.needs.styles")} />
				<CodeBlock code={STYLES_SAMPLE} />
				<ProseList
					items={[
						t("component.needs.words"),
						t("component.needs.shell"),
						t("component.needs.owner"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("component.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/collection/live", label: t("component.next.live") },
						{ to: "/collection/states", label: t("component.next.states") },
						{ to: "/dataset/projection", label: t("component.next.projection") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/collection/docs/manager.md")}>
							<InlineText text={t("component.next.manager")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/collection/docs/values.md")}>
							<InlineText text={t("component.next.values")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
