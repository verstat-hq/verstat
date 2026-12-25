import { defineModel, enumValues, SyncKind } from "@verstat/contract";
import { zIsoDuration, zPrice } from "@verstat/values";
import { z } from "zod";
import { Collection } from "./collections";

export enum ServiceKind {
	Repair = "repair",
	Maintenance = "maintenance",
}

export const serviceModel = defineModel({
	name: Collection.Services,
	fields: {
		title: z.string().trim().min(1).max(40),
		price: zPrice,
		duration: zIsoDuration.nullish(),
		kind: z.enum(enumValues(ServiceKind)).default(ServiceKind.Repair),
	},
	// set by the server: it comes in an answer, and no form gives it
	managed: { createdBy: z.uuid().nullish() },
	sync: { kind: SyncKind.Catalog },
});

export type Service = z.infer<typeof serviceModel.schema>;
export type NewService = z.input<typeof serviceModel.createSchema>;
