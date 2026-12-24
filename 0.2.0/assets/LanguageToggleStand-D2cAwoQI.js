import{In as e,Mn as t,Nn as n,St as r,fn as i,mn as a}from"./index-DNhkuvmf.js";import{t as o}from"./ComponentShowcase-iQROsSXv.js";import{t as s}from"./StandHeader-C2E_Cjrf.js";import{t as c}from"./StandNotes-vQiCaHPH.js";var l=e(t(),1),u=n(),d=`import { AppLanguage, setupI18n } from "@verstat/i18n";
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
configureLanguageToggle({ shortLabels: { uk: "UA" } });`;function f(){let{t:e,i18n:t}=a(`kitOverlays`),[n,f]=(0,l.useState)(null),p=(0,l.useMemo)(()=>[{name:`variant`,type:`select`,label:`variant`,options:[`button`,`icon`,`full`],defaultValue:`button`},{name:`collapsed`,type:`switch`,label:e(`languageToggle.controls.collapsed`),defaultValue:!1}],[e]);return(0,u.jsxs)(`div`,{className:`space-y-8`,children:[(0,u.jsx)(s,{title:`LanguageToggle`,lead:e(`languageToggle.lead`),component:`language-toggle`}),(0,u.jsx)(o,{title:`LanguageToggle`,description:e(`languageToggle.description`),controls:p,renderPreview:e=>(0,u.jsx)(r,{variant:e.variant,collapsed:!!e.collapsed,onChangeLanguage:f}),renderValue:()=>({language:t.resolvedLanguage,supportedLngs:i(t),onChangeLanguage:n})}),(0,u.jsx)(c,{title:e(`languageToggle.notes.title`),notes:[e(`languageToggle.notes.set`),e(`languageToggle.notes.names`),e(`languageToggle.notes.shortLabels`),e(`languageToggle.notes.change`),e(`languageToggle.notes.storage`),e(`languageToggle.notes.shell`)],code:d})]})}export{f as default};