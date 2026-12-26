import { useTranslation } from "@verstat/i18n";
import {
	EmptyState,
	type RowGroup,
	type ScrollState,
	Table,
	type TableDensity,
	type TableHandle,
	type TableSort,
	VirtualList,
} from "@verstat/ui";
import { SearchX } from "@verstat/ui/icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StandHeader } from "../../../showcase/StandHeader";
import { emulate, LabGrouping } from "./table/emulate";
import { editRecord, generateRecords, type LabRecord } from "./table/generate";
import { useDomCounters } from "./table/hooks/use-dom-counters";
import { useLabLabels } from "./table/hooks/use-lab-labels";
import { LabButton } from "./table/LabButton";
import { LabCard, labCardHeight } from "./table/LabCard";
import { LabChoice } from "./table/LabChoice";
import { LabToggle } from "./table/LabToggle";
import { EXTRA_VALUES, labColumns } from "./table/lab-columns";
import { money } from "./table/lab-format";
import { nextSort } from "./table/next-sort";

/** The height of the fake chips over the top of the table, and of the toolbar over its bottom, px. */
const CHIPS_HEIGHT = 44;
const TOOLBAR_SPACE = 72;

/** The width of the area: as it is, a narrow desktop, a phone. */
const AREA_WIDTH = { full: undefined, "760": 760, "390": 390 } as const;
type AreaWidth = keyof typeof AREA_WIDTH;
const AREA_OPTIONS: readonly AreaWidth[] = ["full", "760", "390"];

/** What stands in the area: the table or the list of cards. The label of an option is the name of the component. */
type ViewKind = "table" | "list";
const VIEW_OPTIONS: readonly ViewKind[] = ["table", "list"];
const VIEW_COMPONENT: Record<ViewKind, string> = { table: "Table", list: "VirtualList" };

const ROW_COUNTS: readonly number[] = [0, 20, 2_000, 20_000];
const COLUMN_COUNTS: readonly number[] = [6, 20, 80];
const GROUPINGS: readonly LabGrouping[] = Object.values(LabGrouping);
/** `auto` is no density given: the table takes it by the hand. */
const DENSITIES: readonly (TableDensity | "auto")[] = ["auto", "standard", "compact"];

/**
 * The stand of the table and the list: something like a collection, with its own data and buttons
 * that stand for its actions (docs/decisions/0054-table-and-virtual-list.md, point 10).
 *
 * `Table` and `VirtualList` have no showcase with settings of props: they need thousands of rows,
 * tens of columns, groups and the actions of a consumer, and all of that is here. The speed is
 * measured on a production build of the stand.
 *
 * The stand is as high as the working area (`h-full`): the table and the list need a scroll area
 * of their own, and the page scrolls only by what stands above the stand, such as the line at the
 * top of a build that isn't the latest release.
 *
 * The labels of the interface come from the dictionary; the names of the props, their values and
 * the methods of the component are written as they are. The lines of the log are written in the
 * language set at the moment of the event, and aren't translated when the language changes: it is
 * a log, not a label.
 */
