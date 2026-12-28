import { defineModel, SyncKind } from "@verstat/contract";
import { z } from "zod";
import { buildProjection } from "../projection/build.js";
import { defineProjection } from "../projection/define.js";
import {
	type AnyProjectionFields,
	defineFields,
	numberField,
	referenceField,
	referenceListField,
} from "../projection/fields.js";

/**
 * Orders with jobs: the example for the totals of groups.
 *
 * | order | customer | points | total | jobs (service · worker · min · sum) |
 * |---|---|---|---|---|
 * | 1041 | Martha | 2 | 900 | Painting · Iryna · 60 · 600; Cleaning · Anna · 40 · 300 |
 * | 1042 | Martha | 1 | 650 | Painting · Anna · 60 · 650 |
 * | 1043 | Ben | 3 | 1,250 | Assembly · Oleh · 30 · 250; Painting · Oleh · 60 · 600; Assembly · Oleh · 30 · 250 |
 * | 1044 | Clara | 0 | 500 | Cleaning · Anna · 40 · 300; Assembly · no worker · 30 · 200 |
 * | 1045 | Ben | 2 | 850 | Painting · Iryna · 60 · 600; Assembly · Anna · 30 · 250 |
 * | 1046 | Clara | 1 | 0 | no jobs |
 *
 * The total of 1043 is larger than the sum of its jobs by 150: the two don't have to agree.
 */

const ORDERS = "orders" as const;

const itemSchema = z.object({
	service: z.string(),
	worker: z.string().nullable(),
	min: z.number().nullable(),
	sum: z.number().nullable(),
});

export const orderModel = defineModel({
	name: ORDERS,
	fields: {
		customer: z.string(),
		points: z.number(),
		total: z.number(),
		items: z.array(itemSchema),
	},
	sync: { kind: SyncKind.Catalog },
});

interface Ref {
	id: string;
	label: string;
}

interface OrderJob {
	service: string;
	worker: Ref | null;
	min: number | null;
	sum: number | null;
}

const refOf = (name: string): Ref => ({ id: name, label: name });

function uniqueRefs(names: readonly (string | null)[]): Ref[] {
	const seen: string[] = [];
	for (const name of names) if (name !== null && !seen.includes(name)) seen.push(name);
	return seen.map(refOf);
}

export const orderProjection = defineProjection(
	orderModel,
	{},
)({
	from: ["points", "total"],
	derived: {
		customer: { compute: (order): Ref => refOf(order.customer) },
		items: {
			compute: (order): OrderJob[] =>
				order.items.map((item) => ({
					service: item.service,
					worker: item.worker === null ? null : refOf(item.worker),
					min: item.min,
					sum: item.sum,
				})),
		},
		services: { compute: (order): Ref[] => uniqueRefs(order.items.map((item) => item.service)) },
		workers: { compute: (order): Ref[] => uniqueRefs(order.items.map((item) => item.worker)) },
		minutes: {
			compute: (order): number | null =>
				order.items.length === 0
					? null
					: order.items.reduce((sum, item) => sum + (item.min ?? 0), 0),
		},
	},
});

export const orderFields = defineFields(orderProjection, {
	customer: referenceField({ key: "id", label: "label", group: true }),
	services: referenceListField({
		key: "id",
		label: "label",
		group: true,
		from: { list: "items", path: "service" },
	}),
	workers: referenceListField({
		key: "id",
		label: "label",
		group: true,
		from: { list: "items", path: "worker.id" },
	}),
	total: numberField({ total: "sum", from: { list: "items", path: "sum" } }),
	minutes: numberField({ total: "sum", from: { list: "items", path: "min" } }),
	points: numberField({ total: "sum" }),
});

const item = (service: string, worker: string | null, min: number, sum: number) => ({
	service,
	worker,
	min,
	sum,
});

export const orders = [
	{
		id: "1041",
		customer: "Martha",
		points: 2,
		total: 900,
		items: [item("Painting", "Iryna", 60, 600), item("Cleaning", "Anna", 40, 300)],
	},
	{
		id: "1042",
		customer: "Martha",
		points: 1,
		total: 650,
		items: [item("Painting", "Anna", 60, 650)],
	},
	{
		id: "1043",
		customer: "Ben",
		points: 3,
		total: 1250,
		items: [
			item("Assembly", "Oleh", 30, 250),
			item("Painting", "Oleh", 60, 600),
			item("Assembly", "Oleh", 30, 250),
		],
	},
	{
		id: "1044",
		customer: "Clara",
		points: 0,
		total: 500,
		items: [item("Cleaning", "Anna", 40, 300), item("Assembly", null, 30, 200)],
	},
	{
		id: "1045",
		customer: "Ben",
		points: 2,
		total: 850,
		items: [item("Painting", "Iryna", 60, 600), item("Assembly", "Anna", 30, 250)],
	},
	{ id: "1046", customer: "Clara", points: 1, total: 0, items: [] },
];

/** Builds the orders by the description of the fields: the base and the index of the groups. */
export function buildOrders(fields: AnyProjectionFields = orderFields) {
	return buildProjection(orderProjection, { source: orders, lookups: {} }, fields);
}
