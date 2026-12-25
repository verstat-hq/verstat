import type { AlertProps, BadgeProps, Tone } from "@verstat/ui";

/**
 * What the two kits do differently, and the only place that knows it. This is the form of the new
 * kit; `kit-look.old.ts` has the same exports for 0.2.0, and the build puts it in place of this one.
 */

export const KIT: "new" | "old" = "new";

/** The classes of what the kit has no component for: the page, a block on it, its titles. */
export interface Look {
	/** A panel on the page. */
	panel: string;
	/** A quieter block inside a panel. */
	block: string;
	/** A row of one's own that is pressed, and the chosen one. */
	row: string;
	rowChosen: string;
	/** The title of a page, of a block, and the words under them. */
	pageTitle: string;
	blockTitle: string;
	body: string;
	caption: string;
	/** A large figure of a total. */
	figure: string;
	/** The variant of `Card` for a panel on the page. */
	card: "elevated" | "outlined";
	/** The records of a phone: what holds the list, how far apart its rows lie, and the look of a row. */
	list: string;
	listGap: number;
	listRow: (isLast: boolean) => string;
}

export const LOOK: Look = {
	panel: "rounded-container bg-surface shadow-panel",
	block: "rounded-control bg-surface-container",
	row: "rounded-control hover:bg-surface-hover",
	rowChosen: "bg-surface-selected",
	pageTitle: "font-title text-page-title text-on-surface",
	blockTitle: "font-title text-card-title text-on-surface",
	body: "text-body text-on-surface",
	caption: "text-caption text-on-surface-variant",
	figure: "font-title text-page-title text-on-surface",
	card: "elevated",
	// One panel with hairlines between its rows. `clip`, not `hidden`: the header of a day sticks inside.
	list: "overflow-clip rounded-container bg-surface shadow-panel",
	listGap: 0,
	listRow: (isLast) =>
		`rounded-none border-x-0 border-t-0 bg-transparent shadow-none ${isLast ? "border-b-0" : ""}`,
};

export function badgeTone(tone: Tone): Partial<BadgeProps> {
	return { tone };
}

export function alertVariant(tone: Tone): AlertProps["variant"] {
	return tone === "neutral" ? "default" : tone;
}

/** The color of a product: the new kit derives the palette of both themes from it. */
export function applyBrand(color: string | null): void {
	const root = document.documentElement;
	if (color) root.style.setProperty("--md-brand", color);
	else root.style.removeProperty("--md-brand");
}