export default function TableStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const labels = useLabLabels();
	const [rowCount, setRowCount] = useState(20_000);
	const [columnCount, setColumnCount] = useState(20);
	const [seed, setSeed] = useState(1);
	const [refresh, setRefresh] = useState(0);
	const [edits, setEdits] = useState<ReadonlyMap<string, LabRecord>>(new Map());
	const [search, setSearch] = useState("");
	const [sort, setSort] = useState<TableSort[]>([]);
	const [grouping, setGrouping] = useState(LabGrouping.None);
	const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
	const [density, setDensity] = useState<TableDensity | "auto">("auto");
	const [pinStart, setPinStart] = useState(true);
	const [pinEnd, setPinEnd] = useState(true);
	const [viewKind, setViewKind] = useState<ViewKind>("table");
	const [area, setArea] = useState<AreaWidth>("full");
	const [loading, setLoading] = useState(false);
	const [overlay, setOverlay] = useState(false);
	const [withTotals, setWithTotals] = useState(false);
	const [chipsShown, setChipsShown] = useState(true);
	const [activeKey, setActiveKey] = useState<string | null>(null);
	const [jumpKey, setJumpKey] = useState("");
	const [pendingJump, setPendingJump] = useState<string | null>(null);
	const [log, setLog] = useState<string[]>([]);
	const tableRef = useRef<TableHandle>(null);
	const areaRef = useRef<HTMLDivElement>(null);

	const note = useCallback((line: string) => {
		// Seconds since the page loaded: a log needs the order of the events, not the clock.
		const time = (performance.now() / 1000).toFixed(1).padStart(7);
		setLog((current) => [`${time}  ${line}`, ...current].slice(0, 12));
	}, []);

	const groupingLabels = useMemo<Record<LabGrouping, string>>(
		() => ({
			[LabGrouping.None]: t("table.grouping.none"),
			[LabGrouping.Status]: t("table.grouping.status"),
			[LabGrouping.StatusMaster]: t("table.grouping.statusMaster"),
			[LabGrouping.ServicesEach]: t("table.grouping.servicesEach"),
			[LabGrouping.ServicesCombined]: t("table.grouping.servicesCombined"),
		}),
		[t],
	);

	const generated = useMemo(() => generateRecords(rowCount, seed, EXTRA_VALUES), [rowCount, seed]);
	// "Reload the same" gives new objects with the same keys; "edit" changes one record.
	const base = useMemo(
		() =>
			refresh === 0 && edits.size === 0
				? generated
				: generated.map((record) => edits.get(record.id) ?? (refresh > 0 ? { ...record } : record)),
		[generated, refresh, edits],
	);
	const view = useMemo(
		() => emulate(base, { search, sort, grouping, statusLabels: labels.status }),
		[base, search, sort, grouping, labels],
	);
	const totals = useMemo(
		() =>
			withTotals
				? { total: money.format(view.rows.reduce((sum, row) => sum + row.total, 0)) }
				: undefined,
		[withTotals, view],
	);
	const columns = useMemo(
		() => labColumns({ count: columnCount, pinStart, pinEnd }, labels),
		[columnCount, pinStart, pinEnd, labels],
	);

	// An entirely new list: a collection brings the scroll back to the top itself.
	// biome-ignore lint/correctness/useExhaustiveDependencies: to the top exactly when the set changes
	useEffect(() => {
		tableRef.current?.scrollToTop();
	}, [seed]);

	const counters = useDomCounters(areaRef);

	const newList = (): void => {
		setEdits(new Map());
		setRefresh(0);
		setSeed((value) => value + 1);
		note(t("table.log.newList"));
	};
	const simulateLoad = (): void => {
		setLoading(true);
		note(t("table.log.loading"));
		setTimeout(() => {
			setLoading(false);
			newList();
		}, 1500);
	};
	const editOne = (): void => {
		const target = view.rows[Math.floor(Math.random() * view.rows.length)];
		if (!target) return;
		setEdits((current) => new Map(current).set(target.id, editRecord(target, Date.now())));
		note(t("table.log.edit", { key: target.id }));
	};
	const jump = (key: string): void => {
		const result = tableRef.current?.scrollToKey(key);
		note(`scrollToKey(${key}) → ${JSON.stringify(result)}`);
		if (result?.status === "collapsed") {
			// Expand the groups, and try again once the table has the new collapsed groups: a retry
			// in the same frame would see the old ones.
			setCollapsed((current) => {
				const next = new Set(current);
				for (const groupKey of result.groupKeys) next.delete(groupKey);
				return next;
			});
			setPendingJump(key);
		}
	};

	useEffect(() => {
		if (pendingJump === null) return;
		const again = tableRef.current?.scrollToKey(pendingJump);
		note(t("table.log.retry", { result: JSON.stringify(again) }));
		setPendingJump(null);
	}, [pendingJump, note, t]);

	const onScrollStateChange = useCallback(
		(state: ScrollState) => {
			setChipsShown(state.atStart || state.direction === "up");
			note(
				t(state.atStart ? "table.log.scrollAtStart" : "table.log.scroll", {
					direction: state.direction,
				}),
			);
		},
		[note, t],
	);

	const openRow = (row: LabRecord): void => {
		setActiveKey(row.id);
		note(t("table.log.row", { key: row.id }));
	};
	const renderGroupHeader = (
		group: RowGroup<{ label: string; count: number }>,
	): React.ReactNode => (
		<span className="flex items-center gap-2">
			<span>{group.header.label}</span>
			<span className="font-normal text-on-surface-variant tabular-nums">{group.header.count}</span>
		</span>
	);
	const onGroupToggle = (key: string): void => {
		setCollapsed((current) => {
			const next = new Set(current);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});
		note(t("table.log.toggle", { key }));
	};
	// Something like a collection: the same insets and events for both components.
	const shared = {
		rows: view.rows,
		rowKey: "id" as const,
		groups: view.groups,
		renderGroupHeader,
		collapsedGroupKeys: collapsed,
		onGroupToggle,
		insets: overlay ? { top: CHIPS_HEIGHT, bottom: TOOLBAR_SPACE } : undefined,
		isTopCovered: overlay ? chipsShown : undefined,
		onScrollStateChange,
		loading,
		empty: (
			<EmptyState
				icon={SearchX}
				title={t("emptyState.notFound.title")}
				action={
					search
						? { label: t("emptyState.notFound.action"), onClick: () => setSearch("") }
						: undefined
				}
			/>
		),
		handleRef: tableRef,
	};

	return (
		<div className="flex h-full min-h-0 flex-col gap-4">
			<StandHeader title="Table · VirtualList" lead={t("table.lead")} component="table" />

			<div className="flex min-h-0 flex-1 flex-col gap-3 text-on-surface text-sm">
				<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
					<LabChoice
						label={t("table.controls.component")}
						value={viewKind}
						options={VIEW_OPTIONS}
						optionLabel={(option) => VIEW_COMPONENT[option]}
						onChange={setViewKind}
					/>
					<LabChoice
						label={t("table.controls.rows")}
						value={rowCount}
						options={ROW_COUNTS}
						onChange={setRowCount}
					/>
					<LabChoice
						label={t("table.controls.columns")}
						value={columnCount}
						options={COLUMN_COUNTS}
						onChange={setColumnCount}
					/>
					<LabChoice
						label={t("table.controls.grouping")}
						value={grouping}
						options={GROUPINGS}
						optionLabel={(option) => groupingLabels[option]}
						onChange={(value) => {
							setGrouping(value);
							setCollapsed(new Set());
						}}
					/>
					<LabChoice label="density" value={density} options={DENSITIES} onChange={setDensity} />
					<LabToggle label={t("table.controls.pinStart")} value={pinStart} onChange={setPinStart} />
					<LabToggle label={t("table.controls.pinEnd")} value={pinEnd} onChange={setPinEnd} />
					<LabChoice
						label={t("table.controls.area")}
						value={area}
						options={AREA_OPTIONS}
						optionLabel={(option) =>
							option === "full" ? t("table.controls.areaFull") : `${option} px`
						}
						onChange={setArea}
					/>
					<LabToggle
						label={t("table.controls.totals")}
						value={withTotals}
						onChange={setWithTotals}
					/>
					<LabToggle label={t("table.controls.cover")} value={overlay} onChange={setOverlay} />
					<label className="flex items-center gap-1">
						<span className="select-none text-on-surface-variant">
							{t("table.controls.search")}
						</span>
						<input
							className="w-36 rounded-control border border-outline-variant bg-surface px-2 py-1"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
						/>
					</label>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<LabButton onClick={newList}>{t("table.actions.newList")}</LabButton>
					<LabButton
						onClick={() => {
							setRefresh((value) => value + 1);
							note(t("table.log.refresh"));
						}}
					>
						{t("table.actions.refresh")}
					</LabButton>
					<LabButton onClick={editOne}>{t("table.actions.editOne")}</LabButton>
					<LabButton onClick={simulateLoad}>{t("table.actions.load")}</LabButton>
					<LabButton onClick={() => setLoading((value) => !value)}>
						{t(loading ? "table.actions.loadingOn" : "table.actions.loadingOff")}
					</LabButton>
					<LabButton onClick={() => tableRef.current?.scrollToTop()}>scrollToTop</LabButton>
					<LabButton
						onClick={() => {
							const target = view.rows[Math.floor(Math.random() * view.rows.length)];
							if (target) jump(target.id);
						}}
					>
						{t("table.actions.scrollToRandom")}
					</LabButton>
					<input
						className="w-28 rounded-control border border-outline-variant bg-surface px-2 py-1"
						placeholder={t("table.actions.keyPlaceholder")}
						value={jumpKey}
						onChange={(event) => setJumpKey(event.target.value)}
					/>
					<LabButton onClick={() => jump(jumpKey)}>{t("table.actions.go")}</LabButton>
					<span className="text-on-surface-variant tabular-nums">
						{t("table.counters", {
							rows: view.rows.length,
							groups: view.groups?.length ?? 0,
							mountedRows: counters.rows,
							cells: counters.cells,
						})}
					</span>
				</div>

				<div className="flex min-h-0 flex-1 gap-3">
					<div
						ref={areaRef}
						className="relative min-h-0 flex-1 overflow-hidden rounded-container border border-outline-variant"
						style={{ maxWidth: AREA_WIDTH[area] }}
					>
						{viewKind === "table" ? (
							<Table
								aria-label={t("table.tableLabel")}
								{...shared}
								columns={columns}
								totals={totals}
								density={density === "auto" ? undefined : density}
								sort={sort}
								onSortRequest={(column, { additive }) => {
									setSort((current) => nextSort(current, column, additive));
									note(t(additive ? "table.log.sortAdditive" : "table.log.sort", { column }));
								}}
								onRowClick={openRow}
								activeKey={activeKey}
							/>
						) : (
							<VirtualList
								aria-label={t("table.listLabel")}
								{...shared}
								renderRow={(row) => (
									<LabCard row={row} statusLabel={labels.status[row.status]} onOpen={openRow} />
								)}
								rowHeight={labCardHeight}
								gap={8}
							/>
						)}
						{overlay && (
							<>
								<div
									className="absolute inset-x-0 top-0 z-40 flex items-center gap-2 border-outline-variant border-b bg-surface-container px-3 transition-transform"
									style={{
										height: CHIPS_HEIGHT,
										transform: chipsShown ? "none" : `translateY(-${CHIPS_HEIGHT}px)`,
									}}
								>
									<span className="rounded-pill bg-secondary-container px-3 py-1 text-xs">
										{t("table.cover.chipA")}
									</span>
									<span className="rounded-pill bg-secondary-container px-3 py-1 text-xs">
										{t("table.cover.chipB")}
									</span>
								</div>
								<div className="-translate-x-1/2 absolute bottom-3 left-1/2 z-40 rounded-pill bg-surface-container-highest px-6 py-3 shadow-menu">
									{t("table.cover.toolbar")}
								</div>
							</>
						)}
					</div>
					<pre className="w-72 shrink-0 overflow-auto rounded-container bg-surface-container p-2 font-mono text-xs">
						{log.join("\n")}
					</pre>
				</div>
			</div>
		</div>
	);
}
