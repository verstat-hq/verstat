/**
 * ControlSize — the one set of standard sizes for every button, input, selector and text area of
 * @verstat/ui.
 *
 * The height goes by the hand, which `EnvironmentProvider` finds: under a mouse, and under a finger.
 *
 * - "sm": small, 28 px under a mouse and 36 under a finger, `h-control-sm`, with a text of 13 px
 * - "md": standard, 36 and 44, `h-control`, with a text of 14 px
 * - "lg": large, 44 and 52, `h-control-lg`, with a text of 16 px
 */
export type ControlSize = "sm" | "md" | "lg";
