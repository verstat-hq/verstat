/**
 * The classes of what the kit has no component for: a page, a panel on it, its titles, the list of a
 * phone. They are roles of the kit, gathered here so that every screen takes the same ones.
 */
export const LOOK = {
	/** A panel on the page. */
	panel: "rounded-container bg-surface shadow-panel",
	/** A quieter block inside a panel. */
	block: "rounded-control bg-surface-container",
	/** A row of one's own that is pressed, and the chosen one. */
	row: "rounded-control hover:bg-surface-hover",
	rowChosen: "bg-surface-selected",
	/** The title of a page, of a block, and the words under them. */
	pageTitle: "font-title text-page-title text-on-surface",
	blockTitle: "font-title text-card-title text-on-surface",
	body: "text-body text-on-surface",
	caption: "text-caption text-on-surface-variant",
	/** A large figure of a total. */
	figure: "font-title text-page-title text-on-surface",
	/** The records of a phone: one panel with hairlines between its rows. */
	// `clip`, not `hidden`: the header of a day sticks inside.
	list: "overflow-clip rounded-container bg-surface shadow-panel",
	listRow: (isLast: boolean) =>
		`rounded-none border-x-0 border-t-0 bg-transparent shadow-none ${isLast ? "border-b-0" : ""}`,
} as const;
