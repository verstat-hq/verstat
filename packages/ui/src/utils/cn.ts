import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins CSS classes.
 * It combines clsx (classes by condition) and tailwind-merge (resolves the conflicts of Tailwind).
 */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
