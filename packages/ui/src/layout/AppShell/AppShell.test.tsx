// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, describe, expect, it, type MockInstance, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../environment/index.js";
import { uiLocales } from "../../locales/index.js";
import type { NavModuleItem, NavWorkspaceItem } from "../DesktopSidebar/index.js";
import { AppShell, type AppShellProps } from "./AppShell.js";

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

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllEnvs();
});

function Icon(): React.ReactElement {
	return <svg aria-hidden="true" />;
}

/** A workspace with the given number of modules. */
function workspace(id: string, moduleCount: number): NavWorkspaceItem {
	const modules: NavModuleItem[] = Array.from({ length: moduleCount }, (_, index) => ({
		id: `${id}-${index + 1}`,
		label: `${id} ${index + 1}`,
		icon: Icon,
	}));
	return { id, label: id, modules };
}

/** The shell in a layout mode, with the props of the test. */
function inShell(
	layoutMode: LayoutMode,
	props: Partial<Omit<AppShellProps, "children">> = {},
): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<AppShell workspaces={[]} activeWorkspaceId="" activeModuleId="" {...props}>
				<div>a screen</div>
			</AppShell>
		</EnvironmentContext.Provider>
	);
}

const SLOTS = {
	sidebarTop: <span>the top of the panel</span>,
	sidebarBottom: <span>the bottom of the panel</span>,
	systemMenuContent: <span>the content of the menu</span>,
	mobileHeaderTrailing: <span>the right of the header</span>,
} satisfies Partial<AppShellProps>;

describe("AppShell — the slots on a wide screen", () => {
	it("draws the top and the bottom of the side panel", () => {
		render(inShell("desktop", SLOTS));

		expect(screen.getByText("the top of the panel").closest("aside")).not.toBeNull();
		expect(screen.getByText("the bottom of the panel").closest("aside")).not.toBeNull();
	});

	it("draws neither the content of the menu nor the right of the header, which a phone has", () => {
		render(inShell("desktop", SLOTS));

		expect(screen.queryByText("the content of the menu")).toBeNull();
		expect(screen.queryByText("the right of the header")).toBeNull();
	});
});

describe("AppShell — the slots on a phone", () => {
	it("draws the right of the header in the header", () => {
		render(inShell("mobile", SLOTS));

		expect(screen.getByText("the right of the header").closest("header")).not.toBeNull();
	});

	it("draws the content of the menu when the menu opens", () => {
		render(inShell("mobile", SLOTS));
		expect(screen.queryByText("the content of the menu")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Open system menu" }));

		expect(screen.getByText("the content of the menu")).toBeTruthy();
	});

	it("gives a content that is a function the way to close the menu", () => {
		render(
			inShell("mobile", {
				systemMenuContent: ({ close }) => (
					<button type="button" onClick={close}>
						Profile
					</button>
				),
			}),
		);
		fireEvent.click(screen.getByRole("button", { name: "Open system menu" }));
		const sheet = document.querySelector("[data-vaul-drawer]");
		expect(sheet?.getAttribute("data-state")).toBe("open");

		fireEvent.click(screen.getByRole("button", { name: "Profile" }));

		// The sheet stays in the document for its animation of closing, already closed.
		expect(sheet?.getAttribute("data-state")).toBe("closed");
	});

	it("draws neither the top nor the bottom of the side panel, which a wide screen has", () => {
		render(inShell("mobile", SLOTS));
		fireEvent.click(screen.getByRole("button", { name: "Open system menu" }));

		expect(screen.queryByText("the top of the panel")).toBeNull();
		expect(screen.queryByText("the bottom of the panel")).toBeNull();
	});
});

describe("AppShell — five modules in a workspace", () => {
	/** What the shell wrote to the console as an error of its own. */
	function shellErrors(spy: MockInstance<typeof console.error>): string[] {
		return spy.mock.calls
			.map((call) => String(call[0]))
			.filter((message) => message.startsWith("AppShell"));
	}

	it.each(["desktop", "mobile"] as const)(
		"writes an error to the console in development, naming a workspace of more than five, on a %s",
		(layoutMode) => {
			const spy = vi.spyOn(console, "error").mockImplementation(() => {});
			const workspaces = [workspace("service", 5), workspace("finance", 7)];

			render(inShell(layoutMode, { workspaces, activeWorkspaceId: "service" }));

			const errors = shellErrors(spy);
			expect(errors).toHaveLength(1);
			expect(errors[0]).toContain('"finance"');
			expect(errors[0]).toContain("7");
			expect(errors[0]).not.toContain('"service"');
		},
	);

	it("writes nothing for workspaces of five modules or fewer", () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});

		render(inShell("mobile", { workspaces: [workspace("service", 5), workspace("finance", 1)] }));

		expect(shellErrors(spy)).toEqual([]);
	});

	it("writes nothing in production", () => {
		vi.stubEnv("NODE_ENV", "production");
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});

		render(inShell("mobile", { workspaces: [workspace("finance", 7)] }));

		expect(shellErrors(spy)).toEqual([]);
	});

	it("writes it once for the same tree, not at every render", () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});

		const { rerender } = render(inShell("desktop", { workspaces: [workspace("finance", 7)] }));
		rerender(inShell("desktop", { workspaces: [workspace("finance", 7)] }));

		expect(shellErrors(spy)).toHaveLength(1);
	});

	it("still shows five modules at the bottom of a phone, not the sixth", () => {
		vi.spyOn(console, "error").mockImplementation(() => {});

		render(
			inShell("mobile", {
				workspaces: [workspace("finance", 7)],
				activeWorkspaceId: "finance",
				activeModuleId: "finance-1",
			}),
		);

		expect(screen.getByRole("button", { name: "finance 5" })).toBeTruthy();
		expect(screen.queryByRole("button", { name: "finance 6" })).toBeNull();
	});
});
