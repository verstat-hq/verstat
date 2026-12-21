import type { TableDensity } from "./types.js";

/** The numbers of one preset of density, px. */
export interface DensityPreset {
	/** The height of a line of text. The density doesn't change the font, only the paddings. */
	lineHeight: number;
	/** The padding of a cell at the top and the bottom. */
	paddingY: number;
	/** The padding of a cell on the left and the right. */
	paddingX: number;
	/** The height of the header. */
	header: number;
	/** The height of the header of a group: its label. */
	groupHeader: number;
	/** The height of the second floor of the header of a group: the row of its totals with `groupDisplay="rows"`. */
	groupTotals: number;
	/** The height of the bottom row of totals, "Total". */
	totals: number;
}

/**
 * The presets of the table's density.
 *
 * ⏳ The numbers are provisional: they are settled on a prototype of the look.
 * "Standard" is taken from a prototype of a collection — a row of 48, a header of
 * 44, the row of totals like the header; "compact" and the second floor of the
 * header of a group are a draft by an agent.
 */
export const TABLE_DENSITY: Readonly<Record<TableDensity, DensityPreset>> = {
	standard: {
		lineHeight: 20,
		paddingY: 14,
		paddingX: 16,
		header: 44,
		groupHeader: 40,
		groupTotals: 28,
		totals: 44,
	},
	compact: {
		lineHeight: 20,
		paddingY: 8,
		paddingX: 12,
		header: 36,
		groupHeader: 32,
		groupTotals: 24,
		totals: 36,
	},
};

/** The height of a row of `lines` lines of text. */
export function rowHeightOf(preset: DensityPreset, lines: number): number {
	return lines * preset.lineHeight + 2 * preset.paddingY;
}
