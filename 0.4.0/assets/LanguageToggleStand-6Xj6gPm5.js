import{Jn as e,Kn as t,ar as n,ft as r,sr as i,ur as a}from"./index-C93s8gDQ.js";import{t as o}from"./ComponentShowcase-BReW2_A1.js";import{t as s}from"./StandHeader-DxX_ildr.js";import{t as c}from"./StandNotes-rodSmFv0.js";var l=a(n(),1),u=i(),d=`import { AppLanguage, setupI18n } from "@verstat/i18n";
import { configureLanguageToggle } from "@verstat/ui";

setupI18n({
  // the set LanguageToggle offers
  supportedLngs: [AppLanguage.En, AppLanguage.Uk],
  defaultLng: AppLanguage.En,
  fallbackLng: AppLanguage.En,
  // where the language detector remembers the choice
  storageKey: "workshop_language",
  namespaces,
  defaultNS: "common",
});

// the short labels of the button, once, at the start
configureLanguageToggle({ shortLabels: { uk: "UA" } });`;function f(){let{t:n,i18n:i}=e(`kitOverlays`),[a,f]=(0,l.useState)(null),p=(0,l.useMemo)(()=>[{name:`variant`,type:`select`,label:`variant`,options:[`button`,`icon`,`full`],defaultValue:`button`},{name:`collapsed`,type:`switch`,label:n(`languageToggle.controls.collapsed`),defaultValue:!1}],[n]);return(0,u.jsxs)(`div`,{className:`space-y-8`,children:[(0,u.jsx)(s,{title:`LanguageToggle`,lead:n(`languageToggle.lead`),component:`language-toggle`}),(0,u.jsx)(o,{title:`LanguageToggle`,description:n(`languageToggle.description`),controls:p,renderPreview:e=>(0,u.jsx)(r,{variant:e.variant,collapsed:!!e.collapsed,onChangeLanguage:f}),renderValue:()=>({language:i.resolvedLanguage,supportedLngs:t(i),onChangeLanguage:a})}),(0,u.jsx)(c,{title:n(`languageToggle.notes.title`),notes:[n(`languageToggle.notes.set`),n(`languageToggle.notes.names`),n(`languageToggle.notes.shortLabels`),n(`languageToggle.notes.change`),n(`languageToggle.notes.storage`),n(`languageToggle.notes.shell`)],code:d})]})}export{f as default};