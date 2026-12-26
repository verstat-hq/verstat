import { useTranslation } from "@verstat/i18n";
import {
	Button,
	Input,
	SegmentedControl,
	Skeleton,
	SkeletonGroup,
	useDateFormatter,
	useLayoutMode,
	useScreenOwnsScroll,
	useScreenReachesBottom,
} from "@verstat/ui";
import { Plus, Search } from "@verstat/ui/icons";
import { useMemo } from "react";
import { STATUSES, useStatusOptions } from "../data/statuses";
import { useWorkshop } from "../data/store";
import { patchParams } from "../route";
import { Notifications } from "../shell/Notifications";
import { PageHeader } from "../shell/PageHeader";
import { FilterChips } from "./FilterChips";
import { FiltersPanel } from "./FiltersPanel";
import type { Filters } from "./filters";
import { writeFilters } from "./filters";
import { MoveDialog } from "./MoveDialog";
import { OrderForm } from "./OrderForm";
import { OrderPreview } from "./OrderPreview";
import { NoOrdersYet } from "./OrdersEmpty";
import { OrdersList } from "./OrdersList";
import { OrdersTable } from "./OrdersTable";
import { SortPicker } from "./SortPicker";
import { type OrdersView, useOrders } from "./use-orders";

/** The list of orders: a table on a wide screen, cards that scroll with the page on a phone. */
export function OrdersScreen(): React.ReactElement {
	const view = useOrders();
	const isPhone = useLayoutMode() === "mobile";

	return (
		<>
			{isPhone ? <PhoneOrders view={view} /> : <DeskOrders view={view} />}
			<OrderPreview />
			<MoveDialog />
			<OrderForm />
			<FiltersPanel filters={view.filters} />
		</>
	);
}

const setFilters = (filters: Partial<Filters>) => patchParams(writeFilters(filters));

function Statuses({ view }: { view: OrdersView }): React.ReactElement {
	const { t } = useTranslation("orders");
	const { optionsByValue } = useStatusOptions();
	const isPhone = useLayoutMode() === "mobile";

	const items = useMemo(
		() => [
			{ value: "all", label: t("allStatuses"), count: view.counts?.all },
			...STATUSES.map((value) => ({
				value,
				label: optionsByValue.get(value)?.title ?? value,
				count: view.counts?.[value],
			})),
		],
		[t, optionsByValue, view.counts],
	);

	return (
		<SegmentedControl
			aria-label={t("statusLabel")}
			items={items}
			itemCount="count"
			value={view.filters.status}
			onChange={(status) => setFilters({ status })}
			size={isPhone ? "md" : "sm"}
		/>
	);
}

function useSummary(view: OrdersView): React.ReactNode {
	const { t } = useTranslation("orders");
	const { orders, today } = useWorkshop();
	const isPhone = useLayoutMode() === "mobile";
	const { formatDate } = useDateFormatter();
	const mine = orders.filter((order) => order.date === today);
	const count = (status: string) => mine.filter((order) => order.status === status).length;

	if (view.records.isFirst)
		return (
			<SkeletonGroup label={t("loading")}>
				<Skeleton className="w-64 max-w-full" />
			</SkeletonGroup>
		);
	if (!view.records.hasRows) return formatDate(today, "fullDate");
	return t(isPhone ? "summaryShort" : "summary", {
		date: formatDate(today, "fullDate"),
		count: mine.length,
		work: count("work"),
		done: count("done"),
	});
}

function DeskOrders({ view }: { view: OrdersView }): React.ReactElement {
	const { t } = useTranslation("orders");
	const summary = useSummary(view);
	useScreenOwnsScroll();

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-4">
			<PageHeader title={t("title")} summary={summary}>
				<Notifications />
				<Input
					className="w-40 lg:w-56"
					fullWidth={false}
					clearable
					value={view.filters.query}
					onChange={(event) => setFilters({ query: event.target.value })}
					placeholder={t("search")}
					aria-label={t("search")}
					leadingIcon={<Search className="size-4" />}
				/>
				<Button icon={<Plus className="size-4" />} onClick={() => patchParams({ form: "1" })}>
					{t("create")}
				</Button>
			</PageHeader>
			{view.records.isEmpty ? (
				<NoOrdersYet />
			) : (
				<>
					<div className="flex items-center justify-between gap-3">
						<div className="min-w-0">
							<Statuses view={view} />
						</div>
						<div className="shrink-0">
							<SortPicker sort={view.sort} />
						</div>
					</div>
					<FilterChips filters={view.filters} onChange={setFilters} />
					<OrdersTable view={view} />
				</>
			)}
		</div>
	);
}

function PhoneOrders({ view }: { view: OrdersView }): React.ReactElement {
	const { t } = useTranslation("orders");
	const summary = useSummary(view);
	useScreenReachesBottom();

	return (
		<div className="flex flex-1 flex-col gap-3">
			<PageHeader title={t("title")} summary={summary}>
				<SortPicker sort={view.sort} />
			</PageHeader>
			{view.records.isEmpty ? (
				<NoOrdersYet />
			) : (
				<>
					<Statuses view={view} />
					<FilterChips filters={view.filters} onChange={setFilters} />
					<OrdersList view={view} />
				</>
			)}
		</div>
	);
}
