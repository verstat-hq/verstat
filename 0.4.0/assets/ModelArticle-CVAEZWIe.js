import{Jn as e,sr as t,t as n,u as r}from"./index-C93s8gDQ.js";import{t as i}from"./ArticleLinks-CZRI73Zu.js";import{n as a,r as o,t as s}from"./Prose-CJG1QdO9.js";import{t as c}from"./CodeBlock-CMYVUnjV.js";import{t as l}from"./ExternalLink-PeqzBtR1.js";import{t as u}from"./ProseList-Dk_wBOIe.js";import{t as d}from"./service-model-C47cS2YQ.js";import{t as f}from"./UnpublishedNote-Bl925IN-.js";var p=`import { defineModel, enumValues, SyncKind } from "@verstat/contract";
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
`,m=t(),h=e=>JSON.stringify(e)??`undefined`,g={title:` Cleaning `,price:`800`},_={price:`900.5`},v=[`serviceModel.createSchema.parse(${h(g)});`,`// ${h(d.createSchema.parse(g))}`,``,`serviceModel.patchSchema.parse(${h(_)});`,`// ${h(d.patchSchema.parse(_))}`,``,`Object.keys(serviceModel.schema.shape);`,`// ${h(Object.keys(d.schema.shape))}`].join(`
`);function y(){let{t}=e(`contractModel`);return(0,m.jsxs)(o,{title:t(`model.title`),lead:t(`model.lead`),children:[(0,m.jsx)(f,{}),(0,m.jsxs)(a,{title:t(`model.declare.title`),children:[(0,m.jsx)(s,{text:t(`model.declare.lead`)}),(0,m.jsx)(c,{code:p.trimEnd()}),(0,m.jsx)(s,{text:t(`model.declare.name`)})]}),(0,m.jsxs)(a,{title:t(`model.derived.title`),children:[(0,m.jsx)(u,{items:[t(`model.derived.create`),t(`model.derived.patch`),t(`model.derived.schema`),t(`model.derived.query`)]}),(0,m.jsx)(s,{text:t(`model.derived.sample`)}),(0,m.jsx)(c,{code:v})]}),(0,m.jsxs)(a,{title:t(`model.options.title`),children:[(0,m.jsx)(u,{items:[t(`model.options.managed`),t(`model.options.restricted`),t(`model.options.naturalKey`),t(`model.options.readonly`),t(`model.options.softDelete`),t(`model.options.parent`)]}),(0,m.jsx)(s,{text:t(`model.options.contradiction`)})]}),(0,m.jsx)(a,{title:t(`model.never.title`),children:(0,m.jsx)(u,{items:[t(`model.never.secret`),t(`model.never.outside`),t(`model.never.tenant`),t(`model.never.look`)]})}),(0,m.jsxs)(a,{title:t(`model.next.title`),children:[(0,m.jsx)(i,{links:[{to:`/contract/sync`,label:t(`model.next.sync`)},{to:`/contract/errors`,label:t(`model.next.errors`)},{to:`/values/money`,label:t(`model.next.money`)},{to:`/values/dates`,label:t(`model.next.dates`)}]}),(0,m.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:r(`packages/contract/docs/models.md`),children:(0,m.jsx)(n,{text:t(`model.next.document`)})})})})]})]})}export{y as default};