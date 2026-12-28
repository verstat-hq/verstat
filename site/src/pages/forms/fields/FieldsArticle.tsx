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
import SOURCE_SOURCE from "../samples/booking-source.ts?raw";
import TABS_SOURCE from "../samples/RepairTabs.tsx?raw";
import ATTRIBUTES_SOURCE from "../samples/repair-attributes.ts?raw";
import { FieldsDemo } from "./FieldsDemo";

export default function FieldsArticle(): React.ReactElement {
	const { t } = useTranslation("formsFields");

	return (
		<ArticlePage title={t("fields.title")} lead={t("fields.lead")}>
			<UnpublishedNote packageName="forms" />

			<ArticleSection title={t("fields.control.title")}>
				<Prose text={t("fields.control.lead")} />
				<CodeBlock code={SOURCE_SOURCE.trimEnd()} />
				<FieldsDemo />
				<ProseList
					items={[
						t("fields.control.derived"),
						t("fields.control.own"),
						t("fields.control.refused"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("fields.attributes.title")}>
				<Prose text={t("fields.attributes.lead")} />
				<CodeBlock code={ATTRIBUTES_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("fields.attributes.rules"),
						t("fields.attributes.source"),
						t("fields.attributes.words"),
						t("fields.attributes.waiting"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("fields.layout.title")}>
				<Prose text={t("fields.layout.lead")} />
				<CodeBlock code={TABS_SOURCE.trimEnd()} />
				<ProseList items={[t("fields.layout.mounted"), t("fields.layout.focus")]} />
			</ArticleSection>

			<ArticleSection title={t("fields.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/forms/form", label: t("fields.next.form") },
						{ to: "/forms/selects", label: t("fields.next.selects") },
						{ to: "/contract/errors", label: t("fields.next.errors") },
						{ to: "/kit/input/form-section", label: t("fields.next.section") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/forms/docs/fields.md")}>
							<InlineText text={t("fields.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/forms/docs/layout.md")}>
							<InlineText text={t("fields.next.layout")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
