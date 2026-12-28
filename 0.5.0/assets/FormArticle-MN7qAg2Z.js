import{Cr as e,Ct as t,Er as n,jt as r,t as i,u as a,ur as o,xr as s}from"./index-3IeczGmI.js";import{t as c}from"./ArticleLinks-CVsQhc9J.js";import{n as l,r as u,t as d}from"./Prose-D-ZCaox1.js";import{t as f}from"./CodeBlock-C9yvYZUT.js";import{t as p}from"./ExternalLink-B3RJ9Dcn.js";import{t as m}from"./ProseList-CGqcGxNW.js";import{t as h}from"./UnpublishedNote-DuWssJjR.js";import{t as g}from"./Switch-CqOJ6vJF.js";import{t as _}from"./ShowcasePanel-Cu8P8G-x.js";import{a as v,i as y,n as b,t as x}from"./Root-Duyj4iN4.js";var S=`import { EntityFormShell, Field, useEntityForm } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { FormSection } from "@verstat/ui";
import { useRepairAttributes } from "./repair-attributes";
import { type Repair, repairModel } from "./repair-model";
import { repairsPort } from "./repairs-port";

export interface RepairFormProps {
	/** Given: a change of that repair. Not given: a new one. */
	repairId?: string | null;
	onSaved: (repair: Repair) => void;
	onClose: (changed: boolean) => void;
	open?: boolean;
	onExited?: () => void;
}

export function RepairForm({ repairId, onSaved, onClose, ...shell }: RepairFormProps) {
	const { t } = useTranslation("formsForm");
	const form = useEntityForm({
		model: repairModel,
		attributes: useRepairAttributes(),
		port: repairsPort,
		entityId: repairId,
		onSaved,
		onClose,
	});

	return (
		<EntityFormShell
			form={form}
			title={t(form.mode === "edit" ? "form.window.edit" : "form.window.create")}
			{...shell}
		>
			<FormSection columns={2}>
				<Field name="number" />
				<Field name="status" />
				<Field name="device" />
				<Field name="customerId" />
				<Field name="dueDate" />
				<Field name="hours" />
			</FormSection>
			<Field name="problem" minRows={3} />
			<Field name="warranty" />
		</EntityFormShell>
	);
}
`,C=`import { defineModel, enumValues, SyncKind } from "@verstat/contract";
import { zPlainDate } from "@verstat/values";
import { z } from "zod";

export const RepairStatus = { New: "new", InProgress: "in_progress", Ready: "ready" } as const;
export type RepairStatus = (typeof RepairStatus)[keyof typeof RepairStatus];

export const repairModel = defineModel({
	name: "repairs",
	fields: {
		// a check of the model's own: a code, and never a phrase
		number: z
			.string()
			.trim()
			.min(1)
			.max(12)
			.refine((number) => number.startsWith("R-"), "NUMBER_PREFIX"),
		device: z.string().trim().min(2).max(80),
		customerId: z.uuid().nullish(),
		problem: z.string().trim().max(500).nullish(),
		status: z.enum(enumValues(RepairStatus)).default(RepairStatus.New),
		dueDate: zPlainDate.nullish(),
		hours: z.number().min(0.5).max(40).nullish(),
		warranty: z.boolean().default(false),
	},
	sync: { kind: SyncKind.Catalog },
});

export type Repair = z.infer<typeof repairModel.schema>;
`,w=`import type { FormDataPort } from "@verstat/forms";
import { repairsApi } from "../demo/repairs-api";
import type { Repair } from "./repair-model";

/** The way of the form to the data: returned means saved, thrown means not. */
export const repairsPort: FormDataPort<Repair> = {
	load: (id) => repairsApi.read(id),
	submit: (body, { entityId }) =>
		entityId ? repairsApi.change(entityId, body) : repairsApi.create(body),
};
`,T=n(s(),1),E=e();function D(){let{t:e}=o(`formsForm`),n=t(),{repairs:i,sent:a,saved:s}=v(),[c,l]=(0,T.useState)(!1);function u(e){y.isRefusing=e,l(e)}return(0,E.jsxs)(_,{title:e(`form.live.title`),lead:e(`form.live.lead`),className:`space-y-6`,children:[(0,E.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,E.jsx)(r,{onClick:()=>n.open({repairId:null}),children:e(`form.live.create`)}),(0,E.jsx)(r,{variant:`outlined`,onClick:()=>{y.reset(),u(!1)},children:e(`form.live.reset`)}),(0,E.jsx)(g,{label:e(`form.live.refuse`),checked:c,fullWidth:!1,onChange:e=>u(e===!0)})]}),(0,E.jsx)(`ul`,{className:`divide-y divide-outline-variant`,children:i.map(t=>(0,E.jsxs)(`li`,{className:`flex items-center justify-between gap-3 py-2`,children:[(0,E.jsxs)(`p`,{className:`min-w-0 truncate text-on-surface`,children:[(0,E.jsx)(`span`,{className:`font-mono text-on-surface-variant text-sm`,children:t.number}),` `,t.device]}),(0,E.jsx)(r,{variant:`text`,size:`sm`,onClick:()=>n.open({repairId:t.id}),children:e(`form.live.edit`)})]},t.id))}),(0,E.jsxs)(`div`,{className:`grid gap-4 md:grid-cols-2`,children:[(0,E.jsx)(f,{label:e(`form.live.sent`),className:`max-h-72`,...a?{value:a}:{code:e(`form.live.nothing`)}}),(0,E.jsx)(f,{label:e(`form.live.saved`),className:`max-h-72`,...s?{value:s}:{code:e(`form.live.nothing`)}})]}),n.canRender&&(0,E.jsx)(x,{children:(0,E.jsx)(b,{repairId:n.data?.repairId,open:n.isActive,onExited:n.onExited,onSaved:n.close,onClose:n.close})})]})}var O=`throw new ApiError(ErrorCode.ValidationError, "the number is taken", 409, [
	{ field: "number", code: ValidationErrorCode.InUse },
]);`,k=`@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "@verstat/forms/styles.css";`;function A(){let{t:e}=o(`formsForm`);return(0,E.jsxs)(u,{title:e(`form.title`),lead:e(`form.lead`),children:[(0,E.jsx)(h,{packageName:`forms`}),(0,E.jsxs)(l,{title:e(`form.see.title`),children:[(0,E.jsx)(m,{items:[e(`form.see.required`),e(`form.see.ownCheck`),e(`form.see.change`),e(`form.see.unchanged`),e(`form.see.taken`),e(`form.see.refused`),e(`form.see.customer`),e(`form.see.leave`)]}),(0,E.jsx)(D,{})]}),(0,E.jsxs)(l,{title:e(`form.write.title`),children:[(0,E.jsx)(d,{text:e(`form.write.model`)}),(0,E.jsx)(f,{code:C.trimEnd()}),(0,E.jsx)(d,{text:e(`form.write.layout`)}),(0,E.jsx)(f,{code:S.trimEnd()}),(0,E.jsx)(d,{text:e(`form.write.window`)})]}),(0,E.jsxs)(l,{title:e(`form.data.title`),children:[(0,E.jsx)(d,{text:e(`form.data.entity`)}),(0,E.jsx)(d,{text:e(`form.data.port`)}),(0,E.jsx)(f,{code:w.trimEnd()}),(0,E.jsx)(d,{text:e(`form.data.refusal`)}),(0,E.jsx)(f,{code:O})]}),(0,E.jsxs)(l,{title:e(`form.needs.title`),children:[(0,E.jsx)(d,{text:e(`form.needs.styles`)}),(0,E.jsx)(f,{code:k}),(0,E.jsx)(m,{items:[e(`form.needs.words`),e(`form.needs.providers`)]})]}),(0,E.jsxs)(l,{title:e(`form.next.title`),children:[(0,E.jsx)(c,{links:[{to:`/forms/fields`,label:e(`form.next.fields`)},{to:`/forms/selects`,label:e(`form.next.selects`)},{to:`/contract/model`,label:e(`form.next.model`)},{to:`/kit/overlays/form-shell`,label:e(`form.next.shell`)}]}),(0,E.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,E.jsx)(`li`,{children:(0,E.jsx)(p,{href:a(`packages/forms/docs/form.md`),children:(0,E.jsx)(i,{text:e(`form.next.document`)})})}),(0,E.jsx)(`li`,{children:(0,E.jsx)(p,{href:a(`packages/forms/docs/server.md`),children:(0,E.jsx)(i,{text:e(`form.next.server`)})})})]})]})]})}export{A as default};