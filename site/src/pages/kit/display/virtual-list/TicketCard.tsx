import type { ListTicket } from "./tickets";

/**
 * The height of the card of a ticket, px: a line higher with a note. A promise for `rowHeight`: the
 * card is drawn exactly this high. The reference to the function stays the same: a new one would
 * make the list count the positions of all its rows again.
 */
export function ticketCardHeight(row: ListTicket): number {
	return row.note ? 84 : 64;
}

/**
 * The card of a ticket, the slot `renderRow`. The root has no outer margins and takes the whole
 * height of the row: the distance between the cards is the `gap` of the list.
 */
export function TicketCard({ row }: { row: ListTicket }): React.ReactElement {
	return (
		<div className="h-full px-3">
			<div className="flex h-full flex-col justify-center gap-0.5 rounded-container border border-outline-variant bg-surface-container-low px-4 text-sm">
				<span className="flex items-center justify-between gap-2">
					<span className="truncate font-semibold text-on-surface">{row.device}</span>
					<span className="shrink-0 font-mono text-on-surface-variant text-xs">{row.id}</span>
				</span>
				<span className="truncate text-on-surface-variant text-xs">
					{row.customer} · {row.technician}
				</span>
				{row.note && <span className="truncate text-on-surface-variant text-xs">{row.note}</span>}
			</div>
		</div>
	);
}
