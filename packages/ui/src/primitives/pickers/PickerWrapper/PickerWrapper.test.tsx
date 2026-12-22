// @vitest-environment happy-dom
import {
	cleanup,
	render as draw,
	fireEvent,
	type RenderResult,
	screen,
} from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { PickerWrapper } from "./PickerWrapper.js";

/**
 * `disabled` in the branch of the popover.
 *
 * The test was written after a defect: only the branch of the sheet read a disabled wrapper, and
 * in the popover a press on the trigger opened the panel.
 */

/** Draws in the layout of a desktop, the branch of the popover. */
function render(ui: React.ReactElement): RenderResult {
	return draw(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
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
