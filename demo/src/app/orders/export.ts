import type { Texts } from "../data/texts";
import type { Client, Order } from "../data/types";

/** The list as it is seen, as a file for a spreadsheet. */
export function download(
	orders: readonly Order[],
	texts: Texts,
	client: (id: string) => Client | undefined,
): void {
	const cell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
	const lines = orders.map((order) =>
		[order.id, order.date, texts.order(order), texts.client(client(order.clientId)), order.sum]
			.map(cell)
			.join(";"),
	);
	const link = document.createElement("a");
	link.href = URL.createObjectURL(new Blob([`﻿${lines.join("\n")}`], { type: "text/csv" }));
	link.download = "orders.csv";
	link.click();
	URL.revokeObjectURL(link.href);
}
