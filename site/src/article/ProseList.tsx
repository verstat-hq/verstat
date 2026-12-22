import { cn } from "@verstat/ui";
import { InlineText } from "./InlineText";

export interface ProseListProps {
	/** The items of the list, strings of a dictionary; names from code in backticks. */
	items: readonly string[];
	/** A numbered list, when the order of the items is the point. */
	ordered?: boolean;
}

/** A list of a page of text: parallel items, or steps in order. */
export function ProseList({ items, ordered = false }: ProseListProps): React.ReactElement {
	const List = ordered ? "ol" : "ul";

	return (
		<List
			className={cn(
				"space-y-1.5 pl-5 text-on-surface leading-relaxed",
				ordered ? "list-decimal" : "list-disc",
			)}
		>
			{items.map((item) => (
				<li key={item}>
					<InlineText text={item} />
				</li>
			))}
		</List>
	);
}
