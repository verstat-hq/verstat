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
	it("a disabled switch fades its track alone: the words stay readable", () => {
		const { container } = render(
			<Switch label="Згода" disabled checked={false} onChange={() => {}} />,
		);

		const faded = [...container.querySelectorAll("*")].filter((node) =>
			node.className.toString().includes("opacity-disabled"),
		);
		expect(faded).toHaveLength(1);
		expect(faded[0]?.contains(screen.getByText("Згода"))).toBe(false);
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

	it("its words begin where the fields around it do: the room of the hover is outside, except on a card", () => {
		const { rerender } = render(<Switch label="Згода" checked={false} onChange={() => {}} />);
		const line = () => screen.getByRole("switch").closest("label");
		expect(line()?.className).toContain("-mx-1.5");

		rerender(<Switch label="Згода" variant="card" checked={false} onChange={() => {}} />);
		expect(line()?.className).not.toContain("-mx-1.5");
	});
});
