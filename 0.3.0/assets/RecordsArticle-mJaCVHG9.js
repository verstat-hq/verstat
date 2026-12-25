import{Fn as e,G as t,Pn as n,Rn as r,gn as i,h as a,l as o,t as s}from"./index-Ctdt8beH.js";import{t as c}from"./SegmentedControl-CtlW-OBH.js";import{t as l}from"./ArticleLinks-B0kRSLOl.js";import{n as u,r as d,t as f}from"./Prose-vp-Bba_m.js";import{t as p}from"./CodeBlock-KIUKF0hx.js";import{n as m}from"./StandHeader-D3rv1tXL.js";import{t as h}from"./ProseList-CoUF4Y2n.js";import{t as g}from"./UnpublishedNote-DsgMJAqr.js";import{t as _}from"./ShowcasePanel-BqlSn1JW.js";import{c as v,i as y,l as b,n as x,o as S,s as C,t as w}from"./company-5VMHI4RU.js";import{t as T}from"./Input-eitPdtoq.js";import{t as E}from"./service-model-BIncqzcD.js";var D=r(n(),1),O=`import type { PlaceOf } from "@verstat/api-client";
import { createContext, useContext } from "react";

export interface CompanyOwner {
	companyId: string;
}

/** Which company the screens below work with; \`null\` while it isn't known. */
export const CompanyContext = createContext<string | null>(null);

export const companyPlace: PlaceOf<CompanyOwner> = {
	useOwner: () => {
		const companyId = useContext(CompanyContext);
		return companyId ? { companyId } : null;
	},
	base: ({ companyId }) => \`/api/companies/\${companyId}\`,
};
`,k=new class extends C{}(new b(E,x)),A=()=>v(k),j=e();function M(){let{t:e}=i(`apiClientRecords`),{formatPrice:n}=a(),{items:r,isLoadedList:o,error:s,getList:c,create:l,isCreating:u,mutationFieldErrors:d}=A(),[f,p]=(0,D.useState)(``);(0,D.useEffect)(()=>{c()},[c]);async function m(){await l({title:f,price:`800.00`})&&(p(``),c())}let h=d.get(`title`),g=h&&e(`records.screen.${h.code===`REQUIRED`?`required`:`wrong`}`);return(0,j.jsxs)(`div`,{className:`space-y-4`,children:[!o&&!s&&(0,j.jsx)(`p`,{children:e(`records.screen.loading`)}),s&&(0,j.jsx)(`p`,{children:e(`records.screen.failed`)}),o&&r.length===0&&(0,j.jsx)(`p`,{children:e(`records.screen.empty`)}),(0,j.jsx)(`ul`,{className:`divide-y divide-outline-variant`,children:r.map(e=>(0,j.jsxs)(`li`,{className:`flex justify-between gap-4 py-2`,children:[(0,j.jsx)(`span`,{children:e.title}),(0,j.jsx)(`span`,{children:n(e.price)})]},e.id))}),(0,j.jsx)(T,{label:e(`records.screen.title`),value:f,onChange:e=>p(e.target.value),...g?{errorMessage:g}:{}}),(0,j.jsx)(t,{onClick:()=>void m(),disabled:u,children:e(`records.screen.add`)})]})}var N=`import { useTranslation } from "@verstat/i18n";
import { Button, Input, useMoneyFormatter } from "@verstat/ui";
import { useEffect, useState } from "react";
import { useServices } from "./services";

export function ServicesScreen(): React.ReactElement {
	const { t } = useTranslation("apiClientRecords");
	const { formatPrice } = useMoneyFormatter();
	const { items, isLoadedList, error, getList, create, isCreating, mutationFieldErrors } =
		useServices();
	const [title, setTitle] = useState("");

	// the screen decides when to read; another company gives another \`getList\`
	useEffect(() => {
		void getList();
	}, [getList]);

	async function add(): Promise<void> {
		const created = await create({ title, price: "800.00" });
		if (!created) return; // the reason is under the field, or in the channel
		setTitle("");
		void getList(); // the screen reads its list again itself
	}

	const titleError = mutationFieldErrors.get("title");
	const textUnderTitle =
		titleError && t(\`records.screen.\${titleError.code === "REQUIRED" ? "required" : "wrong"}\`);

	return (
		<div className="space-y-4">
			{!isLoadedList && !error && <p>{t("records.screen.loading")}</p>}
			{error && <p>{t("records.screen.failed")}</p>}
			{isLoadedList && items.length === 0 && <p>{t("records.screen.empty")}</p>}
			<ul className="divide-y divide-outline-variant">
				{items.map((service) => (
					<li key={service.id} className="flex justify-between gap-4 py-2">
						<span>{service.title}</span>
						<span>{formatPrice(service.price)}</span>
					</li>
				))}
			</ul>
			<Input
				label={t("records.screen.title")}
				value={title}
				onChange={(event) => setTitle(event.target.value)}
				{...(textUnderTitle ? { errorMessage: textUnderTitle } : {})}
			/>
			<Button onClick={() => void add()} disabled={isCreating}>
				{t("records.screen.add")}
			</Button>
		</div>
	);
}
`,P=`import { ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { serviceModel } from "../../contract/samples/service-model";
import { type CompanyOwner, companyPlace } from "./company";

class ServicesRepository extends BaseRepository<typeof serviceModel, CompanyOwner> {}

const servicesRepository = new ServicesRepository(new ApiModule(serviceModel, companyPlace));

export const useServices = () => useEntity(servicesRepository);
`,F=[`1`,`2`];function I(){let{t:e}=i(`apiClientRecords`),[t,n]=(0,D.useState)(`1`),r=S(y.log);return(0,j.jsxs)(d,{title:e(`records.title`),lead:e(`records.lead`),children:[(0,j.jsx)(g,{packageName:`api-client`}),(0,j.jsxs)(u,{title:e(`records.declare.title`),children:[(0,j.jsx)(f,{text:e(`records.declare.lead`)}),(0,j.jsx)(p,{code:P.trimEnd()}),(0,j.jsx)(f,{text:e(`records.declare.address`)})]}),(0,j.jsxs)(u,{title:e(`records.live.section`),children:[(0,j.jsx)(f,{text:e(`records.live.moment`)}),(0,j.jsxs)(_,{title:e(`records.live.title`),lead:e(`records.live.lead`),className:`space-y-6`,children:[(0,j.jsx)(c,{label:e(`records.live.company`),items:F.map(t=>({value:t,label:e(`records.live.companyName`,{number:t})})),value:t,onChange:n}),(0,j.jsx)(w.Provider,{value:t,children:(0,j.jsx)(M,{})}),(0,j.jsx)(p,{label:e(`records.live.requests`),code:r,className:`whitespace-pre-wrap break-words`})]}),(0,j.jsx)(p,{code:N.trimEnd(),className:`max-h-120`}),(0,j.jsx)(h,{items:[e(`records.rules.returned`),e(`records.rules.again`),e(`records.rules.noThrow`),e(`records.rules.flags`)]})]}),(0,j.jsxs)(u,{title:e(`records.owner.title`),children:[(0,j.jsx)(f,{text:e(`records.owner.lead`)}),(0,j.jsx)(p,{code:O.trimEnd()}),(0,j.jsx)(f,{text:e(`records.owner.change`)})]}),(0,j.jsxs)(u,{title:e(`records.next.title`),children:[(0,j.jsx)(l,{links:[{to:`/api-client/server`,label:e(`records.next.server`)},{to:`/api-client/errors`,label:e(`records.next.errors`)},{to:`/contract/model`,label:e(`records.next.model`)}]}),(0,j.jsxs)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:[(0,j.jsx)(`li`,{children:(0,j.jsx)(m,{href:o(`packages/api-client/docs/reading-and-saving.md`),children:(0,j.jsx)(s,{text:e(`records.next.document`)})})}),(0,j.jsx)(`li`,{children:(0,j.jsx)(m,{href:o(`packages/api-client/docs/owner.md`),children:(0,j.jsx)(s,{text:e(`records.next.owner`)})})}),(0,j.jsx)(`li`,{children:(0,j.jsx)(m,{href:o(`packages/api-client/docs/methods.md`),children:(0,j.jsx)(s,{text:e(`records.next.methods`)})})})]})]})]})}export{I as default};