// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { Bell, ClipboardList } from "lucide-react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { uiLocales } from "../../locales/index.js";
import type { NavModuleItem } from "../DesktopSidebar/index.js";
import { MobileBottomNav } from "./MobileBottomNav.js";

beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

const modules: NavModuleItem[] = [
	{ id: "orders", label: "Orders", icon: ClipboardList, badge: 14 },
	{ id: "alerts", label: "Alerts", icon: Bell, badge: 3, badgeTone: "signal" },
];

describe("MobileBottomNav", () => {
	it("tells which module is open", () => {
		render(<MobileBottomNav modules={modules} activeModuleId="alerts" onSelectModule={() => {}} />);

		expect(screen.getByRole("button", { name: /Alerts/ }).getAttribute("aria-current")).toBe(
			"page",
		);
		expect(screen.getByRole("button", { name: /Orders/ }).getAttribute("aria-current")).toBeNull();
	});

	it("a number only counts, in the main color, and is red where it calls to look", () => {
		render(<MobileBottomNav modules={modules} activeModuleId="orders" onSelectModule={() => {}} />);

		expect(screen.getByText("14").classList).toContain("bg-primary");
		expect(screen.getByText("3").classList).toContain("bg-signal");
	});
});
