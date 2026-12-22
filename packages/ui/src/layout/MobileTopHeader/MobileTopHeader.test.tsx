// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../environment/index.js";
import { uiLocales } from "../../locales/index.js";
import { AppShell } from "../AppShell/AppShell.js";
import { MobileTopHeader } from "./MobileTopHeader.js";

beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

function noop(): void {}

describe("MobileTopHeader — the application's control", () => {
	it("draws the control at the right of the header", () => {
		render(
			<MobileTopHeader title="Tasks" onOpenSystemMenu={noop} accessory={<span>0.1.2</span>} />,
		);

		expect(screen.getByText("0.1.2")).toBeTruthy();
	});

	it("draws it before the button of the search", () => {
		const { container } = render(
			<MobileTopHeader
				title="Tasks"
				onOpenSystemMenu={noop}
				onOpenSearch={noop}
				accessory={<span>0.1.2</span>}
			/>,
		);
		const control = screen.getByText("0.1.2");
		const search = screen.getByRole("button", { name: "Quick search" });

		expect(control.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(container.querySelector("span[aria-hidden]")).toBeNull();
	});

	it("without a control and a search, keeps the spacer that holds the label in the middle", () => {
		const { container } = render(<MobileTopHeader title="Tasks" onOpenSystemMenu={noop} />);

		expect(container.querySelector("header > span[aria-hidden]")).not.toBeNull();
	});
});

describe("AppShell — the control in the header of a phone", () => {
	function inShell(layoutMode: LayoutMode): React.ReactElement {
		return (
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
				<AppShell
					workspaces={[]}
					activeWorkspaceId=""
					activeModuleId=""
					mobileHeaderAccessory={<span>0.1.2</span>}
				>
					<div>a screen</div>
				</AppShell>
			</EnvironmentContext.Provider>
		);
	}

	it("passes it to the header on a phone", () => {
		render(inShell("mobile"));

		expect(screen.getByText("0.1.2").closest("header")).not.toBeNull();
	});

	it("doesn't draw it on a wide screen, which has no header", () => {
		render(inShell("desktop"));

		expect(screen.queryByText("0.1.2")).toBeNull();
	});
});
