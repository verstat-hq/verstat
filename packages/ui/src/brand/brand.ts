import type { ComponentType, SVGProps } from "react";

/**
 * The mark of a composed logo: a one-color SVG component. It takes its color from `currentColor`: `Logo`
 * draws the plate and the tone with the tokens of the palette, and the mark brings only the shape.
 */
export type BrandMark = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * One drawing of a product's own logo: an inline `<svg>` or an `<img>`. It is shown as it is. It
 * puts `className` on its root: the kit sets the height by it, and hides the drawing of the other
 * theme.
 */
export type BrandDrawing = ComponentType<{ className?: string }>;

/**
 * A drawing for each theme. A logo that is the same in both, or follows the theme by the roles or
 * by `currentColor`, is given twice.
 */
export interface BrandDrawings {
	/** On the surfaces of the light theme. */
	light: BrandDrawing;
	/** On the surfaces of the dark theme. */
	dark: BrandDrawing;
}

/** The product's own logo, in its two forms. Both are drawn at the same height. */
export interface BrandLogo {
	/** The full form, with the name of the product in it. */
	full: BrandDrawings;
	/** The compact form, for a place with no room for the name: the rail of a collapsed panel. */
	compact: BrandDrawings;
}

/**
 * The brand of a product: its name, its logo or its mark, and the prefix of its keys in storage.
 *
 * The framework has no brand and can't have one: different products are built on `@verstat/ui`,
 * and the logo of one product in the update dialog of another is as much a leak as an enumeration
 * of a product's domain in the core of the framework. So the package declares the shape of a
 * brand, and the application brings the values from its composition root.
 *
 * The components that need the brand are in the package itself (`Logo` inside `DesktopSidebar`,
 * the name in `UpdatePromptModal`), so it is a configuration, not a prop: carrying the name of the
 * product through three layers of layout would be work for nothing.
 */
export interface BrandConfig {
	/** The name of the product, in the logo and in labels: "Acme". It names a drawn logo too. */
	name: string;
	/** The accent tail of the name: ".io". Drawn in the color `primary`. */
	suffix?: string;
	/**
	 * The product's own logo, which `Logo` shows as it is, in place of the mark and the name: with
	 * no plate, no color and no font of the kit.
	 */
	logo?: BrandLogo;
	/**
	 * The mark of a logo that the kit composes: the mark on a plate, and the name in the font of the
	 * interface. For a product that has a mark and no logo of its own; without either, `Logo` draws
	 * the name alone.
	 */
	mark?: BrandMark;
	/**
	 * The prefix of the keys in `localStorage`: `<prefix>_sidebar_collapsed` and the like.
	 *
	 * The kit builds its keys from it: `<prefix>_theme` and `<prefix>_sidebar_collapsed`. Changing
	 * the prefix resets the settings users have saved, so it is fixed once the product is released.
	 */
	storagePrefix: string;
}

/**
 * The empty name is on purpose: a framework that isn't configured doesn't pretend to be another
 * product. The prefix is neutral, but the application still has to set its own.
 */
let brand: BrandConfig = { name: "", storagePrefix: "app" };

/** Sets the brand of the product. Called once, at the start of the application. */
export function configureBrand(config: BrandConfig): void {
	brand = config;
}

export function getBrand(): BrandConfig {
	return brand;
}

/** A key of `localStorage`, scoped by the brand of the product. */
export function brandStorageKey(suffix: string): string {
	return `${brand.storagePrefix}_${suffix}`;
}
