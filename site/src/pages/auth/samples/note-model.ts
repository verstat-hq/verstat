import { defineModel, SyncKind } from "@verstat/contract";
import { z } from "zod";

export const noteModel = defineModel({
	name: "notes",
	fields: { title: z.string().trim().min(1) },
	sync: { kind: SyncKind.Catalog },
});

export type Note = z.output<typeof noteModel.schema>;
export type NewNote = z.output<typeof noteModel.createSchema>;
