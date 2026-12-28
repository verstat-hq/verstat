import { defineModel, enumValues, SyncKind } from "@verstat/contract";
import { zIsoDateTime, zPhoneNumber, zPrice } from "@verstat/values";
import { z } from "zod";

export const RepairStatus = {
	New: "new",
	InProgress: "in_progress",
	Ready: "ready",
	Returned: "returned",
} as const;
export type RepairStatus = (typeof RepairStatus)[keyof typeof RepairStatus];

export const customerModel = defineModel({
	name: "customers",
	fields: { name: z.string().trim().min(2).max(80), phone: zPhoneNumber.nullish() },
	sync: { kind: SyncKind.Catalog },
});

export const workerModel = defineModel({
	name: "workers",
	fields: { name: z.string().trim().min(2).max(80) },
	sync: { kind: SyncKind.Catalog },
});

export const repairModel = defineModel({
	name: "repairs",
	fields: {
		number: z.string().trim().min(1).max(12),
		device: z.string().trim().min(2).max(80),
		customerId: z.uuid().nullish(),
		status: z.enum(enumValues(RepairStatus)).default(RepairStatus.New),
		receivedAt: zIsoDateTime,
		isWarranty: z.boolean().default(false),
		// what was done, by whom and for how much
		jobs: z.array(z.object({ title: z.string(), workerId: z.uuid(), price: zPrice })),
	},
	// repairs only grow in number: they are read by a period
	sync: { kind: SyncKind.Mutable },
	query: z.object({
		dateFrom: zIsoDateTime,
		dateTo: zIsoDateTime,
		customerId: z.uuid().optional(),
		device: z.string().optional(),
		status: z.array(z.enum(enumValues(RepairStatus))).optional(),
	}),
	filters: {
		dateRange: "receivedAt",
		exact: { customerId: "customerId", device: "device", status: "status" },
		search: ["number", "device"],
	},
});

export type Customer = z.infer<typeof customerModel.schema>;
export type Worker = z.infer<typeof workerModel.schema>;
export type Repair = z.infer<typeof repairModel.schema>;
