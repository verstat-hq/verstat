import { useTranslation } from "@verstat/i18n";
import { Card, VirtualList } from "@verstat/ui";
import { useCallback, useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";
import { generateTickets, type ListTicket } from "../virtual-list/tickets";

const TICKETS = generateTickets(100);

/**
 * Clickable cards that fill the rows of a list to the edges: the row and the frame of the list cut
 * whatever goes past them, so the ring of the focus has to stand inside the card.
 */
export function CardListExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [last, setLast] = useState("—");
	const renderRow = useCallback(
		(ticket: ListTicket): React.ReactNode => (
			<Card variant="outlined" interactive className="h-full" onClick={() => setLast(ticket.id)}>
				<Card.Header title={ticket.device} subtitle={`${ticket.id} · ${ticket.customer}`} />
			</Card>
		),
		[],
	);

	return (
		<div className="max-w-md space-y-3">
			<div className="h-72 overflow-hidden rounded-container">
				<VirtualList
					aria-label={t("card.list.label")}
					rows={TICKETS}
					rowKey="id"
					renderRow={renderRow}
					rowHeight={80}
					gap={8}
				/>
			</div>
			<ExampleValue name={t("card.list.last")} value={last} />
		</div>
	);
}
