// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureBrand, getBrand } from "../../../brand/brand.js";
import { uiLocales } from "../../../locales/index.js";
import { UpdatePromptModal } from "./UpdatePromptModal.js";

/**
 * The tests were written after defects: a window opened again after a reload that didn't
 * happen stood with disabled buttons, the id of the title was fixed and the same in two
 * windows on a page, and without the name of the product the text read "A new version of  is
 * ready", with a gap where the name was.
 */

let i18n: ReturnType<typeof setupI18n>;

/** The brand before a test: a test that sets its own gives it back. */
const brandBefore = getBrand();

beforeEach(() => {
	i18n = setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En, AppLanguage.Ru],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(() => {
	cleanup();
	configureBrand(brandBefore);
});

function reloadButton(): HTMLButtonElement {
	return screen.getByRole("button", { name: "Оновити" }) as HTMLButtonElement;
}

/** The text of the window, under its title. */
function description(): string {
	return screen.getByRole("dialog").querySelector("p")?.textContent ?? "";
}

describe("UpdatePromptModal", () => {
	it("a press on the reload button disables it, and opening the window again enables it", () => {
		const onReload = vi.fn();
		const view = (open: boolean) => (
			<UpdatePromptModal open={open} onReload={onReload} reloadLabel="Оновити" title="Оновлення" />
		);
		const { rerender } = render(view(true));

		fireEvent.click(reloadButton());
		expect(onReload).toHaveBeenCalledTimes(1);
		expect(reloadButton().disabled).toBe(true);

		rerender(view(false));
		rerender(view(true));

		expect(reloadButton().disabled).toBe(false);
	});

	it("two windows on a page have titles with different ids, and each dialog is named by its own", () => {
		render(
			<>
				<UpdatePromptModal open onReload={() => {}} title="Перше" />
				<UpdatePromptModal open onReload={() => {}} title="Друге" />
			</>,
		);

		const dialogs = screen.getAllByRole("dialog");
		const titleIds = dialogs.map((dialog) => dialog.getAttribute("aria-labelledby"));

		expect(new Set(titleIds).size).toBe(2);
		expect(document.getElementById(titleIds[0] ?? "")?.textContent).toBe("Перше");
		expect(document.getElementById(titleIds[1] ?? "")?.textContent).toBe("Друге");
	});
});

describe("UpdatePromptModal — the name of the product in its text", () => {
	it("without a name of the brand, the text names no product", () => {
		render(<UpdatePromptModal open onReload={() => {}} />);

		expect(description()).toBe(
			"Нова версія вже готова. Оновіть сторінку, щоб застосувати останні зміни.",
		);
	});

	it.each(Object.keys(uiLocales))(
		"without a name of the brand, the text in «%s» has no gap where the name was",
		async (language) => {
			await i18n.changeLanguage(language);
			render(<UpdatePromptModal open onReload={() => {}} />);

			expect(description()).not.toBe("");
			expect(description()).not.toMatch(/\s{2}/);
		},
	);

	it("with a name of the brand, the text names the product", () => {
		configureBrand({ name: "Acme", storagePrefix: "acme" });
		render(<UpdatePromptModal open onReload={() => {}} />);

		expect(description()).toBe(
			"Нова версія Acme вже готова. Оновіть сторінку, щоб застосувати останні зміни.",
		);
	});
});
