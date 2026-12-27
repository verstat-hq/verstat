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
import APP_SOURCE from "../samples/app.ts?raw";
import NOTES_SOURCE from "../samples/notes.ts?raw";

// The samples are files of this site, compiled with the rest: the code on the page is the code that
// the compiler and `auth.test.tsx` have seen. The page tells of the server in concepts: no tables of
// sign-in, no names of cookies, no terms and no limits (docs/decisions/0056-framework-site.md).

export default function ServerArticle(): React.ReactElement {
	const { t } = useTranslation("authServer");

	return (
		<ArticlePage title={t("server.title")} lead={t("server.lead")}>
			<UnpublishedNote packageName="auth" />

			<ArticleSection title={t("server.takes.title")}>
				<ProseList
					items={[
						t("server.takes.signIn"),
						t("server.takes.session"),
						t("server.takes.signOut"),
						t("server.takes.password"),
					]}
				/>
				<Prose text={t("server.takes.not")} />
			</ArticleSection>

			<ArticleSection title={t("server.application.title")}>
				<Prose text={t("server.application.lead")} />
				<CodeBlock code={APP_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("server.application.closed"),
						t("server.application.changed"),
						t("server.application.first"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("server.own.title")}>
				<Prose text={t("server.own.lead")} />
				<CodeBlock code={NOTES_SOURCE.trimEnd()} />
				<Prose text={t("server.own.shared")} />
			</ArticleSection>

			<ArticleSection title={t("server.project.title")}>
				<ProseList
					items={[
						t("server.project.migration"),
						t("server.project.about"),
						t("server.project.registration"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("server.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/auth/session", label: t("server.next.session") },
						{ to: "/auth/screens", label: t("server.next.screens") },
						{ to: "/server/routes", label: t("server.next.routes") },
						{ to: "/server/layers", label: t("server.next.layers") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/auth/docs/server.md")}>
							<InlineText text={t("server.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
