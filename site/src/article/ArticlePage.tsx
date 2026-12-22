import { StandHeader } from "../showcase/StandHeader";
import { InlineText } from "./InlineText";

export interface ArticlePageProps {
	/** The title of the page. */
	title: string;
	/** One or two sentences: what the page is about and who needs it. Names from code in backticks. */
	lead: string;
	children: React.ReactNode;
}

/**
 * A page of text of the site: a short explanation next to a live example.
 *
 * The column of text is narrow on purpose: a long line is hard to read. A live example or a table
 * that needs the width goes out of it by itself; the page doesn't cut it.
 *
 * The rule of its content (docs/decisions/0056-framework-site.md, point 2): a page describes how a
 * part is used; the rules and the reasons of the decisions live in the documents of the framework.
 */
export function ArticlePage({ title, lead, children }: ArticlePageProps): React.ReactElement {
	return (
		<article className="max-w-3xl space-y-8">
			<StandHeader title={title} lead={<InlineText text={lead} />} />
			{children}
		</article>
	);
}
