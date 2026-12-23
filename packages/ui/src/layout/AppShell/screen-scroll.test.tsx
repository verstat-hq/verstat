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
import { AppShell } from "./AppShell.js";
import { useScreenOwnsScroll } from "./screen-scroll.js";

// The side panel of the wide layout asks for the set of languages, as in an application.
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

/** A screen that scrolls itself, as a screen with a table does. */
function OwnScrollScreen({ bottom }: { bottom?: "edge" }): React.ReactElement {
	useScreenOwnsScroll({ bottom });
	return <div>a table</div>;
}

function inShell(layoutMode: LayoutMode, screenNode: React.ReactNode): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<AppShell workspaces={[]} activeWorkspaceId="" activeModuleId="">
				{screenNode}
			</AppShell>
		</EnvironmentContext.Provider>
	);
}

afterEach(cleanup);

/** An ordinary screen scrolls in `main` on a wide screen, and with the page on a phone. */
function expectOrdinaryScroll(layoutMode: LayoutMode): void {
	const main = screen.getByRole("main");
	expect(main.className.includes("overflow-y-auto")).toBe(layoutMode === "desktop");
	expect(main.className).not.toContain("overflow-hidden");
	expect(main.parentElement?.className.includes("overflow-hidden")).toBe(layoutMode === "desktop");
}

describe.each(["desktop", "mobile"] as const)("useScreenOwnsScroll — %s", (layoutMode) => {
	it("without the call, the shell scrolls the screen itself", () => {
		render(inShell(layoutMode, <div>an ordinary screen</div>));

		expectOrdinaryScroll(layoutMode);
	});

	it("a screen with the call gets the height of `main`; when the screen leaves, the scroll comes back", () => {
		const { rerender } = render(inShell(layoutMode, <OwnScrollScreen />));
		const main = screen.getByRole("main");

		expect(main.className).toContain("overflow-hidden");
		expect(main.className).toContain("flex-col");
		expect(main.className).not.toContain("overflow-y-auto");

		rerender(inShell(layoutMode, <div>an ordinary screen</div>));
		expectOrdinaryScroll(layoutMode);
	});

	it("the bottom padding of `main` goes only at the screen's request, and comes back when it leaves", () => {
		const { rerender } = render(inShell(layoutMode, <OwnScrollScreen />));
		expect(screen.getByRole("main").className).not.toContain("pb-0");

		rerender(inShell(layoutMode, <OwnScrollScreen bottom="edge" />));
		expect(screen.getByRole("main").className).toContain("pb-0");

		rerender(inShell(layoutMode, <div>an ordinary screen</div>));
		expect(screen.getByRole("main").className).not.toContain("pb-0");
	});
});

describe("useScreenOwnsScroll — a change of the layout", () => {
	it("keeps the mode, the padding asked for and the place in the scroll of the screen", () => {
		const ownScreen = <OwnScrollScreen bottom="edge" />;
		const { rerender } = render(inShell("desktop", ownScreen));
		const area = screen.getByText("a table");
		area.scrollTop = 300;

		for (const layoutMode of ["mobile", "desktop"] as const) {
			rerender(inShell(layoutMode, ownScreen));

			const { className } = screen.getByRole("main");
			expect(className).toContain("overflow-hidden");
			expect(className).toContain("pb-0");
			expect(screen.getByText("a table")).toBe(area);
			expect(area.scrollTop).toBe(300);
		}

		rerender(inShell("mobile", <div>an ordinary screen</div>));
		expectOrdinaryScroll("mobile");
	});
});

describe("useScreenOwnsScroll outside the shell", () => {
	it("does nothing and doesn't fail", () => {
		render(<OwnScrollScreen />);

		expect(screen.getByText("a table")).toBeTruthy();
	});
});
