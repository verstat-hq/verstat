// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { Slider } from "../Slider/index.js";
import { NumberInput, type NumberInputProps } from "./NumberInput.js";

/**
 * What the field does with a number: it stays as typed, or is rounded to `multipleOf`.
 *
 * The tests were written after two defects. A field with the default step made 10 of a typed 10.4,
 * and said nothing. And of a number that JavaScript writes in the exponential form, the digits were
 * counted by the exponent alone — 7 for `1.5e-7`, which has 8 — and the value was rounded to one
 * digit fewer than its precision.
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

/** A form around the field: it keeps the value, as a screen does. */
function Field({ start = null, onChange, ...props }: NumberInputProps & { start?: number | null }) {
	const [value, setValue] = useState<number | null>(start);
	return (
		<NumberInput
			label="Маса"
			value={value}
			onChange={(next) => {
				setValue(next);
				onChange?.(next);
			}}
			{...props}
		/>
	);
}

/** A slider with its field, which keeps the value the same way. */
function Volume({ step, onChange }: { step: number; onChange: (value: number) => void }) {
	const [volume, setVolume] = useState(0);
	return (
		<Slider
			showInput
			max={10}
			step={step}
			value={volume}
			onChange={(next) => {
				setVolume(next);
				onChange(next);
			}}
		/>
	);
}

/** Types a text into the field, leaves it, and gives what stands in it then. */
function typeAndLeave(text: string): string {
	const field = screen.getByLabelText<HTMLInputElement>("Маса");
	fireEvent.change(field, { target: { value: text } });
	fireEvent.blur(field);
	return field.value;
}

describe("NumberInput — what was typed stays", () => {
	it.each([
		["the default step", {}],
		["a step of its own", { step: 50 }],
		["a decimal step with fewer digits", { step: 0.5 }],
	])("keeps the digits after the point with %s", (_name, props) => {
		const onChange = vi.fn();
		render(<Field {...props} onChange={onChange} />);

		expect(typeAndLeave("10.375")).toBe("10.375");
		expect(onChange).toHaveBeenLastCalledWith(10.375);
	});

	it.each([
		[1, "10.4", 10],
		[0.01, "10.375", 10.38],
		[0.5, "10.4", 10.5],
	])("rounds to multipleOf %d alone", (multipleOf, typed, value) => {
		const onChange = vi.fn();
		render(<Field multipleOf={multipleOf} onChange={onChange} />);

		expect(typeAndLeave(typed)).toBe(String(value));
		expect(onChange).toHaveBeenLastCalledWith(value);
	});

	it("brings it within the bounds", () => {
		render(<Field min={0.5} max={9.5} />);

		expect(typeAndLeave("10.4")).toBe("9.5");
		expect(typeAndLeave("0.1")).toBe("0.5");
	});

	it("shows a very small number as it is typed, not in the exponential form", () => {
		render(<Field />);

		expect(typeAndLeave("0.00000015")).toBe("0.00000015");
	});
});

describe("NumberInput — a step", () => {
	it.each([
		["keeps the digits that were typed", 10.4, 1, 11.4],
		["adds no noise of binary fractions", 0.1, 0.2, 0.3],
		["has its own digits", 10, 0.25, 10.25],
	])("%s", (_name, start, step, value) => {
		const onChange = vi.fn();
		render(<Field start={start} step={step} onChange={onChange} />);

		fireEvent.keyDown(screen.getByLabelText("Маса"), { key: "ArrowUp" });

		expect(onChange).toHaveBeenLastCalledWith(value);
	});

	it("rounds to multipleOf too", () => {
		const onChange = vi.fn();
		render(<Field start={10.4} multipleOf={1} onChange={onChange} />);

		fireEvent.click(screen.getByTitle(uiLocales.uk.numberInput.increase));

		expect(onChange).toHaveBeenLastCalledWith(11);
	});
});

describe("the field of a slider", () => {
	it.each([
		[1, "3.7", 4],
		[0.25, "3.777", 3.78],
	])("takes a number with the digits of its step, %d", (step, typed, value) => {
		const onChange = vi.fn();
		render(<Volume step={step} onChange={onChange} />);
		const field = screen.getByRole("textbox");

		fireEvent.change(field, { target: { value: typed } });
		fireEvent.blur(field);

		expect(onChange).toHaveBeenLastCalledWith(value);
	});
});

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

	it("Enter settles the number, as leaving the field does: it may save the form", () => {
		const onChange = vi.fn();
		render(<NumberInput label="Деталі" multipleOf={1} max={12} value={null} onChange={onChange} />);
		const field = screen.getByLabelText("Деталі");

		fireEvent.change(field, { target: { value: "10.4" } });
		fireEvent.keyDown(field, { key: "Enter" });
		expect(onChange).toHaveBeenLastCalledWith(10);

		fireEvent.change(field, { target: { value: "40" } });
		fireEvent.keyDown(field, { key: "Enter" });
		expect(onChange).toHaveBeenLastCalledWith(12);
	});
});

describe("an empty field", () => {
	it("has nothing in it that looks like an answer: a zero would read as one", () => {
		render(<Field />);
		expect(screen.getByLabelText("Маса")).toHaveProperty("placeholder", "");
		cleanup();
		render(<Field placeholder="не важили" />);
		expect(screen.getByLabelText("Маса")).toHaveProperty("placeholder", "не важили");
	});
});
