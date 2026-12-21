// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { uiLocales } from "../../locales/index.js";
import { DesktopSidebar } from "./DesktopSidebar.js";

// Only the namespace of the kit is registered: an application's own namespaces are not there.
beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

describe("DesktopSidebar", () => {
	it("labels the button of an expanded panel from the dictionary of the kit", () => {
		render(<DesktopSidebar workspaces={[]} activeWorkspaceId="" activeModuleId="" />);

		const button = screen.getByRole("button", { name: "Згорнути" });
		expect(button.getAttribute("title")).toBe("Згорнути");
	});

	it("labels the button of a collapsed panel from the dictionary of the kit", () => {
		render(<DesktopSidebar workspaces={[]} activeWorkspaceId="" activeModuleId="" collapsed />);

		expect(screen.getByRole("button", { name: "Розгорнути" })).toBeTruthy();
	});
});
