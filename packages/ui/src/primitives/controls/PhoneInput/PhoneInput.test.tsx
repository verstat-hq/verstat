// @vitest-environment happy-dom
import {
	cleanup,
	render as draw,
	fireEvent,
	type RenderResult,
	screen,
	within,
} from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type { CountryCode } from "libphonenumber-js/min";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectEnvironmentState, EnvironmentContext } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { configurePhoneInput } from "./config.js";
import { PhoneInput, type PhoneInputProps } from "./PhoneInput.js";

/**
 * Draws the field in the layout of a desktop, where its selector opens a popover: the field takes
 * its form by the layout mode of the environment, which an application gives from above.
 */
function render(ui: React.ReactElement): RenderResult {
	return draw(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			{ui}
		</EnvironmentContext.Provider>,
	);
}

function setupLanguage(language: AppLanguage): void {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: language,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
}

beforeEach(() => setupLanguage(AppLanguage.Uk));

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	// The setting lives in the module: every test starts without the product's countries.
	configurePhoneInput({ countries: [] });
});

/** The button of the selector, by its label for a screen reader in Ukrainian. */
function selector(name: string, dialCode: string): HTMLElement {
	return screen.getByRole("button", { name: `Код країни: ${name}, ${dialCode}` });
}

/** The field as a form holds it: what `onChange` gives comes back as `value`. */
function ControlledPhoneInput({
	onChange,
	defaultCountry,
}: Pick<PhoneInputProps, "onChange" | "defaultCountry">) {
	const [value, setValue] = useState("");
	return (
		<PhoneInput
			value={value}
			defaultCountry={defaultCountry}
			onChange={(next, meta) => {
				setValue(next);
				onChange?.(next, meta);
			}}
		/>
	);
}

/** Types a whole value into the field, as a paste does. */
function type(raw: string): void {
	fireEvent.change(screen.getByRole("textbox"), { target: { value: raw } });
}

/** The field itself. */
function field(): HTMLInputElement {
	return screen.getByRole<HTMLInputElement>("textbox");
}

/**
 * One key: the field gets its value and the caret as a browser leaves them after the key, so the
 * handler sees what is on the screen and one change of it, not the whole number, as in a paste.
 */
function edit(value: string, caret: number): void {
	fireEvent.change(field(), {
		target: { value, selectionStart: caret, selectionEnd: caret },
	});
}

/** Types on a keyboard, a character at a time, where the caret stands. */
function press(text: string): void {
	for (const char of text) {
		const { value, selectionStart, selectionEnd } = field();
		const start = selectionStart ?? value.length;
		edit(value.slice(0, start) + char + value.slice(selectionEnd ?? start), start + 1);
	}
}

/** Presses Backspace: a browser sends no event when there is nothing left of the caret. */
function backspace(times = 1): void {
	for (let i = 0; i < times; i++) {
		const { value, selectionStart } = field();
		const caret = selectionStart ?? value.length;
		if (caret > 0) edit(value.slice(0, caret - 1) + value.slice(caret), caret - 1);
	}
}

/** Puts the caret after the given part of what the field shows. */
function caretAfter(shown: string): void {
	const at = field().value.indexOf(shown) + shown.length;
	field().setSelectionRange(at, at);
}

/** Chooses a country by hand: opens the selector and clicks the country in its list. */
function chooseCountry(name: string): void {
	fireEvent.click(screen.getByRole("button", { name: /^Код країни:/ }));
	const list = within(screen.getByRole("dialog"));
	fireEvent.click(list.getByRole("button", { name: new RegExp(name) }));
}

