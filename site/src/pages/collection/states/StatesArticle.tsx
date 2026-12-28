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

const EMPTY_SAMPLE = `<CollectionShell
	collection={collection}
	title={t("repairs")}
	primaryAction={{ label: t("newRepair"), onClick: collection.create.open }}
	empty={{ icon: Wrench, title: t("noRepairsYet"), description: t("noRepairsHint") }}
/>`;

const ERRORS_SAMPLE = `configureApiClient({
	client,
	onError: (report) => {
		// the collection says it by itself, once and with "Try again"
		if (isCollectionRead(report)) return;
		showError(report);
	},
});`;

export default function StatesArticle(): React.ReactElement {
	const { t } = useTranslation("collectionStates");

	return (
		<ArticlePage title={t("states.title")} lead={t("states.lead")}>
			<UnpublishedNote packageName="collection" />

			<ArticleSection title={t("states.empty.title")}>
				<ProseList
					items={[t("states.empty.narrowed"), t("states.empty.asked"), t("states.empty.none")]}
				/>
				<CodeBlock code={EMPTY_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("states.failed.title")}>
				<ProseList
					items={[t("states.failed.first"), t("states.failed.again"), t("states.failed.forbidden")]}
				/>
				<Prose text={t("states.failed.once")} />
				<CodeBlock code={ERRORS_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("states.kept.title")}>
				<ProseList items={[t("states.kept.address"), t("states.kept.screen")]} />
			</ArticleSection>

			<ArticleSection title={t("states.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/collection/live", label: t("states.next.live") },
						{ to: "/collection/component", label: t("states.next.component") },
						{ to: "/api-client/errors", label: t("states.next.errors") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/collection/docs/screen.md")}>
							<InlineText text={t("states.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
