/**
 * How a skeleton shows that something is going on: the whole of it breathes, paler and back; a gleam
 * runs over it; or it stands still.
 */
export type SkeletonMotion = "breathe" | "gleam" | "still";

/** How every skeleton of the application moves, in the kit and in the product. */
export interface SkeletonConfig {
	/** `"breathe"` by default. */
	motion?: SkeletonMotion;
}

const DEFAULTS: Required<SkeletonConfig> = { motion: "breathe" };

let setting: Required<SkeletonConfig> = DEFAULTS;

/**
 * Sets how the skeletons of the application move: those of `Table`, `VirtualList` and `PreviewShell`,
 * and its own. Call it once at the start, as `configurePress`; a product that is content with one that
 * breathes doesn't call it. A second call replaces the setting, and the next skeleton goes by it.
 *
 * @example
 * configureSkeleton({ motion: "gleam" });
 */
export function configureSkeleton(config: SkeletonConfig): void {
	setting = { motion: config.motion ?? DEFAULTS.motion };
}

/** The setting of `configureSkeleton`. */
export function getSkeletonConfig(): Required<SkeletonConfig> {
	return setting;
}
