// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import type { SVGProps } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { type BrandLogo, configureBrand } from "../../../brand/brand.js";
import { Logo } from "./Logo.js";

function Mark(props: SVGProps<SVGSVGElement>): React.ReactElement {
	return <svg data-testid="mark" {...props} />;
}

/** A picture of a product's own logo, named by its form and its theme. */
function Drawing({ name }: { name: string }): React.ReactElement {
	return <svg data-testid={name} />;
}

const drawnLogo: BrandLogo = {
	full: { light: () => <Drawing name="full light" />, dark: () => <Drawing name="full dark" /> },
	compact: {
		light: () => <Drawing name="compact light" />,
		dark: () => <Drawing name="compact dark" />,
	},
};

/** The drawings in the document, by their names. */
function drawings(): string[] {
	return screen.queryAllByTestId(/^(full|compact) /).map((node) => node.dataset.testid ?? "");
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

describe("Logo of a product's own", () => {
	it("draws the full form as it is: no plate, no mark and no name of the kit", () => {
		configureBrand({ name: "Acme", logo: drawnLogo, mark: Mark, storagePrefix: "test" });
		const { container } = render(<Logo data-testid="logo" />);

		expect(drawings()).toEqual(["full light", "full dark"]);
		expect(screen.queryByTestId("mark")).toBeNull();
		expect(container.querySelector(".bg-primary-container")).toBeNull();
		expect(screen.getByTestId("logo").textContent).toBe("");
	});

	it("collapsed, draws the compact form", () => {
		configureBrand({ name: "Acme", logo: drawnLogo, storagePrefix: "test" });
		render(<Logo collapsed />);

		expect(drawings()).toEqual(["compact light", "compact dark"]);
	});

	it.each([false, true])(
		"shows the picture of the theme by the class dark, collapsed: %s",
		(collapsed) => {
			configureBrand({ name: "Acme", logo: drawnLogo, storagePrefix: "test" });
			render(<Logo collapsed={collapsed} />);

			expect(screen.getByTestId(/ light$/).closest(".dark\\:hidden")).toBeTruthy();
			expect(screen.getByTestId(/ light$/).closest(".dark\\:contents")).toBeNull();
			expect(screen.getByTestId(/ dark$/).closest(".hidden.dark\\:contents")).toBeTruthy();
			expect(screen.getByTestId(/ dark$/).closest(".dark\\:hidden")).toBeNull();
		},
	);

	it("takes the address of an image, and shows the image unchanged", () => {
		configureBrand({
			name: "Acme",
			logo: {
				full: { light: "/acme.png", dark: "/acme-dark.svg" },
				compact: { light: "/icon.webp", dark: "/icon.webp" },
			},
			storagePrefix: "test",
		});
		const { container, rerender } = render(<Logo />);
		// The images that are seen; the others, of the same addresses, only take the place.
		const sources = () =>
			[...container.querySelectorAll("img:not(.invisible)")].map((img) => img.getAttribute("src"));
		expect(sources()).toEqual(["/acme.png", "/acme-dark.svg"]);
		// The name is on the root, once.
		expect([...container.querySelectorAll("img")].every((img) => img.alt === "")).toBe(true);
		expect(screen.getByRole("img", { name: "Acme" })).toBeTruthy();

		rerender(<Logo collapsed />);
		expect(sources()).toEqual(["/icon.webp", "/icon.webp"]);
	});

	it.each([
		["sm", "h-9"],
		["md", "h-11"],
		["lg", "h-13"],
	] as const)("has a box of one height in both forms at the size %s", (size, box) => {
		configureBrand({ name: "Acme", logo: drawnLogo, storagePrefix: "test" });
		render(
			<>
				<Logo size={size} data-testid="logo" />
				<Logo size={size} collapsed data-testid="logo" />
			</>,
		);

		for (const logo of screen.getAllByTestId("logo")) {
			expect(logo.classList.contains(box)).toBe(true);
		}
	});

	it.each([false, true])("has the name of the product, collapsed: %s", (collapsed) => {
		configureBrand({ name: "Acme", suffix: ".io", logo: drawnLogo, storagePrefix: "test" });
		render(<Logo collapsed={collapsed} />);

		expect(screen.getByRole("img", { name: "Acme.io" })).toBeTruthy();
	});

	it("without a name of the product, is hidden from a screen reader rather than unnamed", () => {
		configureBrand({ name: "", logo: drawnLogo, storagePrefix: "test" });
		render(<Logo data-testid="logo" />);

		expect(screen.queryByRole("img")).toBeNull();
		expect(screen.getByTestId("logo").getAttribute("aria-hidden")).toBe("true");
	});

	it("given a name or a suffix of its own, is composed of the mark and that text", () => {
		configureBrand({ name: "Acme", logo: drawnLogo, mark: Mark, storagePrefix: "test" });
		const { rerender } = render(<Logo name="Other" data-testid="logo" />);

		expect(drawings()).toEqual([]);
		expect(screen.getByTestId("mark")).toBeTruthy();
		expect(screen.getByTestId("logo").textContent).toBe("Other");

		rerender(<Logo suffix=".io" data-testid="logo" />);
		expect(drawings()).toEqual([]);
		expect(screen.getByTestId("logo").textContent).toBe("Acme.io");
	});
});
