import{Fn as e,gn as t,l as n,o as r,t as i}from"./index-Ctdt8beH.js";import{t as a}from"./ArticleLinks-B0kRSLOl.js";import{n as o,r as s,t as c}from"./Prose-vp-Bba_m.js";import{t as l}from"./CodeBlock-KIUKF0hx.js";import{n as u}from"./StandHeader-D3rv1tXL.js";import{t as d}from"./PageLink-CFZ5xsBN.js";import{t as f}from"./ProseList-CoUF4Y2n.js";var p=e(),m=`/* src/styles.css */
@import "tailwindcss";
@import "@verstat/ui/globals.css";`,h=`// src/app/configure.ts
import { configureBrand } from "@verstat/ui";

configureBrand({ name: "Workshop", storagePrefix: "workshop" });`,g=`// src/i18n/config.ts
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { brandStorageKey, uiLocales } from "@verstat/ui";
import enCommon from "./locales/en/common.json";
import ukCommon from "./locales/uk/common.json";

export default setupI18n({
	supportedLngs: [AppLanguage.En, AppLanguage.Uk],
	defaultLng: AppLanguage.En,
	fallbackLng: AppLanguage.En,
	storageKey: brandStorageKey("language"),
	namespaces: [
		{ ns: "ui", resources: uiLocales },
		{ ns: "common", resources: { en: enCommon, uk: ukCommon } },
	],
	defaultNS: "common",
});`,_=`// src/App.tsx
import { useTranslation } from "@verstat/i18n";
import { AppShell, DateFormatterProvider, EnvironmentProvider, ThemeProvider } from "@verstat/ui";
import { Wrench } from "@verstat/ui/icons";

export function App() {
	const { t } = useTranslation();
	const workspaces = [
		{
			id: "workshop",
			label: t("workshop"),
			modules: [{ id: "repairs", label: t("repairs"), icon: Wrench }],
		},
	];

	return (
		<EnvironmentProvider>
			<ThemeProvider>
				<DateFormatterProvider timeZone="Europe/Kyiv">
					<AppShell workspaces={workspaces} activeWorkspaceId="workshop" activeModuleId="repairs">
						<RepairsScreen />
					</AppShell>
				</DateFormatterProvider>
			</ThemeProvider>
		</EnvironmentProvider>
	);
}`,v=`// src/main.tsx
import "./styles.css";
import "./app/configure";
import "./i18n/config";

import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root") as HTMLElement).render(<App />);`,y=[`values`,`i18n`,`ui`].map(e=>r(e)).join(`
`),b=[`contract`,`api-client`].map(e=>r(e)).join(`
`);function x(){let{t:e}=t(`verstatStart`);return(0,p.jsxs)(s,{title:e(`start.title`),lead:e(`start.lead`),children:[(0,p.jsxs)(o,{title:e(`start.ask.title`),children:[(0,p.jsx)(c,{text:e(`start.ask.lead`)}),(0,p.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,p.jsx)(u,{href:n(`AGENTS.md`),children:(0,p.jsx)(i,{text:e(`start.ask.entry`)})})})]}),(0,p.jsxs)(o,{title:e(`start.talk.title`),children:[(0,p.jsx)(c,{text:e(`start.talk.lead`)}),(0,p.jsx)(f,{items:[e(`start.talk.name`),e(`start.talk.language`),e(`start.talk.manager`),e(`start.talk.git`),e(`start.talk.license`),e(`start.talk.lists`),e(`start.talk.commit`)]}),(0,p.jsx)(c,{text:e(`start.talk.after`)})]}),(0,p.jsxs)(o,{title:e(`start.method.title`),children:[(0,p.jsx)(c,{text:e(`start.method.lead`)}),(0,p.jsx)(l,{code:r(`method`,!0)}),(0,p.jsx)(c,{text:e(`start.method.after`)}),(0,p.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,p.jsx)(d,{to:`/method/install`,children:e(`start.method.more`)})})]}),(0,p.jsxs)(o,{title:e(`start.code.title`),children:[(0,p.jsx)(c,{text:e(`start.code.lead`)}),(0,p.jsx)(l,{code:y}),(0,p.jsx)(f,{items:[e(`start.code.values`),e(`start.code.i18n`),e(`start.code.ui`)]}),(0,p.jsx)(c,{text:e(`start.code.data`)}),(0,p.jsx)(l,{code:b}),(0,p.jsx)(f,{items:[e(`start.code.contract`),e(`start.code.apiClient`)]})]}),(0,p.jsxs)(o,{title:e(`start.minimal.title`),children:[(0,p.jsx)(c,{text:e(`start.minimal.lead`)}),(0,p.jsx)(c,{text:e(`start.minimal.styles`)}),(0,p.jsx)(l,{code:m}),(0,p.jsx)(c,{text:e(`start.minimal.brand`)}),(0,p.jsx)(l,{code:h}),(0,p.jsx)(c,{text:e(`start.minimal.languages`)}),(0,p.jsx)(l,{code:g}),(0,p.jsx)(c,{text:e(`start.minimal.shell`)}),(0,p.jsx)(l,{code:_}),(0,p.jsx)(c,{text:e(`start.minimal.entry`)}),(0,p.jsx)(l,{code:v})]}),(0,p.jsx)(o,{title:e(`start.next.title`),children:(0,p.jsx)(a,{links:[{to:`/method/install`,label:e(`start.next.install`)},{to:`/verstat/packages`,label:e(`start.next.packages`)},{to:`/kit/overlays/app-shell`,label:e(`start.next.shell`)},{to:`/i18n/languages`,label:e(`start.next.languages`)}]})})]})}export{x as default};