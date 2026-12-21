// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { Switch, TouchSwitch } from "./Switch.js";

/**
 * The tests were written after defects: the alias renamed the component itself, `required` drew
 * nothing, and the class of the wrapper was set twice.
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

describe("Switch", () => {
	it("is called by its own name — the alias doesn't rename it", () => {
		expect(TouchSwitch).toBe(Switch);
		expect(Switch.displayName).toBe("Switch");
	});

	it("required draws an asterisk at the label and announces that the field is required", () => {
		render(<Switch label="Згода" required checked={false} onChange={() => {}} />);

		expect(screen.getByText("*")).toBeTruthy();
		expect(screen.getByRole("switch").getAttribute("aria-required")).toBe("true");
	});

	it("without required there is no asterisk", () => {
		render(<Switch label="Згода" checked={false} onChange={() => {}} />);

		expect(screen.queryByText("*")).toBeNull();
		expect(screen.getByRole("switch").hasAttribute("aria-required")).toBe(false);
	});

	// A defect: the track got its transparency twice — its own and the label's.
	it("a disabled switch is transparent once — on the label, not on the track", () => {
		const { container } = render(
			<Switch label="Згода" disabled checked={false} onChange={() => {}} />,
		);

		const dimmed = [...container.querySelectorAll("*")].filter((node) =>
			node.classList.contains("opacity-40"),
		);
		expect(dimmed).toHaveLength(1);
		expect(dimmed[0]?.tagName).toBe("LABEL");
	});

	it("the class of the wrapper is set once — with a hint and without it", () => {
		const { container, rerender } = render(
			<Switch label="Згода" containerClassName="probe" checked={false} onChange={() => {}} />,
		);
		expect(container.querySelectorAll(".probe")).toHaveLength(1);

		rerender(
			<Switch
				label="Згода"
				helperText="Можна змінити пізніше"
				containerClassName="probe"
				checked={false}
				onChange={() => {}}
			/>,
		);
		expect(container.querySelectorAll(".probe")).toHaveLength(1);
	});
});
