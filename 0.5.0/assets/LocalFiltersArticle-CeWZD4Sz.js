import{Cr as e,Er as t,t as n,u as r,ur as i,xr as a}from"./index-3IeczGmI.js";import{t as o}from"./ArticleLinks-CVsQhc9J.js";import{n as s,r as c,t as l}from"./Prose-D-ZCaox1.js";import{t as u}from"./CodeBlock-C9yvYZUT.js";import{t as d}from"./ExternalLink-B3RJ9Dcn.js";import{t as f}from"./ProseList-CGqcGxNW.js";import{t as p}from"./UnpublishedNote-DuWssJjR.js";import{t as m}from"./ShowcasePanel-Cu8P8G-x.js";import{t as h}from"./CardsSkeleton-2k2Y93aZ.js";import{i as g,n as _}from"./repair-list.filters-DhnebfVu.js";import{d as v,l as y,n as b,r as x,t as S,u as C}from"./use-local-filters-BqS1f8GT.js";import{t as w}from"./repair-labels-CBP2pUcP.js";import{t as T}from"./use-repair-items-E1rvTNcE.js";import{t as E}from"./Root-DxFrTU02.js";var D=t(a(),1),O=e();function k(){let{t:e,i18n:t}=i(`datasetRepairs`),n=w(),{items:r,facets:a,isReady:o,error:s,reload:c}=T(`repairFinder`),l=S(r,_,a),u=(0,D.useMemo)(()=>y(_,n.fields),[n]),d=(0,D.useMemo)(()=>C(_,a,{language:t.language,yes:e(`yes`),no:e(`no`),empty:e(`notSpecified`)},n.values,n.empties),[a,t.language,n,e]);return o?(0,O.jsxs)(`div`,{className:`space-y-3`,children:[(0,O.jsx)(x,{filters:l,items:u,options:v(d,l.counts),searchPlaceholder:e(`search`)}),(0,O.jsx)(b,{filters:l}),(0,O.jsx)(`ul`,{className:`divide-y divide-outline-variant`,children:l.visible.slice(0,8).map(e=>(0,O.jsxs)(`li`,{className:`flex justify-between gap-4 py-2 text-on-surface`,children:[(0,O.jsxs)(`span`,{className:`min-w-0 truncate`,children:[e.number,` · `,e.device]}),(0,O.jsx)(`span`,{className:`shrink-0 text-on-surface-variant`,children:e.customer?.name??n.empties.customer})]},e.id))})]}):s?(0,O.jsx)(g,{onRetry:c}):(0,O.jsx)(h,{count:3})}var A=`import {
	CardsSkeleton,
	LoadFailed,
	LocalFilterBar,
	LocalFilterCount,
	localFilterItemsOf,
	localFilterOptionsOf,
	useLocalFilters,
	withLocalCounts,
} from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { useRepairLabels } from "./repair-labels";
import { repairListFields } from "./repair-list.fields";
import { useRepairItems } from "./use-repair-items";

export function RepairFinder() {
	const { t, i18n } = useTranslation("datasetRepairs");
	const labels = useRepairLabels();
	const { items, facets, isReady, error, reload } = useRepairItems("repairFinder");
	const local = useLocalFilters(items, repairListFields, facets);

	const filters = useMemo(() => localFilterItemsOf(repairListFields, labels.fields), [labels]);
	// the options once for a reading, and their numbers after every choice
	const loaded = useMemo(
		() =>
			localFilterOptionsOf(
				repairListFields,
				facets,
				{ language: i18n.language, yes: t("yes"), no: t("no"), empty: t("notSpecified") },
				labels.values,
				labels.empties,
			),
		[facets, i18n.language, labels, t],
	);

	if (!isReady) return error ? <LoadFailed onRetry={reload} /> : <CardsSkeleton count={3} />;

	return (
		<div className="space-y-3">
			<LocalFilterBar
				filters={local}
				items={filters}
				options={withLocalCounts(loaded, local.counts)}
				searchPlaceholder={t("search")}
			/>
			<LocalFilterCount filters={local} />
			<ul className="divide-y divide-outline-variant">
				{local.visible.slice(0, 8).map((repair) => (
					<li key={repair.id} className="flex justify-between gap-4 py-2 text-on-surface">
						<span className="min-w-0 truncate">
							{repair.number} · {repair.device}
						</span>
						<span className="shrink-0 text-on-surface-variant">
							{repair.customer?.name ?? labels.empties.customer}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
`,j=`status: enumField({
	values: Object.values(RepairStatus),
	filter: anyOfFilter({ control: LocalFilterControl.Select }),
}),
daysInWork: numberField({ filter: rangeFilter({ scale: "compressed", presets: [7, 30] }) }),
isArchived: booleanField({ filter: booleanFilter({ initial: false }) }),`;function M(){let{t:e}=i(`datasetLocal`);return(0,O.jsxs)(c,{title:e(`local.title`),lead:e(`local.lead`),children:[(0,O.jsx)(p,{packageName:`dataset`}),(0,O.jsxs)(s,{title:e(`local.see.title`),children:[(0,O.jsx)(f,{items:[e(`local.see.counts`),e(`local.see.together`),e(`local.see.empty`),e(`local.see.search`),e(`local.see.range`)]}),(0,O.jsx)(m,{title:e(`local.live.title`),lead:e(`local.live.lead`),children:(0,O.jsx)(E,{children:(0,O.jsx)(k,{})})})]}),(0,O.jsxs)(s,{title:e(`local.types.title`),children:[(0,O.jsx)(l,{text:e(`local.types.lead`)}),(0,O.jsx)(f,{items:[e(`local.types.anyOf`),e(`local.types.boolean`),e(`local.types.range`)]}),(0,O.jsx)(l,{text:e(`local.types.explicit`)}),(0,O.jsx)(u,{code:j}),(0,O.jsx)(l,{text:e(`local.types.missing`)})]}),(0,O.jsxs)(s,{title:e(`local.write.title`),children:[(0,O.jsx)(l,{text:e(`local.write.lead`)}),(0,O.jsx)(u,{code:A.trimEnd()}),(0,O.jsx)(l,{text:e(`local.write.phone`)})]}),(0,O.jsxs)(s,{title:e(`local.next.title`),children:[(0,O.jsx)(o,{links:[{to:`/dataset/projection`,label:e(`local.next.fields`)},{to:`/dataset/ordering`,label:e(`local.next.ordering`)},{to:`/collection/live`,label:e(`local.next.collection`)}]}),(0,O.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,O.jsx)(`li`,{children:(0,O.jsx)(d,{href:r(`packages/dataset/docs/local-filters.md`),children:(0,O.jsx)(n,{text:e(`local.next.document`)})})})})]})]})}export{M as default};