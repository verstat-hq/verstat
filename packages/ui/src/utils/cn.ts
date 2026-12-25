import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge knows the scale of Tailwind, not the kit's roles: without them it keeps a role of a
 * radius beside the class meant to replace it, and reads a shadow or a size of text of the kit as a
 * color. The roles are those of the kit's CSS (`packages/ui/docs/ui.md`, the tokens).
 */
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			ease: ["enter", "exit"],
			font: ["title"],
			radius: ["control", "container", "menu", "compact", "pill"],
			shadow: [
				"panel",
				"menu",
				"window",
				"control",
				"control-filled",
				"elevation-1",
				"elevation-2",
				"elevation-3",
				"elevation-4",
				"elevation-5",
			],
			spacing: ["control-sm", "control", "control-lg", "touch"],
			text: ["page-title", "window-title", "card-title", "body", "caption", "counter"],
		},
		classGroups: {
			duration: [{ duration: ["quick", "near", "far"] }],
			opacity: [{ opacity: ["disabled"] }],
		},
	},
});

/**
 * Joins CSS classes.
 * It combines clsx (classes by condition) and tailwind-merge (resolves the conflicts of Tailwind).
 */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
