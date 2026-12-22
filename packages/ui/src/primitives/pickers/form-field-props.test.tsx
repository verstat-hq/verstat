// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../environment/index.js";
import { uiLocales } from "../../locales/index.js";
import { DateFormatterProvider } from "../../utils/use-date-formatter.js";
import type { FormFieldProps } from "../controls/FormField/index.js";
import { DatePicker } from "./DatePicker/index.js";
import { DateTimePicker } from "./DateTimePicker/index.js";
import { DateTimeRangePicker } from "./DateTimeRangePicker/index.js";
import { DurationPicker } from "./DurationPicker/index.js";
import { TimePicker } from "./TimePicker/index.js";

/**
 * The properties of `FormField` that every field of the kit takes: `id`, `fullWidth` and
 * `containerClassName`.
 *
 * The test was written after a defect: the pickers had the three in their type, but dropped them.
 * The field took an id of its own, so a label written by the form pointed at nothing, and the width
 * and the classes never reached the container of the field.
 */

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

/** The providers of an application above its fields: the environment, a desktop, and the dates. */
function InKyiv({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			<DateFormatterProvider timeZone="Europe/Kyiv">{children}</DateFormatterProvider>
		</EnvironmentContext.Provider>
	);
}

const PICKERS: [string, (props: FormFieldProps) => React.ReactElement][] = [
	["DatePicker", (props) => <DatePicker {...props} />],
	["DateTimePicker", (props) => <DateTimePicker {...props} />],
	["DateTimeRangePicker", (props) => <DateTimeRangePicker {...props} />],
	["TimePicker", (props) => <TimePicker {...props} />],
	["DurationPicker", (props) => <DurationPicker {...props} />],
];

describe.each(PICKERS)("%s — the properties of FormField", (_, Picker) => {
	it("id goes to the field, so a label of the form points at it", () => {
		render(
			<>
				<label htmlFor="starts-at">Starts at</label>
				<Picker id="starts-at" />
			</>,
			{ wrapper: InKyiv },
		);

		expect(screen.getByLabelText("Starts at").tagName).toBe("INPUT");
	});

	it("with a label of its own, id is the id of the field its label points at", () => {
		render(<Picker id="starts-at" label="Starts at" />, { wrapper: InKyiv });

		expect(screen.getByLabelText("Starts at").id).toBe("starts-at");
	});

	it("fullWidth and containerClassName reach the container of the field", () => {
		render(<Picker label="Starts at" fullWidth={false} containerClassName="form-cell" />, {
			wrapper: InKyiv,
		});

		const container = screen.getByLabelText("Starts at").closest(".form-cell");
		expect(container).not.toBeNull();
		expect(container?.classList.contains("w-fit")).toBe(true);
	});

	it("containerClassName without a label still gets a container with its classes", () => {
		const { container } = render(<Picker containerClassName="form-cell" />, { wrapper: InKyiv });

		expect(container.querySelector(".form-cell input")).not.toBeNull();
	});

	it("fullWidth={false} without a label narrows the field itself", () => {
		const { container } = render(<Picker fullWidth={false} />, { wrapper: InKyiv });

		expect(container.querySelector("input")?.parentElement?.classList.contains("w-fit")).toBe(true);
	});
});
