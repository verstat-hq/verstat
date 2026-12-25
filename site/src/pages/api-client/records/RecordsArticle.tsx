import { useTranslation } from "@verstat/i18n";
import { SegmentedControl } from "@verstat/ui";
import { useState } from "react";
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
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { useLogText } from "../demo/log";
import { server } from "../demo/setup";
import { CompanyContext } from "../samples/company";
import COMPANY_SOURCE from "../samples/company.ts?raw";
import { ServicesScreen } from "../samples/ServicesScreen";
import SCREEN_SOURCE from "../samples/ServicesScreen.tsx?raw";
import SERVICES_SOURCE from "../samples/services.ts?raw";

// The code of the samples is not translated: it is one for both languages. Each sample is the file
// that runs on this page, so it can't drift from what a reader sees.

const COMPANIES = ["1", "2"];

export default function RecordsArticle(): React.ReactElement {
	const { t } = useTranslation("apiClientRecords");
	const [companyId, setCompanyId] = useState("1");
	const requests = useLogText(server.log);

	return (
		<ArticlePage title={t("records.title")} lead={t("records.lead")}>
			<UnpublishedNote packageName="api-client" />

			<ArticleSection title={t("records.declare.title")}>
				<Prose text={t("records.declare.lead")} />
				<CodeBlock code={SERVICES_SOURCE.trimEnd()} />
				<Prose text={t("records.declare.address")} />
			</ArticleSection>

			<ArticleSection title={t("records.live.section")}>
				<Prose text={t("records.live.moment")} />
				<ShowcasePanel
					title={t("records.live.title")}
					lead={t("records.live.lead")}
					className="space-y-6"
				>
					<SegmentedControl
						label={t("records.live.company")}
						items={COMPANIES.map((value) => ({
							value,
							label: t("records.live.companyName", { number: value }),
						}))}
						value={companyId}
						onChange={setCompanyId}
					/>
					<CompanyContext.Provider value={companyId}>
						<ServicesScreen />
					</CompanyContext.Provider>
					<CodeBlock
						label={t("records.live.requests")}
						code={requests}
						className="whitespace-pre-wrap break-words"
					/>
				</ShowcasePanel>
				<CodeBlock code={SCREEN_SOURCE.trimEnd()} className="max-h-120" />
				<ProseList
					items={[
						t("records.rules.returned"),
						t("records.rules.again"),
						t("records.rules.noThrow"),
						t("records.rules.flags"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("records.owner.title")}>
				<Prose text={t("records.owner.lead")} />
				<CodeBlock code={COMPANY_SOURCE.trimEnd()} />
				<Prose text={t("records.owner.change")} />
			</ArticleSection>

			<ArticleSection title={t("records.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/api-client/server", label: t("records.next.server") },
						{ to: "/api-client/errors", label: t("records.next.errors") },
						{ to: "/contract/model", label: t("records.next.model") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/api-client/docs/reading-and-saving.md")}>
							<InlineText text={t("records.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/api-client/docs/owner.md")}>
							<InlineText text={t("records.next.owner")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/api-client/docs/methods.md")}>
							<InlineText text={t("records.next.methods")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
