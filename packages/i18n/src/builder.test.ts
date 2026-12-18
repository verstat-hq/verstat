// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { buildResources, getSupportedLanguages, setupI18n, toAppLanguage } from "./builder.js";
import { AppLanguage, type NamespaceResource, type SetupI18nOptions } from "./types.js";

const ui: NamespaceResource = {
	ns: "ui",
	resources: { uk: { save: "Зберегти" }, en: { save: "Save" }, ru: { save: "Сохранить" } },
};
const common: NamespaceResource = {
	ns: "common",
	resources: { uk: { appName: "Застосунок" }, en: { appName: "App" } },
};

const UK_EN = [AppLanguage.Uk, AppLanguage.En] as const;

describe("buildResources", () => {
	it("takes only the languages of the set: a package's dictionary outside the set stays out of the build", () => {
		const resources = buildResources({
			supportedLngs: UK_EN,
			defaultLng: AppLanguage.Uk,
			fallbackLng: AppLanguage.En,
			namespaces: [ui, common],
		});

		expect(Object.keys(resources)).toEqual(["uk", "en"]);
		expect(resources.uk).toEqual({ ui: { save: "Зберегти" }, common: { appName: "Застосунок" } });
	});

	it("refuses when a namespace has no dictionary for a declared language", () => {
		expect(() =>
			buildResources({
				supportedLngs: [AppLanguage.Uk, AppLanguage.En, AppLanguage.Ru],
				defaultLng: AppLanguage.Uk,
				fallbackLng: AppLanguage.En,
				namespaces: [ui, common],
			}),
		).toThrow('the namespace "common" has no dictionary for the language "ru"');
	});

	it("refuses when the fallback or the default language is outside the set", () => {
		expect(() =>
			buildResources({
				supportedLngs: UK_EN,
				defaultLng: AppLanguage.Uk,
				fallbackLng: AppLanguage.Ru,
				namespaces: [ui],
			}),
		).toThrow(`fallbackLng "ru" is not in the product's set`);

		expect(() =>
			buildResources({
				supportedLngs: UK_EN,
				defaultLng: AppLanguage.Ru,
				fallbackLng: AppLanguage.En,
				namespaces: [ui],
			}),
		).toThrow(`defaultLng "ru" is not in the product's set`);
	});

	it("refuses an empty set", () => {
		expect(() =>
			buildResources({
				supportedLngs: [],
				defaultLng: AppLanguage.Uk,
				fallbackLng: AppLanguage.Uk,
				namespaces: [ui],
			}),
		).toThrow("the set of languages is empty");
	});
});

describe("toAppLanguage", () => {
	it("reduces a regional code to its language, in lower case", () => {
		expect(toAppLanguage("ru-RU")).toBe(AppLanguage.Ru);
		expect(toAppLanguage("UK")).toBe(AppLanguage.Uk);
	});

	it("keeps a language outside AppLanguage: the languages are open", () => {
		expect(toAppLanguage("de")).toBe("de");
		expect(toAppLanguage("pt-BR")).toBe("pt");
		expect(toAppLanguage("fil-PH")).toBe("fil");
		// As the product writes it, so that it matches the set: not the current code `Intl` knows.
		expect(toAppLanguage("iw-IL")).toBe("iw");
		expect(toAppLanguage("tl")).toBe("tl");
	});

	it("gives undefined for no code, an empty one, a string that is not a language tag, and cimode", () => {
		expect(toAppLanguage(undefined)).toBeUndefined();
		expect(toAppLanguage("")).toBeUndefined();
		expect(toAppLanguage("not a language")).toBeUndefined();
		// The service code of i18next is a well-formed tag, but not a language.
		expect(toAppLanguage("cimode")).toBeUndefined();
	});
});

