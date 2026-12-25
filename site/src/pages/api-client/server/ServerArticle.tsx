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
import CLIENT_SOURCE from "../samples/foreign-client.ts?raw";

// The code of the samples is not translated: it is one for both languages. The foreign client is a
// file of this site, compiled with the rest and tested in `api-client.test.tsx`.

const SETUP_SAMPLE = `import { configureApiClient, FetchApiClient } from "@verstat/api-client";

configureApiClient({
	client: new FetchApiClient({
		baseUrl: import.meta.env.VITE_API_URL,
		onUnauthorized: () => session.end(),
	}),
	onError: (report) => showFailure(report),
});`;

const FOREIGN_SETUP_SAMPLE = `configureApiClient({
	client: new ForeignClient(token),
	onError: (report) => showFailure(report),
});`;

export default function ServerArticle(): React.ReactElement {
	const { t } = useTranslation("apiClientServer");

	return (
		<ArticlePage title={t("server.title")} lead={t("server.lead")}>
			<UnpublishedNote packageName="api-client" />

			<ArticleSection title={t("server.own.title")}>
				<Prose text={t("server.own.lead")} />
				<CodeBlock code={SETUP_SAMPLE} />
				<Prose text={t("server.own.order")} />
				<Prose text={t("server.own.asks")} />
				<ProseList
					items={[
						t("server.own.success"),
						t("server.own.refusal"),
						t("server.own.cors"),
						t("server.own.query"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("server.foreign.title")}>
				<Prose text={t("server.foreign.lead")} />
				<CodeBlock code={FOREIGN_SETUP_SAMPLE} />
				<Prose text={t("server.foreign.translates")} />
				<ProseList
					items={[
						t("server.foreign.signIn"),
						t("server.foreign.address"),
						t("server.foreign.envelope"),
						t("server.foreign.pages"),
						t("server.foreign.ids"),
						t("server.foreign.check"),
						t("server.foreign.others"),
						t("server.foreign.signal"),
					]}
				/>
				<Prose text={t("server.foreign.whole")} />
				<CodeBlock code={CLIENT_SOURCE.trimEnd()} className="max-h-120" />
			</ArticleSection>

			<ArticleSection title={t("server.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/api-client/records", label: t("server.next.records") },
						{ to: "/api-client/errors", label: t("server.next.failures") },
						{ to: "/contract/errors", label: t("server.next.contract") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/api-client/docs/server.md")}>
							<InlineText text={t("server.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
