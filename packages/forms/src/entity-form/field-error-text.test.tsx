// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react";
import { ValidationErrorCode } from "@verstat/contract";
import { AppLanguage } from "@verstat/i18n";
import { ValueErrorCode } from "@verstat/values";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { setupTestI18n } from "../test/render.js";
import { checkField } from "./check-field.js";
import { ControlKind } from "./control-kind.js";
import { type FieldErrorText, useFieldErrorText } from "./field-error-text.js";
import { resolveFields } from "./resolve-fields.js";
import type { FieldAttribute, ResolvedField } from "./types.js";

const i18n = setupTestI18n();

function textOf(...args: Parameters<FieldErrorText>): string {
	return renderHook(() => useFieldErrorText()).result.current(...args);
}

function resolved(schema: z.ZodType, attribute: Partial<FieldAttribute> = {}) {
	const model = { createSchema: z.object({ field: schema }) };
	const { field } = resolveFields(model, { field: { label: "Field", ...attribute } });
	return { model, field: field as ResolvedField };
}

/** What a form says of a value: the check of the model and its text, the whole way. */
function said(schema: z.ZodType, value: unknown, attribute: Partial<FieldAttribute> = {}) {
	const { model, field } = resolved(schema, attribute);
	const issue = checkField({ model, field, values: { field: value }, saved: null });
	return issue && textOf(issue, field);
}

describe("the texts of the errors of fields", () => {
	beforeEach(async () => {
		await i18n.changeLanguage(AppLanguage.En);
	});

	it("speak the language of the interface, and change with it", async () => {
		const { result } = renderHook(() => useFieldErrorText());
		expect(result.current({ code: "REQUIRED" })).toBe("Fill in this field");

		await act(() => i18n.changeLanguage(AppLanguage.Uk));
		expect(result.current({ code: "REQUIRED" })).toBe("Заповніть це поле");

		await act(() => i18n.changeLanguage(AppLanguage.Ru));
		expect(result.current({ code: "REQUIRED" })).toBe("Заполните это поле");
	});

	it("put a noun after a number by the rules of the language", async () => {
		const issue = { code: "TOO_SHORT", params: { min: 3 } };
		expect(textOf(issue)).toBe("At least 3 characters");

		await i18n.changeLanguage(AppLanguage.Uk);
		expect(textOf(issue)).toBe("Мінімум 3 символи");

		await i18n.changeLanguage(AppLanguage.Ru);
		expect(textOf(issue)).toBe("Минимум 3 символа");
	});

	it("name the bound, as the language writes it, and do without one that isn't told", async () => {
		expect(textOf({ code: "TOO_BIG", params: { max: 10 } })).toBe("Not more than 10");
		expect(textOf({ code: "TOO_BIG" })).toBe("Enter a smaller value");
		expect(said(z.number().min(0.5), 0.1)).toBe("Not less than 0.5");

		await i18n.changeLanguage(AppLanguage.Uk);
		expect(said(z.number().min(0.5), 0.1)).toBe("Не менше 0,5");
	});

	it("bring a code of a check of the model to a person in the words of the field", () => {
		const even = z.number().refine((value) => value % 2 === 0, "NOT_EVEN");

		expect(said(even, 3, { errorMessages: { NOT_EVEN: () => "An even number is needed" } })).toBe(
			"An even number is needed",
		);
	});

	it("take the words of the field before the common ones, and give them the numbers", () => {
		const errorMessages = {
			TOO_BIG: (params?: Record<string, unknown>) => `The limit is ${params?.max}`,
		};
		expect(said(z.number().max(5), 6, { errorMessages })).toBe("The limit is 5");
	});

	it("call a strict bound strict: zero of .positive() isn't 'not less than 0'", () => {
		expect(said(z.number().positive(), 0)).toBe("Enter more than 0");
		expect(said(z.number().lt(10), 10)).toBe("Enter less than 10");
		expect(said(z.number().min(1), 0)).toBe("Not less than 1");
	});

	it("say what to do, and not 'invalid format'", () => {
		expect(said(z.email(), "name")).toBe("Enter an address such as name@example.com");
		expect(said(z.number().int(), 1.5)).toBe("Enter a whole number");
		expect(said(z.number().multipleOf(0.5), 0.7)).toBe("Enter a multiple of 0.5");
		expect(textOf({ code: "INVALID_MONEY" })).toBe("Enter an amount such as 120.50");
	});

	it("ask to fill in an empty field, and to choose where there is a choice", () => {
		const source = { kind: "enum" as const, options: [] };

		expect(said(z.number().int(), undefined)).toBe("Fill in this field");
		expect(said(z.string(), "   ")).toBe("Fill in this field");
		expect(said(z.enum(["a", "b"]), undefined, { source })).toBe("Choose a value");
		expect(said(z.enum(["a", "b"]), "c", { source })).toBe("Choose a value from the list");
	});

	it("tell a person a common phrase of an unknown code, and the developer its name, once", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

		expect(textOf({ code: "BRAND_NEW_CODE" })).toBe("Check the value: it doesn't fit");
		textOf({ code: "BRAND_NEW_CODE" });

		expect(warn).toHaveBeenCalledTimes(1);
		expect(warn.mock.calls[0]?.[0]).toContain("BRAND_NEW_CODE");
		warn.mockRestore();
	});

	it("are there for every code of the framework", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const codes = [ValidationErrorCode, ValueErrorCode].flatMap((codeEnum) =>
			Object.values<string>(codeEnum),
		);

		const texts = codes.map((code) => textOf({ code }));

		expect(texts.filter((text) => text === "" || text.includes("validation."))).toEqual([]);
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});

	it("don't speak of a format when a phone isn't whole", () => {
		const { field } = resolved(z.string(), { label: "Phone", control: ControlKind.Phone });
		expect(textOf({ code: "INVALID_FORMAT" }, field)).toBe("Enter the whole number");
	});
});
