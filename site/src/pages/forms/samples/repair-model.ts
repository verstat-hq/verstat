import { defineModel, enumValues, SyncKind } from "@verstat/contract";
import { zPlainDate } from "@verstat/values";
import { z } from "zod";

export const RepairStatus = { New: "new", InProgress: "in_progress", Ready: "ready" } as const;
export type RepairStatus = (typeof RepairStatus)[keyof typeof RepairStatus];

export const repairModel = defineModel({
	name: "repairs",
	fields: {
		// a check of the model's own: a code, and never a phrase
		number: z
			.string()
			.trim()
			.min(1)
			.max(12)
			.refine((number) => number.startsWith("R-"), "NUMBER_PREFIX"),
		device: z.string().trim().min(2).max(80),
		customerId: z.uuid().nullish(),
		problem: z.string().trim().max(500).nullish(),
		status: z.enum(enumValues(RepairStatus)).default(RepairStatus.New),
		dueDate: zPlainDate.nullish(),
		hours: z.number().min(0.5).max(40).nullish(),
		warranty: z.boolean().default(false),
	},
	sync: { kind: SyncKind.Catalog },
});

export type Repair = z.infer<typeof repairModel.schema>;
