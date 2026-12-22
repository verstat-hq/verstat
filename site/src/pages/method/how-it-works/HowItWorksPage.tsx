import { useTranslation } from "@verstat/i18n";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";

// The top of a project's `AGENTS.md`, as the template of the method has it with its placeholders
// filled in, and a header of a document. Code is not translated: it is one for both languages.

const AGENTS_SAMPLE = `# Workshop

The jobs and repairs of a workshop. It is built on Verstat: https://github.com/verstat-hq/verstat.
If \`node_modules/@verstat/method/AGENTS.md\` does not exist, install the project's dependencies, then follow \`node_modules/@verstat/method/docs/install.md\`.
Where a rule of this project contradicts a rule of Verstat, the project's rule wins.

@node_modules/@verstat/method/AGENTS.md
@docs/MAP.md

## Only on the user's word
…

## Without asking
…`;

const HEADER_SAMPLE = `---
type: guide
description: How a repair is priced and closed. Read before changing the prices of repairs.
related: [docs/decisions/0003-prices-of-repairs.md]
---`;

/** How the method works: the rules in every session, the checked documentation, the gate, updates. */
export default function HowItWorksPage(): React.ReactElement {
	const { t } = useTranslation("methodHowItWorks");

	return (
		<ArticlePage title={t("howItWorks.title")} lead={t("howItWorks.lead")}>
			<ArticleSection title={t("howItWorks.rules.title")}>
				<Prose text={t("howItWorks.rules.lead")} />
				<CodeBlock code={AGENTS_SAMPLE} />
				<Prose text={t("howItWorks.rules.digest")} />
				<Prose text={t("howItWorks.rules.own")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/method/rules">{t("howItWorks.rules.more")}</PageLink>
				</p>
			</ArticleSection>

			<ArticleSection title={t("howItWorks.documents.title")}>
				<Prose text={t("howItWorks.documents.lead")} />
				<CodeBlock code={HEADER_SAMPLE} />
				<Prose text={t("howItWorks.documents.maps")} />
				<Prose text={t("howItWorks.documents.check")} />
				<Prose text={t("howItWorks.documents.language")} />
			</ArticleSection>

			<ArticleSection title={t("howItWorks.gate.title")}>
				<Prose text={t("howItWorks.gate.lead")} />
				<ProseList
					ordered
					items={[
						t("howItWorks.gate.check"),
						t("howItWorks.gate.scripts"),
						t("howItWorks.gate.commands"),
					]}
				/>
				<Prose text={t("howItWorks.gate.after")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/method/command">
						<InlineText text={t("howItWorks.gate.more")} />
					</PageLink>
				</p>
			</ArticleSection>

			<ArticleSection title={t("howItWorks.updates.title")}>
				<Prose text={t("howItWorks.updates.lead")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/method/install">{t("howItWorks.updates.more")}</PageLink>
				</p>
			</ArticleSection>
		</ArticlePage>
	);
}
