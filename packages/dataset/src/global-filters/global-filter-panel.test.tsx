// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EnvironmentProvider } from "@verstat/ui";
import { SemanticPeriod } from "@verstat/values";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { setupTestI18n } from "../test/i18n.js";
import { GlobalFilterControl, GlobalFilterType } from "./define.js";
import { GlobalFilterPanel } from "./GlobalFilterPanel.js";
import { GlobalFilterSheet } from "./GlobalFilterSheet.js";
import type { GlobalFilterEditorProps, GlobalFilterItem } from "./view-types.js";

/** The strip "Loaded" and its sheet: a change moves nothing, and nothing is said twice. */

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const period: GlobalFilterItem = {
	key: "period",
	type: GlobalFilterType.Period,
	control: GlobalFilterControl.PeriodPicker,
	label: "Period",
	required: true,
	fixed: false,
	data: undefined,
};
const search: GlobalFilterItem = {
	key: "search",
	type: GlobalFilterType.Text,
	control: GlobalFilterControl.TextField,
	label: "Search",
	required: false,
	fixed: false,
	data: undefined,
};

const base: GlobalFilterEditorProps & { isLoading: boolean } = {
	items: [period, search],
	values: { period: SemanticPeriod.Last30Days },
	isReady: true,
	isLoading: false,
	changedKeys: new Set(),
	changeCount: 0,
	canApply: false,
	onChange: () => {},
	onApply: () => {},
	onReset: () => {},
};
const changed = { changedKeys: new Set(["search"]), changeCount: 1, canApply: true };

const panel = (patch: Partial<typeof base> = {}) => (
	<EnvironmentProvider>
		<GlobalFilterPanel {...base} {...patch} />
	</EnvironmentProvider>
);

describe("the strip of the global filters", () => {
	it("keeps the room of the buttons while there are none, so that a change moves nothing", () => {
		render(panel());
		// Nobody can see or reach them, but their room is taken.
		expect(screen.queryByRole("button", { name: /Apply|Cancel/ })).toBeNull();
		const cancel = screen.getByText("Cancel").closest("button");
		expect(cancel?.closest(".invisible")).toBeTruthy();

		cleanup();
		render(panel(changed));
		expect(screen.getByRole("button", { name: "Cancel" }).closest(".invisible")).toBeNull();
	});

	it.each([
		["wide", 956, true],
		["narrow", 692, false],
	] as const)(
		"puts the buttons to the title when there is no room for all in one row: %s",
		(_, room, isOneRow) => {
			// There is no layout here: the title is 110 px wide, the buttons 210, and a field at least 224.
			const widths: Record<string, number> = { title: 110, buttons: 210 };
			vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(room);
			vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
				this: HTMLElement,
			) {
				return widths[this.dataset.strip ?? ""] ?? 0;
			});
			const { container } = render(panel());
			vi.restoreAllMocks();

			const fields = container.querySelector('[data-strip="field"]')?.parentElement;
			expect(fields?.classList.contains("contents")).toBe(isOneRow);
			expect(fields?.classList.contains("order-last")).toBe(!isOneRow);
		},
	);

	it("says that it reads in the same room, and to a screen reader alone while the buttons are there", () => {
		const { rerender } = render(panel({ isLoading: true }));
		const status = screen.getByRole("status");
		expect(status.textContent).toBe("Loading…");
		expect(status.className).not.toContain("sr-only");

		rerender(panel({ isLoading: true, ...changed }));
		expect(status.textContent).toBe("Loading…");
		expect(status.className).toContain("sr-only");
	});

	it.each([
		["Apply changes: 1", "onApply"],
		["Cancel", "onReset"],
	] as const)("gives the focus to the filter that was changed after “%s”", (name, handler) => {
		const spy = vi.fn();
		render(panel({ ...changed, [handler]: spy }));
		const button = screen.getByRole("button", { name });
		button.focus();
		fireEvent.click(button);

		expect(spy).toHaveBeenCalledOnce();
		expect(document.activeElement).toBe(screen.getByRole("group", { name: "Search" }));
	});
});

describe("the sheet of the global filters", () => {
	it("says the dates of a period once, in its field", () => {
		render(
			<EnvironmentProvider>
				<GlobalFilterSheet {...base} open onClose={() => {}} />
			</EnvironmentProvider>,
		);
		const dates = /\d+.*–.*\d+/;
		// One field alone has them, and there is no text with them beside it.
		expect(screen.getByDisplayValue(dates)).toBeTruthy();
		expect(screen.getByRole("dialog").textContent).not.toMatch(dates);
	});
});
