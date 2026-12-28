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
import VALUES_SOURCE from "../samples/RepairValues.tsx?raw";
import { ValuesDemo } from "./ValuesDemo";

// The code of the samples is not translated: it is one for both languages.

const BESIDE_SAMPLE = `<>
	<PreviewShell open={open} onClose={onClose} onExited={onExited} title={repair.number}>
		<RepairValues repair={repair} customerName={customerName} />
	</PreviewShell>
	{form.canRender && (
		<RepairForm
			repairId={repair.id}
			open={form.isActive}
			onExited={form.onExited}
			onSaved={finish}
			onClose={finish}
		/>
	)}
</>`;

export default function ValuesArticle(): React.ReactElement {
	const { t } = useTranslation("formsValues");

	return (
		<ArticlePage title={t("values.title")} lead={t("values.lead")}>
			<UnpublishedNote packageName="forms" />

			<ArticleSection title={t("values.show.title")}>
				<ValuesDemo />
				<CodeBlock code={VALUES_SOURCE.trimEnd()} />
				<ProseList
					items={[
						t("values.show.kinds"),
						t("values.show.empty"),
						t("values.show.linked"),
						t("values.show.row"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("values.beside.title")}>
				<Prose text={t("values.beside.lead")} />
				<CodeBlock code={BESIDE_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("values.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/forms/form", label: t("values.next.form") },
						{ to: "/kit/overlays/preview-shell", label: t("values.next.shell") },
						{ to: "/kit/display/badge", label: t("values.next.badge") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/forms/docs/values.md")}>
							<InlineText text={t("values.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
