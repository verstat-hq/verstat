import { describe, expect, it } from "vitest";
import { cn } from "./cn.js";

/**
 * `cn` resolves the conflicts of Tailwind classes, so the `className` of a product overrides the
 * kit's own. It has to know the kit's roles for that: a role it doesn't know is kept beside the class
 * meant to replace it, and the order of the CSS decides instead of the product; a role of a shadow or
 * of a text it takes for a color, and drops the color beside it.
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

	it("keeps a shadow beside a color of a shadow, and lets a later shadow win", () => {
		expect(cn("shadow-panel", "shadow-primary")).toBe("shadow-panel shadow-primary");
		expect(cn("shadow-panel", "shadow-menu")).toBe("shadow-menu");
		expect(cn("shadow-control-filled", "shadow-control")).toBe("shadow-control");
		expect(cn("shadow-elevation-1", "shadow-window")).toBe("shadow-window");
	});

	it("keeps a size of text beside a color of text, and lets a later size win", () => {
		expect(cn("text-body", "text-on-surface")).toBe("text-body text-on-surface");
		expect(cn("text-card-title", "text-window-title")).toBe("text-window-title");
		expect(cn("text-sm", "text-caption")).toBe("text-caption");
	});

	it("lets a size of a control and a plain size replace each other", () => {
		expect(cn("h-control", "h-9")).toBe("h-9");
		expect(cn("h-9", "h-control-lg")).toBe("h-control-lg");
		expect(cn("size-control", "size-touch")).toBe("size-touch");
	});

	it("lets a duration, a curve and an opacity of the kit replace those of Tailwind", () => {
		expect(cn("duration-300", "duration-near")).toBe("duration-near");
		expect(cn("ease-in-out", "ease-exit")).toBe("ease-exit");
		expect(cn("opacity-40", "opacity-disabled")).toBe("opacity-disabled");
	});
});
