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
import { serviceModel } from "../samples/service-model";
import MODEL_SOURCE from "../samples/service-model.ts?raw";
import { UnpublishedNote } from "../UnpublishedNote";

// The code of the samples is not translated: it is one for both languages. The description is the
// file of the model itself, and each result after a call is what the call gives here, on the code
// of this release, so a sample can't drift from it.

const q = (value: unknown): string => JSON.stringify(value) ?? "undefined";

const NEW_SERVICE = { title: " Cleaning ", price: "800" };
const CHANGE = { price: "900.5" };

const DERIVED_SAMPLE = [
	`serviceModel.createSchema.parse(${q(NEW_SERVICE)});`,
	`// ${q(serviceModel.createSchema.parse(NEW_SERVICE))}`,
	"",
	`serviceModel.patchSchema.parse(${q(CHANGE)});`,
	`// ${q(serviceModel.patchSchema.parse(CHANGE))}`,
	"",
	"Object.keys(serviceModel.schema.shape);",
	`// ${q(Object.keys(serviceModel.schema.shape))}`,
].join("\n");

export default function ModelArticle(): React.ReactElement {
	const { t } = useTranslation("contractModel");

	return (
		<ArticlePage title={t("model.title")} lead={t("model.lead")}>
			<UnpublishedNote />

			<ArticleSection title={t("model.declare.title")}>
				<Prose text={t("model.declare.lead")} />
				<CodeBlock code={MODEL_SOURCE.trimEnd()} />
				<Prose text={t("model.declare.name")} />
			</ArticleSection>

			<ArticleSection title={t("model.derived.title")}>
				<ProseList
					items={[
						t("model.derived.create"),
						t("model.derived.patch"),
						t("model.derived.schema"),
						t("model.derived.query"),
					]}
				/>
				<Prose text={t("model.derived.sample")} />
				<CodeBlock code={DERIVED_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("model.options.title")}>
				<ProseList
					items={[
						t("model.options.managed"),
						t("model.options.restricted"),
						t("model.options.naturalKey"),
						t("model.options.readonly"),
						t("model.options.softDelete"),
						t("model.options.parent"),
					]}
				/>
				<Prose text={t("model.options.contradiction")} />
			</ArticleSection>

			<ArticleSection title={t("model.never.title")}>
				<ProseList
					items={[
						t("model.never.secret"),
						t("model.never.outside"),
						t("model.never.tenant"),
						t("model.never.look"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("model.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/contract/sync", label: t("model.next.sync") },
						{ to: "/contract/errors", label: t("model.next.errors") },
						{ to: "/values/money", label: t("model.next.money") },
						{ to: "/values/dates", label: t("model.next.dates") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/contract/docs/models.md")}>
							<InlineText text={t("model.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
