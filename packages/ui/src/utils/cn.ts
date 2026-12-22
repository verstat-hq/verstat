import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge knows the scale of Tailwind, not the kit's roles: without them it keeps a role of a
 * radius beside the class meant to replace it, and reads a shadow of elevation as a color of a
 * shadow. The roles are those of the kit's CSS (`packages/ui/docs/ui.md`, the tokens).
 */
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			radius: ["control", "container", "compact", "pill"],
			shadow: ["elevation-1", "elevation-2", "elevation-3", "elevation-4", "elevation-5"],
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
