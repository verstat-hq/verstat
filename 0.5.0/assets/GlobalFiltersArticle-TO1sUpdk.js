import{Cr as e,Er as t,t as n,u as r,ur as i,xr as a}from"./index-3IeczGmI.js";import{t as o}from"./ArticleLinks-CVsQhc9J.js";import{n as s,r as c,t as l}from"./Prose-D-ZCaox1.js";import{t as u}from"./CodeBlock-C9yvYZUT.js";import{t as d}from"./ExternalLink-B3RJ9Dcn.js";import{t as f}from"./ProseList-CGqcGxNW.js";import{t as p}from"./UnpublishedNote-DuWssJjR.js";import{t as m}from"./ShowcasePanel-Cu8P8G-x.js";import{C as h,S as g,a as _,b as v,f as y,h as b,p as x,r as S,s as C,t as w,v as T,x as E,y as D}from"./Root-DxFrTU02.js";import{t as O}from"./GlobalFilterPanel-NHUdoiY1.js";import{t as k}from"./repair-labels-CBP2pUcP.js";import{i as A}from"./Select-Bi9Sza4I.js";var j=`import {
	type ChoiceOption,
	type GlobalFilterItem,
	GlobalFilterPanel,
	stableKey,
	useGlobalFilters,
	useLoader,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { useState } from "react";
import { DEVICES } from "../demo/workshop-data";
import { useRepairs } from "./entities";
import type { RepairStatus } from "./models";
import { useRepairLabels } from "./repair-labels";
import { repairSearchFilters } from "./repair-search.filters";

const devices: ChoiceOption[] = DEVICES.map((device) => ({ value: device, label: device }));

export function RepairSearch() {
	const { t } = useTranslation("datasetGlobal");
	const { fields, statuses } = useRepairLabels();
	const repairs = useRepairs();

	const filters = useGlobalFilters(repairSearchFilters, { scope: "repairSearch" });
	const { isLoading } = useLoader({
		filters,
		loadData: ({ period, search, customer, device, statuses }) => [
			repairs.getList({
				dateFrom: period.from,
				dateTo: period.to,
				customerId: customer,
				device,
				status: statuses as RepairStatus[] | undefined,
				search,
			}),
		],
	});

	const labels: Record<keyof typeof repairSearchFilters, string> = {
		period: t("global.filters.period"),
		search: t("global.filters.search"),
		customer: fields.customer,
		device: fields.device,
		statuses: fields.status,
	};
	// what the controls of a choice are given
	const data: Record<string, ChoiceOption[]> = {
		device: devices,
		statuses: statuses.options.map(({ value, title }) => ({ value, label: title })),
	};
	const items = Object.entries(repairSearchFilters).map(
		([key, filter]): GlobalFilterItem => ({
			key,
			type: filter.type,
			control: filter.control,
			required: filter.required,
			collection: filter.collection,
			fixed: filters.fixedKeys.has(key),
			label: labels[key as keyof typeof labels],
			placeholder: t("global.filters.any"),
			data: data[key],
		}),
	);

	// a change makes a draft, and "Apply" makes one request of all of it
	const [draft, setDraft] = useState<Record<string, unknown>>({});
	const applied: Record<string, unknown> = filters.filter;
	const current = { ...applied, ...draft };
	const changedKeys = new Set(
		Object.keys(draft).filter((key) => stableKey(draft[key]) !== stableKey(applied[key])),
	);

	return (
		<GlobalFilterPanel
			items={items}
			values={current}
			isReady
			isLoading={isLoading}
			changedKeys={changedKeys}
			changeCount={changedKeys.size}
			canApply={items.every((item) => !item.required || current[item.key] != null)}
			onChange={(key, value) => setDraft((before) => ({ ...before, [key]: value }))}
			onApply={() => {
				filters.setFilter(draft);
				setDraft({});
			}}
			onReset={() => setDraft({})}
		/>
	);
}
`,M=`import {
	defineGlobalFilters,
	entityFilter,
	manyOfFilter,
	oneOfFilter,
	periodFilter,
	textFilter,
} from "@verstat/dataset";
import { SemanticPeriod } from "@verstat/values";

export const repairSearchFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.Last30Days }),
	search: textFilter(),
	customer: entityFilter("customers"),
	device: oneOfFilter(),
	statuses: manyOfFilter(),
});
`,N=t(a(),1),P=T({period:g({required:!0,initial:A.Last30Days}),search:h(),customer:D(`customers`),device:E(),statuses:v()}),F=e(),I=C.map(e=>({value:e,label:e}));function L(){let{t:e}=i(`datasetGlobal`),{fields:t,statuses:n}=k(),r=S(),a=x(P,{scope:`repairSearch`}),{isLoading:o}=y({filters:a,loadData:({period:e,search:t,customer:n,device:i,statuses:a})=>[r.getList({dateFrom:e.from,dateTo:e.to,customerId:n,device:i,status:a,search:t})]}),s={period:e(`global.filters.period`),search:e(`global.filters.search`),customer:t.customer,device:t.device,statuses:t.status},c={device:I,statuses:n.options.map(({value:e,title:t})=>({value:e,label:t}))},l=Object.entries(P).map(([t,n])=>({key:t,type:n.type,control:n.control,required:n.required,collection:n.collection,fixed:a.fixedKeys.has(t),label:s[t],placeholder:e(`global.filters.any`),data:c[t]})),[u,d]=(0,N.useState)({}),f=a.filter,p={...f,...u},m=new Set(Object.keys(u).filter(e=>b(u[e])!==b(f[e])));return(0,F.jsx)(O,{items:l,values:p,isReady:!0,isLoading:o,changedKeys:m,changeCount:m.size,canApply:l.every(e=>!e.required||p[e.key]!=null),onChange:(e,t)=>d(n=>({...n,[e]:t})),onApply:()=>{a.setFilter(u),d({})},onReset:()=>d({})})}function R(){let{t:e}=i(`datasetGlobal`),{last:t}=_();return(0,F.jsxs)(m,{title:e(`global.live.title`),lead:e(`global.live.lead`),className:`space-y-6`,children:[(0,F.jsx)(w,{children:(0,F.jsx)(L,{})}),(0,F.jsx)(u,{label:e(`global.live.query`),...t?{value:t.query}:{code:e(`global.live.nothing`)}}),(0,F.jsx)(`p`,{role:`status`,className:`text-on-surface`,children:e(`global.live.returned`,{count:t?.returned??0})})]})}function z(){let{t:e}=i(`datasetGlobal`);return(0,F.jsxs)(c,{title:e(`global.title`),lead:e(`global.lead`),children:[(0,F.jsx)(p,{packageName:`dataset`}),(0,F.jsxs)(s,{title:e(`global.see.title`),children:[(0,F.jsx)(f,{items:[e(`global.see.draft`),e(`global.see.period`),e(`global.see.optional`),e(`global.see.address`)]}),(0,F.jsx)(R,{})]}),(0,F.jsxs)(s,{title:e(`global.write.title`),children:[(0,F.jsx)(l,{text:e(`global.write.declaration`)}),(0,F.jsx)(u,{code:M.trimEnd()}),(0,F.jsx)(l,{text:e(`global.write.component`)}),(0,F.jsx)(u,{code:j.trimEnd()})]}),(0,F.jsx)(s,{title:e(`global.rules.title`),children:(0,F.jsx)(f,{items:[e(`global.rules.owner`),e(`global.rules.loadData`),e(`global.rules.order`),e(`global.rules.zone`)]})}),(0,F.jsxs)(s,{title:e(`global.next.title`),children:[(0,F.jsx)(o,{links:[{to:`/dataset/local-filters`,label:e(`global.next.local`)},{to:`/collection/component`,label:e(`global.next.component`)},{to:`/values/dates`,label:e(`global.next.dates`)}]}),(0,F.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,F.jsx)(`li`,{children:(0,F.jsx)(d,{href:r(`packages/dataset/docs/global-filters.md`),children:(0,F.jsx)(n,{text:e(`global.next.document`)})})}),(0,F.jsx)(`li`,{children:(0,F.jsx)(d,{href:r(`packages/dataset/docs/address.md`),children:(0,F.jsx)(n,{text:e(`global.next.address`)})})})]})]})]})}export{z as default};