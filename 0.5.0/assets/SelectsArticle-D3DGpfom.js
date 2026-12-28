import{Cr as e,Er as t,t as n,u as r,ur as i,xr as a}from"./index-3IeczGmI.js";import{t as o}from"./ArticleLinks-CVsQhc9J.js";import{n as s,r as c,t as l}from"./Prose-D-ZCaox1.js";import{t as u}from"./CodeBlock-C9yvYZUT.js";import{t as d}from"./ExternalLink-B3RJ9Dcn.js";import{t as f}from"./ProseList-CGqcGxNW.js";import{t as p}from"./UnpublishedNote-DuWssJjR.js";import{t as m}from"./ShowcasePanel-Cu8P8G-x.js";import{r as h}from"./demo-server-BKjUx7AB.js";import{i as g,t as _}from"./CustomerSelect-DFb8vF1F.js";var v=`import {
	type EntityAttributes,
	EntityFormShell,
	Field,
	type QuickCreateFormProps,
	useEntityForm,
} from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { type Customer, customerModel } from "./customer-model";
import { useCustomers } from "./customers";

/** An ordinary form of an entity: the "+" of a select opens it, and so does a screen. */
export default function CustomerForm({
	onSaved,
	onClose,
	...shell
}: QuickCreateFormProps<Customer>) {
	const { t } = useTranslation("formsSelects");
	const attributes = useMemo<EntityAttributes<typeof customerModel>>(
		() => ({
			name: { label: t("selects.customer.name") },
			city: { label: t("selects.customer.city") },
		}),
		[t],
	);
	const form = useEntityForm({
		model: customerModel,
		attributes,
		entity: useCustomers(),
		onSaved,
		onClose,
	});

	return (
		<EntityFormShell form={form} title={t("selects.customer.create")} {...shell}>
			<Field name="name" />
			<Field name="city" />
		</EntityFormShell>
	);
}
`,y=`import type { InferQuery } from "@verstat/api-client";
import { type EntitySelectProps, useQuickCreate } from "@verstat/forms";
import { Select } from "@verstat/ui";
import { lazy, useEffect } from "react";
import type { Customer, customerModel } from "./customer-model";
import { useCustomers } from "./customers";

export type CustomerSelectProps = EntitySelectProps<InferQuery<typeof customerModel>>;

// its code is loaded when somebody presses "+"
const CustomerForm = lazy(() => import("./CustomerForm"));

export function CustomerSelect({
	query,
	creatable = false,
	value,
	onChange,
	multiple,
	...props
}: CustomerSelectProps) {
	const { items, getList, isLoadingList } = useCustomers();

	// the select reads its list itself
	useEffect(() => {
		void getList(query);
	}, [getList, query]);

	const { action, formNode } = useQuickCreate<Customer>({
		enabled: creatable,
		Form: CustomerForm,
		reload: () => getList(query),
		value,
		multiple,
		onChange,
	});

	return (
		<>
			<Select
				{...props}
				value={value}
				onChange={onChange}
				multiple={multiple}
				items={items}
				itemValue="id"
				itemLabel="name"
				itemCaption="city"
				loading={isLoadingList}
				action={action}
			/>
			{formNode}
		</>
	);
}
`,b=`import { type EntitySelectRegistry, FormsProvider } from "@verstat/forms";
import { CustomerSelect } from "./CustomerSelect";

/** The select of every collection that a field links to, by the name of the collection. */
const selects: EntitySelectRegistry = { customers: CustomerSelect };

/** At the root of the application, inside the providers of the kit. */
export function Root({ children }: { children: React.ReactNode }) {
	return <FormsProvider selects={selects}>{children}</FormsProvider>;
}
`,x=t(a(),1),S=e();function C(){let{t:e}=i(`formsSelects`),[t,n]=(0,x.useState)(null),r=h(g.log);return(0,S.jsxs)(m,{title:e(`selects.live.title`),lead:e(`selects.live.lead`),className:`space-y-6`,children:[(0,S.jsx)(`div`,{className:`max-w-md`,children:(0,S.jsx)(_,{label:e(`selects.live.label`),value:t,onChange:e=>n(e),creatable:!0})}),(0,S.jsx)(u,{label:e(`selects.live.value`),value:t}),(0,S.jsx)(u,{label:e(`selects.live.requests`),code:r,className:`whitespace-pre-wrap break-words`})]})}var w=`customerId: {
	label: t("form.labels.customer"),
	source: { kind: "entity", collection: "customers" },
	creatable: true,
},`;function T(){let{t:e}=i(`formsSelects`);return(0,S.jsxs)(c,{title:e(`selects.title`),lead:e(`selects.lead`),children:[(0,S.jsx)(p,{packageName:`forms`}),(0,S.jsxs)(s,{title:e(`selects.write.title`),children:[(0,S.jsx)(l,{text:e(`selects.write.lead`)}),(0,S.jsx)(C,{}),(0,S.jsx)(u,{code:y.trimEnd()}),(0,S.jsx)(f,{items:[e(`selects.write.query`),e(`selects.write.search`)]})]}),(0,S.jsxs)(s,{title:e(`selects.root.title`),children:[(0,S.jsx)(l,{text:e(`selects.root.lead`)}),(0,S.jsx)(u,{code:b.trimEnd()}),(0,S.jsx)(u,{code:w}),(0,S.jsx)(l,{text:e(`selects.root.missing`)})]}),(0,S.jsxs)(s,{title:e(`selects.creating.title`),children:[(0,S.jsx)(l,{text:e(`selects.creating.lead`)}),(0,S.jsx)(u,{code:v.trimEnd()}),(0,S.jsx)(l,{text:e(`selects.creating.closed`)})]}),(0,S.jsxs)(s,{title:e(`selects.next.title`),children:[(0,S.jsx)(o,{links:[{to:`/forms/form`,label:e(`selects.next.form`)},{to:`/api-client/records`,label:e(`selects.next.records`)},{to:`/kit/input/select`,label:e(`selects.next.kit`)}]}),(0,S.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,S.jsx)(`li`,{children:(0,S.jsx)(d,{href:r(`packages/forms/docs/selects.md`),children:(0,S.jsx)(n,{text:e(`selects.next.document`)})})})})]})]})}export{T as default};