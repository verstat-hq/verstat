import { useTranslation } from "@verstat/i18n";
import { installCommand, sourceUrl } from "../../../app/site";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";

// The hook of the gate as the procedure of installation writes it in a project on pnpm. Code is
// not translated: it is one for both languages.
const HOOK_SAMPLE = `#!/bin/sh
# The gate before a push: node_modules/@verstat/method/docs/rules/gate.md
exec pnpm exec verstat gate`;

interface SourceLink {
	/** A file of the repository, from its root. */
	path: string;
	/** The label, a string of a dictionary; names from code in backticks. */
	label: string;
}

/** A list of links to files of the repository, at the tag of this release. */
function SourceLinks({ links }: { links: readonly SourceLink[] }): React.ReactElement {
	return (
		<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
			{links.map((link) => (
				<li key={link.path}>
					<ExternalLink href={sourceUrl(link.path)}>
						<InlineText text={link.label} />
					</ExternalLink>
				</li>
			))}
		</ul>
	);
}

/** Installing and updating Verstat: what the two procedures of the method do, and where they are. */
export default function InstallPage(): React.ReactElement {
	const { t } = useTranslation("methodInstall");

	return (
		<ArticlePage title={t("install.title")} lead={t("install.lead")}>
			<ArticleSection title={t("install.install.title")}>
				<Prose text={t("install.install.lead")} />
				<ProseList
					ordered
					items={[
						t("install.install.repository"),
						t("install.install.package"),
						t("install.install.entry"),
						t("install.install.settings"),
						t("install.install.documents"),
						t("install.install.gate"),
						t("install.install.check"),
					]}
				/>
				<Prose text={t("install.install.command")} />
				<CodeBlock code={installCommand("method", true)} />
				<Prose text={t("install.install.hook")} />
				<CodeBlock code={HOOK_SAMPLE} />
				<Prose text={t("install.install.after")} />
			</ArticleSection>

			<ArticleSection title={t("install.code.title")}>
				<Prose text={t("install.code.lead")} />
				<SourceLinks
					links={[
						{ path: "packages/values/docs/install.md", label: t("install.code.values") },
						{ path: "packages/i18n/docs/install.md", label: t("install.code.i18n") },
						{ path: "packages/ui/docs/install.md", label: t("install.code.ui") },
						{ path: "packages/contract/docs/install.md", label: t("install.code.contract") },
						{ path: "packages/api-client/docs/install.md", label: t("install.code.apiClient") },
						{ path: "packages/server/docs/install.md", label: t("install.code.server") },
						{ path: "packages/auth/docs/install.md", label: t("install.code.auth") },
						{ path: "packages/forms/docs/install.md", label: t("install.code.forms") },
						{ path: "packages/dataset/docs/install.md", label: t("install.code.dataset") },
						{ path: "packages/collection/docs/install.md", label: t("install.code.collection") },
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("install.update.title")}>
				<Prose text={t("install.update.lead")} />
				<ProseList
					ordered
					items={[
						t("install.update.propose"),
						t("install.update.steps"),
						t("install.update.gate"),
						t("install.update.report"),
					]}
				/>
				<Prose text={t("install.update.example")} />
			</ArticleSection>

			<ArticleSection title={t("install.notes.title")}>
				<Prose text={t("install.notes.lead")} />
				<Prose text={t("install.notes.note")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/verstat/whats-new">{t("install.notes.whatsNew")}</PageLink>
				</p>
			</ArticleSection>

			<ArticleSection title={t("install.documents.title")}>
				<SourceLinks
					links={[
						{ path: "packages/method/docs/install.md", label: t("install.documents.install") },
						{ path: "packages/method/docs/update.md", label: t("install.documents.update") },
						{ path: "packages/method/templates/AGENTS.md", label: t("install.documents.template") },
					]}
				/>
			</ArticleSection>
		</ArticlePage>
	);
}
