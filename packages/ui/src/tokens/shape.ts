/**
 * The shape of MD3: the tokens of border radius.
 * Rounded shapes: the soft, friendly look of the design system.
 */

/** The base, primitive scale of radii. */
export const SHAPE = {
	none: "0px",
	xs: "4px",
	sm: "8px",
	md: "12px",
	lg: "16px",
	xl: "28px",
	full: "9999px",
} as const;

export type ShapeSize = keyof typeof SHAPE;

/** The semantic tokens of radius, by the role of the component. */
export const SEMANTIC_SHAPE = {
	control: "var(--radius-control)",
	container: "var(--radius-container)",
	compact: "var(--radius-compact)",
	pill: "var(--radius-pill)",
} as const;

export type SemanticShapeRole = keyof typeof SEMANTIC_SHAPE;
