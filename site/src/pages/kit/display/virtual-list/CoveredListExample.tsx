import { useTranslation } from "@verstat/i18n";
import { type RowGroup, type ScrollState, VirtualList } from "@verstat/ui";
import { useCallback, useMemo, useState } from "react";
import { TicketCard, ticketCardHeight } from "./TicketCard";
import { TicketGroupLabel } from "./TicketGroupLabel";
import { generateTickets, groupTickets, type ListTicket, type TicketGroupHeader } from "./tickets";

/** The height of the bar that lies on top of the list, px. */
const BAR_HEIGHT = 44;

const renderRow = (row: ListTicket): React.ReactNode => <TicketCard row={row} />;
const renderGroupHeader = (group: RowGroup<TicketGroupHeader>): React.ReactNode => (
	<TicketGroupLabel header={group.header} />
);

/**
 * A list under a bar of the consumer: `insets.top` leaves room for it, `onScrollStateChange` says
 * when to take it away and bring it back, and `isTopCovered` tells the list whether its top is
 * covered now, which decides where the sticky headers of the groups stand.
 */
export function CoveredListExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [barShown, setBarShown] = useState(true);
	const view = useMemo(() => groupTickets(generateTickets(2_000), 1), []);

	const onScrollStateChange = useCallback((state: ScrollState): void => {
		setBarShown(state.atStart || state.direction === "up");
	}, []);

	return (
		<div className="relative h-96 w-full max-w-md overflow-hidden rounded-container border border-outline-variant">
			<VirtualList
				aria-label={t("virtualList.listLabel")}
				rows={view.rows}
				rowKey="id"
				renderRow={renderRow}
				rowHeight={ticketCardHeight}
				gap={8}
				groups={view.groups}
				renderGroupHeader={renderGroupHeader}
				insets={{ top: BAR_HEIGHT }}
				isTopCovered={barShown}
				onScrollStateChange={onScrollStateChange}
			/>
			<div
				className="absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-2 border-outline-variant border-b bg-surface-container px-4 text-on-surface text-sm transition-transform"
				style={{
					height: BAR_HEIGHT,
					transform: barShown ? "none" : `translateY(-${BAR_HEIGHT}px)`,
				}}
			>
				<span>{t("virtualList.covered.bar")}</span>
				<span className="font-mono text-on-surface-variant text-xs">insets.top = {BAR_HEIGHT}</span>
			</div>
		</div>
	);
}
