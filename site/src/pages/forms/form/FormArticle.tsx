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
import FORM_SOURCE from "../samples/RepairForm.tsx?raw";
import MODEL_SOURCE from "../samples/repair-model.ts?raw";
import PORT_SOURCE from "../samples/repairs-port.ts?raw";
import { FormDemo } from "./FormDemo";

// The code of the samples is not translated: it is one for both languages.

const REFUSAL_SAMPLE = `throw new ApiError(ErrorCode.ValidationError, "the number is taken", 409, [
	{ field: "number", code: ValidationErrorCode.InUse },
]);`;

const STYLES_SAMPLE = `@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "@verstat/forms/styles.css";`;

export default function FormArticle(): React.ReactElement {
	const { t } = useTranslation("formsForm");

	return (
		<ArticlePage title={t("form.title")} lead={t("form.lead")}>
			<UnpublishedNote packageName="forms" />

			<ArticleSection title={t("form.see.title")}>
				<ProseList
					items={[
						t("form.see.required"),
						t("form.see.ownCheck"),
						t("form.see.change"),
						t("form.see.unchanged"),
						t("form.see.taken"),
						t("form.see.refused"),
						t("form.see.customer"),
						t("form.see.leave"),
					]}
				/>
				<FormDemo />
			</ArticleSection>

			<ArticleSection title={t("form.write.title")}>
				<Prose text={t("form.write.model")} />
				<CodeBlock code={MODEL_SOURCE.trimEnd()} />
				<Prose text={t("form.write.layout")} />
				<CodeBlock code={FORM_SOURCE.trimEnd()} />
				<Prose text={t("form.write.window")} />
			</ArticleSection>

			<ArticleSection title={t("form.data.title")}>
				<Prose text={t("form.data.entity")} />
				<Prose text={t("form.data.port")} />
				<CodeBlock code={PORT_SOURCE.trimEnd()} />
				<Prose text={t("form.data.refusal")} />
				<CodeBlock code={REFUSAL_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("form.needs.title")}>
				<Prose text={t("form.needs.styles")} />
				<CodeBlock code={STYLES_SAMPLE} />
				<ProseList items={[t("form.needs.words"), t("form.needs.providers")]} />
			</ArticleSection>

			<ArticleSection title={t("form.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/forms/fields", label: t("form.next.fields") },
						{ to: "/forms/selects", label: t("form.next.selects") },
						{ to: "/contract/model", label: t("form.next.model") },
						{ to: "/kit/overlays/form-shell", label: t("form.next.shell") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/forms/docs/form.md")}>
							<InlineText text={t("form.next.document")} />
						</ExternalLink>
					</li>
					<li>
						<ExternalLink href={sourceUrl("packages/forms/docs/server.md")}>
							<InlineText text={t("form.next.server")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
