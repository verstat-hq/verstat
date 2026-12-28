// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, type LanguageCode, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { configureBrand } from "../../brand/brand.js";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../environment/index.js";
import { uiLocales } from "../../locales/index.js";
import { ThemeProvider } from "../../theme/ThemeContext.js";
import { StandaloneShell, type StandaloneShellProps } from "./StandaloneShell.js";

function setLanguages(supportedLngs: LanguageCode[]): void {
	setupI18n({
		supportedLngs,
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
}

beforeEach(() => {
	configureBrand({ name: "Acme", storagePrefix: "acme" });
	setLanguages([AppLanguage.En, AppLanguage.Uk]);
});

afterEach(cleanup);

function show(props: Partial<StandaloneShellProps> = {}, layoutMode: LayoutMode = "desktop") {
	return render(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ThemeProvider>
				<StandaloneShell {...props}>
					<h1>Sign in</h1>
				</StandaloneShell>
			</ThemeProvider>
		</EnvironmentContext.Provider>,
	);
}

describe.each<LayoutMode>(["desktop", "mobile"])("StandaloneShell in the layout %s", (layout) => {
	it("has the logo, the switches of the language and the theme, and the content", () => {
		show({}, layout);
		expect(screen.getByText("Acme")).toBeTruthy();
		expect(screen.getAllByRole("button")).toHaveLength(2);
		expect(screen.getByRole("heading", { name: "Sign in" })).toBeTruthy();
		expect(screen.queryByRole("contentinfo")).toBeNull();
	});

	it("has no switch of the language where there is one", () => {
		setLanguages([AppLanguage.En]);
		show({}, layout);
		expect(screen.getAllByRole("button")).toHaveLength(1);
	});

	it("leaves out what is null, and takes what is given in its place", () => {
		show({ logo: null, actions: null }, layout);
		expect(screen.queryByText("Acme")).toBeNull();
		expect(screen.queryByRole("button")).toBeNull();
		cleanup();

		show({ logo: <b>Mine</b>, actions: <a href="/help">Help</a>, footer: "Version 2.4" }, layout);
		expect(screen.getByText("Mine")).toBeTruthy();
		expect(screen.getByRole("link", { name: "Help" })).toBeTruthy();
		expect(screen.getByText("Version 2.4")).toBeTruthy();
	});
});

describe("StandaloneShell — a tablet is turned", () => {
	const inLayout = (layoutMode: LayoutMode) => (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ThemeProvider>
				<StandaloneShell>
					<input aria-label="Name" />
				</StandaloneShell>
			</ThemeProvider>
		</EnvironmentContext.Provider>
	);

	it("keeps what is typed, and the focus", () => {
		const { rerender } = render(inLayout("mobile"));
		const field = screen.getByLabelText("Name") as HTMLInputElement;
		field.value = "Olena";
		field.focus();

		rerender(inLayout("desktop"));

		expect(screen.getByLabelText("Name")).toBe(field);
		expect(field.value).toBe("Olena");
		expect(document.activeElement).toBe(field);
	});
});

describe("StandaloneShell — the card", () => {
	const isInCard = () => screen.getByRole("heading").closest(".shadow-panel") !== null;

	it("is there for a form on a wide screen, and nowhere else", () => {
		show();
		expect(isInCard()).toBe(true);
		cleanup();
		show({ variant: "message" });
		expect(isInCard()).toBe(false);
		cleanup();
		show({}, "mobile");
		expect(isInCard()).toBe(false);
	});
});
