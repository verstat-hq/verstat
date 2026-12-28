import{t as e}from"./list-method-BL9LvRP3.js";import{c as t,m as n,u as r}from"./schemas-BQp2RqpH.js";import{Cr as i,t as a,u as o,ur as s}from"./index-3IeczGmI.js";import{t as c}from"./ArticleLinks-CVsQhc9J.js";import{n as l,r as u,t as d}from"./Prose-D-ZCaox1.js";import{t as f}from"./CodeBlock-C9yvYZUT.js";import{t as p}from"./ExternalLink-B3RJ9Dcn.js";import{t as m}from"./ProseList-CGqcGxNW.js";import{n as h,t as g}from"./define-model-DxNxTOzo.js";import{t as _}from"./date-schemas-BjAgYwwp.js";import{t as v}from"./money-schemas-D-JcrBPf.js";import{n as y,t as b}from"./service-model-C6inN4Xr.js";import{t as x}from"./UnpublishedNote-B5GjvN9P.js";var S=g({name:y.Repairs,fields:{receivedAt:_,note:r().trim().max(1e3).nullish()},sync:{kind:h.Mutable},query:t({dateFrom:_,dateTo:_}),filters:{dateRange:`receivedAt`,search:[`note`]}}),C=g({name:y.RepairParts,parent:y.Repairs,fields:{title:r().trim().min(1),price:v},sync:{kind:h.Child}}),w=g({name:y.RepairPhotos,parent:y.Repairs,fields:{url:n()},sync:{kind:h.None}}),T=`import { defineModel, SyncKind } from "@verstat/contract";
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
`,E=i(),D=e=>JSON.stringify(e)??`undefined`,O=[`listMethodOf(serviceModel); // ${D(e(b))}`,`listMethodOf(repairModel); // ${D(e(S))}`,`listMethodOf(repairPartModel); // ${D(e(C))}`,`listMethodOf(repairPhotoModel); // ${D(e(w))}`,``,`Object.keys(repairModel.querySchema.shape);`,`// ${D(Object.keys(S.querySchema.shape))}`].join(`
`);function k(){let{t:e}=s(`contractSync`);return(0,E.jsxs)(u,{title:e(`sync.title`),lead:e(`sync.lead`),children:[(0,E.jsx)(x,{}),(0,E.jsxs)(l,{title:e(`sync.kinds.title`),children:[(0,E.jsx)(d,{text:e(`sync.kinds.lead`)}),(0,E.jsx)(m,{items:[e(`sync.kinds.catalog`),e(`sync.kinds.mutable`),e(`sync.kinds.child`),e(`sync.kinds.none`)]}),(0,E.jsx)(f,{code:T.trimEnd()}),(0,E.jsx)(d,{text:e(`sync.kinds.shape`)}),(0,E.jsx)(d,{text:e(`sync.kinds.report`)})]}),(0,E.jsxs)(l,{title:e(`sync.method.title`),children:[(0,E.jsx)(d,{text:e(`sync.method.rule`)}),(0,E.jsx)(f,{code:O}),(0,E.jsx)(d,{text:e(`sync.method.search`)}),(0,E.jsx)(d,{text:e(`sync.method.around`)})]}),(0,E.jsxs)(l,{title:e(`sync.nesting.title`),children:[(0,E.jsx)(d,{text:e(`sync.nesting.address`)}),(0,E.jsx)(m,{items:[e(`sync.nesting.child`),e(`sync.nesting.none`)]}),(0,E.jsx)(d,{text:e(`sync.nesting.limits`)}),(0,E.jsx)(m,{items:[e(`sync.nesting.catalog`),e(`sync.nesting.level`)]})]}),(0,E.jsxs)(l,{title:e(`sync.next.title`),children:[(0,E.jsx)(c,{links:[{to:`/contract/model`,label:e(`sync.next.model`)},{to:`/contract/errors`,label:e(`sync.next.errors`)}]}),(0,E.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,E.jsx)(`li`,{children:(0,E.jsx)(p,{href:o(`packages/contract/docs/models.md`),children:(0,E.jsx)(a,{text:e(`sync.next.document`)})})})})]})]})}export{k as default};