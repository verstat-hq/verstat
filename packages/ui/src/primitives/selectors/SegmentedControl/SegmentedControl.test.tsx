// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Wrench } from "lucide-react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { FormField } from "../../controls/FormField/index.js";
import { SegmentedControl } from "./index.js";

afterEach(cleanup);

const ITEMS = [
	{ value: "day", label: "Day" },
	{ value: "week", label: "Week", disabled: true },
	{ value: "month", label: "Month", icon: Wrench },
];

function Period({ initial = "day" }: { initial?: string | null }) {
	const [value, setValue] = useState<string | null>(initial);
	return (
		<FormField label="Period">
			<SegmentedControl
				items={ITEMS}
				value={value}
				onChange={(next) => setValue(next as string | null)}
			/>
		</FormField>
	);
}

const segment = (name: string) => screen.getByRole("radio", { name });
const chosen = () => screen.getByRole("radio", { checked: true }).textContent;

describe("SegmentedControl from the keyboard", () => {
	it("is one stop of Tab: the chosen segment, or the first one while none is chosen", () => {
		const { unmount } = render(<Period initial="month" />);
		expect(screen.getAllByRole("radio").map((one) => one.tabIndex)).toEqual([-1, -1, 0]);
		unmount();

		render(<Period initial={null} />);
		expect(screen.getAllByRole("radio").map((one) => one.tabIndex)).toEqual([0, -1, -1]);
	});

	it("the arrows choose the next one and take the focus there, past the disabled and around the edge", () => {
		render(<Period />);

		fireEvent.keyDown(segment("Day"), { key: "ArrowRight" });
		expect(chosen()).toBe("Month");
		expect(document.activeElement).toBe(segment("Month"));

		fireEvent.keyDown(segment("Month"), { key: "ArrowRight" });
		expect(chosen()).toBe("Day");

		fireEvent.keyDown(segment("Day"), { key: "ArrowLeft" });
		expect(chosen()).toBe("Month");
	});
});

describe("SegmentedControl in a FormField", () => {
	it("is a group named by the label of the field", () => {
		render(<Period />);

		expect(screen.getByRole("radiogroup", { name: "Period" })).toBeTruthy();
	});

	it("takes an icon of Lucide as it is, the way a dictionary of values holds it", () => {
		render(<Period />);

		expect(segment("Month").querySelector("svg")).toBeTruthy();
	});
});

describe("the name of SegmentedControl", () => {
	it.each([
		["radiogroup", false],
		["group", true],
	])("is aria-label where no label is seen: %s", (role, multiple) => {
		render(<SegmentedControl aria-label="Period" items={ITEMS} multiple={multiple} />);
		expect(screen.getByRole(role, { name: "Period" })).toBeTruthy();
	});

	it("is aria-label beside a hint too, and the visible label where there is one", () => {
		const { rerender } = render(
			<SegmentedControl aria-label="Period" helperText="Of the report" items={ITEMS} />,
		);
		expect(screen.getByRole("radiogroup", { name: "Period" })).toBeTruthy();

		rerender(<SegmentedControl aria-label="Period" label="Days" items={ITEMS} />);
		expect(screen.getByRole("radiogroup", { name: "Days" })).toBeTruthy();
	});
});
