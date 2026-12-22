// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, type LanguageCode, setupI18n } from "@verstat/i18n";
import { afterEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../locales/index.js";
import { configureLanguageToggle, LanguageToggle } from "./LanguageToggle.js";

/**
 * Sets up i18next with the product's set, as an application does. A language the kit has no
 * dictionary of gets the English one, as a product brings a dictionary of its own.
 */
function setupWith(supportedLngs: LanguageCode[]) {
	return setupI18n({
		supportedLngs,
		defaultLng: supportedLngs[0] ?? AppLanguage.Uk,
		fallbackLng: supportedLngs[0] ?? AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [
			{
				ns: "ui",
				resources: { ...uiLocales, kk: uiLocales.en, ka: uiLocales.en, qaa: uiLocales.en },
			},
		],
		defaultNS: "ui",
	});
}

afterEach(() => {
	cleanup();
	configureLanguageToggle({ shortLabels: {} });
});

describe("LanguageToggle", () => {
	it("a set of one language leaves nothing to choose, and the component is not drawn", () => {
		setupWith([AppLanguage.Uk]);
		const { container } = render(<LanguageToggle />);
		expect(container.innerHTML).toBe("");
	});

	it("lists exactly the product's set: a product in two languages has no Russian", () => {
		setupWith([AppLanguage.Uk, AppLanguage.En]);
		render(<LanguageToggle />);

		fireEvent.click(screen.getByRole("button", { name: "Змінити мову" }));

		const items = screen.getAllByRole("menuitemradio");
		expect(items.map((item) => item.textContent)).toEqual(["Українська", "English"]);
	});

	it("three languages: the current one is checked, and a choice changes the language of the interface", async () => {
		const i18n = setupWith([AppLanguage.Uk, AppLanguage.En, AppLanguage.Ru]);
		const onChangeLanguage = vi.fn();
		render(<LanguageToggle onChangeLanguage={onChangeLanguage} />);

		expect(screen.getByRole("button").textContent).toBe("UK");
		fireEvent.click(screen.getByRole("button"));

		const current = screen.getByRole("menuitemradio", { name: "Українська" });
		expect(current.getAttribute("aria-checked")).toBe("true");

		fireEvent.click(screen.getByRole("menuitemradio", { name: "Русский" }));

		await vi.waitFor(() => expect(i18n.language).toBe("ru"));
		expect(onChangeLanguage).toHaveBeenCalledWith(AppLanguage.Ru);
		expect(screen.getByRole("button").textContent).toBe("RU");
		expect(document.documentElement.lang).toBe("ru");
	});

	it("the variant full labels the button with the name of the current language in itself", async () => {
		const i18n = setupWith([AppLanguage.En, AppLanguage.Ru]);
		await i18n.changeLanguage(AppLanguage.En);
		render(<LanguageToggle variant="full" />);
		expect(screen.getByRole("button").textContent).toBe("English");
	});

	it("lists a language the kit has no dictionary of, and names it in itself", async () => {
		const i18n = setupWith([AppLanguage.Uk, "kk"]);
		await i18n.changeLanguage("kk");
		render(<LanguageToggle variant="full" />);

		expect(screen.getByRole("button").textContent).toBe("Қазақ тілі");
		fireEvent.click(screen.getByRole("button"));

		const items = screen.getAllByRole("menuitemradio");
		expect(items.map((item) => item.textContent)).toEqual(["Українська", "Қазақ тілі"]);
	});

	it("capitalizes a name only where its script begins a word with a capital: Georgian stays as Intl gives it", () => {
		setupWith([AppLanguage.Uk, AppLanguage.En, "ka"]);
		render(<LanguageToggle />);

		fireEvent.click(screen.getByRole("button"));

		// "ქართული" begins with the letter of mkhedruli, U+10E5. Georgian writes no capital at the
		// start of a word: its capitals, mtavruli (U+1CA5 for this letter), write a whole word.
		const items = screen.getAllByRole("menuitemradio");
		expect(items.map((item) => item.textContent)).toEqual(["Українська", "English", "ქართული"]);
	});

	it("names a code that Intl can't name by the code in capitals", () => {
		setupWith([AppLanguage.En, "qaa"]);
		render(<LanguageToggle />);

		fireEvent.click(screen.getByRole("button"));

		const items = screen.getAllByRole("menuitemradio");
		expect(items.map((item) => item.textContent)).toEqual(["English", "QAA"]);
	});

	it("the short label is the code of the language in capitals", async () => {
		const i18n = setupWith([AppLanguage.En, "kk"]);
		render(<LanguageToggle />);
		expect(screen.getByRole("button").textContent).toBe("EN");

		await act(async () => {
			await i18n.changeLanguage("kk");
		});
		expect(screen.getByRole("button").textContent).toBe("KK");
	});

	it("configureLanguageToggle sets the product's short label; a language without one shows its code", async () => {
		const i18n = setupWith([AppLanguage.Uk, AppLanguage.En]);
		configureLanguageToggle({ shortLabels: { uk: "UA" } });
		render(<LanguageToggle />);
		expect(screen.getByRole("button").textContent).toBe("UA");

		await act(async () => {
			await i18n.changeLanguage(AppLanguage.En);
		});
		expect(screen.getByRole("button").textContent).toBe("EN");
	});

	it("a second call of configureLanguageToggle replaces the setting", () => {
		setupWith([AppLanguage.Uk, AppLanguage.En]);
		configureLanguageToggle({ shortLabels: { uk: "UA" } });
		configureLanguageToggle({ shortLabels: { en: "ENG" } });
		render(<LanguageToggle />);
		expect(screen.getByRole("button").textContent).toBe("UK");
	});

	it("onChangeLanguage gets the code of the chosen language, whatever the language", async () => {
		const i18n = setupWith([AppLanguage.Uk, "kk"]);
		const onChangeLanguage = vi.fn();
		render(<LanguageToggle onChangeLanguage={onChangeLanguage} />);

		fireEvent.click(screen.getByRole("button"));
		fireEvent.click(screen.getByRole("menuitemradio", { name: "Қазақ тілі" }));

		await vi.waitFor(() => expect(i18n.language).toBe("kk"));
		expect(onChangeLanguage).toHaveBeenCalledWith("kk");
	});
});
