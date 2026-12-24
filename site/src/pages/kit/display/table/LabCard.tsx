import { Badge, pressable } from "@verstat/ui";
import type { LabRecord } from "./generate";
import { formatDay, money, STATUS_COLOR } from "./lab-format";

/**
 * The height of the card of an order, px: a line higher with more than three services. A promise
 * for `rowHeight`: the card is drawn exactly this high.
 */
export function labCardHeight(row: LabRecord): number {
	return row.services.length > 3 ? 96 : 76;
}

/**
 * The card of an order: the slot of the list, as a collection would draw it on a phone. A press is
 * the card's business: the list has no events of rows.
 */
export function LabCard({
	row,
	statusLabel,
	onOpen,
}: {
	row: LabRecord;
	/** The label of the status of the record in the language of the site. */
	statusLabel: string;
	onOpen: (row: LabRecord) => void;
}): React.ReactElement {
	return (
		<div className="h-full px-3">
			<button
				type="button"
				{...pressable("card")}
				className="flex h-full w-full flex-col justify-center gap-1 rounded-container border border-outline-variant bg-surface-container-low px-4 text-left hover:bg-surface-container"
				onClick={() => onOpen(row)}
			>
				<span className="flex w-full items-center justify-between gap-2">
					<span className="truncate font-semibold">{row.client}</span>
					<span className="shrink-0 tabular-nums">{money.format(row.total)}</span>
				</span>
				<span className="flex w-full items-center gap-2 text-on-surface-variant text-xs">
					<span className="tabular-nums">{formatDay(row.date)}</span>
					<span className="truncate">{row.master}</span>
					<Badge label={statusLabel} color={STATUS_COLOR[row.status]} />
				</span>
				<span className="line-clamp-2 w-full text-on-surface-variant text-xs">
					{row.services.join(", ")}
				</span>
			</button>
		</div>
	);
}
