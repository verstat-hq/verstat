// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../environment/index.js";
import { uiLocales } from "../../locales/index.js";
import { type PageInsets, usePageInsets } from "../../utils/page-insets.js";
import type { NavWorkspaceItem } from "../DesktopSidebar/index.js";
import { AppShell, type AppShellProps } from "./AppShell.js";
import { useScreenOwnsScroll } from "./screen-scroll.js";

/**
 * On a phone the page scrolls, under a header and a navigation fixed to the window. happy-dom has no
 * layout: the tests give the panels their heights, and hold what the shell does with them. How it
 * looks and moves in Safari is in the checklist, docs/kit/manual-tests/app-shell.md.
 */

const HEADER = 100;
const NAVIGATION = 80;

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

beforeEach(() => {
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
		this: HTMLElement,
	) {
		if (this.querySelector(":scope > header")) return HEADER;
		if (this.querySelector(":scope > nav")) return NAVIGATION;
		return 0;
	});
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	window.scrollTo(0, 0);
});

const WORKSPACES: NavWorkspaceItem[] = [
	{
		id: "work",
		label: "Work",
		modules: [
			{ id: "tasks", label: "Tasks", icon: () => <svg aria-hidden="true" /> },
			{ id: "notes", label: "Notes", icon: () => <svg aria-hidden="true" /> },
		],
	},
];

function inShell(
	layoutMode: LayoutMode,
	{ children = <p>a screen</p>, ...props }: Partial<AppShellProps> = {},
): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<AppShell workspaces={WORKSPACES} activeWorkspaceId="work" activeModuleId="tasks" {...props}>
				{children}
			</AppShell>
		</EnvironmentContext.Provider>
	);
}

function OwnScroll(): React.ReactElement {
	useScreenOwnsScroll();
	return <p>a table</p>;
}

/** Shows what the shell says it covers of the page. */
function Insets(): React.ReactElement {
	return <output data-testid="insets">{JSON.stringify(usePageInsets())}</output>;
}

const main = () => screen.getByRole("main");
const shell = () => main().parentElement as HTMLElement;
/** What the shell fixes to the window: the header with its tabs, and the navigation. */
const top = () => screen.getByRole("banner").parentElement as HTMLElement;
const bottom = () =>
	screen.getByRole("button", { name: "Notes", hidden: true }).closest("nav")
		?.parentElement as HTMLElement;
const variable = (name: string) => shell().style.getPropertyValue(name);

/** Scrolls the page as a person does: the browser tells of it by an event. */
function scrollPage(y: number): void {
	window.scrollTo(0, y);
	fireEvent.scroll(window);
}

describe("AppShell on a phone — the page scrolls", () => {
	it("fixes the panels to the window, and neither the shell nor `main` scrolls", () => {
		render(inShell("mobile"));

		expect(top().className).toContain("fixed");
		expect(bottom().className).toContain("fixed");
		expect(shell().className).not.toContain("overflow-hidden");
		expect(main().className).not.toMatch(/overflow-/);
	});

	it("keeps the content clear of the panels by their measured heights", () => {
		render(inShell("mobile"));

		expect(main().style.paddingTop).toContain(`${HEADER}px`);
		expect(main().style.paddingBottom).toContain(`${NAVIGATION}px`);
		expect(variable("--app-shell-top")).toBe(`${HEADER}px`);
		expect(variable("--app-shell-bottom")).toBe(`${NAVIGATION}px`);
	});

	it("tells the browser too, so that a focused field isn't left under a panel", () => {
		const root = document.documentElement;
		const { unmount } = render(inShell("mobile"));
		expect(root.style.scrollPaddingTop).toBe(`${HEADER}px`);
		expect(root.style.scrollPaddingBottom).toBe(`${NAVIGATION}px`);

		unmount();
		expect(root.style.scrollPaddingTop).toBe("");
		expect(root.style.scrollPaddingBottom).toBe("");
	});

	it("keeps clear of the camera at the side of a phone turned sideways, content and panels", () => {
		render(inShell("mobile"));

		for (const side of ["left", "right"]) {
			const inset = `env(safe-area-inset-${side})`;
			expect(main().className).toContain(inset);
			expect(screen.getByRole("banner").className).toContain(inset);
			expect(bottom().querySelector("nav")?.innerHTML).toContain(inset);
		}
	});

	it("leaves no room for a navigation that isn't drawn", () => {
		const { rerender } = render(inShell("mobile"));
		rerender(inShell("mobile", { hideNavigation: true }));

		expect(variable("--app-shell-bottom")).toBe("0px");
		expect(variable("--app-shell-top")).toBe(`${HEADER}px`);
	});

	it("changes nothing on a wide screen: `main` scrolls, and nothing covers it", () => {
		render(inShell("desktop"));

		expect(main().className).toContain("overflow-y-auto");
		expect(main().style.paddingTop).toBe("");
		expect(variable("--app-shell-top")).toBe("0px");
		expect(variable("--app-shell-bottom")).toBe("0px");
		expect(document.documentElement.style.scrollPaddingTop).toBe("");
	});

	it("stays a column as high as the screen for a screen that scrolls itself", () => {
		render(inShell("mobile", { children: <OwnScroll /> }));

		expect(shell().className).toContain("h-dvh");
		expect(shell().className).toContain("overflow-hidden");
		expect(top().className).not.toContain("fixed");
		expect(bottom().className).not.toContain("fixed");
		expect(main().style.paddingTop).toBe("");
		expect(variable("--app-shell-bottom")).toBe("0px");
	});

	it("stays a column inside another shell, as on its own stand", () => {
		render(
			inShell("mobile", {
				children: (
					<section aria-label="a frame">
						{inShell("mobile", { children: <p>an inner screen</p> })}
					</section>
				),
			}),
		);
		const inner = screen.getByText("an inner screen").closest("main") as HTMLElement;
		const innerShell = inner.parentElement as HTMLElement;

		expect(inner.className).toContain("overflow-y-auto");
		expect(innerShell.querySelector(".fixed")).toBeNull();
		// The variables of the outer shell don't reach what sticks inside the inner one.
		expect(innerShell.style.getPropertyValue("--app-shell-bottom")).toBe("0px");
	});
});

