import { useTranslation } from "@verstat/i18n";
import { type RowGroup, VirtualList, type VirtualListHandle } from "@verstat/ui";
import { useMemo, useRef, useState } from "react";
import { LabButton } from "../table/LabButton";
import { LabChoice } from "../table/LabChoice";
import { useCollapsedGroups } from "./hooks/use-collapsed-groups";
import { TicketCard, ticketCardHeight } from "./TicketCard";
import { TicketGroupLabel } from "./TicketGroupLabel";
import { generateTickets, groupTickets, type ListTicket, type TicketGroupHeader } from "./tickets";

/** The height of the bar the stand sticks under the header of the shell, px: `pinnedTop`. */
const BAR_HEIGHT = 52;

/** The volumes: one screen with room to spare, and up to a page of several million pixels. */
const ROW_COUNTS: readonly number[] = [3, 2_000, 20_000, 100_000];

const renderRow = (row: ListTicket): React.ReactNode => <TicketCard row={row} />;
const renderGroupHeader = (group: RowGroup<TicketGroupHeader>): React.ReactNode => (
	<TicketGroupLabel header={group.header} />
);

/**
 * The list that scrolls with the page: the last child of a long page, as on a screen of an
 * application. The bar above it is stuck to the page by the stand, by the height of the header that
 * the shell gives in `--app-shell-top`; the list learns of the bar from `pinnedTop`, and of the
 * shell from the shell.
 */
export function PageListExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [rowCount, setRowCount] = useState(20_000);
	const { collapsed, toggle } = useCollapsedGroups();
	const listRef = useRef<VirtualListHandle>(null);

	const view = useMemo(() => groupTickets(generateTickets(rowCount), 2), [rowCount]);
	const middle = view.rows[Math.floor(view.rows.length / 2)]?.id ?? "";

	return (
		<div>
			<div
				className="sticky top-[var(--app-shell-top,0px)] z-20 flex items-center gap-2 border-outline-variant border-b bg-surface-container px-3 text-on-surface text-sm"
				style={{ height: BAR_HEIGHT }}
			>
				<LabChoice
					label={t("virtualList.controls.rows")}
					value={rowCount}
					options={ROW_COUNTS}
					onChange={setRowCount}
				/>
				<LabButton onClick={() => listRef.current?.scrollToKey(middle, { highlight: true })}>
					{middle}
				</LabButton>
				<LabButton onClick={() => listRef.current?.scrollToTop()}>scrollToTop</LabButton>
			</div>
			<VirtualList
				aria-label={t("virtualList.listLabel")}
				scroll="page"
				pinnedTop={BAR_HEIGHT}
				rows={view.rows}
				rowKey="id"
				renderRow={renderRow}
				rowHeight={ticketCardHeight}
				gap={8}
				groups={view.groups}
				renderGroupHeader={renderGroupHeader}
				collapsedGroupKeys={collapsed}
				onGroupToggle={toggle}
				handleRef={listRef}
			/>
		</div>
	);
}
