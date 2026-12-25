import type { DateTimeRangeValue, RangeValue, TableSort } from "@verstat/ui";
import { isInRange, isOpenRange } from "@verstat/ui";
import {
	isSemanticPeriod,
	type PlainDate,
	semanticPeriodDays,
	toIsoDateTime,
	utcToZonedParts,
} from "@verstat/values";
import { TIME_ZONE } from "../data/generate";
import type { Order, OrderStatus } from "../data/types";

/** What is chosen in the list of orders. It lives in the address, so a link opens the same list. */
export interface Filters {
	status: OrderStatus | "all";
	query: string;
	masters: string[];
	payment: "any" | "paid" | "unpaid";
	sum: RangeValue;
	period: DateTimeRangeValue | null;
	warranty: boolean;
}

export type SortKey = "time" | "sum" | "client" | "master" | "status";

const number = (text: string | undefined) => (text ? Number(text) : null);

export function readFilters(params: URLSearchParams): Filters {
	const [from, to] = (params.get("sum") ?? "").split("-");
	const period = params.get("period");
	const [start, end] = (period ?? "").split("~");
	return {
		status: (params.get("status") as OrderStatus | null) ?? "all",
		query: params.get("q") ?? "",
		masters: params.get("masters")?.split(",") ?? [],
		payment: (params.get("pay") as Filters["payment"] | null) ?? "any",
		sum: [number(from), number(to)],
		period: isSemanticPeriod(period)
			? period
			: start && end
				? [toIsoDateTime(start), toIsoDateTime(end)]
				: null,
		warranty: params.get("warranty") === "1",
	};
}

export function writeFilters(filters: Partial<Filters>): Record<string, string | null> {
	const out: Record<string, string | null> = {};
	if (filters.status !== undefined) out.status = filters.status === "all" ? null : filters.status;
	if (filters.query !== undefined) out.q = filters.query || null;
	if (filters.masters !== undefined) out.masters = filters.masters.join(",") || null;
	if (filters.payment !== undefined) out.pay = filters.payment === "any" ? null : filters.payment;
	if (filters.sum !== undefined)
		out.sum = isOpenRange(filters.sum) ? null : filters.sum.map((edge) => edge ?? "").join("-");
	if (filters.period !== undefined)
		out.period = Array.isArray(filters.period) ? filters.period.join("~") : filters.period;
	if (filters.warranty !== undefined) out.warranty = filters.warranty ? "1" : null;
	return out;
}

export const NO_FILTERS = {
	masters: [],
	payment: "any",
	sum: [null, null],
	period: null,
	warranty: false,
} as const satisfies Partial<Filters>;

/** How many filters of the panel are on; the statuses and the search have places of their own. */
export function countFilters(filters: Filters): number {
	return [
		filters.masters.length > 0,
		filters.payment !== "any",
		!isOpenRange(filters.sum),
		filters.period !== null,
		filters.warranty,
	].filter(Boolean).length;
}

/** The first and the last day of a period, on the clock of the workshop. */
export function daysOf(period: DateTimeRangeValue, today: PlainDate): [PlainDate, PlainDate] {
	if (typeof period === "string") {
		const { from, to } = semanticPeriodDays(period, today);
		return [from, to];
	}
	const [from, to] = period.map((edge) => utcToZonedParts(edge, TIME_ZONE)?.date ?? today);
	return [from ?? today, to ?? today];
}

/** Everything but the status, which has its counts beside it. */
export function matches(order: Order, filters: Filters, today: PlainDate, words: string): boolean {
	if (
		filters.query &&
		!words.toLocaleLowerCase().includes(filters.query.trim().toLocaleLowerCase())
	)
		return false;
	if (filters.masters.length > 0 && !filters.masters.includes(order.masterId)) return false;
	if (filters.payment !== "any" && order.paid !== (filters.payment === "paid")) return false;
	if (!isInRange(order.sum, filters.sum)) return false;
	if (filters.warranty && !order.warranty) return false;
	if (filters.period) {
		const [from, to] = daysOf(filters.period, today);
		if (order.date < from || order.date > to) return false;
	}
	return true;
}

export function readSort(params: URLSearchParams): TableSort | null {
	const [column, direction] = (params.get("sort") ?? "").split(".");
	return column ? { column, direction: direction === "desc" ? "desc" : "asc" } : null;
}

/** What is next comes first, from today on, and after it what has been, the last day first. */
export function byDay(today: PlainDate): (a: Order, b: Order) => number {
	return (a, b) => {
		const [aPast, bPast] = [a.date < today, b.date < today];
		if (aPast !== bPast) return aPast ? 1 : -1;
		if (a.date !== b.date) return a.date < b.date === aPast ? 1 : -1;
		return a.minute - b.minute;
	};
}
