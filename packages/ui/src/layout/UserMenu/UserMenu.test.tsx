// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { createRef } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../locales/index.js";
import { UserMenu } from "./UserMenu.js";

beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

const items = [
	{ label: "Account", onSelect: vi.fn() },
	{ label: "Sign out", onSelect: vi.fn() },
];

describe("UserMenu", () => {
	it("is one button with the name and the line under it, and opens the menu", () => {
		render(<UserMenu name="Olena Kravets" caption="olena@example.com" items={items} />);
		const button = screen.getByRole("button");
		expect(button.textContent).toContain("Olena Kravets");
		expect(button.textContent).toContain("olena@example.com");
		expect(button.getAttribute("aria-haspopup")).toBe("menu");

		fireEvent.click(button);
		expect(screen.getByRole("menu", { name: "Olena Kravets" })).toBeTruthy();
		fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
		expect(items[1]?.onSelect).toHaveBeenCalledTimes(1);
	});

	it("keeps its name and its menu in the rail, where the circle alone is seen", () => {
		render(<UserMenu name="Olena Kravets" caption="olena@example.com" items={items} collapsed />);
		const button = screen.getByRole("button", { name: "Olena Kravets" });
		expect(button.textContent).toBe("OK");
		expect(button.title).toBe("Olena Kravets");
		fireEvent.click(button);
		expect(screen.getAllByRole("menuitem")).toHaveLength(2);
	});

	it("gives its button to a ref, and takes the attributes of a button", () => {
		const ref = createRef<HTMLButtonElement>();
		render(<UserMenu ref={ref} name="Olena" items={items} data-place="sidebar" />);
		expect(ref.current).toBe(screen.getByRole("button"));
		expect(ref.current?.dataset.place).toBe("sidebar");
	});
});
