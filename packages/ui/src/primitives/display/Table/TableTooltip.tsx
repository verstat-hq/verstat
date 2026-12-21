import type { CellTooltipState } from "./use-cell-tooltip.js";

/**
 * The tooltip with the full text of a clipped cell: one per table.
 *
 * It stands under the cell, in the coordinates of the window. For the mouse only:
 * a screen reader reads the full text anyway — the clipping is only visual.
 */
export function TableTooltip({ tooltip }: { tooltip: CellTooltipState }): React.ReactElement {
	return (
		<div
			role="tooltip"
			className="pointer-events-none fixed z-50 max-w-80 whitespace-pre-line break-words rounded-compact bg-on-surface px-2 py-1 font-medium text-surface text-xs shadow-elevation-2"
			style={{ left: tooltip.left, top: tooltip.top + 4, minWidth: Math.min(tooltip.width, 160) }}
		>
			{tooltip.text}
		</div>
	);
}
