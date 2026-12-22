import { useTranslation } from "@verstat/i18n";
import { type RowGroup, type ScrollState, VirtualList, type VirtualListHandle } from "@verstat/ui";
import { useCallback, useMemo, useRef, useState } from "react";
import { LabButton } from "../table/LabButton";
import { LabToggle } from "../table/LabToggle";
import { useCollapsedGroups } from "./hooks/use-collapsed-groups";
import { TicketCard, ticketCardHeight } from "./TicketCard";
import { TicketGroupLabel } from "./TicketGroupLabel";
import { generateTickets, groupTickets, type ListTicket, type TicketGroupHeader } from "./tickets";

/** How many of the last lines of the log stay on the screen. */
const LOG_LIMIT = 8;

const renderRow = (row: ListTicket): React.ReactNode => <TicketCard row={row} />;
const renderGroupHeader = (group: RowGroup<TicketGroupHeader>): React.ReactNode => (
	<TicketGroupLabel header={group.header} />
);

/**
 * The scenario "going to a record": twenty thousand tickets in groups of two levels, the methods
 * of `handleRef` on buttons, and a log of what the list gave out: the answers of `scrollToKey` and
 * the events of `onScrollStateChange`.
 *
 * The lines of the log are names from code and values as they are: they aren't translated.
 */
export function JumpExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [jumpKey, setJumpKey] = useState("T-10500");
	const [highlight, setHighlight] = useState(true);
	const [log, setLog] = useState<string[]>([]);
	const { collapsed, toggle } = useCollapsedGroups();
	const listRef = useRef<VirtualListHandle>(null);

	const view = useMemo(() => groupTickets(generateTickets(20_000), 2), []);

	const note = useCallback((line: string): void => {
		setLog((current) => [line, ...current].slice(0, LOG_LIMIT));
	}, []);

	const onScrollStateChange = useCallback(
		(state: ScrollState): void => note(`onScrollStateChange → ${JSON.stringify(state)}`),
		[note],
	);

	const jump = (): void => {
		const key = jumpKey.trim();
		const result = listRef.current?.scrollToKey(key, { highlight });
		note(`scrollToKey("${key}") → ${JSON.stringify(result)}`);
	};

	return (
		<div className="flex flex-col gap-3 text-on-surface text-sm">
			<div className="flex flex-wrap items-center gap-2">
				<input
					aria-label={t("virtualList.keyLabel")}
					className="w-28 rounded-control border border-outline-variant bg-surface px-2 py-1"
					value={jumpKey}
					onChange={(event) => setJumpKey(event.target.value)}
				/>
				<LabButton onClick={jump}>scrollToKey</LabButton>
				<LabToggle label="highlight" value={highlight} onChange={setHighlight} />
				<LabButton onClick={() => listRef.current?.scrollToTop()}>scrollToTop</LabButton>
			</div>

			<div className="flex flex-col gap-3 md:flex-row">
				<div className="h-96 w-full max-w-md shrink-0 overflow-hidden rounded-container border border-outline-variant">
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
						onGroupToggle={toggle}
						onScrollStateChange={onScrollStateChange}
						handleRef={listRef}
					/>
				</div>
				<pre className="min-h-24 min-w-0 flex-1 overflow-auto rounded-container bg-surface-container-low p-3 font-mono text-xs">
					{log.join("\n")}
				</pre>
			</div>
		</div>
	);
}
