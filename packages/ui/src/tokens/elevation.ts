/**
 * The elevation of MD3: 5 levels of shadow.
 * In MD3, elevation is made of a tonal tint of the surface and a shadow.
 */

export const ELEVATION = {
	0: "none",
	1: "0 1px 3px 1px rgba(0, 0, 0, 0.15)",
	2: "0 2px 6px 2px rgba(0, 0, 0, 0.15)",
	3: "0 4px 8px 3px rgba(0, 0, 0, 0.15)",
	4: "0 6px 10px 4px rgba(0, 0, 0, 0.15)",
	5: "0 8px 12px 6px rgba(0, 0, 0, 0.15)",
} as const;

export type ElevationLevel = keyof typeof ELEVATION;
