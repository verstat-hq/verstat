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
import FORM_SOURCE from "../samples/CustomerForm.tsx?raw";
import SELECT_SOURCE from "../samples/CustomerSelect.tsx?raw";
import ROOT_SOURCE from "../samples/Root.tsx?raw";
import { SelectsDemo } from "./SelectsDemo";

// The code of the samples is not translated: it is one for both languages.

const ATTRIBUTE_SAMPLE = `customerId: {
	label: t("form.labels.customer"),
	source: { kind: "entity", collection: "customers" },
	creatable: true,
},`;

export default function SelectsArticle(): React.ReactElement {
	const { t } = useTranslation("formsSelects");

	return (
		<ArticlePage title={t("selects.title")} lead={t("selects.lead")}>
			<UnpublishedNote packageName="forms" />

			<ArticleSection title={t("selects.write.title")}>
				<Prose text={t("selects.write.lead")} />
				<SelectsDemo />
				<CodeBlock code={SELECT_SOURCE.trimEnd()} />
				<ProseList items={[t("selects.write.query"), t("selects.write.search")]} />
			</ArticleSection>

			<ArticleSection title={t("selects.root.title")}>
				<Prose text={t("selects.root.lead")} />
				<CodeBlock code={ROOT_SOURCE.trimEnd()} />
				<CodeBlock code={ATTRIBUTE_SAMPLE} />
				<Prose text={t("selects.root.missing")} />
			</ArticleSection>

			<ArticleSection title={t("selects.creating.title")}>
				<Prose text={t("selects.creating.lead")} />
				<CodeBlock code={FORM_SOURCE.trimEnd()} />
				<Prose text={t("selects.creating.closed")} />
			</ArticleSection>

			<ArticleSection title={t("selects.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/forms/form", label: t("selects.next.form") },
						{ to: "/api-client/records", label: t("selects.next.records") },
						{ to: "/kit/input/select", label: t("selects.next.kit") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/forms/docs/selects.md")}>
							<InlineText text={t("selects.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
