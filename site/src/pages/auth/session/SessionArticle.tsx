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
import FOREIGN_SOURCE from "../samples/foreign-session.ts?raw";
import NOTES_SOURCE from "../samples/use-notes.ts?raw";

// The code of the samples is not translated: it is one for both languages.

const CLIENT_SAMPLE = `configureApiClient({
	client: new FetchApiClient({ baseUrl, onUnauthorized: checkSession }),
});`;

export default function SessionArticle(): React.ReactElement {
	const { t } = useTranslation("authSession");

	return (
		<ArticlePage title={t("session.title")} lead={t("session.lead")}>
			<UnpublishedNote packageName="auth" />

			<ArticleSection title={t("session.states.title")}>
				<Prose text={t("session.states.lead")} />
				<ProseList
					items={[
						t("session.states.loading"),
						t("session.states.unavailable"),
						t("session.states.guest"),
						t("session.states.authenticated"),
					]}
				/>
				<Prose text={t("session.states.key")} />
			</ArticleSection>

			<ArticleSection title={t("session.own.title")}>
				<Prose text={t("session.own.lead")} />
				<CodeBlock code={NOTES_SOURCE.trimEnd()} />
				<Prose text={t("session.own.change")} />
			</ArticleSection>

			<ArticleSection title={t("session.end.title")}>
				<Prose text={t("session.end.lead")} />
				<CodeBlock code={CLIENT_SAMPLE} />
				<ProseList
					items={[t("session.end.ask"), t("session.end.fetch"), t("session.end.silent")]}
				/>
			</ArticleSection>

			<ArticleSection title={t("session.foreign.title")}>
				<Prose text={t("session.foreign.lead")} />
				<CodeBlock code={FOREIGN_SOURCE.trimEnd()} />
				<ProseList items={[t("session.foreign.codes"), t("session.foreign.missing")]} />
			</ArticleSection>

			<ArticleSection title={t("session.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/auth/screens", label: t("session.next.screens") },
						{ to: "/auth/server", label: t("session.next.server") },
						{ to: "/api-client/server", label: t("session.next.client") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/auth/docs/session.md")}>
							<InlineText text={t("session.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/auth/docs/session-port.md")}>
							<InlineText text={t("session.next.port")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
