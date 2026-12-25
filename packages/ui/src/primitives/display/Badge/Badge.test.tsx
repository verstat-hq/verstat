// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Badge } from "./Badge.js";

afterEach(cleanup);

/** The badge itself, by its label. */
const badge = (label: string) => screen.getByText(label).parentElement as HTMLElement;

describe("Badge", () => {
	it("a tone is a pair of a text and its own ground", () => {
		render(<Badge label="Done" tone="success" />);

		expect(badge("Done").classList).toContain("bg-success-container");
		expect(badge("Done").classList).toContain("text-on-success-container");
	});

	it("without a tone and a color it is neutral", () => {
		render(<Badge label="Draft" />);

		expect(badge("Draft").classList).toContain("text-on-surface-variant");
	});

	it("keeps taking a color, for a value that isn't a status; a tone wins over it", () => {
		render(
			<>
				<Badge label="Series" color="text-chart-1" />
				<Badge label="Late" color="text-chart-1" tone="error" />
			</>,
		);

		expect(badge("Series").classList).toContain("text-chart-1");
		expect(badge("Late").classList).not.toContain("text-chart-1");
		expect(badge("Late").classList).toContain("text-on-error-container");
	});
});
