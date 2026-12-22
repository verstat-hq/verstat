import { useTranslation } from "@verstat/i18n";
import { type RowGroup, VirtualList } from "@verstat/ui";
import { useMemo, useRef, useState } from "react";
import { useDomCounters } from "../table/hooks/use-dom-counters";
import { LabChoice } from "../table/LabChoice";
import { LabToggle } from "../table/LabToggle";
import { useCollapsedGroups } from "./hooks/use-collapsed-groups";
import { TicketCard, ticketCardHeight } from "./TicketCard";
import { TicketGroupLabel } from "./TicketGroupLabel";
import { generateTickets, groupTickets, type ListTicket, type TicketGroupHeader } from "./tickets";

/** The volumes of the set: empty, one screen with room to spare, thousands and tens of thousands of rows. */
const ROW_COUNTS: readonly number[] = [0, 20, 2_000, 20_000];
/** The levels of grouping: 0 means the prop `groups` isn't passed. */
const GROUP_LEVELS: readonly number[] = [0, 1, 2];

const renderRow = (row: ListTicket): React.ReactNode => <TicketCard row={row} />;
const renderGroupHeader = (group: RowGroup<TicketGroupHeader>): React.ReactNode => (
	<TicketGroupLabel header={group.header} />
);

/**
 * The scenario "volume and groups": the same list on an empty set, on twenty and on twenty thousand
 * tickets, without groups and with groups of one and two levels. The counter under the list shows
 * that the markup holds a window, not the whole set.
 */
export function VolumeExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [rowCount, setRowCount] = useState(20_000);
	const [levels, setLevels] = useState(1);
	const [collapsible, setCollapsible] = useState(true);
	const [loading, setLoading] = useState(false);
	const { collapsed, toggle } = useCollapsedGroups();
	const areaRef = useRef<HTMLDivElement>(null);

	const view = useMemo(() => groupTickets(generateTickets(rowCount), levels), [rowCount, levels]);
	const counters = useDomCounters(areaRef);

	return (
		<div className="flex flex-col gap-3 text-on-surface text-sm">
			<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
				<LabChoice
					label={t("virtualList.controls.rows")}
					value={rowCount}
					options={ROW_COUNTS}
					onChange={setRowCount}
				/>
				<LabChoice
					label={t("virtualList.controls.groupLevels")}
					value={levels}
					options={GROUP_LEVELS}
					onChange={setLevels}
				/>
				<LabToggle
					label={t("virtualList.controls.collapsible")}
					value={collapsible}
					onChange={setCollapsible}
				/>
				<LabToggle label="loading" value={loading} onChange={setLoading} />
			</div>

			<div
				ref={areaRef}
				className="h-96 w-full max-w-md overflow-hidden rounded-container border border-outline-variant"
			>
				<VirtualList
					aria-label={t("virtualList.listLabel")}
					rows={view.rows}
					rowKey="id"
					renderRow={renderRow}
					rowHeight={ticketCardHeight}
					gap={8}
					groups={view.groups}
					renderGroupHeader={renderGroupHeader}
					collapsedGroupKeys={collapsed}
					onGroupToggle={collapsible ? toggle : undefined}
					loading={loading}
					emptyText={t("virtualList.emptyText")}
				/>
			</div>

			<p className="text-on-surface-variant text-xs tabular-nums">
				{t("virtualList.counters", {
					rows: view.rows.length,
					groups: view.groups?.length ?? 0,
					mounted: counters.rows,
				})}
			</p>
		</div>
	);
}