describe("AppShell — what the panels cover, as numbers", () => {
	const now = () => JSON.parse(screen.getByTestId("insets").textContent ?? "") as PageInsets;

	it("gives a screen the heights that the variables hold", () => {
		render(inShell("mobile", { children: <Insets /> }));

		expect(now()).toEqual({ top: HEADER, bottom: NAVIGATION });
		expect(variable("--app-shell-top")).toBe(`${now().top}px`);
		expect(variable("--app-shell-bottom")).toBe(`${now().bottom}px`);
	});

	it.each([
		["on a wide screen", inShell("desktop", { children: <Insets /> })],
		[
			"for a screen that scrolls itself",
			inShell("mobile", { children: [<OwnScroll key="table" />, <Insets key="insets" />] }),
		],
		[
			"in a shell inside another one",
			inShell("mobile", { children: inShell("mobile", { children: <Insets /> }) }),
		],
		["without a shell", <Insets key="alone" />],
	])("gives zero where nothing covers the page: %s", (_where, tree) => {
		render(tree);

		expect(now()).toEqual({ top: 0, bottom: 0 });
	});
});

describe("AppShell on a phone — the place in the page", () => {
	it("a change of the section takes the page to the top", () => {
		const { rerender } = render(inShell("mobile"));
		scrollPage(600);

		rerender(inShell("mobile", { activeModuleId: "notes" }));

		expect(window.scrollY).toBe(0);
	});

	it("leaves the place to which the browser takes the page on the way back", () => {
		vi.useFakeTimers();
		const { rerender } = render(inShell("mobile", { activeModuleId: "notes" }));

		// The section changes, and right after that the browser puts the page where it was left.
		rerender(inShell("mobile"));
		scrollPage(700);
		act(() => vi.runAllTimers());

		expect(window.scrollY).toBe(700);
	});

	it("on a wide screen, a change of the section takes `main` to the top", () => {
		const { rerender } = render(inShell("desktop"));
		main().scrollTop = 600;

		rerender(inShell("desktop", { activeModuleId: "notes" }));

		expect(main().scrollTop).toBe(0);
	});

	it("the first draw leaves the page where the browser put it back after a reload", () => {
		vi.useFakeTimers();
		window.scrollTo(0, 600);

		render(inShell("mobile"));
		act(() => vi.runAllTimers());

		expect(window.scrollY).toBe(600);
	});

	it("turning a tablet keeps the place, though another element scrolls", () => {
		vi.useFakeTimers();
		const { rerender } = render(inShell("mobile"));
		scrollPage(600);

		rerender(inShell("desktop"));
		act(() => vi.runAllTimers());
		expect(main().scrollTop).toBe(600);

		main().scrollTop = 450;
		fireEvent.scroll(main());
		// The page of a wide screen has no scroll.
		window.scrollTo(0, 0);
		rerender(inShell("mobile"));
		act(() => vi.runAllTimers());
		expect(window.scrollY).toBe(450);
	});

	it("a new section opens from the top after a turn too", () => {
		vi.useFakeTimers();
		const { rerender } = render(inShell("mobile"));
		scrollPage(600);

		rerender(inShell("desktop", { activeModuleId: "notes" }));
		act(() => vi.runAllTimers());

		expect(main().scrollTop).toBe(0);
	});
});

