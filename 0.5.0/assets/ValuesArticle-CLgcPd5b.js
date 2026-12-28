import{Cr as e,Ct as t,Er as n,S as r,jt as i,t as a,u as o,ur as s,w as c,xr as l}from"./index-3IeczGmI.js";import{t as u}from"./ArticleLinks-CVsQhc9J.js";import{n as d,r as f,t as p}from"./Prose-D-ZCaox1.js";import{t as m}from"./CodeBlock-C9yvYZUT.js";import{t as h}from"./ExternalLink-B3RJ9Dcn.js";import{t as g}from"./ProseList-CGqcGxNW.js";import{t as _}from"./UnpublishedNote-DuWssJjR.js";import{t as v}from"./ShowcasePanel-Cu8P8G-x.js";import{a as y,n as b,o as x,r as S,t as C}from"./Root-Duyj4iN4.js";import{n as w}from"./CustomerSelect-DFb8vF1F.js";import{n as T,r as E}from"./ValueList-Bz5cfMCy.js";import{i as D,s as O}from"./Field-Bfrs92qR.js";import{t as k}from"./Badge-PGJmrpp1.js";import{n as A}from"./PhoneInput-Bjm_9KwB.js";import{c as j}from"./date-CBFcGJm1.js";import{n as M}from"./use-entity-form-OfzovejL.js";var N=n(l(),1),P=(0,N.createContext)(null);function F(){let e=(0,N.useContext)(P);if(!e)throw Error(`@verstat/forms: a value is shown outside <ValueProvider>.`);return e}var I=e(),L=()=>(0,I.jsx)(`span`,{className:`text-on-surface-variant`,children:`—`}),R={[O.Text]:({value:e})=>(0,I.jsx)(B,{value:e}),[O.Textarea]:({value:e})=>(0,I.jsx)(B,{value:e}),[O.Email]:({value:e})=>typeof e==`string`&&e?(0,I.jsx)(`a`,{href:`mailto:${e}`,className:`text-primary hover:underline`,children:e}):(0,I.jsx)(L,{}),[O.Phone]:({value:e})=>typeof e==`string`&&e?(0,I.jsx)(`a`,{href:`tel:${e}`,className:`text-primary hover:underline`,children:A(e)}):(0,I.jsx)(L,{}),[O.Number]:e=>(0,I.jsx)(W,{...e}),[O.Slider]:e=>(0,I.jsx)(W,{...e}),[O.Money]:({value:e})=>(0,I.jsx)(V,{value:e}),[O.Duration]:({value:e})=>(0,I.jsx)(H,{value:e}),[O.Switch]:({value:e})=>(0,I.jsx)(U,{value:e}),[O.Date]:({value:e})=>(0,I.jsx)(G,{value:e,withTime:!1}),[O.DateTime]:({value:e})=>(0,I.jsx)(G,{value:e,withTime:!0}),[O.Color]:({value:e})=>typeof e==`string`&&e?(0,I.jsxs)(`span`,{className:`inline-flex items-center gap-2`,children:[(0,I.jsx)(`span`,{className:`size-3 rounded-pill border border-outline-variant`,style:{backgroundColor:e}}),e]}):(0,I.jsx)(L,{}),[O.EnumSelect]:({field:e,value:t})=>{let n=e.attribute.source?.kind===`enum`?e.attribute.source.options.find(e=>e.value===t):void 0;return n?(0,I.jsx)(k,{label:n.title,icon:n.icon,tone:n.tone,color:n.color}):(0,I.jsx)(L,{})},[O.EntitySelect]:({field:e})=>{throw Error(`@verstat/forms: the field "${e.name}" is a link, and only the screen knows its title. Give it inside: <Value name="${e.name}">{title}</Value>.`)}};function z(e){let{field:t,value:n}=e;if(typeof t.control==`string`)return R[t.control](e);if(typeof n==`object`&&n)throw Error(`@verstat/forms: there is no way to show the value of the field "${t.name}". Give what to show inside: <Value name="${t.name}">…</Value>.`);return typeof n==`boolean`?(0,I.jsx)(U,{value:n}):(0,I.jsx)(B,{value:n})}function B({value:e}){return e==null||e===``?(0,I.jsx)(L,{}):String(e)}function V({value:e}){let{formatPrice:t}=r();return e?t(e):(0,I.jsx)(L,{})}function H({value:e}){let{locale:t}=c();return typeof e==`string`&&e?j(e,t):(0,I.jsx)(L,{})}function U({value:e}){let{t}=s(`forms`);return e==null?(0,I.jsx)(L,{}):t(e?`value.yes`:`value.no`)}function W({field:e,value:t}){let{locale:n}=c();if(typeof t!=`number`)return(0,I.jsx)(B,{value:t});let{measure:r}=e.attribute;return`${M(t,n)}${r?` ${r}`:``}`}function G({value:e,withTime:t}){let{formatDate:n,formatDateTime:r}=c();return e?t?r(e):n(e):(0,I.jsx)(L,{})}function K(e){let{name:t,children:n}=e,{fields:r,entity:i}=F(),a=r[t];if(!a)throw Error(`@verstat/forms: the field "${t}" isn't in the model, or is managed: there is nothing to show.`);let o=i?.[t]??null,s=`children`in e?q(n)?(0,I.jsx)(L,{}):n:z({field:a,value:o}),c=o==null||o===``;return a.control===O.Textarea&&!c?(0,I.jsxs)(I.Fragment,{children:[(0,I.jsx)(`dt`,{className:`col-span-2 text-caption text-on-surface-variant`,children:a.attribute.label}),(0,I.jsx)(`dd`,{className:`col-span-2 -mt-1.5 text-body text-on-surface whitespace-pre-line`,children:s})]}):(0,I.jsx)(E,{label:a.attribute.label,children:s})}function q(e){return e==null||e===``||e===!1}function J({model:e,attributes:t,entity:n,children:r}){let i=(0,N.useMemo)(()=>D(e,t),[e,t]),a=(0,N.useMemo)(()=>({fields:i,entity:n}),[i,n]);return(0,I.jsx)(P.Provider,{value:a,children:r})}var Y=`import { Value, ValueList, ValueProvider, ValueRow } from "@verstat/forms";
import { useTranslation } from "@verstat/i18n";
import { useDateFormatter } from "@verstat/ui";
import { useRepairAttributes } from "./repair-attributes";
import { type Repair, repairModel } from "./repair-model";

export interface RepairValuesProps {
	repair: Repair;
	/** The title of the linked record: the repair holds its identifier alone. */
	customerName?: string;
}

export function RepairValues({ repair, customerName }: RepairValuesProps) {
	const { t } = useTranslation("formsValues");
	const { formatDateTime } = useDateFormatter();

	return (
		<ValueProvider model={repairModel} attributes={useRepairAttributes()} entity={repair}>
			<ValueList>
				<Value name="number" />
				<Value name="status" />
				<Value name="device" />
				<Value name="customerId">{customerName}</Value>
				<Value name="dueDate" />
				<Value name="hours" />
				<Value name="warranty" />
				<Value name="problem" />
				{/* a managed field has no attribute: its line is written by hand */}
				<ValueRow label={t("values.updatedAt")}>{formatDateTime(repair.updatedAt)}</ValueRow>
			</ValueList>
		</ValueProvider>
	);
}
`;function X({repair:e,customerName:t}){let{t:n}=s(`formsValues`),{formatDateTime:r}=c();return(0,I.jsx)(J,{model:x,attributes:S(),entity:e,children:(0,I.jsxs)(T,{children:[(0,I.jsx)(K,{name:`number`}),(0,I.jsx)(K,{name:`status`}),(0,I.jsx)(K,{name:`device`}),(0,I.jsx)(K,{name:`customerId`,children:t}),(0,I.jsx)(K,{name:`dueDate`}),(0,I.jsx)(K,{name:`hours`}),(0,I.jsx)(K,{name:`warranty`}),(0,I.jsx)(K,{name:`problem`}),(0,I.jsx)(E,{label:n(`values.updatedAt`),children:r(e.updatedAt)})]})})}function Z(){let{t:e}=s(`formsValues`),n=t(),{repairs:r}=y(),{itemsById:a,getList:o}=w(),[c]=r;(0,N.useEffect)(()=>{o()},[o]);function l(){n.close(),o()}return(0,I.jsxs)(v,{title:e(`values.live.title`),lead:e(`values.live.lead`),className:`space-y-6`,children:[c&&(0,I.jsx)(`div`,{className:`max-w-md`,children:(0,I.jsx)(X,{repair:c,customerName:a.get(c.customerId??``)?.name})}),(0,I.jsx)(i,{variant:`outlined`,onClick:()=>n.open(),children:e(`values.live.edit`)}),n.canRender&&(0,I.jsx)(C,{children:(0,I.jsx)(b,{repairId:c?.id,open:n.isActive,onExited:n.onExited,onSaved:l,onClose:l})})]})}var Q=`<>
	<PreviewShell open={open} onClose={onClose} onExited={onExited} title={repair.number}>
		<RepairValues repair={repair} customerName={customerName} />
	</PreviewShell>
	{form.canRender && (
		<RepairForm
			repairId={repair.id}
			open={form.isActive}
			onExited={form.onExited}
			onSaved={finish}
			onClose={finish}
		/>
	)}
</>`;function $(){let{t:e}=s(`formsValues`);return(0,I.jsxs)(f,{title:e(`values.title`),lead:e(`values.lead`),children:[(0,I.jsx)(_,{packageName:`forms`}),(0,I.jsxs)(d,{title:e(`values.show.title`),children:[(0,I.jsx)(Z,{}),(0,I.jsx)(m,{code:Y.trimEnd()}),(0,I.jsx)(g,{items:[e(`values.show.kinds`),e(`values.show.empty`),e(`values.show.linked`),e(`values.show.row`)]})]}),(0,I.jsxs)(d,{title:e(`values.beside.title`),children:[(0,I.jsx)(p,{text:e(`values.beside.lead`)}),(0,I.jsx)(m,{code:Q})]}),(0,I.jsxs)(d,{title:e(`values.next.title`),children:[(0,I.jsx)(u,{links:[{to:`/forms/form`,label:e(`values.next.form`)},{to:`/kit/overlays/preview-shell`,label:e(`values.next.shell`)},{to:`/kit/display/badge`,label:e(`values.next.badge`)}]}),(0,I.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,I.jsx)(`li`,{children:(0,I.jsx)(h,{href:o(`packages/forms/docs/values.md`),children:(0,I.jsx)(a,{text:e(`values.next.document`)})})})})]})]})}export{$ as default};