// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { Modal } from "../Modal/index.js";
import {
	type ToastFn,
	type ToastHandle,
	type ToastOptions,
	ToastProvider,
	useToast,
} from "./index.js";
import { coveredAtBottom } from "./toast-place.js";

beforeEach(() => {
	vi.useFakeTimers();
	setupI18n({
		supportedLngs: [AppLanguage.En],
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
	Reflect.deleteProperty(HTMLElement.prototype, "animate");
});

const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

let toast: ToastFn;

function Caller() {
	toast = useToast();
	return <button type="button">Work</button>;
}

function App({
	layout = "desktop",
	timer,
	children,
}: {
	layout?: LayoutMode;
	timer?: boolean;
	children?: React.ReactNode;
}) {
	const [environment] = useState(() => ({ ...detectEnvironmentState(), layoutMode: layout }));
	return (
		<EnvironmentContext.Provider value={environment}>
			<ToastProvider timer={timer}>
				<Caller />
				{children}
			</ToastProvider>
		</EnvironmentContext.Provider>
	);
}

function show(options: string | ToastOptions): ToastHandle {
	let handle: ToastHandle | undefined;
	act(() => {
		handle = toast(options);
	});
	return handle as ToastHandle;
}

const region = () => screen.getByRole("region", { name: "Notifications" });
/** The texts on the screen, from the oldest one. */
const texts = () =>
	Array.from(region().querySelectorAll("[data-toast]:not([inert]) p"), (text) => text.textContent);
const card = (text: string) =>
	screen.getByText(text).closest<HTMLElement>("[data-toast]") as HTMLElement;

describe("useToast", () => {
	it("throws without a provider", () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		expect(() => render(<Caller />)).toThrow(/ToastProvider/);
	});

	it("gives one function for good", () => {
		render(<App />);
		const first = toast;
		show("Saved");
		expect(toast).toBe(first);
	});
});

describe("Toast — how long it stays", () => {
	it("5 seconds, and 10 with an action", () => {
		render(<App />);
		show("Saved");
		show({ text: "Deleted", action: { label: "Undo", onSelect: vi.fn() } });
		pass(4_900);
		expect(texts()).toEqual(["Saved", "Deleted"]);
		pass(200);
		expect(texts()).toEqual(["Deleted"]);
		pass(5_000);
		expect(texts()).toEqual([]);
	});

	it("an error and a work that goes on stay until they are closed", () => {
		render(<App />);
		show({ text: "Not saved", tone: "error" });
		show({ text: "Preparing", loading: true });
		pass(60_000);
		expect(texts()).toEqual(["Not saved", "Preparing"]);
		expect(screen.getByRole("alert").textContent).toContain("Not saved");

		fireEvent.click(within(card("Not saved")).getByRole("button", { name: "Close" }));
		pass(200);
		expect(texts()).toEqual(["Preparing"]);
	});

	it("as long as a call says", () => {
		render(<App />);
		show({ text: "Copied", duration: 3_000 });
		show({ text: "Read me", duration: Number.POSITIVE_INFINITY });
		pass(3_000);
		expect(texts()).toEqual(["Read me"]);
	});

	it("the time stands under the pointer, and goes on from the same place", () => {
		render(<App />);
		show("Saved");
		pass(3_000);
		fireEvent.pointerEnter(card("Saved"), { pointerType: "mouse" });
		pass(60_000);
		expect(texts()).toEqual(["Saved"]);

		fireEvent.pointerLeave(card("Saved"), { pointerType: "mouse" });
		pass(1_900);
		expect(texts()).toEqual(["Saved"]);
		pass(200);
		expect(texts()).toEqual([]);
	});

	it("doesn't stand by a toast that has gone from under the pointer", () => {
		render(<App />);
		show("First");
		show("Second");
		fireEvent.pointerEnter(card("First"), { pointerType: "mouse" });
		fireEvent.click(within(card("First")).getByRole("button", { name: "Close" }));
		pass(5_100);
		expect(texts()).toEqual([]);
	});

	it("the time stands while the page is hidden", () => {
		render(<App />);
		show("Saved");
		const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		fireEvent(document, new Event("visibilitychange"));
		pass(60_000);
		expect(texts()).toEqual(["Saved"]);
		hidden.mockReturnValue(false);
		fireEvent(document, new Event("visibilitychange"));
		pass(5_100);
		expect(texts()).toEqual([]);
	});
});

describe("Toast — the line of the time", () => {
	/** happy-dom has no animations: what the line was asked for. */
	function watchLines() {
		const calls: { from: string; duration: number; pause: () => void; cancel: () => void }[] = [];
		Object.defineProperty(HTMLElement.prototype, "animate", {
			configurable: true,
			value: (frames: { transform: string[] }, { duration }: { duration: number }) => {
				const call = { from: frames.transform[0] ?? "", duration, pause: vi.fn(), cancel: vi.fn() };
				calls.push(call);
				return call;
			},
		});
		return calls;
	}
	const lines = () => region().querySelectorAll("[data-toast-timer]").length;

	it("isn't there unless it is asked for, by the application or by a call", () => {
		const { unmount } = render(<App />);
		show("Saved");
		expect(lines()).toBe(0);
		show({ text: "Copied", timer: true });
		expect(lines()).toBe(1);
		unmount();

		render(<App timer />);
		show("Saved");
		expect(lines()).toBe(1);
		show({ text: "Copied", timer: false });
		expect(lines()).toBe(1);
	});

	it("isn't there on a toast that stays", () => {
		render(<App timer />);
		show({ text: "Not saved", tone: "error" });
		show({ text: "Preparing", loading: true });
		expect(lines()).toBe(0);
	});

	it("runs as long as the toast stays, stands with it, and goes on from the same place", () => {
		const calls = watchLines();
		render(<App timer />);
		show({ text: "Saved", duration: 4_000 });
		expect(calls).toMatchObject([{ from: "scaleX(1)", duration: 4_000 }]);

		pass(1_000);
		fireEvent.pointerEnter(card("Saved"), { pointerType: "mouse" });
		expect(calls[0]?.pause).toHaveBeenCalled();
		pass(9_000);
		fireEvent.pointerLeave(card("Saved"), { pointerType: "mouse" });
		expect(calls[1]).toMatchObject({ from: "scaleX(0.75)", duration: 3_000 });
	});

	it("ends with the toast when its time was almost over as it was held", () => {
		const calls = watchLines();
		render(<App timer />);
		show({ text: "Saved", duration: 4_000 });
		pass(3_800);
		fireEvent.pointerEnter(card("Saved"), { pointerType: "mouse" });
		fireEvent.pointerLeave(card("Saved"), { pointerType: "mouse" });

		// Not 200 ms: a toast isn't gone from under the hand at once. The line takes the same second.
		expect(calls[1]?.duration).toBe(1_000);
		pass(900);
		expect(texts()).toEqual(["Saved"]);
		pass(200);
		expect(texts()).toEqual([]);
	});
});

describe("Toast — several at once", () => {
	it("up to three: a fourth sends the oldest one away, but not an error while another can go", () => {
		render(<App />);
		show({ text: "Not saved", tone: "error" });
		show("Second");
		show("Third");
		show("Fourth");
		expect(texts()).toEqual(["Not saved", "Third", "Fourth"]);
	});

	it("a phone shows the last one, and the time of those it covers stands", () => {
		render(<App layout="mobile" />);
		show("First");
		pass(3_000);
		show("Second");
		expect(texts()).toEqual(["Second"]);
		pass(5_200);
		expect(texts()).toEqual(["First"]);
		pass(1_900);
		expect(texts()).toEqual(["First"]);
		pass(300);
		expect(texts()).toEqual([]);
	});
});

describe("Toast — its handle", () => {
	it("a work that goes on turns into its result, with a time of its own", () => {
		render(<App />);
		const handle = show({ text: "Preparing", loading: true });
		pass(20_000);
		act(() => handle.update({ text: "Ready", tone: "success" }));
		expect(texts()).toEqual(["Ready"]);
		pass(5_100);
		expect(texts()).toEqual([]);
	});

	it("the result comes back where a person has closed the toast of the work", () => {
		render(<App />);
		const handle = show({ text: "Preparing", loading: true });
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		pass(200);
		expect(texts()).toEqual([]);
		act(() => handle.update("Ready"));
		expect(texts()).toEqual(["Ready"]);
	});

	it("closes from the code", () => {
		render(<App />);
		const handle = show({ text: "Preparing", loading: true });
		act(() => handle.close());
		pass(200);
		expect(screen.queryByText("Preparing")).toBeNull();
	});
});

describe("Toast — the action and the keyboard", () => {
	it("F6 goes to the last toast and back, Escape closes it and returns the focus", () => {
		render(<App />);
		const work = screen.getByRole("button", { name: "Work" });
		work.focus();
		show("First");
		show({ text: "Deleted", action: { label: "Undo", onSelect: vi.fn() } });

		fireEvent.keyDown(work, { key: "F6" });
		expect(document.activeElement).toBe(screen.getByRole("button", { name: "Undo" }));
		pass(60_000);
		expect(texts()).toEqual(["First", "Deleted"]);
		fireEvent.keyDown(document.activeElement as Element, { key: "F6" });
		expect(document.activeElement).toBe(work);

		fireEvent.keyDown(work, { key: "F6" });
		fireEvent.keyDown(document.activeElement as Element, { key: "Escape" });
		expect(document.activeElement).toBe(work);
		expect(texts()).toEqual(["First"]);
	});

	it("the action closes the toast, and is called once the focus is back", () => {
		let focusThen: Element | null = null;
		const onSelect = vi.fn(() => {
			focusThen = document.activeElement;
		});
		render(<App />);
		const work = screen.getByRole("button", { name: "Work" });
		work.focus();
		show({ text: "Deleted", action: { label: "Undo", onSelect } });
		fireEvent.keyDown(work, { key: "F6" });
		fireEvent.click(screen.getByRole("button", { name: "Undo" }));

		expect(onSelect).toHaveBeenCalledOnce();
		expect(focusThen).toBe(work);
		expect(texts()).toEqual([]);
	});

	it("one that leaves from the code gives the focus back", () => {
		render(<App />);
		const work = screen.getByRole("button", { name: "Work" });
		work.focus();
		const handle = show("Saved");
		fireEvent.keyDown(work, { key: "F6" });
		act(() => handle.close());
		expect(document.activeElement).toBe(work);
	});

	it("over a window: neither a press, nor the focus, nor Escape in a toast closes the window", () => {
		const onClose = vi.fn();
		render(
			<App>
				<Modal title="Move" open onClose={onClose}>
					<input aria-label="Date" />
				</Modal>
			</App>,
		);
		pass(50);
		show({ text: "Deleted", action: { label: "Undo", onSelect: vi.fn() } });
		// The window hides the page from a screen reader, and leaves the region of toasts.
		expect(region().getAttribute("aria-hidden")).toBeNull();

		screen.getByLabelText("Date").focus();
		fireEvent.keyDown(document.activeElement as Element, { key: "F6" });
		const undo = screen.getByRole("button", { name: "Undo" });
		expect(document.activeElement).toBe(undo);
		fireEvent.pointerDown(undo);
		fireEvent.keyDown(undo, { key: "Escape" });
		pass(50);
		expect(onClose).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(screen.getByLabelText("Date"));
	});
});

describe("Toast — by a finger", () => {
	function swipe(target: Element, x: number, y: number) {
		fireEvent.pointerDown(target, { pointerType: "touch", clientX: 100, clientY: 100 });
		fireEvent.pointerMove(target, { pointerType: "touch", clientX: 100 + x, clientY: 100 + y });
		fireEvent.pointerUp(target, { pointerType: "touch", clientX: 100 + x, clientY: 100 + y });
	}

	it("is swept aside or down, and comes back from a short move", () => {
		render(<App layout="mobile" />);
		show("First");
		swipe(card("First"), 40, 10);
		expect(texts()).toEqual(["First"]);
		swipe(card("First"), 90, 0);
		expect(texts()).toEqual([]);
		show("Second");
		swipe(card("Second"), 0, 40);
		expect(texts()).toEqual([]);
	});

	it("has a ✕ only where it doesn't leave by itself", () => {
		render(<App layout="mobile" />);
		show("Saved");
		expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
		show({ text: "Not saved", tone: "error" });
		expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
	});
});

describe("Toast — its place", () => {
	const area = { left: 200, right: 1000, bottom: 800, height: 800 };
	const bar = (left: number, right: number, top: number, bottom: number) => ({
		left,
		right,
		top,
		bottom,
	});

	it("stands above the navigation and the toolbar over it, in any order", () => {
		const navigation = bar(0, 1000, 740, 800);
		const toolbar = bar(300, 900, 680, 725);
		expect(coveredAtBottom([toolbar, navigation], area)).toBe(120);
		expect(coveredAtBottom([], area)).toBe(0);
	});

	it("minds no bar beside it, in the middle of the screen or without a height", () => {
		expect(coveredAtBottom([bar(1000, 1400, 700, 800)], area)).toBe(0);
		expect(coveredAtBottom([bar(300, 900, 400, 460)], area)).toBe(0);
		expect(coveredAtBottom([bar(300, 900, 800, 800)], area)).toBe(0);
	});

	it("stands above the keyboard of a phone", () => {
		expect(coveredAtBottom([], { ...area, bottom: 460 })).toBe(340);
	});
});
