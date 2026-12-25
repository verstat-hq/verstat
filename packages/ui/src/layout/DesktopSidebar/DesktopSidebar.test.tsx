// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { ClipboardList, Users } from "lucide-react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { type BrandDrawings, configureBrand } from "../../brand/brand.js";
import { uiLocales } from "../../locales/index.js";
import { DesktopSidebar, type NavWorkspaceItem } from "./DesktopSidebar.js";

// Only the namespace of the kit is registered: an application's own namespaces are not there. Two
// languages, so that a switch of the language would have something to switch.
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

/** The button that collapses and expands the panel. */
function collapseButton(): HTMLElement {
	return screen.getByRole("button", { name: /^(Згорнути|Розгорнути)$/ });
}

/** Whether a node stands before another one in the document. */
function isBefore(node: Node, other: Node): boolean {
	return Boolean(node.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
}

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

describe("DesktopSidebar — the logo", () => {
	const drawings = (name: string): BrandDrawings => ({
		light: () => <svg data-testid={`${name} light`} />,
		dark: () => <svg data-testid={`${name} dark`} />,
	});

	// The brand an unconfigured kit has: an empty name, no logo.
	afterEach(() => configureBrand({ name: "", storagePrefix: "app" }));

	it("is the full form of the product's own in the panel, and the compact one in the rail", () => {
		configureBrand({
			name: "Acme",
			logo: { full: drawings("full"), compact: drawings("compact") },
			storagePrefix: "test",
		});
		const { rerender } = render(
			<DesktopSidebar workspaces={[]} activeWorkspaceId="" activeModuleId="" collapsed={false} />,
		);
		expect(screen.getByRole("img", { name: "Acme" })).toBeTruthy();
		expect(screen.queryByTestId("full light")).toBeTruthy();
		expect(screen.queryByTestId("compact light")).toBeNull();

		rerender(<DesktopSidebar workspaces={[]} activeWorkspaceId="" activeModuleId="" collapsed />);
		expect(screen.getByRole("img", { name: "Acme" })).toBeTruthy();
		expect(screen.queryByTestId("full light")).toBeNull();
		expect(screen.queryByTestId("compact light")).toBeTruthy();
	});
});

describe("DesktopSidebar — the slots of the application", () => {
	it("draws the top under the logo, and the bottom above the button that collapses the panel", () => {
		render(
			<DesktopSidebar
				workspaces={[]}
				activeWorkspaceId=""
				activeModuleId=""
				top={<span>a switcher</span>}
				bottom={<span>a tile</span>}
			/>,
		);
		const top = screen.getByText("a switcher");
		const bottom = screen.getByText("a tile");

		expect(isBefore(top, bottom)).toBe(true);
		expect(isBefore(bottom, collapseButton())).toBe(true);
	});

	it.each([false, true])(
		"gives a slot that is a function its state, collapsed: %s",
		(collapsed) => {
			render(
				<DesktopSidebar
					workspaces={[]}
					activeWorkspaceId=""
					activeModuleId=""
					collapsed={collapsed}
					top={(state) => <span>top, collapsed: {String(state.collapsed)}</span>}
					bottom={(state) => <span>bottom, collapsed: {String(state.collapsed)}</span>}
				/>,
			);

			expect(screen.getByText(`top, collapsed: ${collapsed}`)).toBeTruthy();
			expect(screen.getByText(`bottom, collapsed: ${collapsed}`)).toBeTruthy();
		},
	);

	it("draws a slot that is a node as it is, in the rail too", () => {
		render(
			<DesktopSidebar
				workspaces={[]}
				activeWorkspaceId=""
				activeModuleId=""
				collapsed
				top={<span>a switcher</span>}
				bottom={<span>a tile</span>}
			/>,
		);

		expect(screen.getByText("a switcher")).toBeTruthy();
		expect(screen.getByText("a tile")).toBeTruthy();
	});

	it("draws no switch of the theme or of the language of its own: they are the application's", () => {
		render(<DesktopSidebar workspaces={[]} activeWorkspaceId="" activeModuleId="" />);

		// The collapse is the only control of the frame in an empty panel.
		expect(screen.getAllByRole("button")).toEqual([collapseButton()]);
	});
});

describe("DesktopSidebar — where one is", () => {
	const workspaces: NavWorkspaceItem[] = [
		{
			id: "work",
			label: "Workshop",
			modules: [
				{
					id: "orders",
					label: "Orders",
					icon: ClipboardList,
					tabs: [
						{ id: "list", label: "List" },
						{ id: "board", label: "Board" },
					],
				},
				{ id: "clients", label: "Clients", icon: Users },
			],
		},
	];
	const current = () =>
		screen
			.getAllByRole("button")
			.filter((button) => button.hasAttribute("aria-current"))
			.map((button) => button.textContent);

	it("marks the active tab, and the module when it has no tabs", () => {
		const { rerender } = render(
			<DesktopSidebar
				workspaces={workspaces}
				activeWorkspaceId="work"
				activeModuleId="orders"
				activeTabId="board"
			/>,
		);
		expect(current()).toContain("Board");
		expect(current()).not.toContain("List");

		rerender(
			<DesktopSidebar workspaces={workspaces} activeWorkspaceId="work" activeModuleId="clients" />,
		);
		expect(current()).toEqual(["Clients"]);
	});
});
