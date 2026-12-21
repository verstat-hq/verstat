// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import type { SVGProps } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { configureBrand } from "../../../brand/brand.js";
import { Logo } from "./Logo.js";

function Mark(props: SVGProps<SVGSVGElement>): React.ReactElement {
	return <svg data-testid="mark" {...props} />;
}

afterEach(() => {
	cleanup();
	// The brand an unconfigured kit has: an empty name, no mark.
	configureBrand({ name: "", storagePrefix: "app" });
});

describe("Logo without a mark", () => {
	it("draws the name alone, without the box of the mark", () => {
		configureBrand({ name: "Acme", suffix: ".io", storagePrefix: "test" });
		const { container } = render(<Logo data-testid="logo" />);

		expect(screen.getByTestId("logo").textContent).toBe("Acme.io");
		expect(container.querySelector("svg")).toBeNull();
		expect(container.querySelector(".bg-primary-container")).toBeNull();
	});

	it("collapsed, draws nothing", () => {
		configureBrand({ name: "Acme", storagePrefix: "test" });
		const { container } = render(<Logo collapsed />);

		expect(container.firstChild).toBeNull();
	});

	it("with no name either, draws nothing", () => {
		configureBrand({ name: "", storagePrefix: "test" });
		const { container } = render(<Logo />);

		expect(container.firstChild).toBeNull();
	});
});

describe("Logo with a mark", () => {
	it("draws the configured mark in its box, and the name", () => {
		configureBrand({ name: "Acme", mark: Mark, storagePrefix: "test" });
		render(<Logo data-testid="logo" />);

		const mark = screen.getByTestId("mark");
		expect(mark.getAttribute("aria-hidden")).toBe("true");
		expect(mark.parentElement?.className).toContain("bg-primary-container");
		expect(screen.getByTestId("logo").textContent).toBe("Acme");
	});

	it("collapsed, draws the mark alone", () => {
		configureBrand({ name: "Acme", mark: Mark, storagePrefix: "test" });
		render(<Logo collapsed data-testid="logo" />);

		expect(screen.getByTestId("mark")).toBeTruthy();
		expect(screen.getByTestId("logo").textContent).toBe("");
	});
});
