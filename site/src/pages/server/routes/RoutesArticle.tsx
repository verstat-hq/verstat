import { useTranslation } from "@verstat/i18n";
import { isShown, sourceUrl } from "../../../app/site";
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
import GUARD_SOURCE from "../samples/guard.ts?raw";
import ROUTES_SOURCE from "../samples/services-routes.ts?raw";

export default function RoutesArticle(): React.ReactElement {
	const { t } = useTranslation("serverRoutes");

	return (
		<ArticlePage title={t("routes.title")} lead={t("routes.lead")}>
			<UnpublishedNote packageName="server" />

			<ArticleSection title={t("routes.frame.title")}>
				<Prose text={t("routes.frame.lead")} />
				<CodeBlock code={APP_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("routes.frame.closed"),
						t("routes.frame.open"),
						t("routes.frame.none"),
						t("routes.frame.type"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("routes.signIn.title")}>
				<Prose text={t("routes.signIn.lead")} />
				<CodeBlock code={GUARD_SOURCE.trimEnd()} />
				<Prose text={t("routes.signIn.permissions")} />
			</ArticleSection>

			<ArticleSection title={t("routes.resource.title")}>
				<Prose text={t("routes.resource.lead")} />
				<CodeBlock code={ROUTES_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("routes.resource.list"),
						t("routes.resource.update"),
						t("routes.resource.address"),
						t("routes.resource.each"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("routes.chain.title")}>
				<ProseList
					ordered
					items={[
						t("routes.chain.cors"),
						t("routes.chain.site"),
						t("routes.chain.session"),
						t("routes.chain.permission"),
						t("routes.chain.validation"),
					]}
				/>
				<Prose text={t("routes.chain.who")} />
			</ArticleSection>

			<ArticleSection title={t("routes.answer.title")}>
				<Prose text={t("routes.answer.ok")} />
				<Prose text={t("routes.answer.error")} />
			</ArticleSection>

			<ArticleSection title={t("routes.next.title")}>
				<ArticleLinks
					links={[
						// A build of a release has no pages of a package that waits for its publication.
						...(isShown("auth") ? [{ to: "/auth/server", label: t("routes.next.signIn") }] : []),
						{ to: "/server/layers", label: t("routes.next.layers") },
						{ to: "/contract/errors", label: t("routes.next.errors") },
						{ to: "/api-client/server", label: t("routes.next.client") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/server/docs/api.md")}>
							<InlineText text={t("routes.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
