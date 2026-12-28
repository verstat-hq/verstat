// @vitest-environment happy-dom
import { cleanup, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import { EnvironmentProvider, type SelectBaseProps } from "@verstat/ui";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { DatasetProvider } from "../DatasetProvider.js";
import { setupTestI18n } from "../test/i18n.js";
import { GlobalFilterControl, GlobalFilterType, textFilter } from "./define.js";
import { GlobalFilterPanel } from "./GlobalFilterPanel.js";
import { useFilterSummaryText } from "./use-filter-value-text.js";
import type { GlobalFilterEditorProps, GlobalFilterItem } from "./view-types.js";

/**
 * The search by a text and the choice of a record: the field, what it writes into the draft, and
 * what the choice is called.
 */

const CLIENTS = "clients" as const;

const search: GlobalFilterItem = {
	key: "search",
	type: GlobalFilterType.Text,
	control: GlobalFilterControl.TextField,
	label: "Search",
	placeholder: "A name or a phone",
	required: false,
	fixed: false,
	data: undefined,
};

const client: GlobalFilterItem = {
	key: "client",
	type: GlobalFilterType.Entity,
	control: GlobalFilterControl.EntitySelect,
	label: "Customer",
	required: false,
	fixed: false,
	data: undefined,
	collection: CLIENTS,
	nameOf: (id) => (id === "c1" ? "Helen" : undefined),
};

/** The select of the application: it chooses `c2` when pressed. */
function ClientSelect({ value, onChange, placeholder, disabled }: SelectBaseProps) {
	return (
		<button type="button" disabled={disabled} onClick={() => onChange?.("c2" as never)}>
			{String(value ?? placeholder ?? "nothing")}
		</button>
	);
}

function show(patch: Partial<GlobalFilterEditorProps> = {}, selects = { [CLIENTS]: ClientSelect }) {
	const spies = { onChange: vi.fn(), onApply: vi.fn(), onReset: vi.fn() };
	render(
		<EnvironmentProvider>
			<DatasetProvider selects={selects}>
				<GlobalFilterPanel
					items={[search, client]}
					values={{}}
					isReady
					isLoading={false}
					changedKeys={new Set()}
					changeCount={0}
					canApply={false}
					{...spies}
					{...patch}
				/>
			</DatasetProvider>
		</EnvironmentProvider>,
	);
	return spies;
}

const field = () => screen.getByRole("textbox", { name: "Search" });

beforeAll(() => void setupTestI18n());

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("the search on the server", () => {
	it("the field has a label and a hint of its own, and what is typed goes into the draft", () => {
		const { onChange } = show();
		expect(field().getAttribute("placeholder")).toBe("A name or a phone");

		fireEvent.change(field(), { target: { value: "Helen" } });
		expect(onChange).toHaveBeenCalledWith("search", "Helen");
	});

	it("what was erased and spaces alone are not set, and not an empty text", () => {
		const { onChange } = show({ values: { search: "H" } });

		fireEvent.change(field(), { target: { value: "" } });
		fireEvent.change(field(), { target: { value: "   " } });
		expect(onChange.mock.calls).toEqual([
			["search", null],
			["search", null],
		]);
	});

	it("spaces at the edges don't go into the request", () => {
		expect(textFilter().toLoad(" Helen ", "Europe/Kyiv", new Date())).toBe("Helen");
	});

	it("Enter applies the changes; with nothing to apply it does nothing", () => {
		const idle = show();
		fireEvent.keyDown(field(), { key: "Enter" });
		expect(idle.onApply).not.toHaveBeenCalled();
		cleanup();

		const { onApply } = show({ values: { search: "H" }, changeCount: 1, canApply: true });
		fireEvent.keyDown(field(), { key: "Enter" });
		expect(onApply).toHaveBeenCalledOnce();
	});

	it("while the filters are being prepared the field can't be changed", () => {
		show({ isReady: false });
		expect(field()).toHaveProperty("disabled", true);
	});
});

describe("the choice of a record", () => {
	it("draws the select of the application: the value goes in, and the choice into the draft", () => {
		const { onChange } = show({ values: { client: "c1" } });
		const select = within(screen.getByRole("group", { name: "Customer" })).getByRole("button");
		expect(select.textContent).toBe("c1");

		fireEvent.click(select);
		expect(onChange).toHaveBeenCalledWith("client", "c2");
	});

	it("without a select it is refused with a hint where to add it, and not an empty place", () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		expect(() => show({}, {} as never)).toThrow(/"clients" has no select.*DatasetProvider/s);
	});

	it("a record fixed by the place is called by its name", () => {
		show({ items: [{ ...client, fixed: true }], values: { client: "c1" } });
		expect(screen.getByText("Helen")).toBeTruthy();
	});
});

describe("the summary of what is chosen", () => {
	const summary = (values: Record<string, unknown>) =>
		renderHook(() => useFilterSummaryText()).result.current([search, client], values);

	it("what has a name goes with dots between, without the names of the filters", () => {
		expect(summary({ search: "paint", client: "c1" })).toBe("paint · Helen");
	});

	it("a record has no name yet: it says in which filter, and how many are chosen", () => {
		expect(summary({ client: "c9" })).toBe("Customer: 1 selected");
	});

	it("nothing is chosen: No filters", () => {
		expect(summary({ search: null })).toBe("No filters");
	});
});

describe("Apply can't be pressed", () => {
	const reason = (patch: Partial<GlobalFilterEditorProps>) => {
		show({ changeCount: 1, canApply: false, ...patch });
		const button = screen.getByRole("button", { name: "Apply changes: 1" });
		expect(button).toHaveProperty("disabled", true);
		fireEvent.focus(button.parentElement as HTMLElement);
		return screen.getAllByRole("tooltip")[0]?.textContent;
	};

	it("a required filter is empty: it is named", () => {
		expect(reason({ items: [{ ...search, required: true }] })).toBe("Fill in: Search");
	});

	it("the filters are still being prepared", () => {
		expect(reason({ isReady: false })).toBe("The filters are still loading");
	});
});
