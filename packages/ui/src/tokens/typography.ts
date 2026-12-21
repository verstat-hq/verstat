/**
 * The type scale of MD3: the tokens of typography.
 *
 * Each level sets the font-size, the line-height, the font-weight and the letter-spacing.
 * The font is Nunito Sans Variable.
 */

export const TYPE_SCALE = {
	displayLarge: {
		fontSize: "3.5625rem", // 57px
		lineHeight: "4rem", // 64px
		fontWeight: 400,
		letterSpacing: "-0.016em",
	},
	displayMedium: {
		fontSize: "2.8125rem", // 45px
		lineHeight: "3.25rem", // 52px
		fontWeight: 400,
		letterSpacing: "0",
	},
	displaySmall: {
		fontSize: "2.25rem", // 36px
		lineHeight: "2.75rem", // 44px
		fontWeight: 400,
		letterSpacing: "0",
	},

	headlineLarge: {
		fontSize: "2rem", // 32px
		lineHeight: "2.5rem", // 40px
		fontWeight: 400,
		letterSpacing: "0",
	},
	headlineMedium: {
		fontSize: "1.75rem", // 28px
		lineHeight: "2.25rem", // 36px
		fontWeight: 400,
		letterSpacing: "0",
	},
	headlineSmall: {
		fontSize: "1.5rem", // 24px
		lineHeight: "2rem", // 32px
		fontWeight: 400,
		letterSpacing: "0",
	},

	titleLarge: {
		fontSize: "1.375rem", // 22px
		lineHeight: "1.75rem", // 28px
		fontWeight: 500,
		letterSpacing: "0",
	},
	titleMedium: {
		fontSize: "1rem", // 16px
		lineHeight: "1.5rem", // 24px
		fontWeight: 600,
		letterSpacing: "0.009em",
	},
	titleSmall: {
		fontSize: "0.875rem", // 14px
		lineHeight: "1.25rem", // 20px
		fontWeight: 600,
		letterSpacing: "0.006em",
	},

	bodyLarge: {
		fontSize: "1rem", // 16px
		lineHeight: "1.5rem", // 24px
		fontWeight: 400,
		letterSpacing: "0.031em",
	},
	bodyMedium: {
		fontSize: "0.875rem", // 14px
		lineHeight: "1.25rem", // 20px
		fontWeight: 400,
		letterSpacing: "0.016em",
	},
	bodySmall: {
		fontSize: "0.75rem", // 12px
		lineHeight: "1rem", // 16px
		fontWeight: 400,
		letterSpacing: "0.025em",
	},

	labelLarge: {
		fontSize: "0.875rem", // 14px
		lineHeight: "1.25rem", // 20px
		fontWeight: 600,
		letterSpacing: "0.006em",
	},
	labelMedium: {
		fontSize: "0.75rem", // 12px
		lineHeight: "1rem", // 16px
		fontWeight: 600,
		letterSpacing: "0.031em",
	},
	labelSmall: {
		fontSize: "0.6875rem", // 11px
		lineHeight: "1rem", // 16px
		fontWeight: 600,
		letterSpacing: "0.031em",
	},
} as const;

/** The names of the levels of the type scale. */
export type TypeScaleLevel = keyof typeof TYPE_SCALE;
