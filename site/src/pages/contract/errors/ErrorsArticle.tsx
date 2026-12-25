import {
	type ApiErrorResponse,
	ErrorCode,
	formatZodIssues,
	indexedPrefix,
	prefixIssues,
	ValidationErrorCode,
} from "@verstat/contract";
import { useTranslation } from "@verstat/i18n";
import { Input } from "@verstat/ui";
import { ValidationErrorCode as ValueErrorCode } from "@verstat/values";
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
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { serviceModel } from "../samples/service-model";
import { UnpublishedNote } from "../UnpublishedNote";

// The code of the samples is not translated: it is one for both languages. Each result after a
// call is what the call gives here, on the code of this release, so a sample can't drift from it.

const q = (value: unknown): string => JSON.stringify(value) ?? "undefined";

const CHECK_SAMPLE = `const result = serviceModel.createSchema.safeParse(body);
if (!result.success) {
	const answer: ApiErrorResponse = {
		error: {
			code: ErrorCode.ValidationError,
			details: formatZodIssues(result.error.issues, body),
		},
	};
}`;

const ADDRESS_SAMPLE = [
	'prefixIssues(indexedPrefix("parts", 1), [{ field: "price", code: "REQUIRED" }]);',
	`// ${q(prefixIssues(indexedPrefix("parts", 1), [{ field: "price", code: "REQUIRED" }]))}`,
].join("\n");

export default function ErrorsArticle(): React.ReactElement {
	const { t } = useTranslation("contractErrors");
	const [title, setTitle] = useState("");
	const [price, setPrice] = useState("800,5");

	const body = { title, price };
	const result = serviceModel.createSchema.safeParse(body);
	const details = result.success ? [] : formatZodIssues(result.error.issues, body);
	const refusal: ApiErrorResponse = { error: { code: ErrorCode.ValidationError, details } };

	/** What a person reads under a field: the words of this site by the code of the refusal. */
	function textUnder(field: keyof typeof body): string | undefined {
		const detail = details.find((it) => it.field === field);
		if (!detail) return undefined;
		switch (detail.code) {
			case ValidationErrorCode.Required:
				return t("errors.check.texts.required");
			case ValidationErrorCode.TooLong:
				return t("errors.check.texts.tooLong", { max: Number(detail.params?.max) });
			case ValueErrorCode.InvalidMoney:
				return t("errors.check.texts.invalidMoney");
			default:
				return t("errors.check.texts.other");
		}
	}

	const titleError = textUnder("title");
	const priceError = textUnder("price");

	return (
		<ArticlePage title={t("errors.title")} lead={t("errors.lead")}>
			<UnpublishedNote />

			<ArticleSection title={t("errors.shape.title")}>
				<Prose text={t("errors.shape.lead")} />
				<ProseList
					items={[t("errors.shape.code"), t("errors.shape.details"), t("errors.shape.message")]}
				/>
				<ShowcasePanel
					title={t("errors.check.title")}
					lead={t("errors.check.lead")}
					className="space-y-4"
				>
					<div className="grid gap-4 sm:grid-cols-2">
						<Input
							label={t("errors.check.name")}
							required
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							{...(titleError ? { errorMessage: titleError } : {})}
						/>
						<Input
							label={t("errors.check.price")}
							required
							inputMode="decimal"
							value={price}
							onChange={(event) => setPrice(event.target.value)}
							{...(priceError ? { errorMessage: priceError } : {})}
						/>
					</div>
					<CodeBlock
						label={result.success ? t("errors.check.accepted") : t("errors.check.refused")}
						value={result.success ? result.data : refusal}
					/>
				</ShowcasePanel>
			</ArticleSection>

			<ArticleSection title={t("errors.zod.title")}>
				<Prose text={t("errors.zod.lead")} />
				<CodeBlock code={CHECK_SAMPLE} />
				<Prose text={t("errors.zod.input")} />
				<Prose text={t("errors.zod.message")} />
				<Prose text={t("errors.zod.address")} />
				<CodeBlock code={ADDRESS_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("errors.codes.title")}>
				<ProseList
					items={[
						t("errors.codes.common"),
						t("errors.codes.fields"),
						t("errors.codes.values"),
						t("errors.codes.transport"),
					]}
				/>
				<Prose text={t("errors.codes.own")} />
			</ArticleSection>

			<ArticleSection title={t("errors.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/contract/model", label: t("errors.next.model") },
						{ to: "/kit/input/form-field", label: t("errors.next.formField") },
						{ to: "/i18n/dictionaries", label: t("errors.next.dictionaries") },
					]}
				/>
				<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
					<li>
						<ExternalLink href={sourceUrl("packages/contract/docs/errors.md")}>
							<InlineText text={t("errors.next.document")} />
						</ExternalLink>
					</li>
				</ul>
			</ArticleSection>
		</ArticlePage>
	);
}