describe("PhoneInput — the product's countries", () => {
	it("without defaultCountry, the field starts with the first of the product's countries", () => {
		configurePhoneInput({ countries: ["PL", "UA"] });
		render(<PhoneInput />);

		expect(selector("Польща", "+48")).toBeTruthy();
	});

	it("defaultCountry wins over the product's countries", () => {
		configurePhoneInput({ countries: ["PL"] });
		render(<PhoneInput defaultCountry="UA" />);

		expect(selector("Україна", "+380")).toBeTruthy();
	});

	it("a second call of configurePhoneInput replaces the setting", () => {
		configurePhoneInput({ countries: ["PL"] });
		configurePhoneInput({ countries: ["KZ"] });
		render(<PhoneInput />);

		expect(selector("Казахстан", "+7")).toBeTruthy();
	});

	it("the list opens with the product's countries, in their order, then the others by name", () => {
		configurePhoneInput({ countries: ["PL", "UA"] });
		render(<PhoneInput />);

		fireEvent.click(selector("Польща", "+48"));
		const countries = within(screen.getByRole("dialog")).getAllByRole("button");

		expect(countries.slice(0, 3).map((country) => country.textContent)).toEqual([
			"🇵🇱Польща+48",
			"🇺🇦Україна+380",
			"🇦🇺Австралія+61",
		]);
	});

	it("without defaultCountry and without the product's countries, the field throws, naming both", () => {
		// React reports the error of a render to the console as well.
		vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() => render(<PhoneInput />)).toThrow(/defaultCountry.+configurePhoneInput/);
	});

	it("a code libphonenumber-js doesn't know throws, naming it — in defaultCountry and in the setting", () => {
		vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() => render(<PhoneInput defaultCountry={"XX" as CountryCode} />)).toThrow(
			/defaultCountry "XX"/,
		);
		expect(() => configurePhoneInput({ countries: ["UA", "XY" as CountryCode] })).toThrow(/"XY"/);
	});
});

describe("PhoneInput — the names of the countries", () => {
	it.each([
		[AppLanguage.Uk, "Код країни: Україна, +380"],
		[AppLanguage.En, "Country code: Ukraine, +380"],
	])("are in the language of the interface, %s", (language, label) => {
		setupLanguage(language);
		render(<PhoneInput defaultCountry="UA" />);

		expect(screen.getByRole("button", { name: label })).toBeTruthy();
	});
});

describe("PhoneInput — a number typed with its calling code", () => {
	it.each([
		["Russian", "+79123456789", "RU", "Росія"],
		["Kazakh", "+77011234567", "KZ", "Казахстан"],
	])("a %s number after +7 selects its country", (_case, raw, country, name) => {
		configurePhoneInput({ countries: ["UA"] });
		const onChange = vi.fn();
		render(<ControlledPhoneInput onChange={onChange} />);

		type(raw);

		expect(onChange).toHaveBeenLastCalledWith(raw, expect.objectContaining({ country }));
		expect(selector(name, "+7")).toBeTruthy();
	});
});

