// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uiLocales } from "../locales/index.js";
import { Tabs } from "../primitives/navigation/Tabs/index.js";
import type { NavModuleItem } from "./DesktopSidebar/index.js";
import { MobileBottomNav } from "./MobileBottomNav/index.js";
import { MobileSubTabBar } from "./MobileSubTabBar/index.js";

/**
 * A counter of `0` in the navigation.
 *
 * The test was written after a defect: with zero, the condition `badge && <badge>` gave React the
 * zero itself, and it was drawn as a bare digit next to the label, without a badge. Zero means
 * "nothing to count": no badge, and no digit either.
 */

beforeEach(() => {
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

function Icon(): React.ReactElement {
	return <svg aria-hidden="true" />;
}

const modules: NavModuleItem[] = [
	{ id: "inbox", label: "Inbox", icon: Icon, badge: 0 },
	{ id: "tasks", label: "Tasks", icon: Icon, badge: 7 },
];

describe("a counter of 0 in the navigation", () => {
	it("MobileBottomNav: no zero, and the seven is there", () => {
		const { container } = render(
			<MobileBottomNav modules={modules} activeModuleId="inbox" onSelectModule={() => {}} />,
		);

		expect(container.textContent).not.toContain("0");
		expect(container.textContent).toContain("7");
	});

	it("MobileSubTabBar: no zero, and the seven is there", () => {
		const { container } = render(
			<MobileSubTabBar
				tabs={[
					{ id: "all", label: "All", badge: 0 },
					{ id: "new", label: "New", badge: 7 },
				]}
				activeTabId="all"
				onSelectTab={() => {}}
			/>,
		);

		expect(container.textContent).not.toContain("0");
		expect(container.textContent).toContain("7");
	});

	it("Tabs: no zero, and the seven is there", () => {
		const { container } = render(
			<Tabs
				items={[
					{ id: "all", label: "All", badge: 0 },
					{ id: "new", label: "New", badge: 7 },
				]}
				value="all"
			/>,
		);

		expect(container.textContent).not.toContain("0");
		expect(container.textContent).toContain("7");
	});
});
