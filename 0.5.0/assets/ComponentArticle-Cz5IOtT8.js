import{Cr as e,t,u as n,ur as r}from"./index-3IeczGmI.js";import{t as i}from"./ArticleLinks-CVsQhc9J.js";import{n as a,r as o,t as s}from"./Prose-D-ZCaox1.js";import{t as c}from"./CodeBlock-C9yvYZUT.js";import{t as l}from"./ExternalLink-B3RJ9Dcn.js";import{t as u}from"./ProseList-CGqcGxNW.js";import{t as d}from"./UnpublishedNote-DuWssJjR.js";var f=`import {
	DatasetProvider,
	type EntityFilterSelectRegistry,
	type EntityPreviewRegistry,
} from "@verstat/dataset";
import { useReactRouterAddress } from "@verstat/dataset/react-router";
import { lazy } from "react";
import { CustomerSelect } from "./CustomerSelect";

/** What a record is opened with, by the name of its collection. Its code comes when it is opened. */
const previews: EntityPreviewRegistry = { repairs: lazy(() => import("./RepairPreview")) };

/** What a record is chosen with in a global filter. */
const selects: EntityFilterSelectRegistry = { customers: CustomerSelect };

/** At the root of the application, inside the providers of the kit. */
export function Root({ children }: { children: React.ReactNode }) {
	return (
		<DatasetProvider previews={previews} selects={selects} useAddress={useReactRouterAddress}>
			{children}
		</DatasetProvider>
	);
}
`,p=`import { defineGlobalFilters, entityFilter, periodFilter } from "@verstat/dataset";
import { SemanticPeriod } from "@verstat/values";

export const repairListFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.Last30Days }),
	customer: entityFilter("customers"),
});
`,m=`import { CollectionShell, useCollectionManager } from "@verstat/collection";
import { useTranslation } from "@verstat/i18n";
import { useToast } from "@verstat/ui";
import { Copy } from "@verstat/ui/icons";
import { useCustomers, useRepairs, useWorkers } from "../../dataset/samples/entities";
import { repairProjection } from "../../dataset/samples/repair.projection";
import { useRepairLabels } from "../../dataset/samples/repair-labels";
import { repairListFields } from "../../dataset/samples/repair-list.fields";
import { repairListFilters } from "../../dataset/samples/repair-list.filters";
import { useRepairCells } from "./repair-cells";

const newestFirst = [{ field: "receivedAt", direction: "desc" }] as const;

export function RepairCollection() {
	const { t } = useTranslation("collectionLive");
	const toast = useToast();
	const labels = useRepairLabels();
	const cells = useRepairCells();
	const repairs = useRepairs();
	const customers = useCustomers();
	const workers = useWorkers();

	const collection = useCollectionManager({
		projection: repairProjection,
		fields: repairListFields,
		fieldLabels: labels.fields,
		valueLabels: labels.values,
		emptyLabels: labels.empties,
		cells,
		initialSort: newestFirst,
		filters: repairListFilters,
		filterTexts: {
			period: { label: t("live.filters.period") },
			customer: {
				label: t("live.filters.customer"),
				placeholder: t("live.filters.anyCustomer"),
				nameOf: (id) => customers.items.find((customer) => customer.id === id)?.name,
			},
		},
		source: repairs,
		lookups: { customers, workers },
		// every reading of the screen: the records, and all they are joined with
		loadData: ({ period, customer }) => [
			repairs.getList({ dateFrom: period.from, dateTo: period.to, customerId: customer }),
			customers.getList(),
			workers.getList(),
		],
	});

	return (
		<CollectionShell
			collection={collection}
			title={t("live.title")}
			searchPlaceholder={t("live.search")}
			rowMenu={(repair) => ({
				label: repair.number,
				items: [
					{
						label: t("live.copy"),
						icon: Copy,
						onSelect: async () => {
							await navigator.clipboard.writeText(repair.number);
							toast(t("live.copied", { number: repair.number }));
						},
					},
				],
			})}
		/>
	);
}
`,h=`import type { CellDisplays } from "@verstat/collection";
import { useDateFormatter } from "@verstat/ui";
import { useMemo } from "react";
import type { RepairItem } from "../../dataset/samples/repair.projection";
import type { repairListFields } from "../../dataset/samples/repair-list.fields";

/** A field shown in its own way: a sum with its currency. */
export function useRepairCells() {
	const { locale } = useDateFormatter();

	return useMemo<CellDisplays<typeof repairListFields, RepairItem>>(() => {
		const money = new Intl.NumberFormat(locale, {
			style: "currency",
			currency: "UAH",
			currencyDisplay: "narrowSymbol",
			minimumFractionDigits: 0,
		});
		return {
			// the text of a cell, and of the totals too
			price: { format: (price) => money.format(price) },
		};
	}, [locale]);
}
`,g=e(),_=`@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "@verstat/dataset/styles.css";
@import "@verstat/collection/styles.css";`,v=`const card = useMemo<CollectionCard<RepairItem>>(
	() => ({
		height: 44,
		render: (repair) => {
			const status = statuses.optionsByValue.get(repair.status);
			return (
				<div className="flex h-11 items-center justify-between gap-3">
					<span className="truncate font-semibold">{repair.device}</span>
					{status && <Badge label={status.title} tone={status.tone} />}
				</div>
			);
		},
	}),
	[statuses],
);

<CollectionShell
	collection={collection}
	title={t("repairs")}
	card={card}
	itemName={(repair) => repair.number}
/>`;function y(){let{t:e}=r(`collectionComponent`);return(0,g.jsxs)(o,{title:e(`component.title`),lead:e(`component.lead`),children:[(0,g.jsx)(d,{packageName:`collection`}),(0,g.jsxs)(a,{title:e(`component.write.title`),children:[(0,g.jsx)(u,{items:[e(`component.write.projection`),e(`component.write.fields`)]}),(0,g.jsx)(s,{text:e(`component.write.filters`)}),(0,g.jsx)(c,{code:p.trimEnd()}),(0,g.jsx)(s,{text:e(`component.write.component`)}),(0,g.jsx)(c,{code:m.trimEnd()}),(0,g.jsx)(s,{text:e(`component.write.loadData`)})]}),(0,g.jsxs)(a,{title:e(`component.values.title`),children:[(0,g.jsx)(s,{text:e(`component.values.lead`)}),(0,g.jsx)(c,{code:h.trimEnd()}),(0,g.jsx)(s,{text:e(`component.values.card`)}),(0,g.jsx)(c,{code:v})]}),(0,g.jsxs)(a,{title:e(`component.needs.title`),children:[(0,g.jsx)(s,{text:e(`component.needs.root`)}),(0,g.jsx)(c,{code:f.trimEnd()}),(0,g.jsx)(s,{text:e(`component.needs.styles`)}),(0,g.jsx)(c,{code:_}),(0,g.jsx)(u,{items:[e(`component.needs.words`),e(`component.needs.shell`),e(`component.needs.owner`)]})]}),(0,g.jsxs)(a,{title:e(`component.next.title`),children:[(0,g.jsx)(i,{links:[{to:`/collection/live`,label:e(`component.next.live`)},{to:`/collection/states`,label:e(`component.next.states`)},{to:`/dataset/projection`,label:e(`component.next.projection`)}]}),(0,g.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,g.jsx)(`li`,{children:(0,g.jsx)(l,{href:n(`packages/collection/docs/manager.md`),children:(0,g.jsx)(t,{text:e(`component.next.manager`)})})}),(0,g.jsx)(`li`,{children:(0,g.jsx)(l,{href:n(`packages/collection/docs/values.md`),children:(0,g.jsx)(t,{text:e(`component.next.values`)})})})]})]})]})}export{y as default};