import { defineModel, SyncKind } from "@verstat/contract";
import { z } from "zod";

export const customerModel = defineModel({
	name: "customers",
	fields: {
		name: z.string().trim().min(2).max(80),
		city: z.string().trim().max(60).nullish(),
	},
	sync: { kind: SyncKind.Catalog },
});

export type Customer = z.infer<typeof customerModel.schema>;
