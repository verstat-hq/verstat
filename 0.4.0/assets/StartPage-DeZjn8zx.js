import{Jn as e,s as t,sr as n,t as r,u as i}from"./index-C93s8gDQ.js";import{t as a}from"./ArticleLinks-CZRI73Zu.js";import{n as o,r as s,t as c}from"./Prose-CJG1QdO9.js";import{t as l}from"./CodeBlock-CMYVUnjV.js";import{t as u}from"./ExternalLink-PeqzBtR1.js";import{t as d}from"./PageLink-Ct_4r54i.js";import{t as f}from"./ProseList-Dk_wBOIe.js";var p=n(),m=`/* src/styles.css */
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

createRoot(document.getElementById("root") as HTMLElement).render(<App />);`,y=[`values`,`i18n`,`ui`].map(e=>t(e)).join(`
`),b=[`contract`,`api-client`].map(e=>t(e)).join(`
`);function x(){let{t:n}=e(`verstatStart`);return(0,p.jsxs)(s,{title:n(`start.title`),lead:n(`start.lead`),children:[(0,p.jsxs)(o,{title:n(`start.ask.title`),children:[(0,p.jsx)(c,{text:n(`start.ask.lead`)}),(0,p.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,p.jsx)(u,{href:i(`AGENTS.md`),children:(0,p.jsx)(r,{text:n(`start.ask.entry`)})})})]}),(0,p.jsxs)(o,{title:n(`start.talk.title`),children:[(0,p.jsx)(c,{text:n(`start.talk.lead`)}),(0,p.jsx)(f,{items:[n(`start.talk.name`),n(`start.talk.language`),n(`start.talk.manager`),n(`start.talk.git`),n(`start.talk.license`),n(`start.talk.lists`),n(`start.talk.commit`)]}),(0,p.jsx)(c,{text:n(`start.talk.after`)})]}),(0,p.jsxs)(o,{title:n(`start.method.title`),children:[(0,p.jsx)(c,{text:n(`start.method.lead`)}),(0,p.jsx)(l,{code:t(`method`,!0)}),(0,p.jsx)(c,{text:n(`start.method.after`)}),(0,p.jsx)(`p`,{className:`text-on-surface leading-relaxed`,children:(0,p.jsx)(d,{to:`/method/install`,children:n(`start.method.more`)})})]}),(0,p.jsxs)(o,{title:n(`start.code.title`),children:[(0,p.jsx)(c,{text:n(`start.code.lead`)}),(0,p.jsx)(l,{code:y}),(0,p.jsx)(f,{items:[n(`start.code.values`),n(`start.code.i18n`),n(`start.code.ui`)]}),(0,p.jsx)(c,{text:n(`start.code.data`)}),(0,p.jsx)(l,{code:b}),(0,p.jsx)(f,{items:[n(`start.code.contract`),n(`start.code.apiClient`)]}),(0,p.jsx)(c,{text:n(`start.code.base`)}),(0,p.jsx)(l,{code:t(`server`)}),(0,p.jsx)(f,{items:[n(`start.code.server`)]})]}),(0,p.jsxs)(o,{title:n(`start.minimal.title`),children:[(0,p.jsx)(c,{text:n(`start.minimal.lead`)}),(0,p.jsx)(c,{text:n(`start.minimal.styles`)}),(0,p.jsx)(l,{code:m}),(0,p.jsx)(c,{text:n(`start.minimal.brand`)}),(0,p.jsx)(l,{code:h}),(0,p.jsx)(c,{text:n(`start.minimal.languages`)}),(0,p.jsx)(l,{code:g}),(0,p.jsx)(c,{text:n(`start.minimal.shell`)}),(0,p.jsx)(l,{code:_}),(0,p.jsx)(c,{text:n(`start.minimal.entry`)}),(0,p.jsx)(l,{code:v})]}),(0,p.jsx)(o,{title:n(`start.next.title`),children:(0,p.jsx)(a,{links:[{to:`/method/install`,label:n(`start.next.install`)},{to:`/verstat/packages`,label:n(`start.next.packages`)},{to:`/kit/overlays/app-shell`,label:n(`start.next.shell`)},{to:`/i18n/languages`,label:n(`start.next.languages`)}]})})]})}export{x as default};