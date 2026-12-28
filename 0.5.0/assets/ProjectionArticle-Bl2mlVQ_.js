import{Cr as e,Er as t,t as n,u as r,ur as i,xr as a}from"./index-3IeczGmI.js";import{t as o}from"./ArticleLinks-CVsQhc9J.js";import{n as s,r as c,t as l}from"./Prose-D-ZCaox1.js";import{t as u}from"./CodeBlock-C9yvYZUT.js";import{t as d}from"./ExternalLink-B3RJ9Dcn.js";import{t as f}from"./ProseList-CGqcGxNW.js";import{t as p}from"./UnpublishedNote-DuWssJjR.js";import{t as m}from"./LinesSkeleton-8-_1VBuo.js";import{i as h}from"./repair-list.filters-DhnebfVu.js";import{t as g}from"./SegmentedControl-CjAO498n.js";import{t as _}from"./ShowcasePanel-Cu8P8G-x.js";import{t as v}from"./Root-DxFrTU02.js";import{t as y}from"./use-repair-items-E1rvTNcE.js";var b=`import { byId, defineProjection, type ProjectionItem } from "@verstat/dataset";
import { moneyToMinor } from "@verstat/values";
import { customerModel, repairModel, workerModel } from "./models";

/** Money is a string. As a number it can be sorted, narrowed and totalled. */
const amountOf = (price: string): number => (moneyToMinor(price) ?? 0) / 100;

export const repairProjection = defineProjection(repairModel, {
	customers: byId(customerModel),
	workers: byId(workerModel),
})({
	from: ["number", "device", "status", "receivedAt", "isWarranty"],
	derived: {
		// what the screen needs of the customer, and not the whole record
		customer: {
			compute: (repair, { customers }) => {
				const customer = repair.customerId ? customers.get(repair.customerId) : undefined;
				return customer ? { id: customer.id, name: customer.name, phone: customer.phone } : null;
			},
		},
		// each worker once, however many jobs of theirs there are
		workers: {
			compute: (repair, { workers }) =>
				[...new Set(repair.jobs.map((job) => job.workerId))]
					.map((id) => workers.get(id))
					.filter((worker) => worker !== undefined)
					.map(({ id, name }) => ({ id, name })),
		},
		jobs: {
			compute: (repair) =>
				repair.jobs.map((job) => ({ worker: { id: job.workerId }, price: amountOf(job.price) })),
		},
		price: {
			compute: (repair): number => repair.jobs.reduce((sum, job) => sum + amountOf(job.price), 0),
		},
	},
});

export type RepairItem = ProjectionItem<
	typeof repairProjection.model,
	typeof repairProjection.from,
	typeof repairProjection.derived
>;
`,x=`import {
	booleanField,
	dateField,
	defineFields,
	enumField,
	numberField,
	referenceField,
	referenceListField,
	textField,
} from "@verstat/dataset";
import { RepairStatus } from "./models";
import { repairProjection } from "./repair.projection";

export const repairListFields = defineFields(repairProjection, {
	number: textField({ search: true, sort: true, width: 110 }),
	device: textField({ search: true, grow: 1, minWidth: 160 }),
	customer: referenceField({
		key: "id",
		label: "name",
		search: ["name", "phone"],
		filter: true,
		sort: true,
		group: true,
		grow: 1,
		minWidth: 150,
	}),
	workers: referenceListField({
		key: "id",
		label: "name",
		filter: true,
		group: true,
		maxLines: 2,
		width: 160,
		// under a worker, their own jobs are counted, and not the whole repairs
		from: { list: "jobs", path: "worker.id" },
	}),
	status: enumField({
		values: Object.values(RepairStatus),
		filter: true,
		sort: true,
		group: true,
		width: 130,
	}),
	isWarranty: booleanField({ filter: true, width: 110 }),
	receivedAt: dateField({ sort: true, width: 190 }),
	price: numberField({
		filter: true,
		sort: true,
		total: "sum",
		from: { list: "jobs", path: "price" },
		align: "end",
		width: 120,
	}),
});
`,S=t(a(),1),C=e();function w(){let{t:e}=i(`datasetProjection`);return(0,C.jsx)(_,{title:e(`projection.live.title`),lead:e(`projection.live.lead`),children:(0,C.jsx)(v,{children:(0,C.jsx)(E,{})})})}var T=4;function E(){let{t:e}=i(`datasetProjection`),{items:t,records:n,isReady:r,error:a,reload:o}=y(`repairItems`),[s,c]=(0,S.useState)(null);if(!r)return a?(0,C.jsx)(h,{onRetry:o,size:`sm`}):(0,C.jsx)(m,{});let l=t.slice(0,T),d=l.find(e=>e.id===s)??l[0];return(0,C.jsxs)(`div`,{className:`space-y-4`,children:[(0,C.jsx)(g,{items:l.map(({id:e,number:t})=>({id:e,number:t})),itemValue:`id`,itemLabel:`number`,value:d?.id??null,onChange:e=>c(e)}),(0,C.jsxs)(`div`,{className:`grid gap-4 md:grid-cols-2`,children:[(0,C.jsx)(u,{label:e(`projection.live.record`),className:`max-h-96`,value:n.find(e=>e.id===d?.id)}),(0,C.jsx)(u,{label:e(`projection.live.item`),className:`max-h-96`,value:d})]})]})}function D(){let{t:e}=i(`datasetProjection`);return(0,C.jsxs)(c,{title:e(`projection.title`),lead:e(`projection.lead`),children:[(0,C.jsx)(p,{packageName:`dataset`}),(0,C.jsxs)(s,{title:e(`projection.see.title`),children:[(0,C.jsx)(f,{items:[e(`projection.see.customer`),e(`projection.see.workers`),e(`projection.see.price`),e(`projection.see.empty`)]}),(0,C.jsx)(w,{})]}),(0,C.jsxs)(s,{title:e(`projection.write.title`),children:[(0,C.jsx)(l,{text:e(`projection.write.projection`)}),(0,C.jsx)(u,{code:b.trimEnd()}),(0,C.jsx)(l,{text:e(`projection.write.after`)})]}),(0,C.jsxs)(s,{title:e(`projection.fields.title`),children:[(0,C.jsx)(l,{text:e(`projection.fields.lead`)}),(0,C.jsx)(u,{code:x.trimEnd()}),(0,C.jsx)(f,{items:[e(`projection.fields.owner`),e(`projection.fields.labels`),e(`projection.fields.checked`)]})]}),(0,C.jsxs)(s,{title:e(`projection.memory.title`),children:[(0,C.jsx)(l,{text:e(`projection.memory.lead`)}),(0,C.jsx)(l,{text:e(`projection.memory.size`)})]}),(0,C.jsxs)(s,{title:e(`projection.next.title`),children:[(0,C.jsx)(o,{links:[{to:`/dataset/global-filters`,label:e(`projection.next.global`)},{to:`/dataset/local-filters`,label:e(`projection.next.local`)},{to:`/collection/live`,label:e(`projection.next.collection`)}]}),(0,C.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,C.jsx)(`li`,{children:(0,C.jsx)(d,{href:r(`packages/dataset/docs/projection.md`),children:(0,C.jsx)(n,{text:e(`projection.next.document`)})})}),(0,C.jsx)(`li`,{children:(0,C.jsx)(d,{href:r(`packages/dataset/docs/fields.md`),children:(0,C.jsx)(n,{text:e(`projection.next.fields`)})})})]})]})]})}export{D as default};