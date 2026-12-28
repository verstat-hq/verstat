export interface CellLinesProps {
	/** The labels of the elements in the order of the record. */
	lines: readonly string[];
}

/**
 * The elements of a list in a cell of a table, each on a line of its own.
 *
 * It is one block of text with line breaks: a long element is cut off with an ellipsis on its own
 * line and doesn't go over to the next one, and the hint of the table sees that the block didn't
 * fit, and shows all the elements whole. The height of a line is the one by which the table counts
 * the height of a row, `--vt-line`: the column was given as many lines as there are elements.
 */
export function CellLines({ lines }: CellLinesProps): React.ReactElement | null {
	if (lines.length === 0) return null;

	return (
		<span
			className="min-w-0 overflow-hidden text-ellipsis whitespace-pre"
			style={{ lineHeight: "var(--vt-line)" }}
		>
			{lines.join("\n")}
		</span>
	);
}
