// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { EnvironmentProvider } from "@verstat/ui";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { setupTestI18n } from "../test/i18n.js";
import type { LocalFilterItem } from "./items.js";
import { LocalFilterField } from "./LocalFilterField.js";
import {
	LocalFilterControl,
	type LocalFilterOption,
	type LocalFilterOrder,
	LocalFilterType,
} from "./types/define.js";

/** "Any of" on a long list: a search over the options, and an order beside it. */

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const NAMES = "Anna Borys Clara Dmytro Eva Fedir Ganna Halyna Ivan Julia Kateryna".split(" ");
/** By the name, as the type of the filter gives them; the numbers go the other way. */
const people: LocalFilterOption[] = NAMES.map((label, index) => ({
	key: label.toLowerCase(),
	label,
	count: index + 1,
	slot: index,
}));

const item: LocalFilterItem = {
	field: "customer",
	label: "Customer",
	type: LocalFilterType.AnyOf,
	control: LocalFilterControl.CheckboxGroup,
	order: "label",
};

/** The options as they stand, without their numbers. */
const names = () =>
	screen
		.getAllByRole("checkbox")
		.map((box) => box.closest("label")?.textContent?.replace(/\d+$/, "").trim());
const orderButton = () => screen.queryByRole("button", { name: /^Order: / });

function Filter({
	of = item,
	options = people,
}: {
	of?: LocalFilterItem;
	options?: LocalFilterOption[];
}) {
	const [order, setOrder] = useState<LocalFilterOrder>();
	return (
		<EnvironmentProvider>
			<LocalFilterField
				item={of}
				options={options}
				value={undefined}
				onChange={() => {}}
				order={order}
				onOrderChange={setOrder}
			/>
		</EnvironmentProvider>
	);
}

describe("a filter with many options", () => {
	it("finds an option by a part of its name, and says so when there is none", () => {
		render(<Filter />);
		const search = screen.getByRole("textbox", { name: "Search" });

		fireEvent.change(search, { target: { value: "ann" } });
		expect(names()).toEqual(["Anna", "Ganna"]);

		fireEvent.change(search, { target: { value: "zzz" } });
		expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
		expect(screen.getByRole("status").textContent).toBe("Nothing found");
	});

	it("changes its order between the name and the number", () => {
		render(<Filter />);
		expect(names()).toEqual(NAMES);

		fireEvent.click(orderButton() as HTMLElement);
		const menu = screen.getByRole("menu");
		fireEvent.click(within(menu).getByRole("menuitemradio", { name: "By number of records" }));

		expect(names()).toEqual([...NAMES].reverse());
		expect(orderButton()?.getAttribute("aria-label")).toBe("Order: By number of records");
	});

	it("starts by the number when the declaration says so", () => {
		render(<Filter of={{ ...item, order: "count" }} />);
		expect(names()).toEqual([...NAMES].reverse());
	});

	it("has a search and no order where the order is the project's own", () => {
		const { order: _order, ...fixed } = item;
		render(<Filter of={fixed} options={[...people].reverse()} />);

		expect(screen.getByRole("textbox", { name: "Search" })).toBeTruthy();
		expect(orderButton()).toBeNull();
		expect(names()).toEqual([...NAMES].reverse());
	});

	it("has no order when nobody keeps it: a button that does nothing is worse than none", () => {
		render(
			<EnvironmentProvider>
				<LocalFilterField item={item} options={people} value={undefined} onChange={vi.fn()} />
			</EnvironmentProvider>,
		);
		expect(orderButton()).toBeNull();
	});

	it("has neither with ten options: they are seen at a glance", () => {
		render(<Filter options={people.slice(0, 10)} />);
		expect(screen.queryByRole("textbox")).toBeNull();
		expect(orderButton()).toBeNull();
	});
});
