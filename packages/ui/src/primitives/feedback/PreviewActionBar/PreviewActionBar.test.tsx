// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import type { PreviewAction } from "../PreviewShell/preview-types.js";
import { PreviewActionBar } from "./PreviewActionBar.js";

const GAP = 8;
const HEIGHT = 44;
let rowWidth = 0;
let letter = 10;
const observers = new Set<() => void>();

/** happy-dom lays nothing out, so a row that wraps is counted here: a letter is 10 px at first, `…` is 44. */
const widthOf = (element: Element) =>
	element.textContent ? 28 + letter * element.textContent.length : 44;
function topOf(element: HTMLElement): number {
	let line = 0;
	let left = 0;
	for (const one of element.parentElement?.children ?? []) {
		const width = widthOf(one);
		if (left > 0 && left + width > rowWidth) {
			line++;
			left = 0;
		}
		if (one === element) break;
		left += width + GAP;
	}
	return line * (HEIGHT + GAP);
}

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
	vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (
		this: HTMLElement,
	) {
		return topOf(this);
	});
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(HEIGHT);
	vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => rowWidth);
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
});

afterEach(() => {
	cleanup();
	observers.clear();
	letter = 10;
	Reflect.deleteProperty(document, "fonts");
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

const action = (label: string, extra?: Partial<PreviewAction>): PreviewAction => ({
	id: label,
	label,
	onSelect: () => {},
	...extra,
});
/** 68, 98 and 88 px wide: with `…` and the gaps, 322 in one line. */
const THREE = [action("Done"), action("Move on"), action("Repeat")];
const DELETE = action("Delete", { kind: "destructive" });

const bar = (actions: PreviewAction[]) => (
	<PreviewActionBar actions={actions} onSelect={() => {}} />
);
const row = () =>
	screen.getAllByRole("button").map((one) => one.textContent || one.getAttribute("aria-label"));
function menu(): (string | null)[] {
	fireEvent.click(screen.getByRole("button", { name: "More" }));
	return screen.getAllByRole("menuitem").map((one) => one.textContent);
}

it("keeps three actions in the row where they fit beside the menu", () => {
	rowWidth = 322;
	render(bar([...THREE, action("Print"), DELETE]));

	expect(row()).toEqual(["Done", "Move on", "Repeat", "More"]);
	expect(menu()).toEqual(["Print", "Delete"]);
});

it("moves what doesn't fit into the menu, which stays in the line", () => {
	rowWidth = 321;
	render(bar([...THREE, DELETE]));

	expect(row()).toEqual(["Done", "Move on", "More"]);
	expect(menu()).toEqual(["Repeat", "Delete"]);
});

it("makes a menu where nothing else asked for one", () => {
	rowWidth = 269;
	render(bar(THREE));

	expect(row()).toEqual(["Done", "Move on", "More"]);
	expect(menu()).toEqual(["Repeat"]);
});

it("leaves one action in the row, however narrow it is", () => {
	rowWidth = 60;
	render(bar([...THREE, DELETE]));

	expect(row()).toEqual(["Done", "More"]);
});

it("counts anew when the width or the actions change", () => {
	rowWidth = 200;
	const { rerender } = render(bar([...THREE, DELETE]));
	expect(row()).toEqual(["Done", "More"]);

	rowWidth = 400;
	act(() => {
		for (const notify of observers) notify();
	});
	expect(row()).toEqual(["Done", "Move on", "Repeat", "More"]);

	rerender(bar([action("Take back to work"), action("Move on"), action("Repeat"), DELETE]));
	expect(row()).toEqual(["Take back to work", "Move on", "More"]);
});

it("counts anew when a font comes, as its letters are of another width", () => {
	const fonts = new EventTarget();
	Object.defineProperty(document, "fonts", { value: fonts, configurable: true });
	rowWidth = 322;
	letter = 11;
	render(bar([...THREE, DELETE]));
	expect(row()).toEqual(["Done", "Move on", "More"]);

	letter = 10;
	act(() => {
		fonts.dispatchEvent(new Event("loadingdone"));
	});
	expect(row()).toEqual(["Done", "Move on", "Repeat", "More"]);
});

it("doesn't move a button that is loading under the finger", () => {
	rowWidth = 322;
	const { rerender } = render(bar([...THREE, DELETE]));
	// The spinner makes the button wider, as it has no icon to stand in place of.
	rerender(bar([...THREE.slice(0, 2), action("Repeat", { loading: true }), DELETE]));

	expect(row()).toEqual(["Done", "Move on", "Repeat", "More"]);
});
