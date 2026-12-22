/**
 * A block of the content of a section: the notes of a ticket. With no notes the block draws
 * nothing, and the section around it disappears by itself: no condition is needed outside.
 */
export function TicketNotes({ notes }: { notes: readonly string[] }): React.ReactElement | null {
	if (notes.length === 0) return null;

	return (
		<ul className="list-inside list-disc space-y-1 text-on-surface text-sm">
			{notes.map((note) => (
				<li key={note}>{note}</li>
			))}
		</ul>
	);
}
