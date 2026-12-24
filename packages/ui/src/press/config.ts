/**
 * What an element does when it is pressed: a wave spreads from the finger; the element is filled
 * evenly at once; or it is filled, and a button or a card shrinks slightly too.
 */
export type PressEffect = "wave" | "fill" | "squeeze";

/** How visible the answer is: 10, 17 or 25 % of the element's own color of text over it. */
export type PressStrength = "soft" | "medium" | "strong";

/** How everything that is pressed answers, in the kit and in the product. */
export interface PressConfig {
	/** What an element does when it is pressed. `"wave"` by default. */
	effect?: PressEffect;
	/** How visible it is. `"medium"` by default. */
	strength?: PressStrength;
}

const DEFAULTS: Required<PressConfig> = { effect: "wave", strength: "medium" };

let setting: Required<PressConfig> = DEFAULTS;

/**
 * Sets how everything that is pressed answers. Call it once at the start of the application, as
 * `configureBrand`; a product that is content with a wave of medium strength doesn't call it. A
 * second call replaces the setting, and what it leaves out returns to the default; the next press
 * goes by it.
 *
 * A setting rather than a prop: the same press has to feel the same all over a product.
 *
 * @example
 * configurePress({ effect: "squeeze" });
 */
export function configurePress(config: PressConfig): void {
	setting = {
		effect: config.effect ?? DEFAULTS.effect,
		strength: config.strength ?? DEFAULTS.strength,
	};
}

/** The setting of `configurePress`. */
export function getPressConfig(): Required<PressConfig> {
	return setting;
}
