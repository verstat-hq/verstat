import type { AlertProps, BadgeProps, Tone } from "@verstat/ui";
import type { Look } from "./kit-look";

/** `kit-look.ts` for the kit of 0.2.0: its page and its panels, and what it had for the same meaning. */

export const KIT: "new" | "old" = "old";

export type { Look };

export const LOOK: Look = {
	panel: "rounded-container border border-outline-variant bg-surface",
	block: "rounded-control bg-surface-container",
	row: "rounded-control hover:bg-surface-container",
	rowChosen: "bg-primary-container",
	pageTitle: "text-2xl font-semibold text-on-surface",
	blockTitle: "text-base font-semibold text-on-surface",
	body: "text-sm text-on-surface",
	caption: "text-xs text-on-surface-variant",
	figure: "text-2xl font-semibold text-on-surface",
	card: "outlined",
	list: "",
	listGap: 8,
	listRow: () => "",
};

const COLORS: Record<Tone, string> = {
	info: "text-primary",
	warning: "text-warning",
	error: "text-error",
	success: "text-success",
	neutral: "text-on-surface-variant",
};

export function badgeTone(tone: Tone): Partial<BadgeProps> {
	return { color: COLORS[tone] };
}

/** 0.2.0 has three variants: what isn't an error is either in the main color or in none. */
export function alertVariant(tone: Tone): AlertProps["variant"] {
	if (tone === "error") return "error";
	return tone === "info" ? "primary" : "default";
}

/** 0.2.0 took only the main color: what lies around it stayed as the kit had it. */
export function applyBrand(color: string | null): void {
	const root = document.documentElement;
	if (color) root.style.setProperty("--md-primary", color);
	else root.style.removeProperty("--md-primary");
}