describe("AppShell on a phone — the on-screen keyboard", () => {
	/** The visible part of the window, which the keyboard makes lower. */
	function stubViewport(height: number) {
		const viewport = Object.assign(new EventTarget(), { height, scale: 1 });
		vi.stubGlobal("visualViewport", viewport);
		vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(754);
		return (next: number, scale = 1) => {
			viewport.height = next;
			viewport.scale = scale;
			act(() => {
				viewport.dispatchEvent(new Event("resize"));
			});
		};
	}

	const FIELDS = (
		<>
			<input aria-label="a name" />
			<input aria-label="a note" />
		</>
	);
	const focus = (label: string) => act(() => screen.getByLabelText(label).focus());

	it("hides the navigation, gives its place to what sticks above it, and brings it back", () => {
		const resize = stubViewport(754);
		// Safari makes the window itself lower too when the page scrolls.
		vi.stubGlobal("innerHeight", 470);
		render(inShell("mobile", { children: FIELDS }));
		focus("a name");

		resize(377);
		expect(bottom().className).toContain("invisible");
		expect(variable("--app-shell-bottom")).toBe("0px");
		// The content doesn't jump: the room for the navigation stays.
		expect(main().style.paddingBottom).toContain(`${NAVIGATION}px`);

		resize(754);
		expect(bottom().className).not.toContain("invisible");
		expect(variable("--app-shell-bottom")).toBe(`${NAVIGATION}px`);
	});

	it("brings the navigation back with the focus gone, though Safari still reports the keyboard", () => {
		// A phone turned while the keyboard closes leaves Safari with its height for good.
		vi.useFakeTimers();
		const resize = stubViewport(754);
		render(inShell("mobile", { children: FIELDS }));
		focus("a name");
		resize(377);
		expect(bottom().className).toContain("invisible");

		act(() => {
			screen.getByLabelText("a name").blur();
			vi.runAllTimers();
		});

		expect(bottom().className).not.toContain("invisible");
	});

	it("doesn't flash the navigation when the focus goes from one field to the next", () => {
		vi.useFakeTimers();
		const resize = stubViewport(754);
		render(inShell("mobile", { children: FIELDS }));
		focus("a name");
		resize(377);
		const seen: boolean[] = [];
		const observer = vi.fn(() => seen.push(bottom().className.includes("invisible")));

		screen.getByLabelText("a name").addEventListener("blur", observer);
		focus("a note");
		observer();
		act(() => vi.runAllTimers());
		observer();

		expect(seen).toEqual([true, true, true]);
	});

	/** The page scrolls down to `end` and no further; returns the places it was put at. */
	function stubPage(start: number, end: number): number[] {
		const places: number[] = [];
		let y = start;
		vi.spyOn(window, "scrollY", "get").mockImplementation(() => y);
		vi.spyOn(window, "scrollTo").mockImplementation(((to: ScrollToOptions) => {
			const next = Math.min(Math.max(to.top ?? 0, 0), end);
			if (next === y) return;
			y = next;
			places.push(y);
		}) as typeof window.scrollTo);
		return places;
	}

	it.each([
		["in the middle of the page", 600, 601],
		["at its end", 2000, 1999],
	])(
		"moves the page by a pixel and back once the keyboard is closed, %s: Safari then puts what sticks in its place",
		(_where, start, aside) => {
			vi.useFakeTimers();
			const resize = stubViewport(754);
			render(inShell("mobile", { children: FIELDS }));
			const places = stubPage(start, 2000);
			focus("a name");
			resize(377);
			act(() => vi.runAllTimers());
			expect(places).toEqual([]);

			act(() => screen.getByLabelText("a name").blur());
			resize(754);
			act(() => vi.runAllTimers());

			expect(places.length).toBeGreaterThan(0);
			expect(new Set(places)).toEqual(new Set([aside, start]));
			expect(window.scrollY).toBe(start);
		},
	);

	it("doesn't move the page when the focus goes from one field to the next", () => {
		vi.useFakeTimers();
		const resize = stubViewport(754);
		render(inShell("mobile", { children: FIELDS }));
		const places = stubPage(600, 2000);
		focus("a name");
		resize(377);
		focus("a note");
		act(() => vi.runAllTimers());

		expect(places).toEqual([]);
	});

	it("takes neither the bars of the browser nor a page zoomed by the fingers for a keyboard", () => {
		const resize = stubViewport(754);
		render(inShell("mobile", { children: FIELDS }));
		focus("a name");

		resize(660);
		expect(bottom().className).not.toContain("invisible");

		resize(377, 2);
		expect(bottom().className).not.toContain("invisible");
	});
});
