// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { ArrowDownAZ, ArrowDownWideNarrow } from "lucide-react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { CheckboxGroup, type CheckboxGroupProps } from "./CheckboxGroup.js";

/** A long group: a search over the options and a choice of their order, which stay while they scroll. */

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

const NAMES = "Anna Borys Clara Dmytro Eva Fedir Ganna Halyna Ivan Julia Kateryna".split(" ");
const items = NAMES.map((label) => ({
	value: label.toLowerCase(),
	label,
	description: label === "Ivan" ? "the driver" : undefined,
}));
const orders = [
	{ value: "label", label: "By name", icon: ArrowDownAZ },
	{ value: "count", label: "By number", icon: ArrowDownWideNarrow },
];

function Group(props: Partial<CheckboxGroupProps>) {
	const [value, setValue] = useState<(string | number)[]>(["eva"]);
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			<CheckboxGroup
				aria-label="Clients"
				items={items}
				itemDescription="description"
				value={value}
				onChange={setValue}
				{...props}
			/>
		</EnvironmentContext.Provider>
	);
}

const search = () => screen.queryByRole<HTMLInputElement>("textbox");
const shown = () => screen.queryAllByRole("checkbox").map((box) => (box as HTMLInputElement).value);
const find = (text: string) =>
	fireEvent.change(search() as HTMLElement, { target: { value: text } });

describe("the search over a group", () => {
	it("is there when it is asked for, and by `auto` past ten options", () => {
		render(<Group />);
		expect(search()).toBeNull();
		cleanup();

		render(<Group searchable="auto" />);
		expect(search()).toBeTruthy();
		cleanup();

		render(<Group searchable="auto" items={items.slice(0, 10)} />);
		expect(search()).toBeNull();
		cleanup();

		render(<Group searchable items={items.slice(0, 2)} searchPlaceholder="Find a client" />);
		expect(screen.getByRole("textbox", { name: "Find a client" })).toBeTruthy();
	});

	it("finds by a part of the label or of the description, and says so when there is nothing", () => {
		render(<Group searchable />);
		find("ann");
		expect(shown()).toEqual(["anna", "ganna"]);
		find("driver");
		expect(shown()).toEqual(["ivan"]);
		find("zzz");
		expect(shown()).toEqual([]);
		expect(screen.getByText("Nothing found")).toBeTruthy();
	});

	it("reads the labels as they are seen, and the named field of a drawn one", () => {
		const people = [
			{ id: "1", fullName: "Anna", code: "A-17" },
			{ id: "2", fullName: "Borys", code: "B-42" },
		];
		const seen = {
			items: people,
			itemDescription: undefined,
			searchable: true,
		} as unknown as Partial<CheckboxGroupProps>;
		type Person = (typeof people)[number];
		const textOf = (item: object) => `${(item as Person).fullName} (${(item as Person).code})`;

		render(<Group {...seen} getItemLabel={textOf} />);
		find("b-42");
		expect(shown()).toEqual(["2"]);
		find("object");
		expect(shown()).toEqual([]);
		cleanup();

		render(<Group {...seen} getItemDescription={(item) => (item as Person).code} />);
		find("a-17");
		expect(shown()).toEqual(["1"]);
		cleanup();

		render(
			<Group
				{...seen}
				itemLabel={"fullName" as never}
				getItemLabel={(item) => <b>{textOf(item)}</b>}
			/>,
		);
		find("borys");
		expect(shown()).toEqual(["2"]);
	});

	it("isn't the field of the form: neither its id nor its error are the search's", () => {
		render(<Group searchable label="Clients" required errorMessage="Choose one" />);
		const field = search() as HTMLElement;
		expect(field.id).not.toBe(screen.getByRole("group").id);
		expect(field.getAttribute("aria-invalid")).not.toBe("true");
		expect(field.getAttribute("aria-required")).not.toBe("true");
		expect(field.getAttribute("aria-describedby")).toBeNull();
	});

	it("keeps what is chosen while it isn't seen", () => {
		const onChange = vi.fn();
		render(<Group searchable value={["eva"]} onChange={onChange} />);
		find("anna");
		fireEvent.click(screen.getAllByRole("checkbox")[0] as HTMLElement);
		expect(onChange).toHaveBeenCalledWith(["eva", "anna"]);
	});

	it("doesn't save the form around it by Enter", () => {
		render(<Group searchable />);
		expect(fireEvent.keyDown(search() as HTMLElement, { key: "Enter" })).toBe(false);
	});

	it("stays above the options, which scroll", () => {
		render(<Group searchable />);
		const list = screen.getAllByRole("checkbox")[0]?.closest(".overflow-y-auto");
		expect(list).toBeTruthy();
		expect(list?.contains(search())).toBe(false);
	});
});

describe("the order of a group", () => {
	it("is chosen by a button that says which one is on, and the options are left to whoever gives them", () => {
		const onOrderChange = vi.fn();
		render(<Group searchable orders={orders} order="label" onOrderChange={onOrderChange} />);

		fireEvent.click(screen.getByRole("button", { name: "Order: By name" }));
		const byName = screen.getByRole("menuitemradio", { name: "By name" });
		expect(byName.getAttribute("aria-checked")).toBe("true");

		fireEvent.click(screen.getByRole("menuitemradio", { name: "By number" }));
		expect(onOrderChange).toHaveBeenCalledExactlyOnceWith("count");
		expect(shown()).toEqual(items.map((item) => item.value));
	});

	it("has no button where there is no search: a short list needs neither", () => {
		render(<Group searchable="auto" items={items.slice(0, 5)} orders={orders} order="label" />);
		expect(screen.queryByRole("button")).toBeNull();
	});
});
