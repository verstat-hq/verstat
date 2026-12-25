import{Fn as e,gn as t,l as n,t as r}from"./index-Ctdt8beH.js";import{t as i}from"./ArticleLinks-B0kRSLOl.js";import{n as a,r as o,t as s}from"./Prose-vp-Bba_m.js";import{t as c}from"./CodeBlock-KIUKF0hx.js";import{n as l}from"./StandHeader-D3rv1tXL.js";import{t as u}from"./ProseList-CoUF4Y2n.js";import{t as d}from"./service-model-BIncqzcD.js";import{t as f}from"./UnpublishedNote-BPrI6MQJ.js";var p=`import { defineModel, enumValues, SyncKind } from "@verstat/contract";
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
`,m=e(),h=e=>JSON.stringify(e)??`undefined`,g={title:` Cleaning `,price:`800`},_={price:`900.5`},v=[`serviceModel.createSchema.parse(${h(g)});`,`// ${h(d.createSchema.parse(g))}`,``,`serviceModel.patchSchema.parse(${h(_)});`,`// ${h(d.patchSchema.parse(_))}`,``,`Object.keys(serviceModel.schema.shape);`,`// ${h(Object.keys(d.schema.shape))}`].join(`
`);function y(){let{t:e}=t(`contractModel`);return(0,m.jsxs)(o,{title:e(`model.title`),lead:e(`model.lead`),children:[(0,m.jsx)(f,{}),(0,m.jsxs)(a,{title:e(`model.declare.title`),children:[(0,m.jsx)(s,{text:e(`model.declare.lead`)}),(0,m.jsx)(c,{code:p.trimEnd()}),(0,m.jsx)(s,{text:e(`model.declare.name`)})]}),(0,m.jsxs)(a,{title:e(`model.derived.title`),children:[(0,m.jsx)(u,{items:[e(`model.derived.create`),e(`model.derived.patch`),e(`model.derived.schema`),e(`model.derived.query`)]}),(0,m.jsx)(s,{text:e(`model.derived.sample`)}),(0,m.jsx)(c,{code:v})]}),(0,m.jsxs)(a,{title:e(`model.options.title`),children:[(0,m.jsx)(u,{items:[e(`model.options.managed`),e(`model.options.restricted`),e(`model.options.naturalKey`),e(`model.options.readonly`),e(`model.options.softDelete`),e(`model.options.parent`)]}),(0,m.jsx)(s,{text:e(`model.options.contradiction`)})]}),(0,m.jsx)(a,{title:e(`model.never.title`),children:(0,m.jsx)(u,{items:[e(`model.never.secret`),e(`model.never.outside`),e(`model.never.tenant`),e(`model.never.look`)]})}),(0,m.jsxs)(a,{title:e(`model.next.title`),children:[(0,m.jsx)(i,{links:[{to:`/contract/sync`,label:e(`model.next.sync`)},{to:`/contract/errors`,label:e(`model.next.errors`)},{to:`/values/money`,label:e(`model.next.money`)},{to:`/values/dates`,label:e(`model.next.dates`)}]}),(0,m.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,m.jsx)(`li`,{children:(0,m.jsx)(l,{href:n(`packages/contract/docs/models.md`),children:(0,m.jsx)(r,{text:e(`model.next.document`)})})})})]})]})}export{y as default};