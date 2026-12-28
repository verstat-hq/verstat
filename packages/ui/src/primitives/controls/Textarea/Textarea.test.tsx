// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { Textarea } from "./Textarea.js";

/**
 * The link of the field with its label and its description.
 *
 * The test was written after a defect: without an explicit `id`, the label pointed to an
 * identifier the `<textarea>` didn't have, and `aria-describedby` named an element `-error` that
 * the kit draws nowhere.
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

/** Whether every identifier of `aria-describedby` is in the document. */
function describedByResolves(field: HTMLElement): boolean {
	const ids = (field.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
	return ids.length > 0 && ids.every((id) => document.getElementById(id) !== null);
}

// It was dropped without a label, a hint or an error, so such a field couldn't be given a width.
it("puts containerClassName around the field, without a label too", () => {
	render(<Textarea containerClassName="w-80" aria-label="Нотатки" value="" onChange={() => {}} />);

	const container = screen.getByLabelText("Нотатки").closest(".w-80");
	expect(container).not.toBeNull();
	expect(container?.classList.contains("w-full")).toBe(false);
});

describe("Textarea — the label and the description", () => {
	it("without an explicit id, the field is found by its label", () => {
		render(<Textarea label="Нотатки" value="" onChange={() => {}} />);

		expect(screen.getByLabelText("Нотатки").tagName).toBe("TEXTAREA");
	});

	it("with an explicit id, the label leads to it", () => {
		render(<Textarea id="notes" label="Нотатки" value="" onChange={() => {}} />);

		expect(screen.getByLabelText("Нотатки").id).toBe("notes");
	});

	it("without a hint and an error there is no description", () => {
		render(<Textarea label="Нотатки" value="" onChange={() => {}} />);

		expect(screen.getByLabelText("Нотатки").hasAttribute("aria-describedby")).toBe(false);
	});

	it("with a hint, the description points to the drawn element", () => {
		render(<Textarea label="Нотатки" helperText="До 200 символів" value="" onChange={() => {}} />);

		const field = screen.getByLabelText("Нотатки");
		expect(describedByResolves(field)).toBe(true);
		expect(document.getElementById(field.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
			"До 200 символів",
		);
	});

	it("with an error, the description points to the text of the error", () => {
		render(<Textarea label="Нотатки" errorMessage="Замало" value="" onChange={() => {}} />);

		const field = screen.getByLabelText("Нотатки");
		expect(describedByResolves(field)).toBe(true);
		expect(document.getElementById(field.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
			"Замало",
		);
	});
});
