// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../environment/index.js";
import { FormField } from "../primitives/controls/FormField/index.js";
import { CheckboxGroup } from "../primitives/selectors/Checkbox/index.js";
import { RadioGroup } from "../primitives/selectors/Radio/index.js";
import { SegmentedControl } from "../primitives/selectors/SegmentedControl/index.js";
import { Select, type SelectBaseProps } from "../primitives/selectors/Select/index.js";
import type { Chosen } from "./choice.js";

type Status = "new" | "done";
type Maybe = boolean;

const ITEMS = [
	{ value: "new", label: "New" },
	{ value: "done", label: "Done" },
];
const state = <T,>(value: T): T => value;

/** A record of the application, as most of them are written: an interface has no index signature. */
interface Client {
	id: string;
	name: string;
	orders: number;
}
const CLIENTS: Client[] = [{ id: "1", name: "Anna", orders: 3 }];

afterEach(cleanup);

/*
 * `onChange` of a choice gave `any`, so a state of another type was a mistake nobody was told of.
 * Most of this file is held by the type check: `pnpm check` fails when a type here is another one.
 */
describe("what onChange of a choice gives", () => {
	it("is a value of the type of the state", () => {
		expectTypeOf<Chosen<Status, false, false>>().toEqualTypeOf<Status>();
		expectTypeOf<Chosen<Status | null, false, false>>().toEqualTypeOf<Status>();
		expectTypeOf<Chosen<Status | null, false, true>>().toEqualTypeOf<Status | null>();
		expectTypeOf<Chosen<number | undefined, false, false>>().toEqualTypeOf<number>();
	});

	it("is an array for a multiple choice, by the switch or by the state", () => {
		expectTypeOf<Chosen<Status[], true, false>>().toEqualTypeOf<Status[]>();
		expectTypeOf<Chosen<readonly Status[], false, true>>().toEqualTypeOf<Status[]>();
		expectTypeOf<Chosen<null, true, true>>().toEqualTypeOf<(string | number)[]>();
	});

	it("is both where a switch isn't known, and any option where the state says nothing", () => {
		expectTypeOf<Chosen<Status, Maybe, Maybe>>().toEqualTypeOf<Status[] | Status | null>();
		expectTypeOf<Chosen<null, false, false>>().toEqualTypeOf<string | number>();
	});
});

/** A select of the application's own, which names the state it holds. */
type OwnSelectProps = Omit<SelectBaseProps<string | null, false>, "label">;
function OwnSelect(props: OwnSelectProps) {
	return <Select {...props} label="Status" items={ITEMS} itemValue="value" itemLabel="label" />;
}

/** The elements are only written, not drawn: what is held here is their types. */
const CHECKED = [
	<SegmentedControl
		key="one"
		items={ITEMS}
		value={state<Status>("new")}
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<Status>()}
	/>,
	<SegmentedControl
		key="reset"
		items={ITEMS}
		clearable
		value={state<Status | null>(null)}
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<Status | null>()}
	/>,
	<SegmentedControl
		key="array"
		items={ITEMS}
		value={state<Status[]>([])}
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<Status[]>()}
	/>,
	<RadioGroup
		key="radio"
		items={ITEMS}
		value={state<Status | null>(null)}
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<Status>()}
	/>,
	<Select
		key="select"
		items={ITEMS}
		itemValue="value"
		itemLabel="label"
		value={state<Status | null>(null)}
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<Status>()}
	/>,
	<Select
		key="multiple"
		items={ITEMS}
		itemValue="value"
		itemLabel="label"
		multiple
		value={state<Status[]>([])}
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<Status[]>()}
	/>,
	<OwnSelect
		key="own"
		value="new"
		onChange={(next) => expectTypeOf(next).toEqualTypeOf<string | null>()}
	/>,
	<SegmentedControl
		key="wrong"
		items={ITEMS}
		value={state<Status>("new")}
		// @ts-expect-error — the state holds no numbers
		onChange={(next: number) => next.toFixed()}
	/>,
];

/** The items of an interface, and their keys checked by it. */
const OF_AN_INTERFACE = [
	<Select key="select" items={CLIENTS} itemValue="id" itemLabel="name" itemCount="orders" />,
	<SegmentedControl
		key="segments"
		items={CLIENTS}
		itemCount="orders"
		getItemLabel={(client) => client.name}
	/>,
	<RadioGroup key="radio" items={CLIENTS} itemDescription="orders" />,
	<CheckboxGroup key="checkbox" items={CLIENTS} itemLabel="name" />,
	// @ts-expect-error — a client has no title
	<Select key="wrong" items={CLIENTS} itemValue="id" itemLabel="title" />,
];

describe("the name of a group of choice without a visible label", () => {
	it("is its aria-label", () => {
		render(
			<>
				<RadioGroup aria-label="Order of the list" items={ITEMS} />
				<CheckboxGroup aria-label="Statuses" items={ITEMS} />
				<RadioGroup aria-label="Not said" label="Who it is" items={ITEMS} />
			</>,
		);
		const names = (role: string) =>
			screen.getAllByRole(role).map((group) => group.getAttribute("aria-label"));

		expect(names("radiogroup")).toEqual(["Order of the list", null]);
		expect(names("group")).toEqual(["Statuses"]);
		expect(screen.getByRole("radiogroup", { name: "Who it is" })).toBeTruthy();
	});
});

function Environment({ children }: { children: React.ReactNode }) {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			{children}
		</EnvironmentContext.Provider>
	);
}

describe("the name of Select", () => {
	const props = { items: ITEMS, itemValue: "value", itemLabel: "label", value: "done" } as const;

	it("is aria-label where no label is seen, and what is chosen stays its value", () => {
		render(<Select {...props} aria-label="Status" />, { wrapper: Environment });
		expect(screen.getByRole("combobox", { name: "Status" }).textContent).toBe("Done");
	});

	it("is the visible label where there is one, its own or that of a field around it", () => {
		render(
			<>
				<Select {...props} aria-label="Not said" label="Its own" />
				<FormField label="Of the field">
					<Select {...props} aria-label="Not said" />
				</FormField>
			</>,
			{ wrapper: Environment },
		);
		expect(screen.getByRole("combobox", { name: "Its own" })).toBeTruthy();
		expect(screen.getByRole("combobox", { name: "Of the field" })).toBeTruthy();
	});
});

describe("the items of a choice", () => {
	it("may be of an interface", () => {
		expect(OF_AN_INTERFACE).toHaveLength(5);
	});
});

describe("the components take the type of the state from value", () => {
	it("in a single choice, in a multiple one, and through a select of the application's own", () => {
		expect(CHECKED).toHaveLength(8);
	});

	it("and give at run time what they gave", () => {
		const onChange = vi.fn();
		render(<SegmentedControl items={ITEMS} clearable value="new" onChange={onChange} />);

		fireEvent.click(screen.getByRole("radio", { name: "Done" }));
		fireEvent.click(screen.getByRole("radio", { name: "New" }));
		expect(onChange.mock.calls).toEqual([["done"], [null]]);
	});
});
