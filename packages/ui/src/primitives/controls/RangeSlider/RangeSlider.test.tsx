// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { RangeSlider } from "./RangeSlider.js";
import type { RangeValue } from "./range-scale.js";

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

function setup(value: RangeValue, extra: Partial<Parameters<typeof RangeSlider>[0]> = {}) {
	const onChange = vi.fn();
	render(
		<RangeSlider
			value={value}
			onChange={onChange}
			min={0}
			max={1500}
			scale="compressed"
			{...extra}
		/>,
	);
	// The slider draws two thumbs, "from" and "to".
	const [fromThumb, toThumb] = screen.getAllByRole("slider") as [
		HTMLInputElement,
		HTMLInputElement,
	];
	return { onChange, fromThumb, toThumb };
}

describe("RangeSlider", () => {
	it("an empty edge puts its thumb at the edge of the scale, and tells a screen reader there is no limit", () => {
		const { fromThumb, toThumb } = setup([60, null]);
		expect(fromThumb.value).toBe("200");
		expect(toThumb.value).toBe("1000");
		expect(toThumb.getAttribute("aria-valuetext")).toBe("без межі");
		expect(fromThumb.getAttribute("aria-valuetext")).toBe("60");
	});

	it('the thumb "from" moved to the edge of the scale removes the lower bound', () => {
		const { onChange, fromThumb } = setup([60, null]);
		fireEvent.change(fromThumb, { target: { value: "0" } });
		expect(onChange).toHaveBeenLastCalledWith([null, null]);
	});

	it('a thumb doesn\'t pass the other one: "from" stops at "to"', () => {
		const { onChange, fromThumb } = setup([null, 60]);
		fireEvent.change(fromThumb, { target: { value: "900" } });
		expect(onChange).toHaveBeenLastCalledWith([60, 60]);
	});

	it("a quick button sets its range, and pressing it again removes it", () => {
		const presets = [
			{ label: "понад 30", value: [30, null] as RangeValue },
			{ label: "понад 60", value: [60, null] as RangeValue },
		];
		const { onChange } = setup([null, null], { presets });
		fireEvent.click(screen.getByText("понад 60"));
		expect(onChange).toHaveBeenLastCalledWith([60, null]);

		cleanup();
		const again = setup([60, null], { presets });
		fireEvent.click(screen.getByText("понад 60"));
		expect(again.onChange).toHaveBeenLastCalledWith([null, null]);
	});

	it("a histogram only when a distribution is given", () => {
		const { container } = render(
			<RangeSlider
				value={[null, null]}
				onChange={() => {}}
				min={0}
				max={100}
				distribution={[1, 50, 99]}
			/>,
		);
		expect(container.querySelectorAll('[aria-hidden="true"] > span').length).toBeGreaterThan(0);
	});
});
