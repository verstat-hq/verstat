import { listMethodOf } from "@verstat/contract";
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
import { repairModel, repairPartModel, repairPhotoModel } from "../samples/repair-models";
import MODELS_SOURCE from "../samples/repair-models.ts?raw";
import { serviceModel } from "../samples/service-model";
import { UnpublishedNote } from "../UnpublishedNote";

// The code of the samples is not translated: it is one for both languages. The descriptions are
// the file of the models itself, and each result after a call is what the call gives here, on the
// code of this release, so a sample can't drift from it.

const q = (value: unknown): string => JSON.stringify(value) ?? "undefined";

const METHOD_SAMPLE = [
	`listMethodOf(serviceModel); // ${q(listMethodOf(serviceModel))}`,
	`listMethodOf(repairModel); // ${q(listMethodOf(repairModel))}`,
	`listMethodOf(repairPartModel); // ${q(listMethodOf(repairPartModel))}`,
	`listMethodOf(repairPhotoModel); // ${q(listMethodOf(repairPhotoModel))}`,
	"",
	"Object.keys(repairModel.querySchema.shape);",
	`// ${q(Object.keys(repairModel.querySchema.shape))}`,
].join("\n");

export default function SyncArticle(): React.ReactElement {
	const { t } = useTranslation("contractSync");

	return (
		<ArticlePage title={t("sync.title")} lead={t("sync.lead")}>
			<UnpublishedNote />

			<ArticleSection title={t("sync.kinds.title")}>
				<Prose text={t("sync.kinds.lead")} />
				<ProseList
					items={[
						t("sync.kinds.catalog"),
						t("sync.kinds.mutable"),
						t("sync.kinds.child"),
						t("sync.kinds.none"),
					]}
				/>
				<CodeBlock code={MODELS_SOURCE.trimEnd()} />
				<Prose text={t("sync.kinds.shape")} />
				<Prose text={t("sync.kinds.report")} />
			</ArticleSection>

			<ArticleSection title={t("sync.method.title")}>
				<Prose text={t("sync.method.rule")} />
				<CodeBlock code={METHOD_SAMPLE} />
				<Prose text={t("sync.method.search")} />
				<Prose text={t("sync.method.around")} />
			</ArticleSection>

			<ArticleSection title={t("sync.nesting.title")}>
				<Prose text={t("sync.nesting.address")} />
				<ProseList items={[t("sync.nesting.child"), t("sync.nesting.none")]} />
				<Prose text={t("sync.nesting.limits")} />
				<ProseList items={[t("sync.nesting.catalog"), t("sync.nesting.level")]} />
			</ArticleSection>

			<ArticleSection title={t("sync.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/contract/model", label: t("sync.next.model") },
						{ to: "/contract/errors", label: t("sync.next.errors") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/contract/docs/models.md")}>
							<InlineText text={t("sync.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
