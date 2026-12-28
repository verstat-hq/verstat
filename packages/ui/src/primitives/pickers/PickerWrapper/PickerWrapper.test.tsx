// @vitest-environment happy-dom
import {
	cleanup,
	render as draw,
	fireEvent,
	type RenderResult,
	screen,
} from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { Input } from "../../controls/Input/index.js";
import { PickerWrapper } from "./PickerWrapper.js";

/**
 * `disabled` in the branch of the popover.
 *
 * The test was written after a defect: only the branch of the sheet read a disabled wrapper, and
 * in the popover a press on the trigger opened the panel.
 */

/** Draws in the layout of a desktop, the branch of the popover, unless another is given. */
function render(ui: React.ReactElement, layoutMode: LayoutMode = "desktop"): RenderResult {
	return draw(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			{ui}
		</EnvironmentContext.Provider>,
	);
}

beforeEach(() => {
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

describe("PickerWrapper — the popover", () => {
	it("in a low window the middle scrolls, and the title and the buttons stay", () => {
		render(
			<PickerWrapper
				open
				onOpenChange={() => {}}
				title="Period"
				onApply={() => {}}
				applyLabel="Apply"
				trigger={<button type="button">Date</button>}
			>
				<p>Panel</p>
			</PickerWrapper>,
		);
		const panel = screen.getByRole("dialog");
		expect(panel.className).toContain("max-h-(--radix-popover-content-available-height)");

		const scrolls = screen.getByText("Panel").closest(".overflow-y-auto");
		expect(panel.contains(scrolls)).toBe(true);
		expect(scrolls?.contains(screen.getByText("Period"))).toBe(false);
		expect(scrolls?.contains(screen.getByRole("button", { name: "Apply" }))).toBe(false);
	});

	it("an enabled wrapper opens the panel on a press on the trigger", () => {
		const onOpenChange = vi.fn();
		render(
			<PickerWrapper
				open={false}
				onOpenChange={onOpenChange}
				trigger={<button type="button">Date</button>}
			>
				<p>Panel</p>
			</PickerWrapper>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Date" }));

		expect(onOpenChange).toHaveBeenCalledWith(true);
	});

	it("a disabled wrapper doesn't open the panel", () => {
		const onOpenChange = vi.fn();
		render(
			<PickerWrapper
				open={false}
				onOpenChange={onOpenChange}
				disabled
				trigger={<button type="button">Date</button>}
			>
				<p>Panel</p>
			</PickerWrapper>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Date" }));

		expect(onOpenChange).not.toHaveBeenCalled();
	});

	it("a disabled wrapper lets a panel already open be closed", () => {
		const onOpenChange = vi.fn();
		render(
			<PickerWrapper
				open
				onOpenChange={onOpenChange}
				disabled
				trigger={<button type="button">Date</button>}
			>
				<p>Panel</p>
			</PickerWrapper>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Date" }));

		expect(onOpenChange).toHaveBeenCalledWith(false);
	});
});

/**
 * A field as the pickers of the kit have it: read-only, with an icon at its start and, at its end, an
 * arrow, or a cross that clears it.
 *
 * The tests were written after a defect: on a desktop only a press on the text opened the panel, not
 * one on the icons, and no key did.
 */
function Field({ disabled, onClear }: { disabled?: boolean; onClear?: () => void }) {
	const [open, setOpen] = useState(false);
	return (
		<form>
			<PickerWrapper
				open={open}
				onOpenChange={setOpen}
				disabled={disabled}
				trigger={
					<Input
						readOnly
						disabled={disabled}
						aria-label="Date"
						value="4 May"
						leadingIcon={<svg data-testid="calendar" aria-hidden="true" />}
						trailingIcon={
							onClear ? (
								<button type="button" onClick={onClear}>
									Clear
								</button>
							) : (
								<svg data-testid="arrow" aria-hidden="true" />
							)
						}
					/>
				}
			>
				<p>Panel</p>
			</PickerWrapper>
		</form>
	);
}

const isOpen = () => screen.queryByText("Panel") !== null;

/** A press with the pointer, as Radix hears it: it closes the panel by a press outside it. */
function press(element: Element): void {
	fireEvent.pointerDown(element);
	fireEvent.mouseDown(element);
	fireEvent.pointerUp(element);
	fireEvent.click(element);
}

describe("PickerWrapper — a field with icons, on a desktop", () => {
	it.each(["calendar", "arrow"])("opens and closes by a press on the %s", async (icon) => {
		render(<Field />);
		press(screen.getByTestId(icon));
		expect(isOpen()).toBe(true);

		// Radix starts to listen to the presses outside a moment after the opening.
		await new Promise((resolve) => setTimeout(resolve, 10));
		press(screen.getByTestId(icon));
		expect(isOpen()).toBe(false);
	});

	it("opens by a press on the text, once", () => {
		render(<Field />);
		press(screen.getByLabelText("Date"));
		expect(isOpen()).toBe(true);
	});

	it("leaves the button in the field its own press", () => {
		const onClear = vi.fn();
		render(<Field onClear={onClear} />);
		press(screen.getByRole("button", { name: "Clear" }));
		expect(onClear).toHaveBeenCalledOnce();
		expect(isOpen()).toBe(false);

		fireEvent.keyDown(screen.getByRole("button", { name: "Clear" }), { key: "Enter" });
		expect(isOpen()).toBe(false);
	});

	it("stays closed when it is disabled", () => {
		render(<Field disabled />);
		press(screen.getByTestId("calendar"));
		press(screen.getByTestId("arrow"));
		fireEvent.keyDown(screen.getByLabelText("Date"), { key: "Enter" });
		expect(isOpen()).toBe(false);
	});
});

describe.each(["desktop", "mobile"] as const)("PickerWrapper — the keyboard, %s", (layout) => {
	it.each(["Enter", " ", "ArrowDown"])("opens by the key «%s», and the form isn't sent", (key) => {
		render(<Field />, layout);
		// `false`: the default of the key is prevented, the sending of the form by `Enter` with it.
		expect(fireEvent.keyDown(screen.getByLabelText("Date"), { key })).toBe(false);
		expect(isOpen()).toBe(true);
	});

	it("stays closed by other keys, and by a key that is held", () => {
		render(<Field />, layout);
		const field = screen.getByLabelText("Date");
		expect(fireEvent.keyDown(field, { key: "Tab" })).toBe(true);
		expect(fireEvent.keyDown(field, { key: "a" })).toBe(true);
		expect(fireEvent.keyDown(field, { key: "Enter", repeat: true })).toBe(false);
		expect(isOpen()).toBe(false);
	});

	it("leaves the keys to a field that is typed into", () => {
		const onOpenChange = vi.fn();
		render(
			<PickerWrapper
				open={false}
				onOpenChange={onOpenChange}
				trigger={<input aria-label="Time" defaultValue="10" />}
			>
				<p>Panel</p>
			</PickerWrapper>,
			layout,
		);
		expect(fireEvent.keyDown(screen.getByLabelText("Time"), { key: " " })).toBe(true);
		expect(onOpenChange).not.toHaveBeenCalled();
	});
});
