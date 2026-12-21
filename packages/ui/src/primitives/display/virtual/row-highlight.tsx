import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../../utils/cn.js";

/** How long the highlight holds and fades, ms: the first 40 % at full strength, then it fades. */
export const ROW_HIGHLIGHT_MS = 1800;

/** The highlighted record and the number of the highlight: highlighting the same record again starts over. */
export interface RowHighlightState {
	readonly key: string;
	readonly run: number;
}

export interface RowHighlight {
	/** What is highlighted now; `null`: nothing. */
	highlighted: RowHighlightState | null;
	/** Highlight the rows of a record. */
	highlight: (key: string) => void;
	/** The highlight `run` has played out. A later one is not removed. */
	done: (run: number) => void;
}

/**
 * The highlight of the row that was gone to (`scrollToKey` with `highlight`): one
 * per table or list. A record in several groups is highlighted in all its rows.
 */
export function useRowHighlight(): RowHighlight {
	const [highlighted, setHighlighted] = useState<RowHighlightState | null>(null);
	const lastRun = useRef(0);

	const highlight = useCallback((key: string) => {
		lastRun.current += 1;
		setHighlighted({ key, run: lastRun.current });
	}, []);

	const done = useCallback((run: number) => {
		setHighlighted((current) => (current?.run === run ? null : current));
	}, []);

	return { highlighted, highlight, done };
}

export interface RowHighlightLayerProps {
	run: number;
	onDone: (run: number) => void;
	/** The shape of the layer, by the shape of the row: the rounding of a container for a card of the list. */
	className?: string;
}

/**
 * The layer of the highlight over a row: the primary color, transparent; it holds
 * and fades.
 *
 * A layer rather than the color of the cells: the color of the row, the hover and
 * the highlight of the open record stay untouched, and the shape of a list's card
 * doesn't matter. Above the pinned cells (their level is 1), under the sticky
 * headers of groups (10) and the header (20).
 */
export function RowHighlightLayer({
	run,
	onDone,
	className,
}: RowHighlightLayerProps): React.ReactElement {
	const layer = useRef<HTMLDivElement>(null);

	useEffect(() => {
		// The fading is the browser's animation; the end comes by a timer: it works where animations don't.
		layer.current?.animate?.([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], {
			duration: ROW_HIGHLIGHT_MS,
			easing: "ease-in",
			fill: "forwards",
		});
		const timer = window.setTimeout(() => onDone(run), ROW_HIGHLIGHT_MS);
		return () => window.clearTimeout(timer);
	}, [run, onDone]);

	return (
		<div
			ref={layer}
			aria-hidden
			data-vt-highlight
			className={cn("pointer-events-none absolute inset-0 z-[2] bg-primary/15", className)}
		/>
	);
}