// Russia and Kazakhstan share `+7`, and `+7 600…` doesn't tell them apart yet.
describe("PhoneInput — a calling code of several countries, before the digits tell the country", () => {
	// Russia has the code among the product's countries, and is the main country of `+7`.
	it.each([
		["the product's countries and the main country of the code", undefined],
		["the field's own country", "RU"],
	] as const)(
		"is the country chosen in the selector by hand, if that country has the code, before %s",
		(_case, defaultCountry) => {
			configurePhoneInput({ countries: ["UA", "RU"] });
			const onChange = vi.fn();
			render(<ControlledPhoneInput defaultCountry={defaultCountry} onChange={onChange} />);

			chooseCountry("Казахстан");
			type("+7600");

			expect(onChange).toHaveBeenLastCalledWith(
				"+7600",
				expect.objectContaining({ country: "KZ" }),
			);
			expect(selector("Казахстан", "+7")).toBeTruthy();
		},
	);

	it("else the field's own country, if that country has the code", () => {
		configurePhoneInput({ countries: ["UA", "RU"] });
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="KZ" onChange={onChange} />);

		type("+7600");

		expect(onChange).toHaveBeenLastCalledWith("+7600", expect.objectContaining({ country: "KZ" }));
		expect(selector("Казахстан", "+7")).toBeTruthy();
	});

	it("else the first of the product's countries with the code", () => {
		configurePhoneInput({ countries: ["UA", "KZ"] });
		render(<ControlledPhoneInput />);

		type("+7600");

		expect(selector("Казахстан", "+7")).toBeTruthy();
	});

	it("else the main country of the code", () => {
		configurePhoneInput({ countries: ["UA"] });
		render(<ControlledPhoneInput defaultCountry="PL" />);

		type("+7600");

		expect(selector("Росія", "+7")).toBeTruthy();
	});

	it("a cleared field forgets the country chosen by hand, as it returns to its own country", () => {
		configurePhoneInput({ countries: ["UA"] });
		render(<ControlledPhoneInput />);

		chooseCountry("Казахстан");
		type("7011234567");
		type("");
		type("+7600");

		expect(selector("Росія", "+7")).toBeTruthy();
	});

	it.each([
		["KZ", "a Russian number", "+79123456789", "RU", "Росія"],
		["RU", "a Kazakh number", "+77011234567", "KZ", "Казахстан"],
	] as const)(
		"once the digits tell the country, the number's country wins: field %s, %s",
		(defaultCountry, _case, raw, country, name) => {
			configurePhoneInput({ countries: ["UA"] });
			const onChange = vi.fn();
			render(<ControlledPhoneInput defaultCountry={defaultCountry} onChange={onChange} />);

			type(raw);

			expect(onChange).toHaveBeenLastCalledWith(raw, expect.objectContaining({ country }));
			expect(selector(name, "+7")).toBeTruthy();
		},
	);
});

// A paste brings the whole number in one change, and hides what a keyboard shows: at the first
// character of a number, such as `+`, `0` or `8`, there are no national digits yet.
describe("PhoneInput — a number typed on a keyboard, with its calling code", () => {
	it("the plus and the code stand in the field until the first national digit", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		const shown = Array.from("+48501234567", (char) => {
			press(char);
			return field().value;
		});

		expect(shown.slice(0, 5)).toEqual(["+", "+4", "+48", "5", "50"]);
		expect(onChange).toHaveBeenLastCalledWith("+48501234567", { isValid: true, country: "PL" });
		expect(selector("Польща", "+48")).toBeTruthy();
	});

	it("there is no number while only its code is typed", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+48");

		expect(onChange).toHaveBeenLastCalledWith("", { isValid: false, country: "PL" });
	});

	it("a wrong code is corrected with Backspace", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+48");
		backspace();
		press("915123456789");

		expect(onChange).toHaveBeenLastCalledWith("+4915123456789", { isValid: true, country: "DE" });
	});

	it("the digits after a code of several countries tell the country, as in a paste", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+7");
		expect(selector("Росія", "+7")).toBeTruthy();
		press("7011234567");

		expect(onChange).toHaveBeenLastCalledWith("+77011234567", { isValid: true, country: "KZ" });
		expect(selector("Казахстан", "+7")).toBeTruthy();
	});

	it("a country chosen by hand after the code is not changed by the digits", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+7701");
		chooseCountry("Росія");
		press("1234567");

		expect(onChange).toHaveBeenLastCalledWith(
			"+77011234567",
			expect.objectContaining({ country: "RU" }),
		);
	});

	it("a country chosen by hand takes the place of a code being typed", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+4");
		chooseCountry("Польща");
		expect(field().value).toBe("");
		press("501234567");

		expect(onChange).toHaveBeenLastCalledWith("+48501234567", { isValid: true, country: "PL" });
	});

	it("a value from outside takes the place of a code being typed", () => {
		const { rerender } = render(<PhoneInput defaultCountry="UA" value="" />);

		press("+4");
		rerender(
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
				<PhoneInput defaultCountry="UA" value="+380501234567" />
			</EnvironmentContext.Provider>,
		);

		expect(field().value).toBe("50 123 4567");
	});

	it("a code of no country gives no number, rather than one of the country in the selector", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+80012345678");

		expect(field().value).toBe("+80012345678");
		expect(onChange).toHaveBeenLastCalledWith("", { isValid: false, country: "UA" });
	});

	it("Backspace over the plus clears the field", () => {
		render(<ControlledPhoneInput defaultCountry="PL" />);

		chooseCountry("Україна");
		press("+");
		backspace();

		expect(field().value).toBe("");
		expect(selector("Польща", "+48")).toBeTruthy();
	});
});

