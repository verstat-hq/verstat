// @vitest-environment happy-dom
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { EnvironmentProvider } from "@verstat/ui";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { setupTestI18n } from "../test/i18n.js";
import { type ChoiceOption, GlobalFilterControl, GlobalFilterType } from "./define.js";
import { GlobalFilterField } from "./GlobalFilterField.js";
import { useFilterValueText } from "./use-filter-value-text.js";
import type { GlobalFilterItem } from "./view-types.js";

/**
 * A choice of a list: the options belong to the filter, and the text of what is chosen comes from
 * them.
 */

const OPTIONS: ChoiceOption[] = [
	{ value: "145", label: "Painting of a room", count: 224 },
	{ value: "856", label: "Painting of a room" },
	{ value: "66", label: "Repair of a chair", count: 93 },
];

function item(type: GlobalFilterType.OneOf | GlobalFilterType.ManyOf): GlobalFilterItem {
	return {
		key: "services",
		type,
		control: GlobalFilterControl.Select,
		label: "Services",
		placeholder: "Choose the services",
		required: false,
		fixed: false,
		data: OPTIONS,
	};
}

beforeAll(() => void setupTestI18n());

afterEach(cleanup);

describe("the text of what is chosen", () => {
	it("many of gives the labels of what is chosen with commas, in the order of the options", () => {
		const { result } = renderHook(() => useFilterValueText());
		expect(result.current(item(GlobalFilterType.ManyOf), ["66", "145"]).text).toBe(
			"Painting of a room, Repair of a chair",
		);
	});

	it("one of gives the label of what is chosen; for an unknown option, how many are chosen", () => {
		const { result } = renderHook(() => useFilterValueText());
		expect(result.current(item(GlobalFilterType.OneOf), "66").text).toBe("Repair of a chair");
		expect(result.current(item(GlobalFilterType.OneOf), "no-such-one")).toMatchObject({
			text: "1 selected",
			isNamed: false,
		});
	});

	it("what isn't set has no text", () => {
		const { result } = renderHook(() => useFilterValueText());
		expect(result.current(item(GlobalFilterType.ManyOf), null).text).toBe("");
	});
});

describe("the control", () => {
	it("draws the select of the kit with a hint while nothing is chosen", () => {
		render(
			<GlobalFilterField item={item(GlobalFilterType.ManyOf)} value={null} onChange={() => {}} />,
			{ wrapper: EnvironmentProvider },
		);
		expect(screen.getByText("Choose the services")).toBeTruthy();
	});
});
