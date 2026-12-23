import{On as e,Tn as t,bt as n,in as r,on as i,wn as a}from"./index-K5cjVqDv.js";import{t as o}from"./ComponentShowcase-B9ElyP2q.js";import{t as s}from"./StandHeader-BI-X-jm7.js";import{t as c}from"./StandNotes-BWtkGEg-.js";var l=e(a(),1),u=t(),d=`import { AppLanguage, setupI18n } from "@verstat/i18n";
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
configureLanguageToggle({ shortLabels: { uk: "UA" } });`;function f(){let{t:e,i18n:t}=i(`kitOverlays`),[a,f]=(0,l.useState)(null),p=(0,l.useMemo)(()=>[{name:`variant`,type:`select`,label:`variant`,options:[`button`,`icon`,`full`],defaultValue:`button`},{name:`collapsed`,type:`switch`,label:e(`languageToggle.controls.collapsed`),defaultValue:!1}],[e]);return(0,u.jsxs)(`div`,{className:`space-y-8`,children:[(0,u.jsx)(s,{title:`LanguageToggle`,lead:e(`languageToggle.lead`),component:`language-toggle`}),(0,u.jsx)(o,{title:`LanguageToggle`,description:e(`languageToggle.description`),controls:p,renderPreview:e=>(0,u.jsx)(n,{variant:e.variant,collapsed:!!e.collapsed,onChangeLanguage:f}),renderValue:()=>({language:t.resolvedLanguage,supportedLngs:r(t),onChangeLanguage:a})}),(0,u.jsx)(c,{title:e(`languageToggle.notes.title`),notes:[e(`languageToggle.notes.set`),e(`languageToggle.notes.names`),e(`languageToggle.notes.shortLabels`),e(`languageToggle.notes.change`),e(`languageToggle.notes.storage`),e(`languageToggle.notes.shell`)],code:d})]})}export{f as default};