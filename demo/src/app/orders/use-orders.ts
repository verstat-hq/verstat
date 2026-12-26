import type { RowGroup, TableSort } from "@verstat/ui";
import { useMemo } from "react";
import { useDayName } from "../data/days";
import { type Records, useRecords } from "../data/records";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order, OrderStatus } from "../data/types";
import { useRoute } from "../route";
import { byDay, type Filters, matches, readFilters, readSort } from "./filters";

/** The header of a day: its name, how many orders it has and their sum. */
export interface DayHeader {
	name: string;
	count: number;
	sum: number;
}

export interface OrdersView {
	filters: Filters;
	sort: TableSort | null;
	rows: readonly Order[];
	/** The days, while the orders go by time; another order mixes the days. */
	groups: readonly RowGroup<DayHeader>[] | undefined;
	/** Unknown until the orders have come. */
	counts: Record<OrderStatus | "all", number> | undefined;
	total: number;
	records: Records;
}

/** The orders as the address asks for them: filtered, sorted, and put into days. */
export function useOrders(): OrdersView {
	const { params } = useRoute();
	const { orders, today, client, master } = useWorkshop();
	const texts = useTexts();
	const dayName = useDayName();
	const records = useRecords("orders");

	const view = useMemo(() => {
		const filters = readFilters(params);
		const sort = readSort(params);
		const words = (order: Order) =>
			[
				order.id,
				texts.order(order),
				texts.client(client(order.clientId)),
				texts.address(client(order.clientId)),
			].join(" ");
		const found = orders.filter((order) => matches(order, filters, today, words(order)));

		const counts = { all: found.length, new: 0, work: 0, wait: 0, done: 0, off: 0 };
		for (const order of found) counts[order.status]++;

		const rows = found.filter(
			(order) => filters.status === "all" || order.status === filters.status,
		);
		const time = byDay(today);
		const keys: Record<string, (a: Order, b: Order) => number> = {
			time,
			sum: (a, b) => a.sum - b.sum,
			client: (a, b) =>
				texts.client(client(a.clientId)).localeCompare(texts.client(client(b.clientId))),
			master: (a, b) =>
				texts.master(master(a.masterId)).localeCompare(texts.master(master(b.masterId))),
			status: (a, b) => a.status.localeCompare(b.status),
		};
		const compare = keys[sort?.column ?? "time"] ?? time;
		const sign = sort?.direction === "desc" ? -1 : 1;
		rows.sort((a, b) => sign * compare(a, b) || time(a, b));

		const groups: RowGroup<DayHeader>[] = [];
		for (const [index, order] of rows.entries()) {
			const last = groups.at(-1);
			if (last?.key === order.date) {
				last.count++;
				last.header.count++;
				last.header.sum += order.sum;
			} else
				groups.push({
					key: order.date,
					depth: 0,
					start: index,
					count: 1,
					header: { name: dayName(order.date), count: 1, sum: order.sum },
				});
		}
		return {
			filters,
			sort,
			rows,
			groups: sort && sort.column !== "time" ? undefined : groups,
			counts,
			total: rows.reduce((sum, order) => sum + order.sum, 0),
		};
	}, [params, orders, today, client, master, texts, dayName]);
	return useMemo(
		() =>
			records.hasRows
				? { ...view, records }
				: { ...view, records, rows: [], groups: undefined, counts: undefined, total: 0 },
		[view, records],
	);
}
