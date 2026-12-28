export interface ValueRowProps {
	label: string;
	children: React.ReactNode;
}

/**
 * A pair of a label and a value, written by hand.
 *
 * It is for what the model doesn't have: a managed field, a linked record, a value that is counted. It
 * is a component, and not a bare `dt` with a `dd`, because a line of one's own would stand apart from
 * the others.
 *
 * **It has no `ref` and no props of an element, on purpose.** It has no root element: it gives two
 * cells of the grid of the list, and a wrapper around them would be one cell.
 */
export function ValueRow({ label, children }: ValueRowProps): React.ReactElement {
	return (
		<>
			<dt className="text-caption text-on-surface-variant">{label}</dt>
			<dd className="min-w-0 text-body text-on-surface text-right">{children}</dd>
		</>
	);
}
