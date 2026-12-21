// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { CheckboxGroup } from "../../selectors/Checkbox/index.js";
import { RadioGroup } from "../../selectors/Radio/index.js";
import { SegmentedControl } from "../../selectors/SegmentedControl/index.js";
import { Count } from "./Count.js";
import { itemCountOf } from "./item-count.js";

function setup(language: AppLanguage): void {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: language,
		fallbackLng: language,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
}

beforeEach(() => setup(AppLanguage.Uk));

afterEach(cleanup);

describe("Count", () => {
	it("shows the number", () => {
		render(<Count value={17} data-testid="count" />);

		expect(screen.getByTestId("count").textContent?.trim()).toBe("17");
	});

	it("zero is a number too, not an empty place", () => {
		render(<Count value={0} data-testid="count" />);

		expect(screen.getByTestId("count").textContent?.trim()).toBe("0");
	});

	it("the digit groups follow the language of the interface", () => {
		render(<Count value={58831} data-testid="count" />);
		expect(screen.getByTestId("count").textContent?.trim()).toBe("58 831");

		cleanup();
		setup(AppLanguage.En);
		render(<Count value={58831} data-testid="count" />);
		expect(screen.getByTestId("count").textContent?.trim()).toBe("58,831");
	});

	it("gives ref and the native props to the root element", () => {
		const ref = createRef<HTMLSpanElement>();
		render(<Count ref={ref} value={3} title="Записів" className="ms-2" />);

		expect(ref.current?.tagName).toBe("SPAN");
		expect(ref.current?.title).toBe("Записів");
		expect(ref.current?.className).toContain("ms-2");
	});
});

describe("itemCountOf: the number of an option", () => {
	const option = { key: "new", label: "Новий", count: 3 };

	it("is taken from the named field", () => {
		expect(itemCountOf(option, "count")).toBe(3);
	});

	it("the field is not named: no number, even if the record holds count", () => {
		expect(itemCountOf(option, undefined)).toBeUndefined();
	});

	it("zero is a number", () => {
		expect(itemCountOf({ ...option, count: 0 }, "count")).toBe(0);
	});

	it("the field holds no number: no number", () => {
		expect(itemCountOf(option, "label")).toBeUndefined();
		expect(itemCountOf({ key: "x", total: Number.NaN }, "total")).toBeUndefined();
	});
});

describe("the number of the options of the components of choice", () => {
	const options = [
		{ key: "new", label: "Новий", count: 3 },
		{ key: "paid", label: "Оплачено", count: 1200 },
	];

	it("CheckboxGroup: the number is part of the option's name, separated by a space", () => {
		render(<CheckboxGroup items={options} itemValue="key" itemLabel="label" itemCount="count" />);

		expect(screen.getByRole("checkbox", { name: "Новий 3" })).toBeTruthy();
		expect(screen.getByRole("checkbox", { name: "Оплачено 1 200" })).toBeTruthy();
	});

	it("CheckboxGroup: without itemCount there is no number", () => {
		render(<CheckboxGroup items={options} itemValue="key" itemLabel="label" />);

		expect(screen.getByRole("checkbox", { name: "Новий" })).toBeTruthy();
		expect(screen.queryByText("3")).toBeNull();
	});

	it("RadioGroup: the number is part of the option's name", () => {
		render(<RadioGroup items={options} itemValue="key" itemLabel="label" itemCount="count" />);

		expect(screen.getByRole("radio", { name: "Новий 3" })).toBeTruthy();
	});

	it("RadioGroup: without itemCount there is no number", () => {
		render(<RadioGroup items={options} itemValue="key" itemLabel="label" />);

		expect(screen.getByRole("radio", { name: "Новий" })).toBeTruthy();
	});

	it("SegmentedControl: the number stands in the segment after the label", () => {
		render(
			<SegmentedControl items={options} itemValue="key" itemLabel="label" itemCount="count" />,
		);

		expect(screen.getByRole("radio", { name: "Новий 3" })).toBeTruthy();
	});

	it("SegmentedControl: without itemCount there is no number", () => {
		render(<SegmentedControl items={options} itemValue="key" itemLabel="label" />);

		expect(screen.getByRole("radio", { name: "Новий" })).toBeTruthy();
	});
});
