import{Cr as e,Er as t,jt as n,t as r,u as i,ur as a,xr as o}from"./index-3IeczGmI.js";import{t as s}from"./ArticleLinks-CVsQhc9J.js";import{n as c,r as l,t as u}from"./Prose-D-ZCaox1.js";import{a as d,c as f,s as p,u as m}from"./schemas-BQp2RqpH.js";import{t as h}from"./CodeBlock-C9yvYZUT.js";import{t as g}from"./ExternalLink-B3RJ9Dcn.js";import{t as _}from"./ProseList-CGqcGxNW.js";import{t as v}from"./UnpublishedNote-DuWssJjR.js";import{t as y}from"./ShowcasePanel-Cu8P8G-x.js";import{n as b,t as x}from"./Field-Bfrs92qR.js";import{t as S}from"./use-entity-form-OfzovejL.js";import{t as C}from"./FormSection-DsNCcPA4.js";import{t as w}from"./TimePicker-mwwYQTn1.js";import{t as T}from"./color-XqWMF-vz.js";import{i as E,n as D,r as O}from"./date-schemas-BjAgYwwp.js";import{t as k}from"./phone-CmyVM3JK.js";import{t as A}from"./money-schemas-D-JcrBPf.js";var j=`import type { FormSchemaSource } from "@verstat/forms";
import {
	zHexColor,
	zIsoDuration,
	zPhoneNumber,
	zPlainDate,
	zPrice,
	zTimeString,
} from "@verstat/values";
import { z } from "zod";

/** A form without a model: what it reads is the schema of a creation alone. */
export const bookingSource = {
	createSchema: z.object({
		title: z.string().trim().min(2).max(60),
		seats: z.number().int().min(1).max(20),
		price: zPrice,
		duration: zIsoDuration.nullish(),
		day: zPlainDate,
		startsAt: zTimeString.nullish(),
		phone: zPhoneNumber.nullish(),
		color: zHexColor.nullish(),
		isUrgent: z.boolean().default(false),
	}),
} satisfies FormSchemaSource;
`,M=`import { Field, FormTabPanel, FormTabs } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";

/** The layout of a repair in two tabs: it stands in \`EntityFormShell\`, as any other. */
export function RepairTabs() {
	const { t } = useTranslation("formsFields");

	return (
		<FormTabs
			items={[
				{ id: "main", label: t("fields.tabs.main") },
				{ id: "work", label: t("fields.tabs.work") },
			]}
		>
			<FormTabPanel id="main" className="space-y-6">
				<Field name="number" />
				<Field name="device" />
			</FormTabPanel>
			<FormTabPanel id="work" className="space-y-6">
				<Field name="hours" />
				<Field name="problem" />
			</FormTabPanel>
		</FormTabs>
	);
}
`,N=`import { ControlKind, type EntityAttributes } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { buildEnumOptions } from "@verstat/ui";
import { useMemo } from "react";
import { type Repair, RepairStatus, type repairModel } from "./repair-model";

/** What the model can't tell: the labels, the units, the words, and where the options come from. */
export function useRepairAttributes(): EntityAttributes<typeof repairModel> {
	const { t } = useTranslation("formsForm");

	return useMemo(() => {
		const statuses = buildEnumOptions<Repair["status"]>([
			{ value: RepairStatus.New, title: t("form.statuses.new"), tone: "info" },
			{ value: RepairStatus.InProgress, title: t("form.statuses.inProgress"), tone: "warning" },
			{ value: RepairStatus.Ready, title: t("form.statuses.ready"), tone: "success" },
		]);

		return {
			number: {
				label: t("form.labels.number"),
				placeholder: "R-1044",
				errorMessages: { NUMBER_PREFIX: () => t("form.errors.numberPrefix") },
			},
			device: { label: t("form.labels.device") },
			customerId: {
				label: t("form.labels.customer"),
				source: { kind: "entity", collection: "customers" },
				creatable: true,
			},
			problem: { label: t("form.labels.problem"), control: ControlKind.Textarea },
			status: {
				label: t("form.labels.status"),
				source: { kind: "enum", options: statuses.options },
			},
			dueDate: { label: t("form.labels.dueDate") },
			hours: { label: t("form.labels.hours"), measure: t("form.labels.hoursMeasure") },
			warranty: { label: t("form.labels.warranty") },
		};
	}, [t]);
}
`,P=t(o(),1),F={createSchema:f({title:m().trim().min(2).max(60),seats:p().int().min(1).max(20),price:A,duration:D.nullish(),day:O,startsAt:E.nullish(),phone:k.nullish(),color:T.nullish(),isUrgent:d().default(!1)})},I=e();function L({onSubmit:e}){let{t}=a(`formsFields`),r=(0,P.useMemo)(()=>({title:{label:t(`fields.labels.title`)},seats:{label:t(`fields.labels.seats`)},price:{label:t(`fields.labels.price`),measure:`₴`},duration:{label:t(`fields.labels.duration`)},day:{label:t(`fields.labels.day`)},startsAt:{label:t(`fields.labels.startsAt`),control:w},phone:{label:t(`fields.labels.phone`)},color:{label:t(`fields.labels.color`)},isUrgent:{label:t(`fields.labels.isUrgent`)}}),[t]),i=S({model:F,attributes:r,port:{submit:async t=>e(t)}});return(0,I.jsxs)(b,{form:i,children:[(0,I.jsxs)(C,{columns:2,children:[(0,I.jsx)(x,{name:`title`}),(0,I.jsx)(x,{name:`seats`}),(0,I.jsx)(x,{name:`price`}),(0,I.jsx)(x,{name:`duration`}),(0,I.jsx)(x,{name:`day`}),(0,I.jsx)(x,{name:`startsAt`}),(0,I.jsx)(x,{name:`phone`}),(0,I.jsx)(x,{name:`color`})]}),(0,I.jsx)(x,{name:`isUrgent`}),(0,I.jsx)(n,{onClick:()=>void i.submit(),loading:i.isSubmitting,children:t(`fields.live.save`)})]})}function R(){let{t:e}=a(`formsFields`),[t,n]=(0,P.useState)(null);return(0,I.jsxs)(y,{title:e(`fields.live.title`),lead:e(`fields.live.lead`),className:`space-y-6`,children:[(0,I.jsx)(L,{onSubmit:n}),(0,I.jsx)(h,{label:e(`fields.live.sent`),...t?{value:t}:{code:e(`fields.live.nothing`)}})]})}function z(){let{t:e}=a(`formsFields`);return(0,I.jsxs)(l,{title:e(`fields.title`),lead:e(`fields.lead`),children:[(0,I.jsx)(v,{packageName:`forms`}),(0,I.jsxs)(c,{title:e(`fields.control.title`),children:[(0,I.jsx)(u,{text:e(`fields.control.lead`)}),(0,I.jsx)(h,{code:j.trimEnd()}),(0,I.jsx)(R,{}),(0,I.jsx)(_,{items:[e(`fields.control.derived`),e(`fields.control.own`),e(`fields.control.refused`)]})]}),(0,I.jsxs)(c,{title:e(`fields.attributes.title`),children:[(0,I.jsx)(u,{text:e(`fields.attributes.lead`)}),(0,I.jsx)(h,{code:N.trimEnd()}),(0,I.jsx)(_,{items:[e(`fields.attributes.rules`),e(`fields.attributes.source`),e(`fields.attributes.words`),e(`fields.attributes.waiting`)]})]}),(0,I.jsxs)(c,{title:e(`fields.layout.title`),children:[(0,I.jsx)(u,{text:e(`fields.layout.lead`)}),(0,I.jsx)(h,{code:M.trimEnd()}),(0,I.jsx)(_,{items:[e(`fields.layout.mounted`),e(`fields.layout.focus`)]})]}),(0,I.jsxs)(c,{title:e(`fields.next.title`),children:[(0,I.jsx)(s,{links:[{to:`/forms/form`,label:e(`fields.next.form`)},{to:`/forms/selects`,label:e(`fields.next.selects`)},{to:`/contract/errors`,label:e(`fields.next.errors`)},{to:`/kit/input/form-section`,label:e(`fields.next.section`)}]}),(0,I.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,I.jsx)(`li`,{children:(0,I.jsx)(g,{href:i(`packages/forms/docs/fields.md`),children:(0,I.jsx)(r,{text:e(`fields.next.document`)})})}),(0,I.jsx)(`li`,{children:(0,I.jsx)(g,{href:i(`packages/forms/docs/layout.md`),children:(0,I.jsx)(r,{text:e(`fields.next.layout`)})})})]})]})]})}export{z as default};