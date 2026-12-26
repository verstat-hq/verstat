import{Gn as e,J as t,Jn as n,Kn as r,ar as i,qn as a,sr as o,t as s,u as c,ur as l}from"./index-C93s8gDQ.js";import{t as u}from"./Input-Brq8r8rj.js";import{t as d}from"./ArticleLinks-CZRI73Zu.js";import{n as f,r as p,t as m}from"./Prose-CJG1QdO9.js";import{t as h}from"./CodeBlock-CMYVUnjV.js";import{t as g}from"./ExternalLink-PeqzBtR1.js";import{t as _}from"./ProseList-Dk_wBOIe.js";import{t as v}from"./ShowcasePanel-BZ71kXzu.js";var y=l(i(),1),b=o(),x=`import { AppLanguage, setupI18n } from "@verstat/i18n";
import { uiLocales } from "@verstat/ui";
import enCommon from "./locales/en/common.json";
import enRepair from "./locales/en/repair.json";
import ukCommon from "./locales/uk/common.json";
import ukRepair from "./locales/uk/repair.json";

export const resources = {
	// the dictionary of the kit, in every language it ships
	ui: uiLocales,
	// the dictionaries of the product, a namespace for each module
	common: { en: enCommon, uk: ukCommon },
	repair: { en: enRepair, uk: ukRepair },
} as const;

export default setupI18n({
	supportedLngs: [AppLanguage.Uk, AppLanguage.En],
	defaultLng: AppLanguage.Uk,
	fallbackLng: AppLanguage.En,
	namespaces: Object.entries(resources).map(([ns, nsResources]) => ({
		ns,
		resources: nsResources,
	})),
	defaultNS: "common",
});`,S=e=>JSON.stringify(e)??`undefined`;function C(e){return`{ ${Object.entries(e).map(([e,t])=>`${e}: { ${Object.keys(t).map(e=>`${e}: {…}`).join(`, `)} }`).join(`, `)} }`}function w(n){let r;try{r=C(e({supportedLngs:[n],defaultLng:n,fallbackLng:n,namespaces:[{ns:`ui`,resources:t}]}))}catch(e){r=String(e)}return[`buildResources({`,`\tsupportedLngs: [${S(n)}],`,`\tdefaultLng: ${S(n)},`,`\tfallbackLng: ${S(n)},`,`	namespaces: [{ ns: "ui", resources: uiLocales }],`,`});`,`// ${r}`,``,`toAppLanguage(${S(n)}); // ${S(a(n))}`].join(`
`)}function T(){let{t:e,i18n:t}=n(`i18nLanguages`),[i,a]=(0,y.useState)(`pt-BR`),o=[`getSupportedLanguages(i18n); // ${S(r(t))}`,`i18n.resolvedLanguage; // ${S(t.resolvedLanguage)}`,`document.documentElement.lang; // ${S(document.documentElement.lang)}`].join(`
`);return(0,b.jsxs)(p,{title:e(`languages.title`),lead:e(`languages.lead`),children:[(0,b.jsxs)(f,{title:e(`languages.set.title`),children:[(0,b.jsx)(m,{text:e(`languages.set.open`)}),(0,b.jsx)(m,{text:e(`languages.set.product`)})]}),(0,b.jsxs)(f,{title:e(`languages.setup.title`),children:[(0,b.jsx)(m,{text:e(`languages.setup.lead`)}),(0,b.jsx)(h,{code:x}),(0,b.jsx)(_,{items:[e(`languages.setup.supported`),e(`languages.setup.start`),e(`languages.setup.namespaces`),e(`languages.setup.defaultNs`),e(`languages.setup.storage`)]})]}),(0,b.jsxs)(f,{title:e(`languages.codes.title`),children:[(0,b.jsx)(m,{text:e(`languages.codes.alone`)}),(0,b.jsx)(m,{text:e(`languages.codes.runtime`)}),(0,b.jsxs)(v,{title:e(`languages.codes.tryTitle`),lead:e(`languages.codes.tryLead`),className:`space-y-4`,children:[(0,b.jsx)(u,{label:e(`languages.codes.code`),value:i,onChange:e=>a(e.target.value)}),(0,b.jsx)(h,{code:w(i),className:`whitespace-pre-wrap break-words`})]})]}),(0,b.jsxs)(f,{title:e(`languages.screen.title`),children:[(0,b.jsx)(m,{text:e(`languages.screen.supported`)}),(0,b.jsx)(m,{text:e(`languages.screen.html`)}),(0,b.jsx)(h,{code:o})]}),(0,b.jsxs)(f,{title:e(`languages.next.title`),children:[(0,b.jsx)(d,{links:[{to:`/i18n/dictionaries`,label:e(`languages.next.dictionaries`)},{to:`/i18n/text`,label:e(`languages.next.text`)},{to:`/i18n/rules`,label:e(`languages.next.rules`)},{to:`/kit/overlays/language-toggle`,label:e(`languages.next.languageToggle`)},{to:`/verstat/start`,label:e(`languages.next.start`)}]}),(0,b.jsx)(`ul`,{className:`list-disc space-y-1.5 pl-5 text-on-surface leading-relaxed`,children:(0,b.jsx)(`li`,{children:(0,b.jsx)(g,{href:c(`packages/i18n/docs/i18n.md`),children:(0,b.jsx)(s,{text:e(`languages.next.document`)})})})})]})]})}export{T as default};