import{t as e}from"./list-method-CH9ZFCG9.js";import{a as t,o as n,s as r}from"./schemas-BPAkdmBq.js";import{Jn as i,sr as a,t as o,u as s}from"./index-C93s8gDQ.js";import{t as c}from"./ArticleLinks-CZRI73Zu.js";import{n as l,r as u,t as d}from"./Prose-CJG1QdO9.js";import{t as f}from"./CodeBlock-CMYVUnjV.js";import{t as p}from"./ExternalLink-PeqzBtR1.js";import{t as m}from"./ProseList-Dk_wBOIe.js";import{i as h,n as g,r as _,t as v}from"./service-model-C47cS2YQ.js";import{t as y}from"./date-schemas-DbCk387G.js";import{t as b}from"./money-schemas-2-IobTRw.js";import{t as x}from"./UnpublishedNote-Bl925IN-.js";var S=_({name:g.Repairs,fields:{receivedAt:y,note:n().trim().max(1e3).nullish()},sync:{kind:h.Mutable},query:t({dateFrom:y,dateTo:y}),filters:{dateRange:`receivedAt`,search:[`note`]}}),C=_({name:g.RepairParts,parent:g.Repairs,fields:{title:n().trim().min(1),price:b},sync:{kind:h.Child}}),w=_({name:g.RepairPhotos,parent:g.Repairs,fields:{url:r()},sync:{kind:h.None}}),T=`import { defineModel, SyncKind } from "@verstat/contract";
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
`,E=a(),D=e=>JSON.stringify(e)??`undefined`,O=[`listMethodOf(serviceModel); // ${D(e(v))}`,`listMethodOf(repairModel); // ${D(e(S))}`,`listMethodOf(repairPartModel); // ${D(e(C))}`,`listMethodOf(repairPhotoModel); // ${D(e(w))}`,``,`Object.keys(repairModel.querySchema.shape);`,`// ${D(Object.keys(S.querySchema.shape))}`].join(`
`);function k(){let{t:e}=i(`contractSync`);return(0,E.jsxs)(u,{title:e(`sync.title`),lead:e(`sync.lead`),children:[(0,E.jsx)(x,{}),(0,E.jsxs)(l,{title:e(`sync.kinds.title`),children:[(0,E.jsx)(d,{text:e(`sync.kinds.lead`)}),(0,E.jsx)(m,{items:[e(`sync.kinds.catalog`),e(`sync.kinds.mutable`),e(`sync.kinds.child`),e(`sync.kinds.none`)]}),(0,E.jsx)(f,{code:T.trimEnd()}),(0,E.jsx)(d,{text:e(`sync.kinds.shape`)}),(0,E.jsx)(d,{text:e(`sync.kinds.report`)})]}),(0,E.jsxs)(l,{title:e(`sync.method.title`),children:[(0,E.jsx)(d,{text:e(`sync.method.rule`)}),(0,E.jsx)(f,{code:O}),(0,E.jsx)(d,{text:e(`sync.method.search`)}),(0,E.jsx)(d,{text:e(`sync.method.around`)})]}),(0,E.jsxs)(l,{title:e(`sync.nesting.title`),children:[(0,E.jsx)(d,{text:e(`sync.nesting.address`)}),(0,E.jsx)(m,{items:[e(`sync.nesting.child`),e(`sync.nesting.none`)]}),(0,E.jsx)(d,{text:e(`sync.nesting.limits`)}),(0,E.jsx)(m,{items:[e(`sync.nesting.catalog`),e(`sync.nesting.level`)]})]}),(0,E.jsxs)(l,{title:e(`sync.next.title`),children:[(0,E.jsx)(c,{links:[{to:`/contract/model`,label:e(`sync.next.model`)},{to:`/contract/errors`,label:e(`sync.next.errors`)}]}),(0,E.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,E.jsx)(`li`,{children:(0,E.jsx)(p,{href:s(`packages/contract/docs/models.md`),children:(0,E.jsx)(o,{text:e(`sync.next.document`)})})})})]})]})}export{k as default};