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
import ACME_SOURCE from "../samples/Acme.tsx?raw";
import ROOT_SOURCE from "../samples/Root.tsx?raw";
import { ScreensDemo } from "./ScreensDemo";

// The code of the samples is not translated: it is one for both languages.

const STYLES_SAMPLE = `@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "@verstat/auth/screens.css";`;

export default function ScreensArticle(): React.ReactElement {
	const { t } = useTranslation("authScreens");

	return (
		<ArticlePage title={t("screens.title")} lead={t("screens.lead")}>
			<UnpublishedNote packageName="auth" />

			<ArticleSection title={t("screens.see.title")}>
				<ProseList
					items={[
						t("screens.see.register"),
						t("screens.see.password"),
						t("screens.see.end"),
						t("screens.see.silent"),
					]}
				/>
				<ScreensDemo />
			</ArticleSection>

			<ArticleSection title={t("screens.mount.title")}>
				<Prose text={t("screens.mount.lead")} />
				<CodeBlock code={ROOT_SOURCE.trimEnd()} />
				<Prose text={t("screens.mount.place")} />
				<CodeBlock code={ACME_SOURCE.trimEnd()} />
				<Prose text={t("screens.mount.account")} />
			</ArticleSection>

			<ArticleSection title={t("screens.needs.title")}>
				<Prose text={t("screens.needs.styles")} />
				<CodeBlock code={STYLES_SAMPLE} />
				<ProseList items={[t("screens.needs.words"), t("screens.needs.toast")]} />
			</ArticleSection>

			<ArticleSection title={t("screens.adds.title")}>
				<ProseList
					items={[
						t("screens.adds.login"),
						t("screens.adds.sections"),
						t("screens.adds.question"),
						t("screens.adds.link"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("screens.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/auth/session", label: t("screens.next.session") },
						{ to: "/auth/server", label: t("screens.next.server") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/auth/docs/screens.md")}>
							<InlineText text={t("screens.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
