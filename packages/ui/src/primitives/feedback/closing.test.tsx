// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../environment/index.js";
import { uiLocales } from "../../locales/index.js";
import { BottomSheet } from "./BottomSheet/index.js";
import { ConfirmProvider, useConfirm } from "./Confirm/index.js";
import { Modal } from "./Modal/index.js";
import { SideDrawer } from "./SideDrawer/index.js";

/**
 * What a window leaves behind: the focus goes back to where it was, and `onExited` comes once, when
 * the window has gone from the screen.
 *
 * The test was written after two defects. The focus went to `body` after every window; and a sheet
 * called `onExited` as it started to close, which cut its animation, and never when it was closed
 * from the code, so it stayed mounted with its data.
 */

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
});

const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

/** Ends the exit animations: happy-dom reads their names from the styles of vaul, but plays none. */
function endAnimations(): void {
	for (const element of document.querySelectorAll('[data-state="closed"]')) {
		const { animationName } = getComputedStyle(element);
		if (!animationName || animationName === "none") continue;
		const end = new Event("animationend", { bubbles: true });
		Object.defineProperty(end, "animationName", { value: animationName });
		act(() => void element.dispatchEvent(end));
	}
}

interface WindowProps {
	open: boolean;
	onClose: () => void;
	onExited?: () => void;
	children: React.ReactNode;
}

/** Each window with the time its exit takes, ms. */
const WINDOWS: [string, (props: WindowProps) => React.ReactElement, number][] = [
	["Modal", (props) => <Modal title="Window" {...props} />, 160],
	["SideDrawer", (props) => <SideDrawer title="Window" {...props} />, 160],
	["BottomSheet", (props) => <BottomSheet title="Window" {...props} />, 160],
];

function Screen({
	Window,
	onExited,
	next = false,
}: {
	Window: (props: WindowProps) => React.ReactElement;
	onExited?: () => void;
	/** Closing moves the focus on to another field. */
	next?: boolean;
}) {
	const [open, setOpen] = useState(false);
	const close = () => {
		setOpen(false);
		if (next) document.getElementById("next")?.focus();
	};
	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Open
			</button>
			<input id="next" aria-label="Next" />
			<Window open={open} onClose={close} onExited={onExited}>
				{/* biome-ignore lint/a11y/noAutofocus: a form often does it, and it takes the focus before Radix looks */}
				<input aria-label="Name" autoFocus />
				<button type="button" onClick={close}>
					Done
				</button>
			</Window>
		</>
	);
}

function openIt(): HTMLElement {
	const opener = screen.getByRole("button", { name: "Open" });
	opener.focus();
	fireEvent.click(opener);
	pass(50);
	screen.getByLabelText("Name").focus();
	return opener;
}

/** A sheet with a field that doesn't ask for the focus. */
function Sheet() {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Open
			</button>
			<BottomSheet title="Window" open={open} onClose={() => setOpen(false)}>
				<input aria-label="Name" />
			</BottomSheet>
		</>
	);
}

describe("BottomSheet — opening", () => {
	// Not its first field: a field would raise the keyboard of the phone over the sheet.
	it("takes the focus itself, so that Tab and a screen reader begin in it", () => {
		render(<Sheet />);

		fireEvent.click(screen.getByRole("button", { name: "Open" }));
		pass(50);

		expect(document.activeElement).toBe(screen.getByRole("dialog"));
	});
});

describe.each(WINDOWS)("%s — closing", (_, Window, duration) => {
	it("returns the focus to what opened it, every time", () => {
		render(<Screen Window={Window} />);
		for (const _time of [1, 2]) {
			const opener = openIt();
			expect(document.activeElement).not.toBe(opener);
			fireEvent.click(screen.getByRole("button", { name: "Done", hidden: true }));
			endAnimations();
			pass(1000);
			expect(document.activeElement).toBe(opener);
		}
	});

	it("doesn't take the focus from where the screen has moved it", () => {
		render(<Screen Window={Window} next />);
		openIt();
		fireEvent.click(screen.getByRole("button", { name: "Done", hidden: true }));
		// Radix holds the focus inside until the window is closed; the screen moves it after that.
		pass(10);
		screen.getByLabelText("Next").focus();
		endAnimations();
		pass(1000);
		expect(document.activeElement).toBe(screen.getByLabelText("Next"));
	});

	it("tells of the end of its exit once, after the animation, when closed from the code", () => {
		const onExited = vi.fn();
		render(<Screen Window={Window} onExited={onExited} />);
		openIt();
		expect(onExited).not.toHaveBeenCalled();

		fireEvent.click(screen.getByRole("button", { name: "Done", hidden: true }));
		pass(duration - 10);
		expect(onExited).not.toHaveBeenCalled();
		pass(50);
		expect(onExited).toHaveBeenCalledOnce();
		pass(2000);
		expect(onExited).toHaveBeenCalledOnce();
	});

	it("tells of it after the animation when a person closes it by Esc", () => {
		const onExited = vi.fn();
		render(<Screen Window={Window} onExited={onExited} />);
		openIt();
		fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Escape" });
		pass(duration - 10);
		expect(onExited).not.toHaveBeenCalled();
		pass(50);
		expect(onExited).toHaveBeenCalledOnce();
	});
});

function Delete() {
	const confirm = useConfirm();
	return (
		<button type="button" onClick={() => void confirm({ title: "Delete?" })}>
			Delete the record
		</button>
	);
}

describe("Confirm — closing", () => {
	it("returns the focus to the button that asked", () => {
		render(
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
				<ConfirmProvider>
					<Delete />
				</ConfirmProvider>
			</EnvironmentContext.Provider>,
		);
		const button = screen.getByRole("button", { name: "Delete the record" });
		button.focus();
		fireEvent.click(button);
		pass(50);
		expect(document.activeElement).not.toBe(button);
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		pass(1000);
		expect(document.activeElement).toBe(button);
	});
});
