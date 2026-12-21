/**
 * The color system of MD3: the semantic roles.
 *
 * **These values are the default of the framework, not the palette of a product.** Each
 * application brings its own palette, in its own CSS: the framework has no brand. The default is
 * neutral on purpose: an application that isn't configured should look plain, not pretend to be
 * another product.
 *
 * The values must match `globals.css`: they are applied there, and only read by code here. An
 * earlier pair drifted apart: the dark theme had `#FFB95A` in the constants and `#ffa733` in the
 * styles, and that could be seen only by comparing the two files by eye. No test compares them:
 * the pair holds because both files are changed in one edit.
 */

// The tonal palettes (source colors): the neutral default of the framework.
export const TONAL_PALETTES = {
	primary: {
		source: "#42618F",
		name: "Neutral Blue",
	},
	secondary: {
		source: "#565E71",
		name: "Muted Slate",
	},
	tertiary: {
		source: "#705575",
		name: "Muted Plum",
	},
} as const;

// The semantic colors of the light theme.
export const LIGHT_COLORS = {
	primary: "#42618f",
	onPrimary: "#ffffff",
	primaryContainer: "#d5e3ff",
	onPrimaryContainer: "#001c38",

	secondary: "#565e71",
	onSecondary: "#ffffff",
	secondaryContainer: "#dae2f9",
	onSecondaryContainer: "#131c2b",

	tertiary: "#705575",
	onTertiary: "#ffffff",
	tertiaryContainer: "#fad8fd",
	onTertiaryContainer: "#28132e",

	error: "#ba1a1a",
	onError: "#ffffff",
	errorContainer: "#ffdad6",
	onErrorContainer: "#410002",

	surface: "#fafafa",
	surfaceDim: "#dbdbdb",
	surfaceBright: "#fafafa",
	surfaceContainerLowest: "#ffffff",
	surfaceContainerLow: "#f4f4f4",
	surfaceContainer: "#eeeeee",
	surfaceContainerHigh: "#e8e8e8",
	surfaceContainerHighest: "#e2e2e2",
	onSurface: "#1b1b1b",
	onSurfaceVariant: "#454545",

	outline: "#767676",
	outlineVariant: "#c6c6c6",

	success: "#2d6a2e",
	onSuccess: "#ffffff",

	/**
	 * The dimming under an overlay. The transparency is inside the value: the role has no pair
	 * `on-*`.
	 */
	scrim: "rgba(0, 0, 0, 0.5)",
} as const;

// The semantic colors of the dark theme.
export const DARK_COLORS = {
	primary: "#a8c8ff",
	onPrimary: "#0a305f",
	primaryContainer: "#274777",
	onPrimaryContainer: "#d5e3ff",

	secondary: "#bec6dc",
	onSecondary: "#283141",
	secondaryContainer: "#3e4759",
	onSecondaryContainer: "#dae2f9",

	tertiary: "#ddbce0",
	onTertiary: "#3f2844",
	tertiaryContainer: "#573e5c",
	onTertiaryContainer: "#fad8fd",

	error: "#ffb4ab",
	onError: "#690005",
	errorContainer: "#93000a",
	onErrorContainer: "#ffdad6",

	surface: "#161616",
	surfaceDim: "#121212",
	surfaceBright: "#333333",
	surfaceContainerLowest: "#101010",
	surfaceContainerLow: "#1c1c1c",
	surfaceContainer: "#232323",
	surfaceContainerHigh: "#2d2d2d",
	surfaceContainerHighest: "#383838",
	onSurface: "#e4e4e4",
	onSurfaceVariant: "#b6b6b6",

	outline: "#838383",
	outlineVariant: "#393939",

	success: "#7dd67e",
	onSuccess: "#003a05",

	/**
	 * Weaker than in the light theme: the background is dark already, and a full dimming hid what
	 * lies under it.
	 */
	scrim: "rgba(0, 0, 0, 0.45)",
} as const;
