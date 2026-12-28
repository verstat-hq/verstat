import { useTranslation } from "@verstat/i18n";
import { installCommand, sourceUrl } from "../../../app/site";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";

// The smallest front end on the kit, file by file, as the site itself starts. Code is not
// translated: it is one for both languages.

const STYLES_SAMPLE = `/* src/styles.css */
@import "tailwindcss";
@import "@verstat/ui/globals.css";`;

const BRAND_SAMPLE = `// src/app/configure.ts
import { configureBrand } from "@verstat/ui";

configureBrand({ name: "Workshop", storagePrefix: "workshop" });`;

const LANGUAGES_SAMPLE = `// src/i18n/config.ts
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
});`;

const SHELL_SAMPLE = `// src/App.tsx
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
}`;

const ENTRY_SAMPLE = `// src/main.tsx
import "./styles.css";
import "./app/configure";
import "./i18n/config";

import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("root") as HTMLElement).render(<App />);`;

/** The packages of code of a front end on the kit, in the order their procedures install them. */
const KIT_COMMANDS = ["values", "i18n", "ui"].map((name) => installCommand(name)).join("\n");

/** What a front end adds to read and to save its data. */
const DATA_COMMANDS = ["contract", "api-client"].map((name) => installCommand(name)).join("\n");

/** What a front end on the kit adds to edit its records and to show them. */
const SCREEN_COMMANDS = ["forms", "dataset", "collection"]
	.map((name) => installCommand(name))
	.join("\n");

/**
 * Starting a project: the method first, by the conversation with the user and the procedure of
 * installation, then the packages of code by their own procedures, and the smallest front end.
 */
export default function StartPage(): React.ReactElement {
	const { t } = useTranslation("verstatStart");

	return (
		<ArticlePage title={t("start.title")} lead={t("start.lead")}>
			<ArticleSection title={t("start.ask.title")}>
				<Prose text={t("start.ask.lead")} />
				<p className="text-on-surface leading-relaxed">
					<ExternalLink href={sourceUrl("AGENTS.md")}>
						<InlineText text={t("start.ask.entry")} />
					</ExternalLink>
				</p>
			</ArticleSection>

			<ArticleSection title={t("start.talk.title")}>
				<Prose text={t("start.talk.lead")} />
				<ProseList
					items={[
						t("start.talk.name"),
						t("start.talk.language"),
						t("start.talk.manager"),
						t("start.talk.git"),
						t("start.talk.license"),
						t("start.talk.lists"),
						t("start.talk.commit"),
					]}
				/>
				<Prose text={t("start.talk.after")} />
			</ArticleSection>

			<ArticleSection title={t("start.method.title")}>
				<Prose text={t("start.method.lead")} />
				<CodeBlock code={installCommand("method", true)} />
				<Prose text={t("start.method.after")} />
				<p className="text-on-surface leading-relaxed">
					<PageLink to="/method/install">{t("start.method.more")}</PageLink>
				</p>
			</ArticleSection>

			<ArticleSection title={t("start.code.title")}>
				<Prose text={t("start.code.lead")} />
				<CodeBlock code={KIT_COMMANDS} />
				<ProseList items={[t("start.code.values"), t("start.code.i18n"), t("start.code.ui")]} />
				<Prose text={t("start.code.data")} />
				<CodeBlock code={DATA_COMMANDS} />
				<ProseList items={[t("start.code.contract"), t("start.code.apiClient")]} />
				<Prose text={t("start.code.base")} />
				<CodeBlock code={installCommand("server")} />
				<ProseList items={[t("start.code.server")]} />
				<Prose text={t("start.code.screens")} />
				<CodeBlock code={SCREEN_COMMANDS} />
				<ProseList
					items={[t("start.code.forms"), t("start.code.dataset"), t("start.code.collection")]}
				/>
				<Prose text={t("start.code.signIn")} />
				<CodeBlock code={installCommand("auth")} />
				<ProseList items={[t("start.code.auth")]} />
			</ArticleSection>

			<ArticleSection title={t("start.minimal.title")}>
				<Prose text={t("start.minimal.lead")} />
				<Prose text={t("start.minimal.styles")} />
				<CodeBlock code={STYLES_SAMPLE} />
				<Prose text={t("start.minimal.brand")} />
				<CodeBlock code={BRAND_SAMPLE} />
				<Prose text={t("start.minimal.languages")} />
				<CodeBlock code={LANGUAGES_SAMPLE} />
				<Prose text={t("start.minimal.shell")} />
				<CodeBlock code={SHELL_SAMPLE} />
				<Prose text={t("start.minimal.entry")} />
				<CodeBlock code={ENTRY_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("start.next.title")}>
				<ArticleLinks
					links={[
						{ to: "/method/install", label: t("start.next.install") },
						{ to: "/verstat/packages", label: t("start.next.packages") },
						{ to: "/kit/overlays/app-shell", label: t("start.next.shell") },
						{ to: "/i18n/languages", label: t("start.next.languages") },
					]}
				/>
			</ArticleSection>
		</ArticlePage>
	);
}
