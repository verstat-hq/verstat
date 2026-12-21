// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type { CountryCode } from "libphonenumber-js/min";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { configurePhoneInput } from "./config.js";
import { PhoneInput, type PhoneInputProps } from "./PhoneInput.js";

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
function ControlledPhoneInput({ onChange }: Pick<PhoneInputProps, "onChange">) {
	const [value, setValue] = useState("");
	return (
		<PhoneInput
			value={value}
			onChange={(next, meta) => {
				setValue(next);
				onChange?.(next, meta);
			}}
		/>
	);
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

		fireEvent.change(screen.getByRole("textbox"), { target: { value: raw } });

		expect(onChange).toHaveBeenLastCalledWith(raw, expect.objectContaining({ country }));
		expect(selector(name, "+7")).toBeTruthy();
	});

	it("a number after +7 that the digits don't tell yet gets the product's country with that code", () => {
		configurePhoneInput({ countries: ["UA", "KZ"] });
		render(<ControlledPhoneInput />);

		fireEvent.change(screen.getByRole("textbox"), { target: { value: "+7600" } });

		expect(selector("Казахстан", "+7")).toBeTruthy();
	});
});
