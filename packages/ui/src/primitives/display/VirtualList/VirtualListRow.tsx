import { memo } from "react";
import { RowHighlightLayer } from "../virtual/row-highlight.js";

export interface VirtualListRowProps<TRow> {
	row: TRow;
	/** The place in the sequence: for the screen reader. */
	index: number;
	top: number;
	height: number;
	/** How many items in the list: headers and rows. */
	setSize: number;
	renderRow: (row: TRow) => React.ReactNode;
	/** The number of the row's highlight, when it was gone to (`scrollToKey` with `highlight`); `null`: not highlighted. */
	highlightRun: number | null;
	onHighlightDone: (run: number) => void;
}

/**
 * A row of the list: a frame around the slot.
 *
 * It stands absolutely in its position, at the height the consumer promised; what
 * doesn't fit is clipped. It is rerendered only when the object of the record, the
 * position or the slot changed.
 */
function VirtualListRowInner<TRow>({
	row,
	index,
	top,
	height,
	setSize,
	renderRow,
	highlightRun,
	onHighlightDone,
}: VirtualListRowProps<TRow>): React.ReactElement {
	return (
		<li
			aria-setsize={setSize}
			aria-posinset={index + 1}
			data-vt-index={index}
			className="absolute inset-x-0 overflow-hidden"
			style={{ top, height }}
		>
			{renderRow(row)}
			{/* The slot draws a card: the layer is rounded like a container. */}
			{highlightRun !== null && (
				<RowHighlightLayer
					key={highlightRun}
					run={highlightRun}
					onDone={onHighlightDone}
					className="rounded-container"
				/>
			)}
		</li>
	);
}

export const VirtualListRow = memo(VirtualListRowInner) as typeof VirtualListRowInner;
