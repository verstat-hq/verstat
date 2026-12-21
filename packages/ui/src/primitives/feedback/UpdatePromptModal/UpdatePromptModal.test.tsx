// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { UpdatePromptModal } from "./UpdatePromptModal.js";

/**
 * The tests were written after defects: a window opened again after a reload that didn't
 * happen stood with disabled buttons, and the id of the title was fixed and the same in two
 * windows on a page.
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

function reloadButton(): HTMLButtonElement {
	return screen.getByRole("button", { name: "Оновити" }) as HTMLButtonElement;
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
