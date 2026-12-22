import { describe, expect, it } from "vitest";
import { cn } from "./cn.js";

/**
 * `cn` resolves the conflicts of Tailwind classes, so the `className` of a product overrides the
 * kit's own. It has to know the kit's roles of radii and shadows for that: a role it doesn't know is
 * kept beside the class meant to replace it, and the order of the CSS decides instead of the
 * product.
 */
describe("cn — the roles of the kit", () => {
	it("lets a radius given later win over a role of a radius", () => {
		expect(cn("rounded-pill", "rounded-none")).toBe("rounded-none");
		expect(cn("rounded-control", "rounded-container")).toBe("rounded-container");
		expect(cn("rounded-container", "rounded-compact")).toBe("rounded-compact");
	});

	it("lets a role of a radius given later win over another radius", () => {
		expect(cn("rounded-full", "rounded-pill")).toBe("rounded-pill");
	});

	it("keeps a shadow of elevation beside a color of a shadow, and lets a later elevation win", () => {
		expect(cn("shadow-elevation-1", "shadow-primary")).toBe("shadow-elevation-1 shadow-primary");
		expect(cn("shadow-elevation-1", "shadow-elevation-3")).toBe("shadow-elevation-3");
	});
});