describe("setupI18n", () => {
	it("gives the product's set and keeps <html lang> following the language of the interface", async () => {
		const instance = setupI18n({
			supportedLngs: [AppLanguage.Uk, AppLanguage.Ru],
			defaultLng: AppLanguage.Ru,
			fallbackLng: AppLanguage.Uk,
			useLanguageDetector: false,
			namespaces: [ui],
			defaultNS: "ui",
		});

		// The service code `cimode`, which i18next adds itself, stays out of the set.
		expect(getSupportedLanguages(instance)).toEqual([AppLanguage.Uk, AppLanguage.Ru]);
		expect(document.documentElement.lang).toBe("ru");
		// The English dictionary of `ui` came along, but it is outside the set, so it is not in the
		// instance.
		expect(instance.hasResourceBundle("en", "ui")).toBe(false);

		await instance.changeLanguage(AppLanguage.Uk);
		expect(document.documentElement.lang).toBe("uk");
	});

	it("looks up a key without a namespace in the declared default, not in the first of the list", () => {
		const instance = setupI18n({
			supportedLngs: UK_EN,
			defaultLng: AppLanguage.Uk,
			fallbackLng: AppLanguage.En,
			useLanguageDetector: false,
			// `ui` first, as in every application: before, it was the one that became the default.
			namespaces: [ui, common],
			defaultNS: "common",
		});

		expect(instance.t("appName")).toBe("Застосунок");
	});

	it("refuses when the default namespace is not registered", () => {
		expect(() =>
			setupI18n({
				supportedLngs: UK_EN,
				defaultLng: AppLanguage.Uk,
				fallbackLng: AppLanguage.En,
				useLanguageDetector: false,
				namespaces: [ui],
				defaultNS: "common",
			}),
		).toThrow('the default namespace "common" is not registered');
	});

	it("refuses a declared code with a region or a script: its dictionary would never be loaded", () => {
		const setup = (options: Partial<SetupI18nOptions>) => () =>
			setupI18n({
				supportedLngs: UK_EN,
				defaultLng: AppLanguage.Uk,
				fallbackLng: AppLanguage.En,
				useLanguageDetector: false,
				namespaces: [ui],
				defaultNS: "ui",
				...options,
			});

		// The error names the code, the reason and the language to write instead.
		expect(setup({ supportedLngs: [...UK_EN, "pt-BR"] })).toThrow(
			'setupI18n: the code "pt-BR" in supportedLngs has a region or a script after the language. ' +
				'i18next loads dictionaries by the language alone (load: "languageOnly"), ' +
				'so a dictionary of "pt-BR" is never loaded. Write "pt" instead.',
		);
		// A region written as in POSIX, and a script.
		expect(setup({ defaultLng: "en_US" })).toThrow(
			/the code "en_US" of defaultLng has a region or a script .* Write "en" instead\.$/,
		);
		expect(setup({ fallbackLng: "sr-Latn" })).toThrow(
			/the code "sr-Latn" of fallbackLng has a region or a script .* Write "sr" instead\.$/,
		);
		// The language of a dictionary too, even outside the set.
		expect(
			setup({
				namespaces: [{ ns: "ui", resources: { ...ui.resources, "pt-BR": { save: "Salvar" } } }],
			}),
		).toThrow(/the code "pt-BR" of a dictionary of the namespace "ui" has a region or a script/);
	});

	it("still brings the language of the device and a code given to changeLanguage down to the language", async () => {
		// Only declared codes are refused: these come at run time, and resolve to a language of the set.
		localStorage.clear();
		const device = vi.spyOn(navigator, "languages", "get").mockReturnValue(["uk-UA"]);
		try {
			const instance = setupI18n({
				supportedLngs: UK_EN,
				defaultLng: AppLanguage.En,
				fallbackLng: AppLanguage.En,
				namespaces: [ui],
				defaultNS: "ui",
			});
			expect(instance.resolvedLanguage).toBe(AppLanguage.Uk);
			expect(instance.t("save")).toBe("Зберегти");
			expect(document.documentElement.lang).toBe("uk");

			await instance.changeLanguage("en-US");
			expect(instance.resolvedLanguage).toBe(AppLanguage.En);
			expect(instance.t("save")).toBe("Save");
			expect(document.documentElement.lang).toBe("en");
		} finally {
			device.mockRestore();
			localStorage.clear();
		}
	});

	it("works end to end in a language outside AppLanguage whose dictionaries the product brings", async () => {
		// The product declares Kazakh and brings the dictionary of the package's namespace itself.
		const uiWithKazakh: NamespaceResource = {
			ns: "ui",
			resources: { ...ui.resources, kk: { save: "Сақтау" } },
		};
		const instance = setupI18n({
			supportedLngs: [AppLanguage.Ru, "kk"],
			defaultLng: AppLanguage.Ru,
			fallbackLng: AppLanguage.Ru,
			useLanguageDetector: false,
			namespaces: [uiWithKazakh],
			defaultNS: "ui",
		});

		expect(getSupportedLanguages(instance)).toEqual(["ru", "kk"]);
		expect(toAppLanguage("kk-KZ")).toBe("kk");
		expect(document.documentElement.lang).toBe("ru");

		// A regional code, as a browser gives it, resolves to the language of the set.
		await instance.changeLanguage("kk-KZ");
		expect(document.documentElement.lang).toBe("kk");
		expect(instance.t("save")).toBe("Сақтау");
	});
});
