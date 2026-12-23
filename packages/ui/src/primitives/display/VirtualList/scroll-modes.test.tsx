// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { type PageInsets, PageInsetsContext } from "../../../utils/page-insets.js";
import type { RowGroup, ScrollState } from "../virtual/types.js";
import type { VirtualListHandle, VirtualListProps } from "./types.js";
import { VirtualList } from "./VirtualList.js";

/**
 * The list in both of its modes: with a scroll area of its own, and with the page. happy-dom has no
 * layout, so the tests lay the page out themselves: the list stands `above` px from the start of the
 * page, right under the header of the shell by default, and is as tall as the height of its `ul`. How it moves in Safari is in the
 * checklist, docs/kit/manual-tests/virtual-list.md.
 */

type Mode = "own" | "page";

interface Row {
	id: string;
	name: string;
}

const ROW = 50;
const GROUP = 40;
const WINDOW = 700;
/** What the shell covers of the page: its header and its navigation. */
const SHELL: PageInsets = { top: 60, bottom: 80 };

/** The page of the tests: what a browser would know of its layout. */
const page = { y: 0, above: SHELL.top, height: WINDOW };
const observers = new Set<() => void>();

const list = () => screen.getByTestId("list");
const content = () => {
	const height = list().querySelector("ul")?.style.height;
	return height ? Number.parseFloat(height) : 0;
};
const paddingTop = () =>
	Number.parseFloat((list().lastElementChild as HTMLElement).style.paddingTop);

function movePage(y: number): void {
	const end = Math.max(0, page.above + paddingTop() + content() + SHELL.bottom - page.height);
	const next = Math.min(Math.max(y, 0), end);
	if (next === page.y) return;
	page.y = next;
	fireEvent.scroll(window);
}

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
	Object.assign(page, { y: 0, above: SHELL.top, height: WINDOW });

	vi.stubGlobal(
		"ResizeObserver",
		class {
			private readonly notify: () => void;
			constructor(callback: () => void) {
				this.notify = callback;
			}
			observe(): void {
				observers.add(this.notify);
			}
			unobserve(): void {}
			disconnect(): void {
				observers.delete(this.notify);
			}
		},
	);

	// The list as a scroll area of its own.
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => WINDOW);
	vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => WINDOW);
	vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(
		() => paddingTop() + content(),
	);
	vi.spyOn(Element.prototype, "scrollTo").mockImplementation(function (
		this: Element,
		to: ScrollToOptions,
	) {
		const next = Math.min(Math.max(to.top ?? 0, 0), Math.max(0, content() - WINDOW));
		if (next === this.scrollTop) return;
		this.scrollTop = next;
		fireEvent.scroll(this);
	} as typeof Element.prototype.scrollTo);

	// The page.
	vi.spyOn(window, "innerHeight", "get").mockImplementation(() => page.height);
	vi.spyOn(window, "scrollY", "get").mockImplementation(() => page.y);
	vi.spyOn(window, "scrollBy").mockImplementation(((by: ScrollToOptions) =>
		movePage(page.y + (by.top ?? 0))) as typeof window.scrollBy);
	vi.spyOn(document.documentElement, "scrollHeight", "get").mockImplementation(
		() => page.above + paddingTop() + content() + SHELL.bottom,
	);
	vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
		this: HTMLElement,
	) {
		return new DOMRect(0, this.dataset.testid === "list" ? page.above - page.y : 0, 375, 0);
	});
});

