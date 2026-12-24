// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { DateFormatterProvider } from "../../../utils/use-date-formatter.js";
import { DatePicker } from "../../pickers/DatePicker/index.js";
import { DateTimePicker } from "../../pickers/DateTimePicker/index.js";
import { DateTimeRangePicker } from "../../pickers/DateTimeRangePicker/index.js";
import { DurationPicker } from "../../pickers/DurationPicker/index.js";
import { TimePicker } from "../../pickers/TimePicker/index.js";
import { CheckboxGroup } from "../../selectors/Checkbox/index.js";
import { ColorPicker } from "../../selectors/ColorPicker/index.js";
import { RadioGroup } from "../../selectors/Radio/index.js";
import { SegmentedControl } from "../../selectors/SegmentedControl/index.js";
import { Select } from "../../selectors/Select/index.js";
import { Input } from "../Input/index.js";
import { NumberInput } from "../NumberInput/index.js";
import { PhoneInput } from "../PhoneInput/index.js";
import { Switch } from "../Switch/index.js";
import { Textarea } from "../Textarea/index.js";
import { FormField, type FormFieldProps } from "./index.js";

/**
 * A required field says that it is required to a screen reader, not only to the eye.
 *
 * The test was written after a defect: the asterisk of the label is hidden from a screen reader, and
 * nothing else told of it, except in `Switch`.
 */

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

function draw(ui: React.ReactElement): void {
	render(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			<DateFormatterProvider timeZone="Europe/Kyiv">{ui}</DateFormatterProvider>
		</EnvironmentContext.Provider>,
	);
}

const items = [
	{ value: "a", label: "A" },
	{ value: "b", label: "B" },
];

type Props = Pick<FormFieldProps, "label" | "required">;

/** Every control with a label of its own, and the role its mark stands on. */
const CONTROLS: [string, string, (props: Props) => React.ReactElement][] = [
	["Input", "textbox", (props) => <Input {...props} />],
	["NumberInput", "textbox", (props) => <NumberInput value={null} {...props} />],
	[
		"PhoneInput",
		"textbox",
		(props) => <PhoneInput defaultCountry="UA" value="" onChange={() => {}} {...props} />,
	],
	["Textarea", "textbox", (props) => <Textarea {...props} />],
	[
		"Select",
		"combobox",
		(props) => <Select items={items} itemValue="value" itemLabel="label" {...props} />,
	],
	["ColorPicker", "combobox", (props) => <ColorPicker value={null} {...props} />],
	["Switch", "switch", (props) => <Switch {...props} />],
	["RadioGroup", "radiogroup", (props) => <RadioGroup items={items} {...props} />],
	["SegmentedControl", "radiogroup", (props) => <SegmentedControl items={items} {...props} />],
	["DatePicker", "textbox", (props) => <DatePicker {...props} />],
	["TimePicker", "textbox", (props) => <TimePicker {...props} />],
	["DateTimePicker", "textbox", (props) => <DateTimePicker {...props} />],
	["DateTimeRangePicker", "textbox", (props) => <DateTimeRangePicker {...props} />],
	["DurationPicker", "textbox", (props) => <DurationPicker {...props} />],
];

describe.each(CONTROLS)("%s — required", (_, role, Control) => {
	it("tells a screen reader, by its own property and by the FormField around it", () => {
		draw(<Control label="Field" required />);
		expect(screen.getByRole(role).getAttribute("aria-required")).toBe("true");
		cleanup();

		draw(
			<FormField label="Field" required>
				<Control />
			</FormField>,
		);
		expect(screen.getByRole(role).getAttribute("aria-required")).toBe("true");
	});

	it("says nothing when it isn't", () => {
		draw(<Control label="Field" />);
		expect(screen.getByRole(role).hasAttribute("aria-required")).toBe(false);
	});
});

/** The role `group` takes no `aria-required`: the group is described by the asterisk. */
const GROUPS: [string, (props: Props) => React.ReactElement][] = [
	["CheckboxGroup", (props) => <CheckboxGroup items={items} value={[]} {...props} />],
	[
		"SegmentedControl",
		(props) => <SegmentedControl items={items} multiple value={[]} {...props} />,
	],
];

describe.each(GROUPS)("%s of several — required", (_, Control) => {
	it("is described by the asterisk of its label", () => {
		draw(<Control label="Field" required />);
		const group = screen.getByRole("group");
		expect(group.hasAttribute("aria-required")).toBe(false);
		const mark = document.getElementById(group.getAttribute("aria-describedby") ?? "");
		expect(mark?.getAttribute("aria-label")).toBe("Required field");
	});

	it("has no description when it isn't", () => {
		draw(<Control label="Field" />);
		expect(screen.getByRole("group").hasAttribute("aria-describedby")).toBe(false);
	});
});
