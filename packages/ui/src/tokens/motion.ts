/**
 * The motion of MD3: the curves of easing and the durations.
 * For animations and transitions.
 */

export const EASING = {
	/** The standard easing: for most transitions. */
	standard: "cubic-bezier(0.2, 0, 0, 1)",
	/** Standard, slowing down at the end: for elements that come onto the screen. */
	standardDecelerate: "cubic-bezier(0, 0, 0, 1)",
	/** Standard, speeding up at the end: for elements that leave the screen. */
	standardAccelerate: "cubic-bezier(0.3, 0, 1, 1)",
	/** Emphasized: for large, expressive transitions. */
	emphasized: "cubic-bezier(0.2, 0, 0, 1)",
	/** Emphasized, slowing down at the end. */
	emphasizedDecelerate: "cubic-bezier(0.05, 0.7, 0.1, 1)",
	/** Emphasized, speeding up at the end. */
	emphasizedAccelerate: "cubic-bezier(0.3, 0, 0.8, 0.15)",
} as const;

export const DURATION = {
	short1: "50ms",
	short2: "100ms",
	short3: "150ms",
	short4: "200ms",
	medium1: "250ms",
	medium2: "300ms",
	medium3: "350ms",
	medium4: "400ms",
	long1: "450ms",
	long2: "500ms",
	long3: "550ms",
	long4: "600ms",
} as const;