afterEach(() => {
	cleanup();
	observers.clear();
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function rowsOf(count: number): Row[] {
	return Array.from({ length: count }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` }));
}

/** Two levels: `outer` groups with two groups of ten rows in each. */
function twoLevels(outer: number): { rows: Row[]; groups: RowGroup<string>[] } {
	const groups: RowGroup<string>[] = [];
	for (let i = 0; i < outer; i++) {
		groups.push({ key: `g${i}`, depth: 0, start: i * 20, count: 20, header: `Group ${i}` });
		for (const half of [0, 1]) {
			groups.push({
				key: `g${i}.${half}`,
				depth: 1,
				start: i * 20 + half * 10,
				count: 10,
				header: `Group ${i}.${half}`,
			});
		}
	}
	return { rows: rowsOf(outer * 20), groups };
}

function List({
	mode,
	insetsOfShell = SHELL,
	...props
}: { mode: Mode; insetsOfShell?: PageInsets } & Partial<VirtualListProps<Row, string>>) {
	return (
		<PageInsetsContext.Provider value={insetsOfShell}>
			<VirtualList<Row, string>
				data-testid="list"
				rows={rowsOf(1000)}
				rowKey="id"
				renderRow={(row) => row.name}
				rowHeight={ROW}
				renderGroupHeader={(group) => group.header}
				scroll={mode}
				{...props}
			/>
		</PageInsetsContext.Provider>
	);
}

/** Where the list stands in its scroll: zero, its start is right under what covers the area. */
function offset(mode: Mode): number {
	return mode === "own" ? list().scrollTop : SHELL.top - (page.above - page.y);
}

/** Scrolls as a person does, to a place counted from the start of the list. */
function scrollList(mode: Mode, to: number): void {
	if (mode === "own") {
		list().scrollTop = to;
		fireEvent.scroll(list());
	} else {
		movePage(page.above - SHELL.top + to);
	}
}

/** How much of the list is seen at once. */
const seenHeight = (mode: Mode) => (mode === "own" ? WINDOW : WINDOW - SHELL.top - SHELL.bottom);

/** The rows and the headers drawn, by their places from the start of the list. */
function drawn(): { from: number; to: number; text: string }[] {
	return Array.from(list().querySelectorAll<HTMLElement>("li:not([aria-hidden])"), (item) => {
		const from = Number.parseFloat(item.style.top) + paddingTop();
		return { from, to: from + Number.parseFloat(item.style.height), text: item.textContent ?? "" };
	}).sort((a, b) => a.from - b.from);
}

/** The visible part of the list has a row in every place. */
function expectNoGaps(mode: Mode): void {
	const from = Math.max(offset(mode), 0);
	const to = Math.min(offset(mode) + seenHeight(mode), content());
	let at = from;
	for (const item of drawn()) {
		if (item.from <= at && item.to > at) at = item.to;
	}
	expect(at).toBeGreaterThanOrEqual(to);
}

const stack = () =>
	Array.from(list().querySelectorAll<HTMLElement>("li[aria-hidden]"), (header) => ({
		text: header.textContent,
		top: header.style.top,
	}));

describe.each(["own", "page"] as const)("VirtualList — scroll=%s", (mode) => {
	it("draws the rows of the visible area at any place, and only them", () => {
		render(<List mode={mode} />);
		expectNoGaps(mode);

		for (const to of [30_000, 120, 49_000, 7_777, 25_010, 0]) {
			scrollList(mode, to);
			expect(offset(mode)).toBe(to);
			expectNoGaps(mode);
			expect(drawn().length).toBeLessThan(50);
		}
	});

	it("sticks the headers of the groups of two levels one under another", () => {
		render(<List mode={mode} {...twoLevels(20)} />);
		expect(stack()).toEqual([]);

		// Into the second half of the second group: a group is two headers of halves and twenty rows.
		scrollList(mode, GROUP * 3 + ROW * 20 + GROUP * 2 + ROW * 10 + ROW * 3);

		const top = mode === "own" ? 0 : SHELL.top;
		expect(stack()).toEqual([
			{ text: "Group 1", top: `${top}px` },
			{ text: "Group 1.1", top: `${top + GROUP}px` },
		]);
	});

	it("reserves the insets of the consumer, and sticks under what covers the top now", () => {
		const covered = { ...twoLevels(20), insets: { top: 44, bottom: 72 } };
		const { rerender } = render(<List mode={mode} {...covered} />);
		expect(paddingTop()).toBe(44);
		scrollList(mode, 2_000);
		const top = mode === "own" ? 0 : SHELL.top;
		expect(stack()[0]?.top).toBe(`${top + 44}px`);

		rerender(<List mode={mode} {...covered} isTopCovered={false} />);
		expect(stack()[0]?.top).toBe(`${top}px`);
	});

	it("counts the stack anew when what covers the top goes away after the last scroll", () => {
		const covered = { ...twoLevels(20), insets: { top: 44 } };
		const { rerender } = render(<List mode={mode} {...covered} />);
		// Under the covered top and a stack of two stands the header of the next group: no stack.
		scrollList(mode, GROUP * 3 + ROW * 20 - GROUP * 2 + 5);
		expect(stack()).toEqual([]);

		rerender(<List mode={mode} {...covered} isTopCovered={false} />);

		expect(stack().map((header) => header.text)).toEqual(["Group 0", "Group 0.1"]);
	});

	it("goes to a record in the middle of what is seen, highlights it, and leaves a visible one alone", () => {
		const handle = createRef<VirtualListHandle>();
		render(<List mode={mode} handleRef={handle} />);

		act(() => {
			expect(handle.current?.scrollToKey("r600", { highlight: true })).toEqual({ status: "shown" });
		});
		const middle = 600 * ROW + ROW / 2 - offset(mode);
		expect(middle).toBeCloseTo(seenHeight(mode) / 2);
		expectNoGaps(mode);
		const row = screen.getByText("Row 600");
		expect(row.querySelector("[data-vt-highlight]")).not.toBeNull();

		const before = offset(mode);
		act(() => {
			handle.current?.scrollToKey("r601");
		});
		expect(offset(mode)).toBe(before);
	});

	it("goes back to its start", () => {
		const handle = createRef<VirtualListHandle>();
		render(<List mode={mode} handleRef={handle} />);
		scrollList(mode, 20_000);

		act(() => handle.current?.scrollToTop());

		expect(offset(mode)).toBe(0);
		expectNoGaps(mode);
	});

	it("reports the direction of the scroll and the start, not every step", () => {
		const seen: ScrollState[] = [];
		render(<List mode={mode} onScrollStateChange={(state) => seen.push(state)} />);

		for (const to of [100, 200, 300, 298, 250, 0]) scrollList(mode, to);

		expect(seen).toEqual([
			{ direction: "down", atStart: false },
			{ direction: "up", atStart: false },
			{ direction: "up", atStart: true },
		]);
	});

	it("shows the text of an empty set, and placeholders at the first load", () => {
		const { rerender } = render(<List mode={mode} rows={[]} emptyText="No tickets" />);
		expect(screen.getByText("No tickets")).toBeTruthy();

		rerender(<List mode={mode} rows={[]} loading />);
		expect(screen.queryByText("No tickets")).toBeNull();
		expect(list().getAttribute("aria-busy")).toBe("true");
		expect(list().querySelectorAll(".rounded-container").length).toBeGreaterThan(0);

		rerender(<List mode={mode} />);
		expectNoGaps(mode);
	});
});

describe("VirtualList — an area of its own", () => {
	it("is the default, and the page has no part in it", () => {
		render(
			<VirtualList
				data-testid="list"
				rows={rowsOf(1000)}
				rowKey="id"
				renderRow={(row: Row) => row.name}
				rowHeight={ROW}
			/>,
		);
		expect(list().className).toContain("overflow-y-auto");
		expect(list().className).toContain("h-full");

		movePage(5_000);
		expect(drawn()[0]?.text).toBe("Row 0");
	});
});

describe("VirtualList — with the page", () => {
	it("clips nothing itself, so that what sticks in it holds to the page, and is drawn far down too", () => {
		render(<List mode="page" />);

		expect(list().className).not.toMatch(/overflow-|h-full/);
		// The rows clip themselves.
		expect(screen.getByText("Row 0").className).toContain("overflow-hidden");
	});

	it("doesn't move the page when it is mounted: neither down to its start, nor up to it", () => {
		page.above = 300;
		const { unmount } = render(<List mode="page" />);
		expect(page.y).toBe(0);
		unmount();

		// The browser came back to a page that was scrolled.
		page.y = 20_000;
		render(<List mode="page" />);
		expect(page.y).toBe(20_000);
		expectNoGaps("page");
	});

	it("doesn't pull the page down to its start when it begins lower", () => {
		page.above = 300;
		const handle = createRef<VirtualListHandle>();
		render(<List mode="page" handleRef={handle} />);

		act(() => handle.current?.scrollToTop());

		expect(page.y).toBe(0);
	});

	it("counts the place anew when what stands above it changes its height, with no scroll", () => {
		const seen: ScrollState[] = [];
		page.above = 5_000;
		render(
			<List mode="page" {...twoLevels(50)} onScrollStateChange={(state) => seen.push(state)} />,
		);
		movePage(5_500);
		expect(stack()[0]?.text).toBe("Group 0");
		seen.length = 0;

		// A block above folds: the list goes up, and the page stays where it was.
		page.above = 200;
		act(() => {
			for (const notify of observers) notify();
		});

		expectNoGaps("page");
		expect(stack()[0]?.text).toBe("Group 4");
		// Nobody scrolled: there is no direction to report.
		expect(seen).toEqual([]);
		movePage(page.y + 3);
		expect(seen).toEqual([]);
	});

	it("sticks under what the consumer has stuck under the header, `pinnedTop`", () => {
		render(<List mode="page" {...twoLevels(20)} pinnedTop={48} />);
		movePage(2_000);

		expect(stack()[0]?.top).toBe(`${SHELL.top + 48}px`);
	});

	it("goes to a record in the middle of what `pinnedTop` and the shell leave", () => {
		const handle = createRef<VirtualListHandle>();
		render(<List mode="page" pinnedTop={48} handleRef={handle} />);

		act(() => {
			handle.current?.scrollToKey("r600");
		});

		const onScreen = page.above + 600 * ROW + ROW / 2 - page.y;
		expect(onScreen).toBeCloseTo((SHELL.top + 48 + WINDOW - SHELL.bottom) / 2);
	});

	it("never asks the page to go past its end: Safari goes there, and bounces back", () => {
		const handle = createRef<VirtualListHandle>();
		render(<List mode="page" handleRef={handle} />);
		const end = page.above + 1000 * ROW + SHELL.bottom - WINDOW;

		act(() => {
			handle.current?.scrollToKey("r999");
		});

		const [asked] = vi.mocked(window.scrollBy).mock.calls.at(-1) as unknown as [ScrollToOptions];
		expect(asked.top).toBe(end);
		expect(page.y).toBe(end);
	});

	it("follows the heights of the shell, as when the keyboard hides the navigation", () => {
		const { rerender } = render(<List mode="page" {...twoLevels(20)} />);
		movePage(2_000);

		rerender(<List mode="page" {...twoLevels(20)} insetsOfShell={{ top: 100, bottom: 0 }} />);

		expect(stack()[0]?.top).toBe("100px");
	});

	it("scrolls with `main` where that is what scrolls, as on a wide screen", () => {
		const nothing: PageInsets = { top: 0, bottom: 0 };
		const inMain = (scrolls: boolean, insets: PageInsets) => (
			<div data-testid="main" style={{ overflowY: scrolls ? "auto" : "visible" }}>
				<List mode="page" insetsOfShell={insets} />
			</div>
		);
		const { rerender } = render(inMain(false, SHELL));
		movePage(3_000);
		expect(drawn().some((item) => item.text === "Row 60")).toBe(true);

		// A tablet is turned: the page has no scroll now, and `main` has.
		Object.assign(page, { y: 0, above: 0 });
		rerender(inMain(true, nothing));
		const main = screen.getByTestId("main");
		main.scrollTop = 20_000;
		page.above = -main.scrollTop;
		fireEvent.scroll(main);

		expect(drawn().some((item) => item.text === "Row 400")).toBe(true);
	});

	it("in a `main` with a padding, begins where the browser sticks things: below the padding", () => {
		const handle = createRef<VirtualListHandle>();
		render(
			<div data-testid="main" style={{ overflowY: "auto", paddingTop: 24 }}>
				<List mode="page" insetsOfShell={{ top: 0, bottom: 0 }} pinnedTop={48} handleRef={handle} />
			</div>,
		);
		const scrollBy = vi.spyOn(screen.getByTestId("main"), "scrollBy");
		page.above = -2_000;

		act(() => handle.current?.scrollToTop());

		// From 2000 above the top of `main` to right under what is pinned below its padding.
		expect(scrollBy).toHaveBeenLastCalledWith({ top: -(2_000 + 24 + 48), behavior: "instant" });
	});
});
