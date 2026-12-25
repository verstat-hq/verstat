import { createdAt, duration, id, money, updatedAt } from "@verstat/server/columns";
import { pgTable, text } from "drizzle-orm/pg-core";
import type { ServiceKind } from "../../contract/samples/service-model";

export const services = pgTable("services", {
	id: id(),
	title: text("title").notNull(),
	price: money("price").notNull(),
	duration: duration("duration"),
	kind: text("kind").$type<ServiceKind>().notNull(),
	createdBy: text("created_by"),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
});
