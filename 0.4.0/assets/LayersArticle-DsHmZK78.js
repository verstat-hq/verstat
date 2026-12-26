import{Jn as e,sr as t,t as n,u as r}from"./index-C93s8gDQ.js";import{t as i}from"./ArticleLinks-CZRI73Zu.js";import{n as a,r as o,t as s}from"./Prose-CJG1QdO9.js";import{t as c}from"./CodeBlock-CMYVUnjV.js";import{t as l}from"./ExternalLink-PeqzBtR1.js";import{t as u}from"./ProseList-Dk_wBOIe.js";import{t as d}from"./UnpublishedNote-BDNwoicU.js";var f=`import type { RowsOf } from "@verstat/server";
import { type Column, eq, sql } from "drizzle-orm";

/** The person who signed in, as the guard of the server has put them into the context. */
export interface Person {
	userId: string;
}

/** Everybody who signed in sees every service; who made a new one is written down. */
export const workshopRows: RowsOf<Person> = {
	visible: () => sql\`true\`,
	stamp: ({ userId }) => ({ createdBy: userId }),
};

/** A record is seen by its author alone. */
export const personalRows = (author: Column): RowsOf<Person> => ({
	visible: ({ userId }) => eq(author, userId),
	stamp: ({ userId }) => ({ createdBy: userId }),
});
`,p=`import { createdAt, duration, id, money, updatedAt } from "@verstat/server/columns";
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
`,m=`import { BaseRepository, BaseService, type ServerDb } from "@verstat/server";
import { toIsoDateTime } from "@verstat/values";
import type { z } from "zod";
import { type Service, serviceModel } from "../../contract/samples/service-model";
import { type Person, workshopRows } from "./owners";
import { services } from "./schema";

type ServiceRow = typeof services.$inferSelect;
type NewService = z.output<typeof serviceModel.createSchema>;
type ServicePatch = z.output<typeof serviceModel.patchSchema>;

export class ServicesService extends BaseService<
	Service,
	ServiceRow,
	NewService,
	ServicePatch,
	unknown,
	Person
> {
	constructor(db: ServerDb) {
		super(new BaseRepository(db, services, workshopRows, services.id), db, serviceModel);
	}

	protected toEntity(row: ServiceRow): Service {
		return {
			...row,
			createdAt: toIsoDateTime(row.createdAt.toISOString()),
			updatedAt: toIsoDateTime(row.updatedAt.toISOString()),
		};
	}
}
`,h=t();function g(){let{t}=e(`serverLayers`);return(0,h.jsxs)(o,{title:t(`layers.title`),lead:t(`layers.lead`),children:[(0,h.jsx)(d,{packageName:`server`}),(0,h.jsxs)(a,{title:t(`layers.three.title`),children:[(0,h.jsx)(u,{items:[t(`layers.three.repository`),t(`layers.three.service`),t(`layers.three.routes`)]}),(0,h.jsx)(s,{text:t(`layers.three.stack`)})]}),(0,h.jsxs)(a,{title:t(`layers.entity.title`),children:[(0,h.jsx)(s,{text:t(`layers.entity.table`)}),(0,h.jsx)(c,{code:p.trimEnd()}),(0,h.jsx)(s,{text:t(`layers.entity.service`)}),(0,h.jsx)(c,{code:m.trimEnd()}),(0,h.jsx)(s,{text:t(`layers.entity.model`)})]}),(0,h.jsxs)(a,{title:t(`layers.owner.title`),children:[(0,h.jsx)(s,{text:t(`layers.owner.lead`)}),(0,h.jsx)(c,{code:f.trimEnd()}),(0,h.jsx)(u,{items:[t(`layers.owner.visible`),t(`layers.owner.stamp`),t(`layers.owner.shared`),t(`layers.owner.forgotten`)]})]}),(0,h.jsxs)(a,{title:t(`layers.base.title`),children:[(0,h.jsx)(u,{items:[t(`layers.base.scope`),t(`layers.base.delete`),t(`layers.base.filters`),t(`layers.base.errors`),t(`layers.base.mask`),t(`layers.base.hooks`),t(`layers.base.together`)]}),(0,h.jsx)(s,{text:t(`layers.base.not`)})]}),(0,h.jsxs)(a,{title:t(`layers.next.title`),children:[(0,h.jsx)(i,{links:[{to:`/server/routes`,label:t(`layers.next.routes`)},{to:`/server/migrations`,label:t(`layers.next.migrations`)},{to:`/contract/model`,label:t(`layers.next.model`)}]}),(0,h.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,h.jsx)(`li`,{children:(0,h.jsx)(l,{href:r(`packages/server/docs/repository-and-service.md`),children:(0,h.jsx)(n,{text:t(`layers.next.document`)})})})})]})]})}export{g as default};