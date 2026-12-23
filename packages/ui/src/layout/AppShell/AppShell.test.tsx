// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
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
	vi.useRealTimers();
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

/** A screen with a field whose text only the DOM holds, and with a state of its own. */
function Draft(): React.ReactElement {
	const [count, setCount] = useState(0);
	return (
		<>
			<input aria-label="a note" />
			<button type="button" onClick={() => setCount(count + 1)}>
				pressed {count}
			</button>
		</>
	);
}

/** The shell in a layout mode, with the props of the test. */
function inShell(
	layoutMode: LayoutMode,
	{ children = <div>a screen</div>, ...props }: Partial<AppShellProps> = {},
): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<AppShell workspaces={[]} activeWorkspaceId="" activeModuleId="" {...props}>
				{children}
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

describe("AppShell — a change of the layout, as when a tablet is turned", () => {
	// With tabs, a phone draws a row more above the working area than a wide screen does.
	const withTabs = workspace("service", 2);
	withTabs.modules[0]!.tabs = [
		{ id: "open", label: "Open" },
		{ id: "done", label: "Done" },
	];
	const NAVIGATION = {
		workspaces: [withTabs],
		activeWorkspaceId: "service",
		activeModuleId: "service-1",
		activeTabId: "open",
	} satisfies Partial<AppShellProps>;

	it.each([
		["desktop", "mobile"],
		["mobile", "desktop"],
	] as const)("keeps the screen and what was typed in it, from %s to %s and back", (from, to) => {
		const props = { ...NAVIGATION, children: <Draft /> };
		const { rerender } = render(inShell(from, props));
		const main = screen.getByRole("main");
		const note = screen.getByLabelText<HTMLInputElement>("a note");
		fireEvent.click(screen.getByRole("button", { name: "pressed 0" }));
		note.focus();
		note.value = "half a sentence";

		for (const layoutMode of [to, from]) {
			rerender(inShell(layoutMode, props));

			expect(screen.getByRole("main")).toBe(main);
			expect(screen.getByLabelText("a note")).toBe(note);
			expect(note.value).toBe("half a sentence");
			expect(document.activeElement).toBe(note);
			expect(screen.getByRole("button", { name: "pressed 1" })).toBeTruthy();
		}
	});

	it("keeps the place in the scroll, which a change of the section takes to the top", () => {
		vi.useFakeTimers();
		const { rerender } = render(inShell("desktop", NAVIGATION));
		vi.runAllTimers();
		screen.getByRole("main").scrollTop = 300;

		rerender(inShell("mobile", NAVIGATION));
		vi.runAllTimers();
		expect(screen.getByRole("main").scrollTop).toBe(300);

		rerender(inShell("mobile", { ...NAVIGATION, activeTabId: "done" }));
		expect(screen.getByRole("main").scrollTop).toBe(0);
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
