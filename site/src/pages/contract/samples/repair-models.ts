import { defineModel, SyncKind } from "@verstat/contract";
import { zIsoDateTime, zPrice } from "@verstat/values";
import { z } from "zod";
import { Collection } from "./collections";

// read by a period: the parameters of the list are a part of the model
export const repairModel = defineModel({
	name: Collection.Repairs,
	fields: {
		receivedAt: zIsoDateTime,
		note: z.string().trim().max(1000).nullish(),
	},
	sync: { kind: SyncKind.Mutable },
	query: z.object({ dateFrom: zIsoDateTime, dateTo: zIsoDateTime }),
	filters: { dateRange: "receivedAt", search: ["note"] },
});

// lies in the answer of its repair
export const repairPartModel = defineModel({
	name: Collection.RepairParts,
	parent: Collection.Repairs,
	fields: { title: z.string().trim().min(1), price: zPrice },
	sync: { kind: SyncKind.Child },
});

// nested too, but read only by its own address
export const repairPhotoModel = defineModel({
	name: Collection.RepairPhotos,
	parent: Collection.Repairs,
	fields: { url: z.url() },
	sync: { kind: SyncKind.None },
});
