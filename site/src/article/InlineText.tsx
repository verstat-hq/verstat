import { Fragment } from "react";

/**
 * A string of a dictionary with names from code in it: what stands between backticks is drawn in
 * a monospace font, such as `defineModel` or `variant="outlined"`.
 *
 * There is no markup in the string, and there can't be: it is plain text, split at the backticks,
 * not HTML. So a translator edits the phrase whole, and a name from code stays visible as a name,
 * with no `Trans` and no phrase cut into pieces.
 */
export function InlineText({ text }: { text: string }): React.ReactElement {
	// The odd pieces are what stood between backticks. An unpaired backtick at the end gives an
	// empty last piece and breaks nothing.
	const parts = text.split("`");

	return (
		<>
			{parts.map((part, index) => {
				const key = `${index}:${part}`;
				return index % 2 === 1 ? (
					<code
						key={key}
						className="rounded-compact border border-outline-variant/40 bg-surface-container-high px-1.5 py-0.5 font-mono text-[0.85em] text-primary"
					>
						{part}
					</code>
				) : (
					<Fragment key={key}>{part}</Fragment>
				);
			})}
		</>
	);
}
