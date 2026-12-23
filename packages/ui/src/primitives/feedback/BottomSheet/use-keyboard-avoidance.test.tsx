// @vitest-environment happy-dom
import { act, cleanup, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useKeyboardAvoidance } from "./use-keyboard-avoidance.js";

/**
 * The sheet and the keyboard of iOS. The heights are those measured on an iPhone with iOS 26.5: the
 * window is 754 px high, and 377 px of it stay visible above the keyboard.
 */

const WINDOW = 754;
const VISIBLE = 377;

let viewport: EventTarget & { height: number; scale: number };

beforeEach(() => {
	vi.useFakeTimers();
	viewport = Object.assign(new EventTarget(), { height: WINDOW, scale: 1 });
	vi.stubGlobal("visualViewport", viewport);
	vi.stubGlobal("innerHeight", WINDOW);
	vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(WINDOW);
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	window.scrollTo(0, 0);
});

function Sheet(): React.ReactElement {
	const sheet = useRef<HTMLDivElement>(null);
	const body = useRef<HTMLDivElement>(null);
	useKeyboardAvoidance(sheet, body, true);
	return (
		<div ref={sheet} data-testid="sheet">
			<div ref={body} />
		</div>
	);
}

function openKeyboard(): void {
	viewport.height = VISIBLE;
	act(() => {
		viewport.dispatchEvent(new Event("resize"));
		vi.runAllTimers();
	});
}

describe("useKeyboardAvoidance", () => {
	it("lowers the sheet to the visible area when the keyboard opens", () => {
		render(<Sheet />);

		openKeyboard();

		expect(screen.getByTestId("sheet").style.maxHeight).toBe(`${VISIBLE - 16}px`);
	});

	it("does so on a scrolled page too, where Safari makes the window itself lower", () => {
		render(<Sheet />);
		// What is left between the two is 93 px, less than any keyboard.
		vi.stubGlobal("innerHeight", 470);

		openKeyboard();

		expect(screen.getByTestId("sheet").style.maxHeight).toBe(`${VISIBLE - 16}px`);
	});

	it("puts the page back where it was when Safari moves it to show a field", () => {
		window.scrollTo(0, 600);
		render(<Sheet />);

		window.scrollTo(0, 720);
		act(() => {
			window.dispatchEvent(new Event("scroll"));
		});

		expect(window.scrollY).toBe(600);
	});
});
