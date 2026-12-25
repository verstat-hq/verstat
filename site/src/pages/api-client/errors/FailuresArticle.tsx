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
import { FailuresDemo } from "./FailuresDemo";

// The code of the samples is not translated: it is one for both languages.

const FIELD_SAMPLE = `const detail = mutationFieldErrors.get("title");
const message = detail && t(\`validation.\${detail.code}\`, detail.params);`;

const CHANNEL_SAMPLE = `configureApiClient({
	client,
	onError: ({ error, operation, collection }) => {
		snackbar.error(t([\`errors.\${error.code}\`, "errors.UNKNOWN"]));
		log.warn(\`\${operation} of \${collection} failed\`, error, error.cause);
	},
});`;

export default function FailuresArticle(): React.ReactElement {
	const { t } = useTranslation("apiClientFailures");

	return (
		<ArticlePage title={t("failures.title")} lead={t("failures.lead")}>
			<UnpublishedNote packageName="api-client" />

			<ArticleSection title={t("failures.form.title")}>
				<Prose text={t("failures.form.lead")} />
				<ProseList
					items={[
						t("failures.form.silent"),
						t("failures.form.validation"),
						t("failures.form.retryable"),
					]}
				/>
				<FailuresDemo />
			</ArticleSection>

			<ArticleSection title={t("failures.where.title")}>
				<Prose text={t("failures.where.field")} />
				<CodeBlock code={FIELD_SAMPLE} />
				<Prose text={t("failures.where.channel")} />
				<CodeBlock code={CHANNEL_SAMPLE} />
				<Prose text={t("failures.where.message")} />
			</ArticleSection>

			<ArticleSection title={t("failures.last.title")}>
				<Prose text={t("failures.last.lead")} />
				<Prose text={t("failures.last.writing")} />
			</ArticleSection>

			<ArticleSection title={t("failures.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/api-client/records", label: t("failures.next.records") },
						{ to: "/api-client/server", label: t("failures.next.server") },
						{ to: "/contract/errors", label: t("failures.next.contract") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/api-client/docs/errors.md")}>
							<InlineText text={t("failures.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
