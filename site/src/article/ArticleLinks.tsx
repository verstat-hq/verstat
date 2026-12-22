import { InlineText } from "./InlineText";
import { PageLink } from "./PageLink";

export interface ArticleLink {
	/** The address of a page of the site, such as `/kit/dates/date-picker`. */
	to: string;
	/** The label, a string of a dictionary; names from code in backticks. */
	label: string;
}

export interface ArticleLinksProps {
	links: readonly ArticleLink[];
}

/**
 * The list of links of a page of text, "where next": live examples and neighboring topics.
 *
 * A part of its own rather than a list in every page: every page of text has a section of links,
 * and its look changes in one place.
 */
export function ArticleLinks({ links }: ArticleLinksProps): React.ReactElement {
	return (
		<ul className="list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed">
			{links.map((link) => (
				<li key={link.to}>
					<PageLink to={link.to}>
						<InlineText text={link.label} />
					</PageLink>
				</li>
			))}
		</ul>
	);
}
