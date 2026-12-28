import{Cr as e,Er as t,S as n,t as r,u as i,ur as a,xr as o}from"./index-3IeczGmI.js";import{t as s}from"./ArticleLinks-CVsQhc9J.js";import{n as c,r as l,t as u}from"./Prose-D-ZCaox1.js";import{t as d}from"./CodeBlock-C9yvYZUT.js";import{t as f}from"./ExternalLink-B3RJ9Dcn.js";import{t as p}from"./ProseList-CGqcGxNW.js";import{t as m}from"./UnpublishedNote-DuWssJjR.js";import{t as h}from"./ShowcasePanel-Cu8P8G-x.js";import{t as g}from"./CardsSkeleton-2k2Y93aZ.js";import{a as _,n as v,o as y,t as b}from"./use-ordering-D1DAJU8T.js";import{i as x,n as S}from"./repair-list.filters-DhnebfVu.js";import{t as C}from"./Table-BIcCcY9g.js";import{t as w}from"./repair-labels-CBP2pUcP.js";import{t as T}from"./use-repair-items-E1rvTNcE.js";import{t as E}from"./Root-DxFrTU02.js";var D=t(o(),1),O=e(),k=[{field:`receivedAt`,direction:`desc`}];function A(){let{t:e,i18n:t}=a(`datasetRepairs`),r=w(),{formatPrice:i}=n(),{items:o,groupIndex:s,isReady:c,error:l,reload:u}=T(`repairSummary`),d=b({items:o,passed:null,groupIndex:s},S,t.language,{yes:e(`yes`),no:e(`no`),enums:r.values},k),f={date:{desc:e(`sort.newest`),asc:e(`sort.oldest`)},number:{desc:e(`sort.largest`),asc:e(`sort.smallest`)},text:{asc:e(`sort.az`),desc:e(`sort.za`)}},p=e=>i(String(e??0)),m=(0,D.useMemo)(()=>[{key:`number`,header:r.fields.number,width:110,sortable:!0},{key:`customer`,header:r.fields.customer,width:150,grow:1,sortable:!0,format:e=>e.customer?.name??``},{key:`price`,header:r.fields.price,width:130,align:`end`,sortable:!0,format:e=>i(String(e.price))}],[r,i]);return c?(0,O.jsxs)(`div`,{className:`space-y-3`,children:[(0,O.jsxs)(`div`,{className:`flex flex-wrap items-center justify-between gap-3`,children:[(0,O.jsx)(`p`,{className:`text-on-surface`,children:e(`total`,{count:o.length,sum:p(d.totals?.price)})}),(0,O.jsx)(v,{ordering:d,sortItems:y(S,r.fields,f),groupItems:_(S,r.fields)})]}),(0,O.jsx)(`div`,{className:`h-96`,children:(0,O.jsx)(C,{rows:d.rows,rowKey:`id`,columns:m,groups:d.groups,renderGroupHeader:({header:t})=>`${t.label??e(`notSpecified`)} · ${t.count} · ${p(t.totals.price)}`,collapsedGroupKeys:d.collapsed,onGroupToggle:d.toggleGroup,sort:d.sorts.map(({field:e,direction:t})=>({column:e,direction:t})),onSortRequest:(e,{additive:t})=>d.requestSort(e,t)})})]}):l?(0,O.jsx)(x,{onRetry:u}):(0,O.jsx)(g,{count:3})}var j=`import {
	CardsSkeleton,
	groupFieldItemsOf,
	LoadFailed,
	OrderingButton,
	type SortWordsByKind,
	sortFieldItemsOf,
	useOrdering,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { Table, type TableColumn, useMoneyFormatter } from "@verstat/ui";
import { useMemo } from "react";
import type { RepairItem } from "./repair.projection";
import { useRepairLabels } from "./repair-labels";
import { repairListFields } from "./repair-list.fields";
import { useRepairItems } from "./use-repair-items";

const newestFirst = [{ field: "receivedAt", direction: "desc" }] as const;

export function RepairSummary() {
	const { t, i18n } = useTranslation("datasetRepairs");
	const labels = useRepairLabels();
	const { formatPrice } = useMoneyFormatter();
	const { items, groupIndex, isReady, error, reload } = useRepairItems("repairSummary");
	const ordering = useOrdering(
		{ items, passed: null, groupIndex },
		repairListFields,
		i18n.language,
		{ yes: t("yes"), no: t("no"), enums: labels.values },
		newestFirst,
	);

	const words: SortWordsByKind = {
		date: { desc: t("sort.newest"), asc: t("sort.oldest") },
		number: { desc: t("sort.largest"), asc: t("sort.smallest") },
		text: { asc: t("sort.az"), desc: t("sort.za") },
	};
	const sum = (value: number | null | undefined) => formatPrice(String(value ?? 0));
	const columns = useMemo<TableColumn<RepairItem>[]>(
		() => [
			{ key: "number", header: labels.fields.number, width: 110, sortable: true },
			{
				key: "customer",
				header: labels.fields.customer,
				width: 150,
				grow: 1,
				sortable: true,
				format: (repair) => repair.customer?.name ?? "",
			},
			{
				key: "price",
				header: labels.fields.price,
				width: 130,
				align: "end",
				sortable: true,
				format: (repair) => formatPrice(String(repair.price)),
			},
		],
		[labels, formatPrice],
	);

	if (!isReady) return error ? <LoadFailed onRetry={reload} /> : <CardsSkeleton count={3} />;

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-on-surface">
					{t("total", { count: items.length, sum: sum(ordering.totals?.price) })}
				</p>
				<OrderingButton
					ordering={ordering}
					sortItems={sortFieldItemsOf(repairListFields, labels.fields, words)}
					groupItems={groupFieldItemsOf(repairListFields, labels.fields)}
				/>
			</div>
			<div className="h-96">
				<Table
					rows={ordering.rows}
					rowKey="id"
					columns={columns}
					groups={ordering.groups}
					renderGroupHeader={({ header }) =>
						\`\${header.label ?? t("notSpecified")} · \${header.count} · \${sum(header.totals.price)}\`
					}
					collapsedGroupKeys={ordering.collapsed}
					onGroupToggle={ordering.toggleGroup}
					sort={ordering.sorts.map(({ field, direction }) => ({ column: field, direction }))}
					onSortRequest={(column, { additive }) => ordering.requestSort(column, additive)}
				/>
			</div>
		</div>
	);
}
`,M=`workers: referenceListField({
	key: "id",
	label: "name",
	group: true,
	from: { list: "jobs", path: "worker.id" },
}),
price: numberField({ total: "sum", from: { list: "jobs", path: "price" } }),`;function N(){let{t:e}=a(`datasetOrdering`);return(0,O.jsxs)(l,{title:e(`ordering.title`),lead:e(`ordering.lead`),children:[(0,O.jsx)(m,{packageName:`dataset`}),(0,O.jsxs)(c,{title:e(`ordering.see.title`),children:[(0,O.jsx)(p,{items:[e(`ordering.see.header`),e(`ordering.see.group`),e(`ordering.see.workers`),e(`ordering.see.total`)]}),(0,O.jsx)(h,{title:e(`ordering.live.title`),lead:e(`ordering.live.lead`),children:(0,O.jsx)(E,{children:(0,O.jsx)(A,{})})})]}),(0,O.jsxs)(c,{title:e(`ordering.totals.title`),children:[(0,O.jsx)(u,{text:e(`ordering.totals.lead`)}),(0,O.jsx)(d,{code:M}),(0,O.jsx)(u,{text:e(`ordering.totals.after`)})]}),(0,O.jsxs)(c,{title:e(`ordering.own.title`),children:[(0,O.jsx)(u,{text:e(`ordering.own.lead`)}),(0,O.jsx)(d,{code:j.trimEnd()})]}),(0,O.jsxs)(c,{title:e(`ordering.next.title`),children:[(0,O.jsx)(s,{links:[{to:`/collection/live`,label:e(`ordering.next.collection`)},{to:`/dataset/projection`,label:e(`ordering.next.projection`)},{to:`/kit/display/table`,label:e(`ordering.next.table`)}]}),(0,O.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,O.jsx)(`li`,{children:(0,O.jsx)(f,{href:i(`packages/dataset/docs/ordering.md`),children:(0,O.jsx)(r,{text:e(`ordering.next.document`)})})}),(0,O.jsx)(`li`,{children:(0,O.jsx)(f,{href:i(`packages/dataset/docs/own-view.md`),children:(0,O.jsx)(r,{text:e(`ordering.next.ownView`)})})})]})]})]})}export{N as default};