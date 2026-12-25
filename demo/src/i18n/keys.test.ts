import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The keys of the demo in every language: the same set, namespace by namespace. A key missing in one
 * language shows the text of the fallback there, with no error, so nothing else would notice it. The
 * suffixes of plural forms differ by language, so a key is compared without them.
 */

const LANGUAGES = ["en", "ru", "uk"] as const;
const locales = new URL("./locales/", import.meta.url);
const PLURAL = /_(zero|one|two|few|many|other)$/;

function keysOf(value: unknown, prefix = ""): string[] {
	// The records of the sample data are lists: what matters is that they are of one length.
	if (Array.isArray(value)) return [`${prefix}.length${value.length}`];
	if (value === null || typeof value !== "object") return [prefix];
	return Object.entries(value).flatMap(([key, nested]) =>
		keysOf(nested, prefix ? `${prefix}.${key}` : key),
	);
}

function dictionary(language: string, file: string): string[] {
	const json: unknown = JSON.parse(readFileSync(new URL(`${language}/${file}`, locales), "utf8"));
	return [...new Set(keysOf(json).map((key) => key.replace(PLURAL, "")))].sort();
}

const files = Object.fromEntries(
	LANGUAGES.map((language) => [language, readdirSync(new URL(`${language}/`, locales)).sort()]),
);

describe("the keys of the demo", () => {
	it("are in the same namespaces in every language", () => {
		expect(files.ru).toEqual(files.en);
		expect(files.uk).toEqual(files.en);
	});

	it.each(files.en ?? [])("%s has the same keys in every language", (file) => {
		expect(dictionary("ru", file)).toEqual(dictionary("en", file));
		expect(dictionary("uk", file)).toEqual(dictionary("en", file));
	});

	it("are in camelCase", () => {
		const wrong = (files.en ?? []).flatMap((file) =>
			dictionary("en", file)
				.filter((key) => key.split(".").some((part) => !/^[a-z][a-zA-Z0-9]*$/.test(part)))
				.map((key) => `${file}: ${key}`),
		);

		expect(wrong).toEqual([]);
	});
});
