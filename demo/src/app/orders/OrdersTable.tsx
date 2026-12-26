import { useTranslation } from "@verstat/i18n";
import { cn, FloatingToolbar, type RowGroup, Table, type TableColumn, useToast } from "@verstat/ui";
import {
	ChevronsDownUp,
	ChevronsUpDown,
	Download,
	Printer,
	RefreshCw,
	Sigma,
	SlidersHorizontal,
} from "@verstat/ui/icons";
import { useCallback, useMemo, useState } from "react";
import { timeOf } from "../data/generate";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order } from "../data/types";
import { LOOK } from "../look";
import { patchParams, useRoute } from "../route";
import { ColorDot } from "../shell/ColorDot";
import { download } from "./export";
import { countFilters } from "./filters";
import { NoRows } from "./OrdersEmpty";
import { useOrderMenu } from "./use-order-menu";
import type { DayHeader, OrdersView } from "./use-orders";

/** The room the toolbar takes over the last rows, px. */
const TOOLBAR = 72;

export function OrdersTable({ view }: { view: OrdersView }): React.ReactElement {
	const { t } = useTranslation("orders");
	const { client, master } = useWorkshop();
	const texts = useTexts();
	const open = useRoute().params.get("open");
	const menuOf = useOrderMenu();
	const toast = useToast();
	const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
	const [withTotals, setWithTotals] = useState(false);
	const [isExporting, setIsExporting] = useState(false);

	const columns = useMemo<TableColumn<Order>[]>(
		() => [
			{
				key: "time",
				header: t("time"),
				width: 84,
				sortable: true,
				format: (row) => timeOf(row.minute),
			},
			{ key: "what", header: t("order"), width: 300, grow: 2, minWidth: 220, format: texts.order },
			{
				key: "client",
				header: t("client"),
				width: 180,
				grow: 1,
				minWidth: 130,
				sortable: true,
				format: (row) => texts.client(client(row.clientId)),
			},
			{
				key: "master",
				header: t("master"),
				width: 180,
				grow: 1,
				minWidth: 140,
				sortable: true,
				format: (row) => texts.master(master(row.masterId)),
				render: (row) => (
					<span className="flex min-w-0 items-center gap-2">
						<ColorDot color={master(row.masterId)?.color} />
						<span className="truncate">{texts.master(master(row.masterId))}</span>
					</span>
				),
			},
			{
				key: "status",
				header: t("statusLabel"),
				width: 150,
				sortable: true,
				render: (row) => <StatusBadge status={row.status} />,
			},
			{
				key: "sum",
				header: t("sum"),
				width: 110,
				align: "end",
				sortable: true,
				format: (row) => texts.sum(row.sum),
			},
		],
		[t, texts, client, master],
	);

	const toggle = useCallback((key: string) => {
		setCollapsed((keys) => {
			const next = new Set(keys);
			if (!next.delete(key)) next.add(key);
			return next;
		});
	}, []);

	const sortBy = (column: string) => {
		const isSame = (view.sort?.column ?? "time") === column;
		const direction = isSame && view.sort?.direction !== "desc" ? "desc" : "asc";
		patchParams({
			sort: column === "time" && direction === "asc" ? null : `${column}.${direction}`,
		});
	};

	const exportOrders = (): void => {
		const { rows } = view;
		setIsExporting(true);
		const message = toast({ text: t("preparing"), loading: true });
		// The time a server would take.
		setTimeout(() => {
			setIsExporting(false);
			message.update({
				text: t("prepared", { count: rows.length }),
				tone: "success",
				action: { label: t("download"), onSelect: () => download(rows, texts, client) },
			});
		}, 1500);
	};

	const header = (group: RowGroup<DayHeader>) => (
		<span className="flex items-baseline gap-2">
			{group.header.name}
			<span className={LOOK.caption}>{t("ordersCount", { count: group.header.count })}</span>
		</span>
	);
	const isAllCollapsed = view.groups !== undefined && collapsed.size >= view.groups.length;
	// Sorted by anything but the time, the orders have no days. Until they come, there is nothing to say.
	const withoutDays = !view.groups && (!view.records.hasRows || t("noDays"));

	return (
		<div className="relative min-h-0 flex-1">
			<div className={cn(LOOK.panel, "h-full overflow-hidden")}>
				<Table
					aria-label={t("title")}
					rows={view.rows}
					rowKey="id"
					columns={columns}
					sort={view.sort ? [view.sort] : undefined}
					onSortRequest={sortBy}
					onRowClick={(row) => patchParams({ open: row.id })}
					rowMenu={menuOf}
					activeKey={open}
					insets={{ bottom: TOOLBAR }}
					groups={view.groups}
					renderGroupHeader={header}
					collapsedGroupKeys={collapsed}
					onGroupToggle={toggle}
					groupTotals={withTotals ? (group) => ({ sum: texts.sum(group.header.sum) }) : undefined}
					loading={view.records.isLoading}
					empty={<NoRows view={view} />}
				/>
			</div>
			<div className="pointer-events-none absolute inset-x-0 bottom-0">
				<FloatingToolbar
					status={
						view.rows.length > 0
							? t("found", { count: view.rows.length, sum: texts.sum(view.total) })
							: undefined
					}
					actions={[
						{ icon: RefreshCw, label: t("refresh"), onClick: view.records.reload },
						{
							icon: SlidersHorizontal,
							label: t("filters"),
							badge: countFilters(view.filters),
							onClick: () => patchParams({ filters: "1" }),
						},
						{
							icon: Sigma,
							label: withTotals ? t("hideDayTotals") : t("showDayTotals"),
							onClick: () => setWithTotals((shown) => !shown),
							disabled: withoutDays,
						},
						{
							icon: isAllCollapsed ? ChevronsUpDown : ChevronsDownUp,
							label: isAllCollapsed ? t("expandDays") : t("collapseDays"),
							onClick: () =>
								setCollapsed(new Set(isAllCollapsed ? [] : view.groups?.map((group) => group.key))),
							disabled: withoutDays,
						},
					]}
					hiddenActions={[
						{
							icon: Download,
							label: t("export"),
							onClick: exportOrders,
							disabled: isExporting && t("preparing"),
						},
						{ icon: Printer, label: t("print"), onClick: () => window.print() },
					]}
				/>
			</div>
		</div>
	);
}