describe("PhoneInput — a country chosen by hand holds until the field is cleared", () => {
	it.each([
		["a trunk zero", "PL", "Україна", "0501234567", "+380501234567", "UA"],
		["a trunk eight", "PL", "Казахстан", "87011234567", "+77011234567", "KZ"],
		["a trunk zero", "UA", "Німеччина", "015123456789", "+4915123456789", "DE"],
		["the calling code without a plus", "PL", "Україна", "380501234567", "+380501234567", "UA"],
		["its own calling code", "PL", "Україна", "+380501234567", "+380501234567", "UA"],
	] as const)("%s, field %s, by hand %s: %s", (_case, own, name, typed, value, country) => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry={own} onChange={onChange} />);

		chooseCountry(name);
		press(typed);

		expect(onChange).toHaveBeenLastCalledWith(value, { isValid: true, country });
	});

	it("a zero typed over the whole number doesn't clear the field", () => {
		render(<ControlledPhoneInput defaultCountry="PL" />);

		chooseCountry("Україна");
		press("501234567");
		field().setSelectionRange(0, field().value.length);
		press("0");

		expect(selector("Україна", "+380")).toBeTruthy();
	});

	it("a zero typed over a number with a code returns to the field's own country", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press("+4915123456789");
		field().setSelectionRange(0, field().value.length);
		press("0501234567");

		expect(onChange).toHaveBeenLastCalledWith("+380501234567", { isValid: true, country: "UA" });
	});

	it("a cleared field returns to its own country", () => {
		render(<ControlledPhoneInput defaultCountry="PL" />);

		chooseCountry("Україна");
		press("50");
		backspace(2);

		expect(field().value).toBe("");
		expect(selector("Польща", "+48")).toBeTruthy();
	});
});

describe("PhoneInput — a number pasted whole", () => {
	it.each([
		["from the contacts of a system, after an invisible mark", "\u202a+48501234567\u202c"],
		["after a space", " +48 501 234 567"],
		["with the code in brackets", "(+48) 501 234 567"],
		["from a link", "tel:+48501234567"],
	])("%s, keeps its country", (_case, raw) => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		type(raw);

		expect(onChange).toHaveBeenLastCalledWith("+48501234567", { isValid: true, country: "PL" });
	});

	it("in part, is continued from the keyboard", () => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		type("+7");
		press("7011234567");

		expect(onChange).toHaveBeenLastCalledWith("+77011234567", { isValid: true, country: "KZ" });
	});
});

describe("PhoneInput — an edit in the middle", () => {
	it.each([
		["typed with the calling code", "+380501234567"],
		["typed with the trunk zero", "0501234567"],
	])("of a number %s keeps the caret and the country", (_case, typed) => {
		const onChange = vi.fn();
		render(<ControlledPhoneInput defaultCountry="UA" onChange={onChange} />);

		press(typed);
		expect(field().value).toBe("50 123 4567");

		caretAfter("50 12");
		backspace();
		expect([field().value, field().selectionStart]).toEqual(["50 134 567", 4]);

		press("9");
		expect([field().value, field().selectionStart]).toEqual(["50 193 4567", 5]);
		expect(onChange).toHaveBeenLastCalledWith("+380501934567", { isValid: true, country: "UA" });
	});

	it("of a code being typed keeps the caret", () => {
		render(<ControlledPhoneInput defaultCountry="UA" />);

		press("+35");
		caretAfter("+3");
		press("8");

		expect([field().value, field().selectionStart]).toEqual(["+385", 3]);
		expect(selector("Хорватія", "+385")).toBeTruthy();
	});
});
