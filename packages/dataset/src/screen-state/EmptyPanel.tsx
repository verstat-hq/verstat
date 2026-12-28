import { Card, EmptyState, type EmptyStateProps } from "@verstat/ui";

/**
 * Nothing here, as a panel in the place of the records: what there is none of, and what to do about
 * it.
 *
 * A panel, and not a line of text: an empty place on a page would read as something that didn't
 * load. Where a list lies in a card already, `EmptyState` is taken without a second panel.
 */
export function EmptyPanel(
	props: Pick<EmptyStateProps, "icon" | "title" | "description" | "action">,
): React.ReactElement {
	return (
		<Card>
			<EmptyState size="sm" {...props} />
		</Card>
	);
}
