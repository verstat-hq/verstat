// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { NumberInput } from "./NumberInput.js";

/**
 * The precision of rounding: the digits after the point of `multipleOf`, or of `step`.
 *
 * The test was written after a defect: of a number that JavaScript writes in the exponential
 * form, the digits were counted by the exponent alone — 7 for `1.5e-7`, which has 8 — and the
 * value was rounded to one digit fewer than its precision.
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

describe("NumberInput — a precision in the exponential form", () => {
	it("multipleOf 1.5e-7 keeps the eight digits of a value when the field loses focus", () => {
		const onChange = vi.fn();
		render(<NumberInput label="Коефіцієнт" multipleOf={1.5e-7} value={null} onChange={onChange} />);
		const field = screen.getByLabelText("Коефіцієнт");

		fireEvent.change(field, { target: { value: "0.00000045" } });
		fireEvent.blur(field);

		expect(onChange).toHaveBeenLastCalledWith(4.5e-7);
	});

	it("step 1.5e-7 steps by all its eight digits", () => {
		const onChange = vi.fn();
		render(<NumberInput label="Коефіцієнт" step={1.5e-7} value={null} onChange={onChange} />);

		fireEvent.keyDown(screen.getByLabelText("Коефіцієнт"), { key: "ArrowUp" });

		expect(onChange).toHaveBeenLastCalledWith(1.5e-7);
	});
});
